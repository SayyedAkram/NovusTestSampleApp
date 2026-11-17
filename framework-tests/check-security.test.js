#!/usr/bin/env node
'use strict';

// Tests for aire-workflow/hooks/check-security.cjs (the Security Baseline check) and its wiring into
// the Claude Code hooks of check-docs.cjs. Not distributed (it lives outside aire-workflow/).
// Run: node --test framework-tests/check-security.test.js
//
// Token-shaped strings below are assembled at runtime so that no scanner mistakes this file for a leak.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, execFileSync } = require('child_process');

const REPO = path.resolve(__dirname, '..');
const HOOK = path.join(REPO, 'aire-workflow', 'hooks', 'check-docs.cjs');
const CLI = path.join(REPO, 'aire-workflow', 'hooks', 'check-security.cjs');
const sec = require(CLI);

const AWS_KEY = 'AKIA' + 'Q7Z2M4N8P1R5T3V6';
const STATE = '# aire State Tracking\n\n## Project Information\n- **Project Type**: Greenfield\n';
const ARCH_REL = 'spec/plans/architecture.md';
const REQS_REL = 'spec/plans/requirements.md';
const REQS = '# Requirements\n- REQ-NF-04: The catalogue API is public and read-only.\n- ~~REQ-NF-09: Partners call the API from any origin.~~\n';
const ARCH = (rows) => `# Architecture — catalogue\n\n## 10. Explicitly Out of Scope\nNone.\n\n## 11. Security Decisions\n| Rule | Applies to | Decision | Source |\n|---|---|---|---|\n${rows}${rows ? '\n' : ''}`;
const CORS_ROW = '| access/cors-any-origin | src/public/** | Public, read-only catalogue API: no cookies, no auth | REQ-NF-04 |';

// ------------------------------------------------------------------ helpers

const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const write = (root, rel, text) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), text); };
const abs = (root, rel) => path.join(root, rel);

// An AIRE workspace in a fresh git repository with `files` committed.
function workspace(files = {}, { sub = '' } = {}) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'aire-sec-'));
  const root = path.join(repo, sub);
  write(root, 'runtime-artifacts/aire-state.md', STATE);
  for (const [rel, text] of Object.entries(files)) write(root, rel, text);
  git(repo, 'init', '-q', '-b', 'main');
  git(repo, 'config', 'user.email', 't@example.com'); git(repo, 'config', 'user.name', 't');
  git(repo, 'config', 'core.autocrlf', 'false');
  git(repo, 'add', '-A'); git(repo, 'commit', '-qm', 'base');
  return root;
}

// A story being built: the epic branch (main, named in ## Branching) holds the approved design with no
// Security Decision; story/1.1-catalogue is cut from it, so the branch name carries the story key.
function storyWorkspace() {
  const root = workspace({
    'runtime-artifacts/aire-state.md': `${STATE}\n## Branching\n- Base Branch: main\n- Epic Branch: main\n`,
    [ARCH_REL]: ARCH(''), [REQS_REL]: REQS,
  });
  git(root, 'checkout', '-q', '-b', 'story/1.1-catalogue');
  return root;
}

// A hook call as Claude Code makes it. Returns what the model is told: deny / feedback / block.
function hook(root, ev) {
  const r = spawnSync(process.execPath, [HOOK, 'hook'], { cwd: root, encoding: 'utf8', input: JSON.stringify({ session_id: 's', cwd: root, ...ev }) });
  if (r.status === 2) return { code: 2, kind: 'feedback', text: r.stderr };
  let j = null;
  try { j = r.stdout ? JSON.parse(r.stdout) : null; } catch (_) { j = undefined; }
  const h = (j && j.hookSpecificOutput) || {};
  const kind = !j ? null : h.permissionDecision === 'deny' ? 'deny' : j.decision === 'block' ? 'block' : 'other';
  return { code: r.status, kind, text: h.permissionDecisionReason || (j && j.reason) || '', out: r.stdout, err: r.stderr };
}
const preWrite = (root, rel, content) => hook(root, { hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: abs(root, rel), content } });
const preEdit = (root, rel, o, n) => hook(root, { hook_event_name: 'PreToolUse', tool_name: 'Edit', tool_input: { file_path: abs(root, rel), old_string: o, new_string: n } });
const postWrite = (root, rel) => hook(root, { hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: abs(root, rel) } });
const postEdit = (root, rel, o, n) => hook(root, { hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: abs(root, rel), old_string: o, new_string: n } });
const stop = (root, active = false) => hook(root, { hook_event_name: 'Stop', stop_hook_active: active });
const silent = (r) => r.code === 0 && r.kind === null;
// The security part of a hook message (document problems may precede it).
const securityText = (r) => (/AIRE security check[\s\S]*/.exec(r.text || '') || [''])[0];

// Write the file as the Edit tool would, then run PostToolUse for that edit.
function edit(root, rel, o, n) {
  const t = fs.readFileSync(abs(root, rel), 'utf8');
  assert.ok(t.includes(o), `fixture: ${o} not in ${rel}`);
  fs.writeFileSync(abs(root, rel), t.replace(o, n));
  return postEdit(root, rel, o, n);
}

// ------------------------------------------------------------------ the rules

test('selftest: every rule finds each of its bad examples and none of its good ones, in every language it covers', () => {
  assert.deepEqual(sec.selftest(), []);
  const r = spawnSync(process.execPath, [CLI, 'selftest'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout);
});

test('every rule names a SECURITY-NN rule of the baseline and an OWASP Top 10:2025 category', () => {
  const baseline = fs.readFileSync(path.join(REPO, 'aire-workflow/extensions/security/baseline/security-baseline.md'), 'utf8');
  const out = spawnSync(process.execPath, [CLI, 'rules'], { encoding: 'utf8' }).stdout.trim().split('\n');
  assert.equal(out.length, sec.RULES.length);
  for (const line of out) {
    const [, id, rule, owasp] = /^(\S+)\s+(SECURITY-\d\d)\s+(A\d\d:2025)/.exec(line) || [];
    assert.ok(id, line);
    assert.ok(baseline.includes(`## Rule ${rule}:`), `${id}: ${rule} is not a rule in security-baseline.md`);
    assert.ok(/^A(?:0[1-9]|10):2025$/.test(owasp), line);
  }
});

test('which files are scanned: project code, tests, IaC and CI; never AIRE documents, test plans, dependencies or generated files', () => {
  for (const rel of ['src/app.ts', 'tests/unit/a.test.py', 'tests/api/a.test.js', 'Dockerfile', 'deploy/api.Containerfile', 'infra/main.tf', '.github/workflows/ci.yml', 'k8s/deploy.yaml', '.env', '.env.production', 'Makefile', 'README.md', 'apps/web/src/x.vue']) {
    assert.ok(sec.isScanned(rel), rel);
  }
  for (const rel of ['spec/plans/architecture.md', 'reports/eval-evidence/x.json', 'runtime-artifacts/audit.md', 'aire-workflow/hooks/check-docs.cjs', 'aire-archives/epic/x/src/a.js',
    'test-plans/4800-portal/4821-login/test-plan.md', '.aire-docs/spec/plans/x.md', 'framework-tests/check-security.test.js', 'node_modules/x/index.js', 'package-lock.json', 'public/app.min.js', 'src/logo.png', '.claude/settings.json']) {
    assert.ok(!sec.isScanned(rel), rel);
  }
});

test('only added lines count: a line kept, moved or repeated as often as before is not new', () => {
  assert.deepEqual([...sec.newLines('a\nb\nc', 'c\na\nb\nd')], [4]);
  assert.deepEqual([...sec.newLines('x\nx', 'x\nx\nx')], [3]);
  assert.deepEqual([...sec.newLines(null, 'a\nb')], [1, 2]);
  assert.deepEqual([...sec.newLines('a\r\nb\r\n', 'a\nb\nz\n')], [3]);
});

test('an Edit is undone in memory to find the lines it added (CRLF files and replace_all included)', () => {
  assert.equal(sec.textBeforeEdit('a\nNEW\nc', 'b', 'NEW', false), 'a\nb\nc');
  assert.equal(sec.textBeforeEdit('a\r\nNEW\r\nc', 'b', 'NEW', false), 'a\r\nb\r\nc');
  assert.equal(sec.textBeforeEdit('a\r\nX\r\nY\r\nc', 'b', 'X\nY', false), 'a\nb\nc', 'an LF new_string still found in a CRLF file');
  assert.equal(sec.textBeforeEdit('N N', 'o', 'N', true), 'o o');
  assert.equal(sec.textBeforeEdit('abc', 'x', '', false), null, 'a deletion cannot be undone: the caller compares with HEAD');
  assert.equal(sec.textBeforeEdit('abc', 'x', 'zzz', false), null);
});

test('git diff -U0 hunks give the added line numbers; a pure deletion adds none', () => {
  const diff = [
    'diff --git a/src/a.js b/src/a.js', '--- a/src/a.js', '+++ b/src/a.js', '@@ -3,0 +4,2 @@', '+x', '+y', '@@ -10 +12 @@', '-old', '+new',
    'diff --git a/src/b.js b/src/b.js', '--- a/src/b.js', '+++ b/src/b.js', '@@ -5,2 +4,0 @@', '-gone', '-gone',
    'diff --git a/src/c.js b/src/c.js', 'new file mode 100644', '--- /dev/null', '+++ b/src/c.js', '@@ -0,0 +1,2 @@', '+1', '+2',
  ].join('\n');
  const m = sec.parseAddedLines(diff);
  assert.deepEqual([...m.get('src/a.js')], [4, 5, 12]);
  assert.deepEqual([...m.get('src/b.js')], []);
  assert.deepEqual([...m.get('src/c.js')], [1, 2]);
});

test('string contents are blanked for "is this identifier used here" checks; interpolated code is kept', () => {
  assert.equal(sec.codeOnly('log("Password reset", id)', 'js').includes('Password'), false);
  assert.match(sec.codeOnly('log(`token=${token}`)', 'js'), /\btoken\b/);
  assert.match(sec.codeOnly('logger.info(f"t={refresh_token}")', 'py'), /refresh_token/);
  assert.match(sec.codeOnly('puts "x #{secret}"', 'rb'), /secret/);
  assert.equal(sec.codeOnly('x = hash(a)  # password', 'py').includes('password'), false);
  assert.equal(sec.codeOnly('a(b) // token', 'js').includes('token'), false);
});

test('comment lines are skipped, except by the secret rules', () => {
  const found = (rel, text) => sec.scanText(rel, text).map((f) => f.rule.id);
  assert.deepEqual(found('src/a.py', '# never: requests.get(url, verify=False)'), []);
  assert.deepEqual(found('src/a.js', '// const h = crypto.createHash("md5")'), []);
  assert.deepEqual(found('src/a.js', `// key: ${AWS_KEY}`), ['secret/cloud-or-service-token']);
});

test('a line that is a recognised secret format is not reported twice (as a generic credential as well)', () => {
  const token = 'ghp_' + 'A1b2'.repeat(9);
  const line = `const githubToken = '${token}';`;
  assert.deepEqual(sec.scanText('src/a.js', line).map((f) => f.rule.id).sort(), ['secret/cloud-or-service-token', 'secret/hardcoded-credential'], 'fixture: both rules match');
  const out = sec.review([{ rel: 'src/a.js', text: line, isNew: () => true }], () => null);
  assert.equal(out.length, 1);
  assert.match(out[0], /secret\/cloud-or-service-token/);
  assert.ok(!out[0].includes(token), 'the secret itself is never echoed back');
});

test('a finding names its baseline rule, OWASP 2025 category and rule id, and the fix once per rule', () => {
  const out = sec.review([{ rel: 'src/a.js', text: 'crypto.createHash("md5");\ncrypto.createHash("sha1");', isNew: () => true }], () => null);
  assert.equal(out.length, 2);
  assert.match(out[0], /^src\/a\.js:1 \[SECURITY-16 \| A04:2025 Cryptographic Failures \| rule crypto\/weak-hash\].*Fix: Use SHA-256/);
  assert.match(out[1], /^src\/a\.js:2 .*\(fix as above for crypto\/weak-hash\)$/);
});

test('Security Decisions: a row skips only its rule on only its paths, and only when its Source resolves; bad rows are reported', () => {
  const text = 'app.use(cors());\nconst h = crypto.createHash("md5");';
  const docs = { [REQS_REL]: REQS, [ARCH_REL]: ARCH(''), 'spec/plans/nfr.md': '# NFR\n' };
  const run = (rows) => sec.review([{ rel: 'src/public/api.js', text, isNew: () => true }], (rel) => docs[rel] ?? null, { architecture: () => (rows === null ? null : ARCH(rows)) });
  const ids = (out) => out.map((o) => (/rule ([\w/-]+)\]/.exec(o) || [])[1]).filter(Boolean);
  const row = (rule, applies, source, decision = 'Public, read-only catalogue API') => `| ${rule} | ${applies} | ${decision} | ${source} |`;

  assert.deepEqual(ids(run(null)), ['access/cors-any-origin', 'crypto/weak-hash'], 'no architecture.md: everything is enforced');
  assert.deepEqual(ids(run('')), ['access/cors-any-origin', 'crypto/weak-hash'], 'an empty table');
  assert.deepEqual(ids(run(row('access/cors-any-origin', 'src/public/**', 'REQ-NF-04'))), ['crypto/weak-hash'], 'sourced from a requirement');
  assert.deepEqual(ids(run(row('access/cors-any-origin', '`src/public/**`', 'nfr.md (Public API)'))), ['crypto/weak-hash'], 'sourced from a design document');
  assert.deepEqual(ids(run(row('access/cors-any-origin', 'src/admin/**', 'REQ-NF-04'))), ['access/cors-any-origin', 'crypto/weak-hash'], 'other paths stay enforced');
  assert.deepEqual(ids(run('| <rule id> | <path or glob> | <why> | <REQ-ID> |')), ['access/cors-any-origin', 'crypto/weak-hash'], 'the template placeholder');

  const bad = (rows, msg) => {
    const out = run(rows);
    assert.deepEqual(ids(out), ['access/cors-any-origin', 'crypto/weak-hash'], msg.source);
    assert.ok(out.some((o) => msg.test(o)), `${msg.source}\n${out.join('\n')}`);
  };
  bad(row('access/cors-any-origin', 'src/public/**', 'REQ-NF-09'), /Source cites no live REQ-ID/); // struck through in requirements.md
  bad(row('access/cors-any-origin', 'src/public/**', 'REQ-NF-77'), /Source cites no live REQ-ID/);
  bad(row('access/cors-any-origin', 'src/public/**', 'architecture.md'), /Source cites no live REQ-ID/); // never itself
  bad(row('access/cors-any-origin', 'src/public/**', 'REQ-NF-04', ''), /ignored: no Decision/);
  bad(row('cors', 'src/public/**', 'REQ-NF-04'), /ignored: no rule "cors"/);
});

// ------------------------------------------------------------------ the hooks

test('PreToolUse: a write that adds a secret is refused, without echoing the secret', () => {
  const root = workspace();
  const r = preWrite(root, 'src/config.js', `export const awsKeyId = '${AWS_KEY}';\n`);
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /AIRE security check: blocked — this write would put a secret/);
  assert.match(r.text, /src\/config\.js:1 \[SECURITY-12 \| A07:2025/);
  assert.ok(!r.text.includes(AWS_KEY));
});

test('PreToolUse: other findings do not block the write itself (they come back right after it)', () => {
  const root = workspace();
  assert.ok(silent(preWrite(root, 'src/a.js', 'const h = crypto.createHash("md5");\n')));
});

test('PreToolUse: an Edit that keeps a secret already in the file is not refused for it (only added lines count)', () => {
  const root = workspace({ 'src/legacy.js': `const k = '${AWS_KEY}';\nconst a = 1;\n` });
  assert.ok(silent(preEdit(root, 'src/legacy.js', 'const a = 1;', 'const a = 2;')));
  assert.equal(preEdit(root, 'src/legacy.js', 'const a = 1;', `const b = '${AWS_KEY}';`).kind, 'deny');
});

test('PreToolUse: on a story branch, Section 11 of architecture.md cannot be changed; the rest of it, and the design stages, can', () => {
  const root = storyWorkspace();
  const LOCKED = /Section 11 \(Security Decisions\) is part of the approved design/;
  const addRow = preEdit(root, ARCH_REL, '|---|---|---|---|\n', `|---|---|---|---|\n| access/cors-any-origin | src/** | needed | REQ-NF-04 |\n`);
  assert.equal(addRow.kind, 'deny');
  assert.match(addRow.text, LOCKED);
  assert.ok(!LOCKED.test(preEdit(root, ARCH_REL, 'None.', 'Nothing yet.').text || ''), 'another section');
  git(root, 'checkout', '-q', 'main');
  assert.ok(!LOCKED.test(preEdit(root, ARCH_REL, '|---|---|---|---|\n', '|---|---|---|---|\n| x | y | z | w |\n').text || ''), 'the epic branch: the design is being written');
});

test('PostToolUse: code a Write adds that breaks the baseline goes back to the model (exit 2, stderr)', () => {
  const root = workspace();
  write(root, 'src/db.ts', 'export const find = (id) => db.query(`SELECT * FROM users WHERE id = ${id}`);\n');
  const r = postWrite(root, 'src/db.ts');
  assert.equal(r.code, 2);
  assert.match(r.text, /^AIRE security check: code added in this session breaks the AIRE Security Baseline/);
  assert.match(r.text, /src\/db\.ts:1 \[SECURITY-05 \| A05:2025 Injection \| rule injection\/sql-string-building\]/);
  assert.match(r.text, /A rule is skipped only where the approved design says it does not apply/);
});

test('PostToolUse: brownfield lines already in HEAD are never reported; an Edit is judged on what it adds', () => {
  const root = workspace({ 'src/legacy.py': 'import hashlib\nh = hashlib.md5(b).hexdigest()\nx = 1\n' });
  assert.ok(silent(edit(root, 'src/legacy.py', 'x = 1', 'x = 2')), 'unrelated edit to a file with old debt');
  write(root, 'src/legacy.py', 'import hashlib\nh = hashlib.md5(b).hexdigest()\nx = 2\ny = 3\n');
  assert.ok(silent(postWrite(root, 'src/legacy.py')), 'a Write is compared with HEAD');
  const r = edit(root, 'src/legacy.py', 'y = 3', 'r = requests.get(u, verify=False)');
  assert.equal(r.code, 2);
  assert.match(r.text, /src\/legacy\.py:4 .*crypto\/tls-verification-disabled/);
  assert.ok(!/legacy\.py:2/.test(r.text));
  // The finding above is still in the file (uncommitted). The next, unrelated Edit is judged on its own
  // lines; the open finding is the Stop hook's to repeat.
  assert.ok(silent(edit(root, 'src/legacy.py', 'x = 2', 'x = 3')));
});

test('PostToolUse: project tests are held to every rule too; AIRE documents are not scanned', () => {
  const root = workspace();
  write(root, 'tests/unit/api.test.js', 'try { await save(); } catch (e) {}\n');
  assert.match(postWrite(root, 'tests/unit/api.test.js').text, /errors\/swallowed-exception/);
  write(root, 'spec/plans/notes.md', 'Use verify=False only in examples.\n');
  assert.ok(!/AIRE security check/.test(postWrite(root, 'spec/plans/notes.md').text || ''));
});

test('Stop: code added outside Write/Edit (a shell command) is caught; once per turn; nothing after commit', () => {
  const root = workspace({ 'src/app.py': 'x = 1\n' });
  fs.appendFileSync(abs(root, 'src/app.py'), 'subprocess.run(f"tar -xf {name}", shell=True)\n');
  write(root, 'Dockerfile', 'FROM node\nCOPY . .\nCMD ["node", "server.js"]\n');
  const r = stop(root);
  assert.equal(r.kind, 'block');
  assert.match(r.text, /src\/app\.py:2 .*injection\/os-command/);
  assert.match(r.text, /Dockerfile:1 .*container\/unpinned-image/);
  assert.match(r.text, /Dockerfile:1-3 .*container\/runs-as-root/);
  assert.ok(silent(stop(root, true)), 'stop_hook_active: never twice in a row');
  git(root, 'add', '-A'); git(root, 'commit', '-qm', 'x');
  assert.ok(silent(stop(root)));
});

test('Stop: a Security Decision of the design skips its rule there; without one the rule is enforced', () => {
  const decided = workspace({ [ARCH_REL]: ARCH(CORS_ROW), [REQS_REL]: REQS });
  write(decided, 'src/public/api.js', 'app.use(cors());\n');
  assert.equal(securityText(stop(decided)), '');
  write(decided, 'src/admin/api.js', 'app.use(cors());\n');
  assert.match(securityText(stop(decided)), /src\/admin\/api\.js:1 .*access\/cors-any-origin/);

  const undecided = workspace({ [ARCH_REL]: ARCH(''), [REQS_REL]: REQS });
  write(undecided, 'src/public/api.js', 'app.use(cors());\n');
  assert.match(securityText(stop(undecided)), /src\/public\/api\.js:1 .*access\/cors-any-origin/);
});

test('Stop: while a story is built, decisions come from the epic branch — a decision the story adds itself never counts', () => {
  const root = storyWorkspace();
  // The story branch commits its own decision (as a shell command could), then adds the code.
  write(root, ARCH_REL, ARCH(CORS_ROW));
  git(root, 'commit', '-qam', 'story adds a decision');
  write(root, 'src/public/api.js', 'app.use(cors());\n');
  assert.match(securityText(stop(root)), /src\/public\/api\.js:1 .*access\/cors-any-origin/);
  // The design on the epic branch records it (e.g. after a change request): now it counts.
  git(root, 'checkout', '-q', 'main');
  write(root, ARCH_REL, ARCH(CORS_ROW));
  git(root, 'commit', '-qam', 'CR-1: public catalogue API');
  git(root, 'checkout', '-q', 'story/1.1-catalogue');
  assert.equal(securityText(stop(root)), '');
});

test('Stop: only lines added since HEAD count, also in a workspace in a sub-folder of the repository', () => {
  for (const sub of ['', 'app']) {
    const root = workspace({ 'src/a.js': 'el.innerHTML = legacy.body;\n' }, { sub });
    fs.appendFileSync(abs(root, 'src/a.js'), 'el.innerHTML = comment.body;\n');
    const r = stop(root);
    assert.equal(r.kind, 'block', sub);
    assert.match(r.text, /src\/a\.js:2 .*injection\/html-sink/, sub);
    assert.ok(!/src\/a\.js:1 /.test(r.text), `${sub}: the committed line is not this change's`);
  }
});

test('Stop: a repository with no commit yet treats every line as added', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'aire-sec-'));
  write(repo, 'runtime-artifacts/aire-state.md', STATE);
  git(repo, 'init', '-q', '-b', 'main');
  write(repo, 'src/a.js', 'const t = Math.random().toString(36); const resetToken = t;\n');
  assert.match(stop(repo).text, /crypto\/insecure-random/);
});

test('outside an AIRE workspace the security check is silent, like the document check', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aire-sec-none-'));
  git(dir, 'init', '-q');
  assert.ok(silent(preWrite(dir, 'src/a.js', `const k = '${AWS_KEY}';`)));
  write(dir, 'src/a.js', 'eval(x);\n');
  assert.ok(silent(postWrite(dir, 'src/a.js')));
  assert.ok(silent(stop(dir)));
});

test('a long report fits Claude Code\'s 10,000-character hook output and says how to see the rest', () => {
  const root = workspace();
  write(root, 'src/many.js', Array.from({ length: 120 }, (_, i) => `const h${i} = crypto.createHash("md5").update(String(${i})).digest("hex");`).join('\n'));
  const r = stop(root);
  assert.equal(r.kind, 'block');
  assert.ok(r.out.length < 10000, `${r.out.length} chars`);
  assert.match(r.text, /\.\.\.and \d+ more; run: node aire-workflow\/hooks\/check-security\.cjs scan/);

  // Document and security problems together, each at full length, still fit.
  const { reasons, docSection, securitySection } = require(HOOK);
  const long = (tag) => Array.from({ length: 40 }, (_, i) => `${tag} ${i} ${'x'.repeat(600)}`);
  const text = reasons(docSection('documents:', long('doc')), securitySection('code:', long('sec')));
  assert.ok(text.length <= 9500, `${text.length} chars`);
  assert.match(text, /^AIRE document check: documents:[\s\S]*\n\nAIRE security check: code:/);
  assert.match(text, /\.\.\.and \d+ more; run: node aire-workflow\/hooks\/check-docs\.cjs status/);
  assert.equal(reasons(docSection('none', []), securitySection('none', [])), null);
});

test('command line: scan reports added lines (exit 1) or nothing (exit 0); --all also judges old lines', () => {
  const root = workspace({ 'src/old.js': 'eval(code);\n' });
  const cli = (...a) => spawnSync(process.execPath, [CLI, ...a], { cwd: root, encoding: 'utf8' });
  assert.equal(cli('scan').status, 0);
  const all = cli('scan', '--all', 'src/old.js');
  assert.equal(all.status, 1);
  assert.match(all.stdout, /src\/old\.js:1 .*injection\/code-evaluation/);
  write(root, 'src/new.js', 'el.innerHTML = msg;\n');
  const changed = cli('scan');
  assert.equal(changed.status, 1);
  assert.match(changed.stdout, /src\/new\.js:1/);
});

test('speed: the security check adds little to a hook call on a 3,000-line file', () => {
  const root = workspace();
  const body = Array.from({ length: 3000 }, (_, i) => `export function f${i}(a, b) { return db.find({ id: a, name: b, n: ${i} }); }`).join('\n');
  write(root, 'src/big.js', body);
  const N = 3;
  let t0 = Date.now();
  for (let i = 0; i < N; i++) spawnSync(process.execPath, ['-e', '']);
  const bare = (Date.now() - t0) / N;
  t0 = Date.now();
  for (let i = 0; i < N; i++) postWrite(root, 'src/big.js');
  const ms = (Date.now() - t0) / N;
  assert.ok(ms - bare < 500, `PostToolUse ${ms.toFixed(0)} ms = node ${bare.toFixed(0)} ms + checks ${(ms - bare).toFixed(0)} ms`);
});
