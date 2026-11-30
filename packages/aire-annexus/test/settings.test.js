'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { mergeClaudeSettings, parseFrameworkHooks, isAireHandler } = require('../lib/settings');
const { makePayload, tmpRepo, write, read, sync, snapshot, rm } = require('./helpers');

const REPO = path.resolve(__dirname, '..', '..', '..');
const HOOKS_TEXT = fs.readFileSync(path.join(REPO, '.claude', 'settings.json'), 'utf8');
const HOOKS = parseFrameworkHooks(HOOKS_TEXT);
const merge = (text) => mergeClaudeSettings(text === null ? null : Buffer.from(text, 'utf8'), HOOKS);
const json = (res) => JSON.parse(res.content.toString('utf8').replace(/^\uFEFF/, ''));
const aireCount = (settings) => Object.values(settings.hooks || {}).flat().flatMap((g) => g.hooks || []).filter(isAireHandler).length;
const handlers = Object.values(HOOKS).flat().flatMap((g) => g.hooks).length;

test('the framework hook block: every handler runs the checker in exec form; PreToolUse fails closed', () => {
  assert.deepEqual(Object.keys(HOOKS), ['PreToolUse', 'PostToolUse', 'Stop', 'SessionStart']);
  for (const g of Object.values(HOOKS).flat()) {
    for (const h of g.hooks) {
      assert.equal(h.command, 'node');
      assert.deepEqual(h.args, ['${CLAUDE_PROJECT_DIR}/aire-workflow/hooks/check-docs.cjs', 'hook']);
    }
  }
  assert.equal(HOOKS.PreToolUse[0].matcher, 'Write|Edit');
  assert.equal(HOOKS.PreToolUse[0].hooks[0].onFailure, 'block');
  assert.equal(HOOKS.PostToolUse[0].matcher, 'Write|Edit|Bash');
});

test('no settings file: created with the AIRE hooks only', () => {
  const res = merge(null);
  assert.equal(res.action, 'created');
  assert.deepEqual(json(res), { hooks: HOOKS });
});

test('the user\'s keys, events and handlers are kept, in place; a re-run changes nothing', () => {
  const mine = {
    permissions: { allow: ['Bash(npm test)'] },
    hooks: {
      PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: './guard.sh' }] }],
      Notification: [{ hooks: [{ type: 'command', command: './notify.sh' }] }],
    },
    model: 'opus',
  };
  const res = merge(`${JSON.stringify(mine, null, 4)}\n`);
  assert.equal(res.action, 'added');
  const s = json(res);
  assert.deepEqual(Object.keys(s), ['permissions', 'hooks', 'model'], 'key order kept');
  assert.deepEqual(s.permissions, mine.permissions);
  assert.deepEqual(s.hooks.Notification, mine.hooks.Notification);
  assert.deepEqual(s.hooks.PreToolUse[0], mine.hooks.PreToolUse[0], 'the user\'s handler stays first');
  assert.deepEqual(s.hooks.PreToolUse[1], HOOKS.PreToolUse[0]);
  assert.equal(aireCount(s), handlers);
  assert.match(res.content.toString('utf8'), /^\{\n {4}"permissions"/, 'four-space indentation kept');

  const again = mergeClaudeSettings(res.content, HOOKS);
  assert.equal(again.action, 'unchanged');
  assert.ok(again.content.equals(res.content));
});

test('an event the user added after installing keeps its place; a re-run is unchanged', () => {
  const installed = json(merge(null));
  installed.hooks.UserPromptSubmit = [{ hooks: [{ type: 'command', command: './mine.sh' }] }];
  const text = `${JSON.stringify(installed, null, 2)}\n`;
  const res = merge(text);
  assert.equal(res.action, 'unchanged');
  assert.deepEqual(Object.keys(json(res).hooks), ['PreToolUse', 'PostToolUse', 'Stop', 'SessionStart', 'UserPromptSubmit']);
});

test('an older AIRE handler is replaced, also inside a group it shares with a user handler', () => {
  const old = { type: 'command', command: 'node aire-workflow/hooks/check-docs.js hook --old' };
  const res = merge(JSON.stringify({
    hooks: {
      PreToolUse: [{ matcher: 'Write|Edit', hooks: [{ type: 'command', command: './mine.sh' }, old] }],
      Stop: [{ hooks: [old] }],
    },
  }));
  assert.equal(res.action, 'updated');
  const s = json(res);
  const text = JSON.stringify(s);
  assert.ok(!text.includes('--old'));
  assert.deepEqual(s.hooks.PreToolUse[0], { matcher: 'Write|Edit', hooks: [{ type: 'command', command: './mine.sh' }] });
  assert.deepEqual(s.hooks.Stop, HOOKS.Stop, 'a group left with no handler is dropped');
  assert.equal(aireCount(s), handlers);
});

test('CRLF line endings and a UTF-8 BOM are kept', () => {
  const res = merge('\uFEFF{\r\n  "model": "opus"\r\n}\r\n');
  const text = res.content.toString('utf8');
  assert.ok(text.startsWith('\uFEFF{\r\n'));
  assert.ok(!/[^\r]\n/.test(text), 'no bare LF');
});

test('refusals: invalid JSON, a non-object, a non-object "hooks", an array where an AIRE event goes', () => {
  assert.throws(() => merge('{ "hooks": '), /not valid JSON.*does not rewrite/);
  assert.throws(() => merge('[]'), /not a JSON object/);
  assert.throws(() => merge('{ "hooks": [] }'), /"hooks" is not an object/);
  assert.throws(() => merge('{ "hooks": { "Stop": {} } }'), /hooks\.Stop is not an array/);
});

test('"disableAllHooks": true is reported', () => {
  assert.equal(merge('{ "disableAllHooks": true }').hooksDisabled, true);
  assert.equal(merge('{}').hooksDisabled, false);
});

test('the framework\'s .claude/settings.json is rejected at build time unless it is AIRE hooks only', () => {
  assert.throws(() => parseFrameworkHooks(JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: './x.sh' }] }] } })), /must run aire-workflow\/hooks\/check-docs\.cjs/);
  assert.throws(() => parseFrameworkHooks('{}'), /non-empty "hooks"/);
  assert.throws(() => parseFrameworkHooks(JSON.stringify({ permissions: { allow: [] }, hooks: HOOKS })), /may hold only "hooks" \(found permissions\)/);
});

test('a clone\'s .claude/settings.json is read as a framework file, not a skill', () => {
  const { collectSourceFiles } = require('../lib/source');
  const files = collectSourceFiles(REPO);
  assert.ok(files.has('.claude/settings.json'));
  assert.ok(![...files.keys()].some((r) => r === '.claude/settings.local.json'), 'the maintainer\'s local settings never ship');
});

// ── through planSync/applyPlan ─────────────────────────────────────────

const withHooks = (version) => makePayload({
  version,
  tree: {
    'aire-workflow/common/a.md': `a v${version}\n`,
    '.claude/settings.json': HOOKS_TEXT,
    '.claude/skills/pr-review/SKILL.md': 'pr-review\n',
  },
});

test('init merges the hooks into an existing settings file; update is then a no-op', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, '.claude/settings.json', '{\n  "permissions": { "deny": ["Read(./.env)"] }\n}\n');
  const plan = sync(r, withHooks('1.0'), 'init');
  assert.equal(plan.settings.action, 'added');
  const s = JSON.parse(read(r, '.claude/settings.json'));
  assert.deepEqual(s.permissions, { deny: ['Read(./.env)'] });
  assert.equal(aireCount(s), handlers);

  const before = snapshot(r);
  const again = sync(r, withHooks('1.0'), 'update');
  assert.equal(again.changed, false);
  assert.deepEqual(snapshot(r), before);
});

test('a settings file that is not valid JSON refuses the run and writes nothing', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, '.claude/settings.json', '{ broken');
  const before = snapshot(r);
  assert.throws(() => sync(r, withHooks('1.0'), 'init'), /\.claude\/settings\.json is not valid JSON/);
  assert.deepEqual(snapshot(r), before);
});

test('a framework without the hook block leaves .claude/settings.json alone', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, '.claude/settings.json', '{"x":1}\n');
  const plan = sync(r, makePayload({ version: '1.0' }), 'init');
  assert.equal(plan.settings.managed, false);
  assert.equal(read(r, '.claude/settings.json'), '{"x":1}\n');
});

test('disableAllHooks in the settings file produces a warning', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, '.claude/settings.json', '{ "disableAllHooks": true }\n');
  const plan = sync(r, withHooks('1.0'), 'init');
  assert.ok(plan.warnings.some((w) => /disableAllHooks/.test(w)));
});

test('the distribution script writes what the CLI writes', (t) => {
  const r = tmpRepo();
  t.after(() => rm(r));
  write(r, '.claude/settings.json', '{\n  "model": "opus"\n}\n');
  const script = path.join(__dirname, '..', 'scripts', 'merge-claude-settings.js');
  const out = spawnSync(process.execPath, [script, REPO, r], { encoding: 'utf8' });
  assert.equal(out.status, 0, out.stderr);
  assert.match(out.stdout, /\.claude\/settings\.json: added/);
  assert.equal(read(r, '.claude/settings.json'), merge('{\n  "model": "opus"\n}\n').content.toString('utf8'));
  const again = spawnSync(process.execPath, [script, REPO, r], { encoding: 'utf8' });
  assert.match(again.stdout, /unchanged/);

  write(r, '.claude/settings.json', 'nope');
  const bad = spawnSync(process.execPath, [script, REPO, r], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.equal(read(r, '.claude/settings.json'), 'nope');
});
