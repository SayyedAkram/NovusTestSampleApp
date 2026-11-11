'use strict';

const fs = require('fs');
const path = require('path');
const { AireError } = require('./fsutil');
const { loadPayload, createPayload } = require('./payload');
const { findSourceRepo, collectSourceFiles, sourceGitInfo, expectedPackageMinor } = require('./source');
const { planSync, applyPlan } = require('./sync');
const { bannerLines } = require('./banner');

const PKG = require('../package.json');

const HELP = `aire-annexus ${PKG.version} - install and update the AIRE Annexus framework

Usage:
  aire-annexus init   [options]   Install AIRE into this repository
  aire-annexus update [options]   Update an existing AIRE install to this version

Options:
  --dir <path>   Repository root to operate on (default: current directory)
  --dry-run      Show what would change; write nothing
  --force        Allow a downgrade, or installing into a sub-folder of a git repo
  -v, --version  Print the aire-annexus and AIRE framework versions
  -h, --help     Show this help

What it manages:
  CLAUDE.md          AIRE block at the top; your own content below it is kept
  .gitattributes     AIRE block only; your own entries are kept
  aire-workflow/     framework rule files
  .claude/skills/    AIRE skills only; your own skills are never touched
  .claude/settings.json
                     the AIRE document-check hooks only; your own settings and hooks are kept
  .aire-version      installed-version stamp
`;

// Where the framework files come from, in order:
//   1. payloadDir (AIRE_ANNEXUS_PAYLOAD_DIR; used by the package's own tests)
//   2. the AIRE-Annexus clone this package lives in (git clone + npm link): read live,
//      so a `git pull` in the clone takes effect with no rebuild
//   3. the payload/ bundled by `npm pack` (installed from a .tgz or a registry)
function resolvePayload({ payloadDir, pkgDir }) {
  if (payloadDir) return checkBundled(loadPayload(payloadDir), 'bundled payload');
  const repo = pkgDir ? findSourceRepo(fs.realpathSync(pkgDir)) : null;
  if (repo) {
    const { sourceCommit, sourceDirty } = sourceGitInfo(repo);
    const payload = createPayload({ files: collectSourceFiles(repo), packageVersion: PKG.version, sourceCommit, sourceDirty });
    const notices = [];
    if (sourceDirty) notices.push(`The framework clone at ${repo} has uncommitted changes to framework files; they are what gets installed.`);
    const want = expectedPackageMinor(payload.frameworkVersion);
    if (PKG.version.split('.').slice(0, 2).join('.') !== want) {
      notices.push(`packages/aire-annexus/package.json says ${PKG.version} but CLAUDE.md says AIRE ${payload.frameworkVersion}; a maintainer should set "version" to ${want}.<patch>.`);
    }
    return { payload, sourceLabel: `git clone at ${repo} (commit ${sourceCommit.slice(0, 12)}${sourceDirty ? ', with uncommitted changes' : ''})`, notices };
  }
  return checkBundled(loadPayload(path.join(pkgDir || path.join(__dirname, '..'), 'payload')), 'bundled payload');
}

function checkBundled(payload, label) {
  if (payload.packageVersion !== PKG.version) {
    throw new AireError(`The bundled framework payload was built for aire-annexus ${payload.packageVersion}, but this is aire-annexus ${PKG.version}. Reinstall aire-annexus.`);
  }
  return { payload, sourceLabel: `${label} (commit ${String(payload.sourceCommit).slice(0, 12)})`, notices: [] };
}

function parseArgs(argv) {
  const opts = { command: null, dir: process.cwd(), dryRun: false, force: false, help: false, version: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') opts.help = true;
    else if (a === '-v' || a === '--version') opts.version = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--force' || a === '-f') opts.force = true;
    else if (a === '--dir') {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('-')) throw new UsageError('--dir needs a path');
      opts.dir = argv[++i];
    } else if (a.startsWith('--dir=')) {
      opts.dir = a.slice('--dir='.length);
      if (!opts.dir) throw new UsageError('--dir needs a path');
    } else if (a.startsWith('-')) throw new UsageError(`unknown option ${a}`);
    else if (opts.command === null) opts.command = a;
    else throw new UsageError(`unexpected argument ${a}`);
  }
  if (opts.command !== null && opts.command !== 'init' && opts.command !== 'update') {
    throw new UsageError(`unknown command "${opts.command}" (expected init or update)`);
  }
  opts.dir = path.resolve(opts.dir);
  return opts;
}

class UsageError extends Error {}

function plural(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function describe(plan, dryRun) {
  const w = (now, would) => (dryRun ? would : now);
  const lines = [];
  const p = plan.payload;
  lines.push(`aire-annexus ${plan.command} - AIRE Annexus framework v${p.frameworkVersion} (aire-annexus ${p.packageVersion})${dryRun ? '  [dry run: nothing written]' : ''}`);
  lines.push(`Target: ${plan.root}`);
  if (plan.sourceLabel) lines.push(`Framework source: ${plan.sourceLabel}`);
  if (plan.previousVersion && plan.previousVersion !== p.frameworkVersion) lines.push(`Installed version: v${plan.previousVersion} -> v${p.frameworkVersion}`);
  lines.push('');

  if (!plan.changed) {
    lines.push(`Already up to date with AIRE v${p.frameworkVersion}; nothing to change.`);
    return lines;
  }

  const c = plan.claude;
  const claudeText = {
    created: w('created with the AIRE block', 'would be created with the AIRE block'),
    prepended: w('AIRE block added at the top; your existing content is kept below it', 'AIRE block would be added at the top; your existing content kept below it'),
    updated: w('AIRE block updated; your content outside it is unchanged', 'AIRE block would be updated; your content outside it unchanged'),
    adopted: w('existing AIRE copy wrapped in the managed block', 'existing AIRE copy would be wrapped in the managed block'),
    'adopted-legacy': w('older AIRE copy replaced by the managed block (original backed up)', 'older AIRE copy would be replaced by the managed block (original backed up)'),
    unchanged: 'unchanged',
  }[c.action];
  lines.push(`  CLAUDE.md        ${claudeText}${c.renameFrom ? ` (${c.renameFrom} renamed to CLAUDE.md)` : ''}`);

  const gaText = {
    created: w('created with the AIRE block', 'would be created with the AIRE block'),
    appended: w('AIRE block appended; your existing entries are kept', 'AIRE block would be appended; your existing entries kept'),
    updated: w('AIRE block updated; your entries outside it are unchanged', 'AIRE block would be updated; your entries outside it unchanged'),
    unchanged: 'unchanged',
  }[plan.gitattributes.action];
  lines.push(`  .gitattributes   ${gaText}`);

  const tree = { aw: { added: 0, updated: 0, deleted: 0 }, sk: { added: 0, updated: 0, deleted: 0 } };
  for (const op of plan.ops) {
    const bucket = op.rel.startsWith('aire-workflow/') ? tree.aw : tree.sk;
    if (op.type === 'delete') bucket.deleted++;
    else bucket[op.kind === 'add' ? 'added' : 'updated']++;
  }
  const fmt = (b) => {
    const parts = [];
    if (b.added) parts.push(`${b.added} added`);
    if (b.updated) parts.push(`${b.updated} updated`);
    if (b.deleted) parts.push(`${b.deleted} removed`);
    if (!parts.length) return 'unchanged';
    parts[0] = parts[0].replace(/^(\d+)/, (n) => `${n} file${n === '1' ? '' : 's'}`);
    return parts.join(', ');
  };
  lines.push(`  aire-workflow/   ${fmt(tree.aw)}`);
  let skillLine = `  .claude/skills/  ${plural(p.skills.length, 'AIRE skill')} (${fmt(tree.sk)})`;
  if (plan.retiredSkills.length) skillLine += `; retired: ${plan.retiredSkills.join(', ')}`;
  lines.push(skillLine);
  if (plan.settings.managed) {
    const settingsText = {
      created: w('created with the AIRE document-check hooks', 'would be created with the AIRE document-check hooks'),
      added: w('AIRE document-check hooks added; your settings and hooks are kept', 'AIRE document-check hooks would be added; your settings and hooks kept'),
      updated: w('AIRE document-check hooks updated; your settings and hooks are unchanged', 'AIRE document-check hooks would be updated; your settings and hooks unchanged'),
      unchanged: 'unchanged',
    }[plan.settings.action];
    lines.push(`  .claude/settings.json  ${settingsText}`);
  }
  if (plan.stamp.changed) lines.push(`  .aire-version    ${w(plan.stamp.existed ? 'updated' : 'written', plan.stamp.existed ? 'would be updated' : 'would be written')}`);
  return lines;
}

function run(argv, { payloadDir, pkgDir, out = console.log, err = console.error } = {}) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      err(`aire-annexus: ${e.message}\n`);
      err(HELP);
      return 2;
    }
    throw e;
  }
  if (opts.help) {
    out(HELP);
    return 0;
  }
  let applying = false;
  try {
    if (opts.version) {
      const { payload, sourceLabel } = resolvePayload({ payloadDir, pkgDir });
      out(`aire-annexus ${PKG.version} - AIRE Annexus framework v${payload.frameworkVersion}, from ${sourceLabel}`);
      return 0;
    }
    if (!opts.command) {
      err(HELP);
      return 2;
    }
    const { payload, sourceLabel, notices } = resolvePayload({ payloadDir, pkgDir });
    for (const l of bannerLines(payload.frameworkVersion)) out(l);
    const plan = planSync({ targetDir: opts.dir, payload, command: opts.command, force: opts.force });
    plan.sourceLabel = sourceLabel;
    plan.warnings.unshift(...notices);
    if (!opts.dryRun && plan.changed) {
      applying = true;
      applyPlan(plan);
      applying = false;
    }
    for (const l of describe(plan, opts.dryRun)) out(l);
    if (plan.warnings.length) {
      out('');
      out('Warnings:');
      for (const wmsg of plan.warnings) out(`  - ${wmsg}`);
    }
    if (plan.changed && !opts.dryRun) {
      out('');
      out('Done. Review the changes (git diff), then commit them.');
      if (plan.command === 'init') out('Next: set up the prerequisites in the AIRE Annexus README, then open Claude Code here and type "using aire annexus implement".');
    }
    return 0;
  } catch (e) {
    if (e instanceof AireError) {
      err(`aire-annexus: ${e.message}`);
      err('Nothing was changed.');
      return 1;
    }
    err(`aire-annexus: unexpected error: ${e && e.stack ? e.stack : e}`);
    err(applying
      ? 'The run stopped part-way through writing. Fix the cause and run "aire-annexus update": it finishes the remaining changes.'
      : 'Nothing was changed.');
    return 1;
  }
}

module.exports = { run, parseArgs, resolvePayload, HELP };
