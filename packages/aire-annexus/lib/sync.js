'use strict';

// The install/update engine. planSync() reads the target repo and decides every
// operation without writing anything; any refusal happens there, so a refused
// run leaves the repo untouched. applyPlan() then executes the plan.
//
// What aire-annexus owns (same model as distribute-framework.yml):
//   aire-workflow/                exact mirror of the framework (files it no longer ships are removed)
//   .claude/skills/<aire-skill>/  exact mirror per AIRE skill; every other skill is the user's and never touched
//   CLAUDE.md                     only the aire-annexus block at the top
//   .gitattributes                only the "# === AIRE" block
//   .claude/settings.json         only the hook handlers that run aire-workflow/hooks/check-docs.cjs
//   .aire-version                 version stamp (same format as distribute-framework.yml)

const fs = require('fs');
const path = require('path');
const {
  AireError, normHash, lstatOrNull, readFileOrNull, toAbs, checkPathSafe, atomicWriteFile, walkFiles,
} = require('./fsutil');
const { mergeClaudeMd, mergeGitattributes } = require('./blocks');
const { SETTINGS_REL, mergeClaudeSettings } = require('./settings');
const { compareVersions } = require('./payload');

const AIRE_VERSION_REL = '.aire-version';
const CASE_INSENSITIVE_FS = process.platform === 'win32' || process.platform === 'darwin';

// AIRE skill folders renamed or dropped by a framework release. The mirror only
// visits skills the framework still ships, so a retired one must be named here to
// be removed. Add a name whenever an AIRE skill folder is renamed or dropped, and add
// it to the matching list in distribute-framework.yml.
const RETIRED_SKILLS = ['playwright-implement'];

function parseAireVersion(text) {
  const m = /^AIRE Framework Version: ([0-9]+(?:\.[0-9]+)*)\s*$/m.exec(text || '');
  return m ? m[1] : null;
}

function findGitRoot(start) {
  let dir = start;
  for (;;) {
    if (lstatOrNull(path.join(dir, '.git'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function isFrameworkSourceRepo(root) {
  const pj = readFileOrNull(path.join(root, 'packages', 'aire-annexus', 'package.json'));
  if (!pj) return false;
  try {
    return JSON.parse(pj.toString('utf8')).name === 'aire-annexus';
  } catch (_) {
    return false;
  }
}

// Locates CLAUDE.md regardless of case (claude.md, Claude.md, ...).
function resolveClaudeMd(root, warnings) {
  const matches = fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.name.toLowerCase() === 'claude.md');
  for (const e of matches) {
    if (!e.isFile()) throw new AireError(`${e.name} exists but is not a regular file (directory or symlink).`);
  }
  const exact = matches.find((e) => e.name === 'CLAUDE.md');
  const others = matches.filter((e) => e.name !== 'CLAUDE.md').map((e) => e.name);
  if (exact) {
    for (const o of others) warnings.push(`Found ${o} next to CLAUDE.md; it was left untouched.`);
    return 'CLAUDE.md';
  }
  if (others.length > 1) {
    throw new AireError(`Found several differently-cased CLAUDE.md files (${others.join(', ')}). Keep one and re-run.`);
  }
  return others[0] || null;
}

function planSync({ targetDir, payload, command, force = false, now = new Date() }) {
  if (command !== 'init' && command !== 'update') throw new Error(`unknown command ${command}`);
  const warnings = [];

  // ── Target checks ────────────────────────────────────────────────────
  if (!lstatOrNull(targetDir)) throw new AireError(`Target directory does not exist: ${targetDir}`);
  const root = fs.realpathSync(targetDir);
  if (!fs.statSync(root).isDirectory()) throw new AireError(`Target is not a directory: ${targetDir}`);
  if (isFrameworkSourceRepo(root)) {
    throw new AireError('The target is the AIRE Annexus framework source repository itself. Run aire-annexus inside a project repository.');
  }
  const gitRoot = findGitRoot(root);
  if (!gitRoot) {
    warnings.push('The target is not inside a git repository. AIRE needs git (branches, commits, pull requests); run "git init" before you start a cycle.');
  } else if (path.resolve(gitRoot) !== path.resolve(root)) {
    if (!force) {
      throw new AireError(`The target is a sub-folder of the git repository at ${gitRoot}. AIRE expects CLAUDE.md and aire-workflow/ at the repository root. Re-run from ${gitRoot}, or pass --force to install here anyway.`);
    }
    warnings.push(`Installing into a sub-folder of the git repository at ${gitRoot} (--force).`);
  }

  for (const dir of ['aire-workflow', '.claude', '.claude/skills']) checkPathSafe(root, dir, 'dir');
  for (const s of [...payload.skills, ...RETIRED_SKILLS]) checkPathSafe(root, `.claude/skills/${s}`, 'dir');
  checkPathSafe(root, '.gitattributes', 'file');
  checkPathSafe(root, AIRE_VERSION_REL, 'file');
  if (payload.claudeHooks) checkPathSafe(root, SETTINGS_REL, 'file');

  // ── Install state ────────────────────────────────────────────────────
  const stampText = (() => {
    const b = readFileOrNull(toAbs(root, AIRE_VERSION_REL));
    return b ? b.toString('utf8') : null;
  })();
  const installedVersion = parseAireVersion(stampText);
  const installed = stampText !== null || Boolean(lstatOrNull(path.join(root, 'aire-workflow')));

  if (command === 'init' && installed) {
    throw new AireError(`AIRE Annexus${installedVersion ? ` v${installedVersion}` : ''} is already installed here. Run "aire-annexus update" instead.`);
  }
  if (command === 'update' && !installed) {
    throw new AireError('AIRE Annexus is not installed in this repository. Run "aire-annexus init" first.');
  }
  if (installedVersion && compareVersions(payload.frameworkVersion, installedVersion) < 0) {
    if (!force) {
      throw new AireError(`This repository has AIRE v${installedVersion}, newer than the v${payload.frameworkVersion} this aire-annexus carries. Update your AIRE-Annexus clone (git pull), or pass --force to downgrade.`);
    }
    warnings.push(`Downgrading AIRE v${installedVersion} to v${payload.frameworkVersion} (--force).`);
  }

  // ── Framework folders: add / update ──────────────────────────────────
  const ops = [];
  for (const [rel, { buf, hash }] of payload.tree) {
    checkPathSafe(root, rel, 'file');
    const cur = readFileOrNull(toAbs(root, rel));
    if (cur === null) ops.push({ type: 'write', kind: 'add', rel, buf });
    else if (normHash(cur) !== hash) ops.push({ type: 'write', kind: 'update', rel, buf }); // CRLF-only differences are not changes
  }

  // ── Framework folders: remove what the framework no longer ships ─────
  const payloadLower = new Set([...payload.tree.keys()].map((r) => r.toLowerCase()));
  const mirrorRoots = ['aire-workflow', ...payload.skills.map((s) => `.claude/skills/${s}`)];
  for (const base of mirrorRoots) {
    const { files, links } = walkFiles(toAbs(root, base));
    for (const f of files) {
      const rel = `${base}/${f}`;
      if (payload.tree.has(rel)) continue;
      if (CASE_INSENSITIVE_FS && payloadLower.has(rel.toLowerCase())) continue; // same file, different letter case
      ops.push({ type: 'delete', rel });
    }
    for (const l of links) warnings.push(`${base}/${l} is a symbolic link inside a framework folder; left untouched.`);
  }
  const retired = [];
  for (const s of RETIRED_SKILLS) {
    if (payload.skills.includes(s)) continue;
    const base = `.claude/skills/${s}`;
    if (!lstatOrNull(toAbs(root, base))) continue;
    retired.push(s);
    const { files, links } = walkFiles(toAbs(root, base));
    for (const f of files) ops.push({ type: 'delete', rel: `${base}/${f}` });
    for (const l of links) warnings.push(`${base}/${l} is a symbolic link; left untouched.`);
  }

  // ── The user's own skills (reported, never touched) ──────────────────
  const owned = new Set([...payload.skills, ...retired]);
  const skillsAbs = path.join(root, '.claude', 'skills');
  const userSkills = lstatOrNull(skillsAbs)
    ? fs.readdirSync(skillsAbs).filter((n) => !owned.has(n)).sort()
    : [];

  // ── CLAUDE.md ────────────────────────────────────────────────────────
  const sourceName = resolveClaudeMd(root, warnings);
  const claude = mergeClaudeMd(sourceName ? fs.readFileSync(path.join(root, sourceName)) : null, payload.claudeMdBody);
  const renameFrom = sourceName && sourceName !== 'CLAUDE.md' ? sourceName : null;
  if (renameFrom && gitRoot && CASE_INSENSITIVE_FS) {
    // With core.ignorecase git keeps tracking the old spelling, and Linux clones would still get it.
    warnings.push(`${renameFrom} was renamed to CLAUDE.md. On this file system git may keep tracking the old name; record the rename with: git rm --cached "${renameFrom}" && git add CLAUDE.md`);
  }
  if (claude.action === 'adopted-legacy') {
    warnings.push('CLAUDE.md held an older AIRE copy without the aire-annexus markers; it was replaced by the AIRE block. If it also had project notes, restore them from git (git diff CLAUDE.md) below the aire-annexus:END line.');
  }
  const claudeChanged = claude.action !== 'unchanged' || Boolean(renameFrom);

  // ── .gitattributes ───────────────────────────────────────────────────
  const ga = mergeGitattributes(readFileOrNull(toAbs(root, '.gitattributes')), payload.gitattributesBlock);

  // ── .claude/settings.json: the AIRE document-check hooks ────────────
  const settings = payload.claudeHooks
    ? mergeClaudeSettings(readFileOrNull(toAbs(root, SETTINGS_REL)), payload.claudeHooks)
    : { action: 'unchanged', hooksDisabled: false };
  if (settings.hooksDisabled) warnings.push(`${SETTINGS_REL} sets "disableAllHooks": true, so the AIRE document checks will not run.`);

  // ── Version stamp (rewritten only when something changed) ────────────
  const stampHead = [
    `AIRE Framework Version: ${payload.frameworkVersion}`,
    `Source: aire-annexus@${payload.packageVersion} (commit ${payload.sourceCommit}${payload.sourceDirty ? ', with uncommitted changes' : ''})`,
  ];
  const curHead = stampText ? stampText.replace(/\r\n/g, '\n').split('\n').slice(0, 2) : [];
  const contentChanged = ops.length > 0 || claudeChanged || ga.action !== 'unchanged' || settings.action !== 'unchanged';
  const stampChanged = contentChanged || curHead[0] !== stampHead[0] || curHead[1] !== stampHead[1];
  const stampBuf = Buffer.from(`${[...stampHead, `Distributed: ${now.toISOString().replace(/\.\d+Z$/, 'Z')}`].join('\n')}\n`, 'utf8');

  return {
    command,
    root,
    payload,
    warnings,
    ops,
    userSkills,
    retiredSkills: retired,
    claude: { ...claude, sourceName, renameFrom, changed: claudeChanged },
    gitattributes: ga,
    settings: { action: settings.action, content: settings.content, managed: Boolean(payload.claudeHooks) },
    stamp: { buf: stampBuf, changed: stampChanged, existed: stampText !== null },
    previousVersion: installedVersion,
    changed: contentChanged || stampChanged,
  };
}

function pruneEmptyDirs(root, rel) {
  const parts = rel.split('/');
  const stopAt = rel.startsWith('.claude/skills/') ? 2 : 1; // never remove .claude/skills or aire-workflow itself
  for (let n = parts.length - 1; n > stopAt; n--) {
    const dirAbs = toAbs(root, parts.slice(0, n).join('/'));
    const st = lstatOrNull(dirAbs);
    if (!st || !st.isDirectory() || fs.readdirSync(dirAbs).length > 0) return;
    fs.rmdirSync(dirAbs);
  }
}

function applyPlan(plan) {
  const { root } = plan;

  // 1. Remove files the framework no longer ships, and folders they leave empty.
  for (const op of plan.ops) {
    if (op.type !== 'delete') continue;
    fs.unlinkSync(toAbs(root, op.rel));
    pruneEmptyDirs(root, op.rel);
  }

  // 2. Write framework files.
  for (const op of plan.ops) {
    if (op.type === 'write') atomicWriteFile(toAbs(root, op.rel), op.buf);
  }

  // 3. CLAUDE.md (renaming claude.md -> CLAUDE.md when needed).
  if (plan.claude.changed) {
    const target = path.join(root, 'CLAUDE.md');
    if (plan.claude.renameFrom) {
      const tmp = path.join(root, `.CLAUDE.md.aire-annexus-${process.pid}.tmp`);
      fs.writeFileSync(tmp, plan.claude.content);
      fs.unlinkSync(path.join(root, plan.claude.renameFrom));
      fs.renameSync(tmp, target);
    } else {
      atomicWriteFile(target, plan.claude.content);
    }
  }

  // 4. .gitattributes and .claude/settings.json, then the version stamp last.
  if (plan.gitattributes.action !== 'unchanged') atomicWriteFile(path.join(root, '.gitattributes'), plan.gitattributes.content);
  if (plan.settings.action !== 'unchanged') atomicWriteFile(toAbs(root, SETTINGS_REL), plan.settings.content);
  if (plan.stamp.changed) atomicWriteFile(toAbs(root, AIRE_VERSION_REL), plan.stamp.buf);
}

module.exports = { planSync, applyPlan, AIRE_VERSION_REL, RETIRED_SKILLS, parseAireVersion };
