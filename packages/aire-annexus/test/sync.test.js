'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { makePayload, frameworkClaude, tmpRepo, write, read, exists, sync, snapshot, rm } = require('./helpers');
const { CLAUDE_START, CLAUDE_END } = require('../lib/blocks');
const { planSync, RETIRED_SKILLS } = require('../lib/sync');

const P1 = makePayload({ version: '1.0' });

test('fresh repo: init installs everything; update is a no-op; second init refused', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  sync(r, P1, 'init');
  assert.ok(read(r, 'CLAUDE.md').startsWith(CLAUDE_START));
  assert.equal(read(r, 'aire-workflow/common/a.md'), 'a v1.0\n');
  assert.equal(read(r, '.claude/skills/archive-epic/references/x.md'), 'ref\n');
  assert.ok(read(r, '.gitattributes').includes('*.sh text eol=lf'));
  assert.match(read(r, '.aire-version'), /^AIRE Framework Version: 1\.0\nSource: aire-annexus@1\.0\.0 \(commit abc123\)\nDistributed: /);
  assert.ok(!exists(r, '.aire-annexus'), 'no manifest or backup folder');
  assert.ok(!exists(r, '.gitignore'), '.gitignore is never touched');

  const before = snapshot(r);
  const again = sync(r, P1, 'update', { now: new Date('2027-01-01T00:00:00Z') });
  assert.equal(again.changed, false);
  assert.deepEqual(snapshot(r), before, 'a no-op update must not touch any file, not even the timestamp');

  assert.throws(() => sync(r, P1, 'init'), /already installed.*aire-annexus update/);
});

test('update on a repo that was never installed is refused', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'CLAUDE.md', 'mine\n');
  assert.throws(() => sync(r, P1, 'update'), /not installed.*aire-annexus init/);
  assert.equal(read(r, 'CLAUDE.md'), 'mine\n');
});

test('existing CLAUDE.md, user skills, .claude settings and .gitattributes entries are preserved', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'CLAUDE.md', '# Team rules\r\nAlways use pnpm.\r\n');
  write(r, '.claude/skills/my-skill/SKILL.md', 'mine\n');
  write(r, '.claude/skills/my-skill/notes/n.md', 'n\n');
  write(r, '.claude/settings.json', '{"x":1}\n');
  write(r, '.claude/agents/a.md', 'agent\n');
  write(r, '.gitattributes', '*.png binary\n');
  const plan = sync(r, P1, 'init');

  const claude = read(r, 'CLAUDE.md');
  assert.ok(claude.startsWith(`${CLAUDE_START}\r\n`));
  assert.ok(claude.endsWith(`${CLAUDE_END}\r\n\r\n# Team rules\r\nAlways use pnpm.\r\n`));
  assert.equal(read(r, '.claude/skills/my-skill/SKILL.md'), 'mine\n');
  assert.equal(read(r, '.claude/skills/my-skill/notes/n.md'), 'n\n');
  assert.equal(read(r, '.claude/settings.json'), '{"x":1}\n');
  assert.equal(read(r, '.claude/agents/a.md'), 'agent\n');
  assert.ok(read(r, '.gitattributes').startsWith('*.png binary\n\n# === AIRE'));
  assert.deepEqual(plan.userSkills, ['my-skill']);

  // More notes below the block and a new .gitattributes entry; an update keeps both.
  fs.appendFileSync(path.join(r, 'CLAUDE.md'), 'More notes.\r\n');
  fs.appendFileSync(path.join(r, '.gitattributes'), '*.pdf binary\n');
  sync(r, makePayload({ version: '1.1' }), 'update');
  const c2 = read(r, 'CLAUDE.md');
  assert.ok(c2.includes('Framework rules 1.1.') && !c2.includes('Framework rules 1.0.'));
  assert.ok(c2.endsWith('Always use pnpm.\r\nMore notes.\r\n'));
  assert.ok(read(r, '.gitattributes').startsWith('*.png binary\n'));
  assert.ok(read(r, '.gitattributes').endsWith('# === end AIRE ===\n*.pdf binary\n'));
  assert.equal(read(r, '.claude/skills/my-skill/SKILL.md'), 'mine\n');
  assert.equal(read(r, '.claude/skills/my-skill/notes/n.md'), 'n\n');
});

test('lowercase claude.md is merged into CLAUDE.md and the old name removed', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'claude.md', 'lower notes\n');
  const plan = sync(r, P1, 'init');
  assert.equal(plan.claude.renameFrom, 'claude.md');
  const names = fs.readdirSync(r).filter((n) => n.toLowerCase() === 'claude.md');
  assert.deepEqual(names, ['CLAUDE.md']);
  assert.ok(read(r, 'CLAUDE.md').endsWith(`${CLAUDE_END}\n\nlower notes\n`));
  if (process.platform === 'win32' || process.platform === 'darwin') {
    assert.ok(plan.warnings.some((w) => w.includes('git rm --cached "claude.md"')));
  }
});

test('AIRE skill folders and aire-workflow/ are exact mirrors of the framework', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, '.claude/skills/pr-review/SKILL.md', 'an older pr-review\n');
  write(r, '.claude/skills/pr-review/leftover.md', 'old file\n');
  sync(r, P1, 'init');
  assert.equal(read(r, '.claude/skills/pr-review/SKILL.md'), 'pr-review v1.0\n');
  assert.ok(!exists(r, '.claude/skills/pr-review/leftover.md'));

  write(r, 'aire-workflow/common/a.md', 'locally edited\n');
  write(r, 'aire-workflow/stray.md', 'not a framework file\n');
  sync(r, P1, 'update');
  assert.equal(read(r, 'aire-workflow/common/a.md'), 'a v1.0\n');
  assert.ok(!exists(r, 'aire-workflow/stray.md'));
});

test('the Novus automation skill and extension are mirrored: added, changed and removed on update', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  const ext = 'aire-workflow/extensions/testing/novus-automation';
  const withNovus = (v, tools) => makePayload({
    version: v,
    tree: {
      'aire-workflow/common/a.md': `a v${v}\n`,
      [`${ext}/novus-automation.md`]: `rules v${v}\n`,
      [`${ext}/novus-automation.opt-in.md`]: 'opt-in\n',
      ...(tools ? { [`${ext}/novus-tools.cjs`]: 'tools\n' } : {}),
      '.claude/skills/novus-automate/SKILL.md': `skill v${v}\n`,
    },
  });
  sync(r, makePayload({ version: '1.0' }), 'init');
  assert.ok(!exists(r, '.claude/skills/novus-automate/SKILL.md'));
  sync(r, withNovus('1.1', true), 'update');
  assert.equal(read(r, '.claude/skills/novus-automate/SKILL.md'), 'skill v1.1\n');
  assert.equal(read(r, `${ext}/novus-automation.md`), 'rules v1.1\n');
  assert.ok(exists(r, `${ext}/novus-tools.cjs`));
  write(r, `${ext}/novus-automation.md`, 'locally edited\n');
  sync(r, withNovus('1.2', false), 'update');
  assert.equal(read(r, `${ext}/novus-automation.md`), 'rules v1.2\n', 'a local edit is replaced by the framework copy');
  assert.equal(read(r, '.claude/skills/novus-automate/SKILL.md'), 'skill v1.2\n');
  assert.ok(!exists(r, `${ext}/novus-tools.cjs`), 'a file the framework stopped shipping is removed');
});

test('update: added, changed and removed framework files; emptied folders pruned', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  sync(r, P1, 'init');
  const P2 = makePayload({
    version: '1.1',
    tree: {
      'aire-workflow/common/a.md': 'a v1.1\n',
      'aire-workflow/new/c.md': 'c\n',
      '.claude/skills/pr-review/SKILL.md': 'pr-review v1.1\n',
      '.claude/skills/archive-epic/SKILL.md': 'archive\n',
    },
  });
  sync(r, P2, 'update');
  assert.equal(read(r, 'aire-workflow/common/a.md'), 'a v1.1\n');
  assert.equal(read(r, 'aire-workflow/new/c.md'), 'c\n');
  assert.ok(!exists(r, 'aire-workflow/common/b.md'));
  assert.ok(!exists(r, 'aire-workflow/extra'), 'emptied folder pruned');
  assert.ok(!exists(r, '.claude/skills/archive-epic/references'), 'emptied folder inside a skill pruned');
  assert.ok(exists(r, '.claude/skills/archive-epic/SKILL.md'));
  assert.match(read(r, '.aire-version'), /^AIRE Framework Version: 1\.1\n/);
});

test('a retired AIRE skill (RETIRED_SKILLS) is removed; a skill the framework never had is not', (t) => {
  const r = tmpRepo();
  t.after(() => { rm(r); RETIRED_SKILLS.length = 0; });
  sync(r, P1, 'init');
  write(r, '.claude/skills/old-aire-skill/SKILL.md', 'retired\n');
  write(r, '.claude/skills/old-aire-skill/refs/r.md', 'r\n');
  write(r, '.claude/skills/team-skill/SKILL.md', 'team\n');
  RETIRED_SKILLS.push('old-aire-skill');
  const plan = sync(r, makePayload({ version: '1.1' }), 'update');
  assert.deepEqual(plan.retiredSkills, ['old-aire-skill']);
  assert.ok(!exists(r, '.claude/skills/old-aire-skill'));
  assert.equal(read(r, '.claude/skills/team-skill/SKILL.md'), 'team\n');
  assert.ok(exists(r, '.claude/skills'));
});

test('edits inside the managed CLAUDE.md block are replaced; content outside it is kept', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'CLAUDE.md', 'notes\n');
  sync(r, P1, 'init');
  write(r, 'CLAUDE.md', `above\n${read(r, 'CLAUDE.md').replace('Framework rules 1.0.', 'HACKED')}`);
  sync(r, makePayload({ version: '1.1' }), 'update');
  const s = read(r, 'CLAUDE.md');
  assert.ok(!s.includes('HACKED'));
  assert.ok(s.startsWith(`above\n${CLAUDE_START}`));
  assert.ok(s.endsWith('notes\n'));
});

test('repo installed by the distribution pull request is taken over by update', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'CLAUDE.md', frameworkClaude('1.0'));
  write(r, '.aire-version', 'AIRE Framework Version: 1.0\nSource: org/AIRE-Annexus@abc\nDistributed: 2026-10-01T00:00:00Z\n');
  write(r, 'aire-workflow/common/a.md', 'a v1.0\n');
  write(r, 'aire-workflow/old-leftover.md', 'stale\n');
  write(r, '.gitattributes', '# === AIRE — auto-managed (do not edit by hand) ===\nruntime-artifacts/audit.md merge=union\n# === end AIRE ===\n');
  assert.throws(() => sync(r, P1, 'init'), /already installed/);
  const plan = sync(r, P1, 'update');
  assert.equal(plan.claude.action, 'adopted');
  assert.equal(read(r, 'CLAUDE.md').split(CLAUDE_START).length, 2, 'not duplicated');
  assert.ok(!exists(r, 'aire-workflow/old-leftover.md'));
  assert.equal(read(r, '.gitattributes').match(/# === AIRE /g).length, 1);
});

test('an older unmarked AIRE CLAUDE.md is replaced by the block, with a warning', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'CLAUDE.md', `${frameworkClaude('0.9')}\nproject notes\n`);
  const plan = sync(r, P1, 'init');
  assert.equal(plan.claude.action, 'adopted-legacy');
  assert.ok(plan.warnings.some((w) => /restore them from git/.test(w)));
  assert.ok(!read(r, 'CLAUDE.md').includes('0.9'));
});

test('an AIRE v0.5 .gitattributes block is not mistaken for ours and is left as it is', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  const v05 = [
    '*.png binary',
    '# === AIRE SDLC Agentic Framework — auto-managed (do not edit by hand) ===',
    "# Generated by 'aire init' / 'aire update'.",
    'docs/status.md merge=union',
    '# === end AIRE SDLC Agentic Framework ===',
    '',
  ].join('\n');
  write(r, '.gitattributes', v05);
  sync(r, P1, 'init');
  const s = read(r, '.gitattributes');
  assert.ok(s.startsWith(v05), 'v0.5 block untouched');
  assert.ok(s.includes('# === AIRE — auto-managed (do not edit by hand) ==='));
  sync(r, makePayload({ version: '1.1', gitattributes: '# === AIRE — auto-managed (do not edit by hand) ===\nnew rule\n# === end AIRE ===\n' }), 'update');
  const s2 = read(r, '.gitattributes');
  assert.ok(s2.startsWith(v05));
  assert.ok(s2.includes('new rule'));
});

test('refusals write nothing: broken markers, file-in-place-of-folder', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'CLAUDE.md', `${CLAUDE_START}\nno end marker\n`);
  write(r, '.claude/skills/mine/SKILL.md', 'x\n');
  const before = snapshot(r);
  assert.throws(() => sync(r, P1, 'init'), /broken aire-annexus markers/);
  assert.deepEqual(snapshot(r), before);

  const r2 = tmpRepo();
  t.after(() => rm(r2));
  write(r2, '.claude', 'i am a file\n');
  assert.throws(() => sync(r2, P1, 'init'), /\.claude exists but is not a directory/);
  assert.equal(read(r2, '.claude'), 'i am a file\n');
  assert.ok(!exists(r2, 'CLAUDE.md'));
});

test('symlinked framework folder is refused', (t) => {
  const r = tmpRepo();
  const elsewhere = tmpRepo({ git: false });
  t.after(() => { rm(r); rm(elsewhere); });
  try {
    fs.symlinkSync(elsewhere, path.join(r, '.claude'), 'junction');
  } catch (e) {
    t.skip(`cannot create symlinks here (${e.code})`);
    return;
  }
  assert.throws(() => sync(r, P1, 'init'), /symbolic link/);
  assert.deepEqual(fs.readdirSync(elsewhere), []);
});

test('downgrade is refused unless --force', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  sync(r, makePayload({ version: '1.2' }), 'init');
  assert.throws(() => sync(r, P1, 'update'), /newer than the v1\.0/);
  const plan = sync(r, P1, 'update', { force: true });
  assert.ok(plan.warnings.some((w) => /Downgrading/.test(w)));
  assert.equal(read(r, 'aire-workflow/common/a.md'), 'a v1.0\n');
});

test('git sub-folder refused unless --force; non-git folder only warns', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  fs.mkdirSync(path.join(r, 'sub'));
  assert.throws(() => sync(path.join(r, 'sub'), P1, 'init'), /sub-folder of the git repository/);
  assert.ok(sync(path.join(r, 'sub'), P1, 'init', { force: true }).warnings.some((w) => /sub-folder/.test(w)));

  const ng = tmpRepo({ git: false });
  t.after(() => rm(ng));
  const plan = sync(ng, P1, 'init');
  assert.ok(plan.warnings.some((w) => /not inside a git repository/.test(w)));
  assert.ok(exists(ng, 'CLAUDE.md'));
});

test('dry run writes nothing', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'CLAUDE.md', 'mine\n');
  const before = snapshot(r);
  const plan = sync(r, P1, 'init', { dryRun: true });
  assert.equal(plan.changed, true);
  assert.deepEqual(snapshot(r), before);
});

test('CRLF checkout of installed files (core.autocrlf) is not rewritten', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  sync(r, P1, 'init');
  for (const rel of ['aire-workflow/common/a.md', '.claude/skills/pr-review/SKILL.md', '.aire-version']) {
    write(r, rel, read(r, rel).replace(/\n/g, '\r\n'));
  }
  assert.equal(sync(r, P1, 'update').changed, false);
});

test('an interrupted init is finished by update', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'aire-workflow/common/a.md', 'a v1.0\n'); // crash after the first file
  assert.throws(() => sync(r, P1, 'init'), /already installed/);
  sync(r, P1, 'update');
  assert.equal(read(r, '.claude/skills/pr-review/SKILL.md'), 'pr-review v1.0\n');
  assert.ok(read(r, 'CLAUDE.md').startsWith(CLAUDE_START));
  assert.equal(sync(r, P1, 'update').changed, false);
});

test('target that is the framework source repo is refused', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, 'packages/aire-annexus/package.json', JSON.stringify({ name: 'aire-annexus' }));
  assert.throws(() => planSync({ targetDir: r, payload: P1, command: 'init' }), /framework source repository/);
});

test('missing target directory is refused', () => {
  assert.throws(() => planSync({ targetDir: path.join(__dirname, 'does-not-exist'), payload: P1, command: 'init' }), /does not exist/);
});
