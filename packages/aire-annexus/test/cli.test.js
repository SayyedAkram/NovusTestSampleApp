'use strict';

// End to end: builds the REAL framework payload from this repo, then drives the
// aire-annexus binary as a user would.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { tmpRepo, write, read, exists, rm, snapshot } = require('./helpers');
const { CLAUDE_START, CLAUDE_END } = require('../lib/blocks');
const { normHash } = require('../lib/fsutil');

// Files aire-annexus merges into the user's own copy instead of copying them.
const MERGED = new Set(['CLAUDE.md', '.gitattributes', '.claude/settings.json']);
const hasAireHooks = (r) => read(r, '.claude/settings.json').includes('aire-workflow/hooks/check-docs.cjs');

const PKG_DIR = path.join(__dirname, '..');
const BIN = path.join(PKG_DIR, 'bin', 'aire-annexus.js');
const payloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aire-annexus-payload-'));

test.before(() => {
  const r = spawnSync(process.execPath, [path.join(PKG_DIR, 'scripts', 'build-payload.js'), '--out', payloadDir], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
test.after(() => rm(payloadDir));

function cli(args, cwd) {
  return spawnSync(process.execPath, [BIN, ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, AIRE_ANNEXUS_PAYLOAD_DIR: payloadDir },
  });
}

test('help, version and usage errors', () => {
  const h = cli(['--help'], os.tmpdir());
  assert.equal(h.status, 0);
  assert.match(h.stdout, /aire-annexus init/);
  const v = cli(['--version'], os.tmpdir());
  assert.equal(v.status, 0);
  assert.match(v.stdout, /AIRE Annexus framework v\d+(\.\d+)*/);
  assert.equal(cli([], os.tmpdir()).status, 2);
  assert.equal(cli(['install'], os.tmpdir()).status, 2);
  assert.equal(cli(['init', '--bogus'], os.tmpdir()).status, 2);
  assert.equal(cli(['init', '--dir'], os.tmpdir()).status, 2);
  assert.equal(cli(['init', 'extra'], os.tmpdir()).status, 2);
});

test('init installs every payload file byte-for-byte; update is then a no-op', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'CLAUDE.md', '# Existing project instructions\n');
  write(r, '.claude/skills/team-skill/SKILL.md', 'team\n');
  write(r, '.gitattributes', '*.png binary\n');

  const res = cli(['init'], r);
  assert.equal(res.status, 0, res.stderr + res.stdout);
  assert.match(res.stdout, /AIRE block added at the top/);

  const meta = JSON.parse(fs.readFileSync(path.join(payloadDir, 'payload.json'), 'utf8'));
  for (const [rel, hash] of Object.entries(meta.files)) {
    if (MERGED.has(rel)) continue;
    assert.equal(normHash(fs.readFileSync(path.join(r, ...rel.split('/')))), hash, rel);
  }
  assert.ok(hasAireHooks(r), '.claude/settings.json carries the AIRE hooks');
  const claude = read(r, 'CLAUDE.md');
  assert.ok(claude.startsWith(`${CLAUDE_START}\n# PRIORITY`));
  assert.ok(claude.endsWith(`${CLAUDE_END}\n\n# Existing project instructions\n`));
  assert.match(claude, new RegExp(`\\*\\*AIRE Framework Version: ${meta.frameworkVersion.replace('.', '\\.')}\\*\\*`));
  const ga = read(r, '.gitattributes');
  assert.ok(ga.startsWith('*.png binary\n'));
  assert.ok(/# === AIRE [\s\S]*runtime-artifacts\/audit\.md merge=union[\s\S]*# === end AIRE ===\n$/.test(ga));
  assert.equal(read(r, '.claude/skills/team-skill/SKILL.md'), 'team\n');
  assert.ok(exists(r, 'aire-workflow/workflows/dev-implement.md'));

  const before = snapshot(r);
  const up = cli(['update'], r);
  assert.equal(up.status, 0);
  assert.match(up.stdout, /Already up to date/);
  assert.deepEqual(snapshot(r), before);

  const again = cli(['init'], r);
  assert.equal(again.status, 1);
  assert.match(again.stderr, /already installed/);
});

test('init installs the Novus automation skill, agent and extension from the real payload', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  const res = cli(['init'], r);
  assert.equal(res.status, 0, res.stderr + res.stdout);
  const meta = JSON.parse(fs.readFileSync(path.join(payloadDir, 'payload.json'), 'utf8'));
  const novus = [
    '.claude/skills/novus-automate/SKILL.md',
    'aire-workflow/agents/novus-automate-agent.md',
    'aire-workflow/extensions/testing/novus-automation/novus-automation.md',
    'aire-workflow/extensions/testing/novus-automation/novus-syntax-reference.md',
    'aire-workflow/extensions/testing/novus-automation/novus-tools.cjs',
  ];
  for (const rel of novus) {
    assert.ok(meta.files[rel], `${rel} is in the payload`);
    assert.equal(normHash(fs.readFileSync(path.join(r, ...rel.split('/')))), meta.files[rel], rel);
  }
  assert.ok(!meta.files['aire-workflow/extensions/testing/novus-automation/novus-automation.opt-in.md'], 'Novus has no opt-in file: it is always available');
  for (const rel of Object.keys(meta.files)) {
    assert.ok(!rel.startsWith('framework-tests/') && !rel.startsWith('docs/'), `${rel}: tests and design docs are never shipped`);
  }
  const tools = spawnSync(process.execPath, [path.join(r, 'aire-workflow', 'extensions', 'testing', 'novus-automation', 'novus-tools.cjs'), 'url-scan', r], { encoding: 'utf8' });
  assert.equal(tools.status, 0, 'the shipped novus-tools.cjs runs from the installed copy');
});

test('init and update print the proprietary banner with the live framework version', (t) => {
  const { bannerLines, WIDTH } = require('../lib/banner');
  for (const l of bannerLines('1.0').filter(Boolean)) assert.equal([...l].length, WIDTH + 2, `box line width: ${l}`);
  const r = tmpRepo();
  t.after(() => rm(r));
  const meta = JSON.parse(fs.readFileSync(path.join(payloadDir, 'payload.json'), 'utf8'));
  for (const cmd of ['init', 'update']) {
    const res = cli([cmd], r);
    assert.equal(res.status, 0, res.stderr);
    assert.ok(res.stdout.includes(`AIRE Annexus V${meta.frameworkVersion}`), cmd);
    assert.ok(res.stdout.includes('PROPERTY OF 3PILLAR GLOBAL, INC. - CONFIDENTIAL & PROPRIETARY'), cmd);
    assert.ok(res.stdout.indexOf('PROPRIETARY') < res.stdout.indexOf(`aire-annexus ${cmd} -`), 'banner comes first');
  }
});

test('--dir and --dry-run', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  const res = cli(['init', '--dry-run', `--dir=${r}`], os.tmpdir());
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /dry run/);
  assert.deepEqual(fs.readdirSync(r), ['.git']);
  const real = cli(['init', '--dir', r], os.tmpdir());
  assert.equal(real.status, 0, real.stderr);
  assert.ok(exists(r, 'aire-workflow'));
});

test('a refusal exits 1 and says nothing was changed', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  const res = cli(['update'], r);
  assert.equal(res.status, 1);
  assert.match(res.stderr, /not installed/);
  assert.match(res.stderr, /Nothing was changed/);
});

test('a payload built for another package version is refused', (t) => {
  const stale = fs.mkdtempSync(path.join(os.tmpdir(), 'aire-annexus-stale-'));
  const r = tmpRepo();
  t.after(() => { rm(stale); rm(r); });
  fs.cpSync(payloadDir, stale, { recursive: true });
  const metaPath = path.join(stale, 'payload.json');
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  meta.packageVersion = '0.0.1';
  fs.writeFileSync(metaPath, JSON.stringify(meta));
  const res = spawnSync(process.execPath, [BIN, 'init'], { cwd: r, encoding: 'utf8', env: { ...process.env, AIRE_ANNEXUS_PAYLOAD_DIR: stale } });
  assert.equal(res.status, 1);
  assert.match(res.stderr, /built for aire-annexus 0\.0\.1/);
  assert.deepEqual(fs.readdirSync(r), ['.git']);
});

test('run from the git clone (npm link): framework read live from the clone, no build needed', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  const env = { ...process.env };
  delete env.AIRE_ANNEXUS_PAYLOAD_DIR;
  const res = spawnSync(process.execPath, [BIN, 'init'], { cwd: r, encoding: 'utf8', env });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /Framework source: git clone at /);
  const repoRoot = path.resolve(PKG_DIR, '..', '..');
  const { collectSourceFiles } = require('../lib/source');
  for (const [rel, buf] of collectSourceFiles(repoRoot)) {
    if (MERGED.has(rel)) continue;
    assert.equal(normHash(fs.readFileSync(path.join(r, ...rel.split('/')))), normHash(buf), rel);
  }
  assert.ok(hasAireHooks(r), '.claude/settings.json carries the AIRE hooks');
});

test('an installed copy (node_modules, or no scripts/) is never mistaken for a clone', (t) => {
  const { findSourceRepo } = require('../lib/source');
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'aire-annexus-detect-'));
  t.after(() => rm(base));
  // A project that has AIRE installed and aire-annexus in node_modules.
  write(base, 'CLAUDE.md', '**AIRE Framework Version: 1.0**\n');
  write(base, '.gitattributes', '\n');
  write(base, 'aire-workflow/a.md', 'a\n');
  write(base, '.claude/skills/s/SKILL.md', 's\n');
  write(base, 'node_modules/aire-annexus/scripts/build-payload.js', '');
  assert.equal(findSourceRepo(path.join(base, 'node_modules', 'aire-annexus')), null);
  write(base, 'packages/aire-annexus/package.json', '{}');
  assert.equal(findSourceRepo(path.join(base, 'packages', 'aire-annexus')), null, 'no scripts/ => not a clone');
  write(base, 'packages/aire-annexus/scripts/build-payload.js', '');
  assert.equal(findSourceRepo(path.join(base, 'packages', 'aire-annexus')), path.resolve(base));
  assert.equal(findSourceRepo(PKG_DIR), path.resolve(PKG_DIR, '..', '..'));
});

test('missing payload gives a clear error', () => {
  const res = spawnSync(process.execPath, [BIN, 'init'], {
    cwd: os.tmpdir(), encoding: 'utf8', env: { ...process.env, AIRE_ANNEXUS_PAYLOAD_DIR: path.join(os.tmpdir(), 'no-such-payload') },
  });
  assert.equal(res.status, 1);
  assert.match(res.stderr, /payload not found.*npm link/);
});
