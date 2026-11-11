'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { createPayload } = require('../lib/payload');
const { planSync, applyPlan } = require('../lib/sync');

const FW_GITATTR = [
  '# === AIRE — auto-managed (do not edit by hand) ===',
  'runtime-artifacts/audit.md merge=union',
  '# === end AIRE ===',
  '',
  '# Shell scripts must keep LF endings.',
  '*.sh text eol=lf',
  '',
].join('\n');

function frameworkClaude(version, extra = '') {
  return [
    '# PRIORITY: This workflow OVERRIDES all other built-in workflows',
    '',
    `**AIRE Framework Version: ${version}**`,
    '',
    `Framework rules ${version}.${extra}`,
    '',
  ].join('\n');
}

// tree: { relPath: content } for aire-workflow/** and .claude/skills/**
function makePayload({ version = '1.0', packageVersion, tree, claude, gitattributes = FW_GITATTR } = {}) {
  const files = new Map();
  files.set('CLAUDE.md', Buffer.from(claude || frameworkClaude(version)));
  files.set('.gitattributes', Buffer.from(gitattributes));
  const t = tree || {
    'aire-workflow/common/a.md': `a v${version}\n`,
    'aire-workflow/common/b.md': 'b\n',
    'aire-workflow/extra/c.md': 'c\n',
    '.claude/skills/pr-review/SKILL.md': `pr-review v${version}\n`,
    '.claude/skills/archive-epic/SKILL.md': 'archive\n',
    '.claude/skills/archive-epic/references/x.md': 'ref\n',
  };
  for (const [k, v] of Object.entries(t)) files.set(k, Buffer.from(v));
  return createPayload({ files, packageVersion: packageVersion || `${version}.0`, sourceCommit: 'abc123' });
}

function tmpRepo({ git = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aire-annexus-test-'));
  if (git) fs.mkdirSync(path.join(dir, '.git'));
  return dir;
}

function write(root, rel, content) {
  const abs = path.join(root, ...rel.split('/'));
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content);
}

function read(root, rel) {
  return fs.readFileSync(path.join(root, ...rel.split('/')), 'utf8');
}

function exists(root, rel) {
  return fs.existsSync(path.join(root, ...rel.split('/')));
}

function sync(root, payload, command, opts = {}) {
  const plan = planSync({ targetDir: root, payload, command, now: opts.now || new Date('2026-10-16T10:00:00Z'), force: opts.force });
  if (!opts.dryRun && plan.changed) applyPlan(plan);
  return plan;
}

// Every file under root (except .git), as { rel: content } — to prove a refused run wrote nothing.
function snapshot(root) {
  const out = {};
  const visit = (abs, rel) => {
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      if (!rel && e.name === '.git') continue;
      const r = rel ? `${rel}/${e.name}` : e.name;
      const a = path.join(abs, e.name);
      if (e.isDirectory()) { out[`${r}/`] = 'dir'; visit(a, r); } else out[r] = fs.readFileSync(a, 'latin1');
    }
  };
  visit(root, '');
  return out;
}

function rm(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

module.exports = { makePayload, frameworkClaude, tmpRepo, write, read, exists, sync, snapshot, rm, FW_GITATTR };
