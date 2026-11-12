'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { mergeClaudeMd, mergeGitattributes, buildManagedGitattributes, CLAUDE_START, CLAUDE_END } = require('../lib/blocks');
const { FW_GITATTR, frameworkClaude } = require('./helpers');

const FW = frameworkClaude('1.0');
const b = (s) => Buffer.from(s, 'utf8');

test('CLAUDE.md: created when absent', () => {
  const r = mergeClaudeMd(null, FW);
  assert.equal(r.action, 'created');
  const s = r.content.toString();
  assert.ok(s.startsWith(`${CLAUDE_START}\n# PRIORITY`));
  assert.ok(s.endsWith(`${CLAUDE_END}\n`));
});

test('CLAUDE.md: empty / whitespace-only file is treated as absent', () => {
  for (const s of ['', '\n\n', '   \r\n']) assert.equal(mergeClaudeMd(b(s), FW).action, 'created');
});

test('CLAUDE.md: user content kept verbatim below the block (LF)', () => {
  const user = '# My project\n\nUse pnpm.\n  indented\n';
  const r = mergeClaudeMd(b(user), FW);
  assert.equal(r.action, 'prepended');
  const s = r.content.toString();
  assert.ok(s.startsWith(CLAUDE_START));
  assert.ok(s.endsWith(`${CLAUDE_END}\n\n${user}`));
});

test('CLAUDE.md: CRLF and BOM preserved', () => {
  const user = '\uFEFF# Mine\r\nline\r\n';
  const s = mergeClaudeMd(b(user), FW).content.toString();
  assert.ok(s.startsWith(`\uFEFF${CLAUDE_START}\r\n`));
  assert.ok(s.endsWith(`${CLAUDE_END}\r\n\r\n# Mine\r\nline\r\n`));
  assert.ok(!/[^\r]\n/.test(s), 'no bare LF in a CRLF file');
});

test('CLAUDE.md: file without trailing newline', () => {
  const s = mergeClaudeMd(b('# Mine\nlast line'), FW).content.toString();
  assert.ok(s.endsWith('\n\n# Mine\nlast line\n'));
});

test('CLAUDE.md: block replaced in place, content above and below kept', () => {
  const first = mergeClaudeMd(b('notes\n'), FW).content.toString();
  const moved = `top note\n${first}`;
  const r = mergeClaudeMd(b(moved), frameworkClaude('1.1'));
  assert.equal(r.action, 'updated');
  const s = r.content.toString();
  assert.ok(s.startsWith(`top note\n${CLAUDE_START}`));
  assert.ok(s.includes('Framework rules 1.1.'));
  assert.ok(!s.includes('Framework rules 1.0.'));
  assert.ok(s.endsWith(`${CLAUDE_END}\n\nnotes\n`));
});

test('CLAUDE.md: re-merge with same framework is unchanged', () => {
  const once = mergeClaudeMd(b('x\n'), FW).content;
  assert.equal(mergeClaudeMd(once, FW).action, 'unchanged');
});

test('CLAUDE.md: broken markers are refused', () => {
  assert.throws(() => mergeClaudeMd(b(`${CLAUDE_START}\nno end\n`), FW), /broken aire-annexus markers/);
  assert.throws(() => mergeClaudeMd(b(`${CLAUDE_END}\n${CLAUDE_START}\n`), FW), /end marker comes before/);
  assert.throws(() => mergeClaudeMd(b(`${CLAUDE_START}\n${CLAUDE_END}\n${CLAUDE_START}\n${CLAUDE_END}\n`), FW), /2 start/);
});

test('CLAUDE.md: unmarked AIRE copy is adopted, not duplicated', () => {
  assert.equal(mergeClaudeMd(b(FW), FW).action, 'adopted');
  assert.equal(mergeClaudeMd(b(FW.replace(/\n/g, '\r\n')), FW).action, 'adopted');
  const older = mergeClaudeMd(b(`${frameworkClaude('0.9')}\nmy notes\n`), FW);
  assert.equal(older.action, 'adopted-legacy');
  assert.equal(older.content.toString().split(CLAUDE_START).length, 2);
});

test('CLAUDE.md: UTF-16 and binary are refused', () => {
  assert.throws(() => mergeClaudeMd(Buffer.from([0xff, 0xfe, 0x23, 0x00]), FW), /UTF-16/);
  assert.throws(() => mergeClaudeMd(Buffer.from([0x23, 0x00, 0x41]), FW), /binary/);
});

test('gitattributes: framework lines outside its markers move inside the managed block', () => {
  const block = buildManagedGitattributes(FW_GITATTR);
  assert.equal(block[0], '# === AIRE — auto-managed (do not edit by hand) ===');
  assert.equal(block[block.length - 1], '# === end AIRE ===');
  assert.ok(block.includes('*.sh text eol=lf'));
  assert.ok(block.includes('runtime-artifacts/audit.md merge=union'));
});

test('gitattributes: created, appended, updated in place, unchanged', () => {
  const block = buildManagedGitattributes(FW_GITATTR);
  assert.equal(mergeGitattributes(null, block).action, 'created');

  const appended = mergeGitattributes(b('*.png binary\n\n\n'), block);
  assert.equal(appended.action, 'appended');
  assert.ok(appended.content.toString().startsWith('*.png binary\n\n# === AIRE'));

  const withUserAfter = `${appended.content.toString()}*.pdf binary\n`;
  const block2 = buildManagedGitattributes(FW_GITATTR.replace('merge=union', 'merge=union -diff'));
  const upd = mergeGitattributes(b(withUserAfter), block2);
  assert.equal(upd.action, 'updated');
  const s = upd.content.toString();
  assert.ok(s.startsWith('*.png binary\n'));
  assert.ok(s.endsWith('# === end AIRE ===\n*.pdf binary\n'));
  assert.ok(s.includes('merge=union -diff'));

  assert.equal(mergeGitattributes(b(s), block2).action, 'unchanged');
});

test('gitattributes: no trailing newline, CRLF preserved, broken markers refused', () => {
  const block = buildManagedGitattributes(FW_GITATTR);
  const s = mergeGitattributes(b('*.png binary\r\n*.jpg binary'), block).content.toString();
  assert.ok(s.startsWith('*.png binary\r\n*.jpg binary\r\n\r\n# === AIRE'));
  assert.ok(!/[^\r]\n/.test(s));
  assert.throws(() => mergeGitattributes(b('# === AIRE — auto-managed (do not edit by hand) ===\nfoo\n'), block), /broken AIRE markers/);
  // Lines that merely start like ours (AIRE v0.5's block) are not our markers.
  assert.equal(mergeGitattributes(b('# === AIRE SDLC Agentic Framework — auto-managed ===\nx\n# === end AIRE SDLC Agentic Framework ===\n'), block).action, 'appended');
});
