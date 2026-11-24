'use strict';
// Tests for aire-workflow/extensions/testing/novus-automation/novus-tools.cjs.
// Run: node --test framework-tests/novus-tools.test.js

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const tools = require('../aire-workflow/extensions/testing/novus-automation/novus-tools.cjs');

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'novus-tools-'));
}

// ---------------------------------------------------------------------------------------------------
// Hashing

const PLAN = [
  '# E2E test steps',
  '',
  '### TC-E2E-01 — Submit the form',
  '',
  '| Field | Value |',
  '',
  '**Steps**',
  '1. Open the page',
  '',
  '### TC-E2E-02 — Second case',
  'body two',
  '## Coverage',
  'tail',
].join('\n');

test('hash-case: stable across CRLF/LF, trailing spaces and blank-line runs', () => {
  const dir = tmpDir();
  const a = path.join(dir, 'a.md');
  const b = path.join(dir, 'b.md');
  fs.writeFileSync(a, PLAN);
  fs.writeFileSync(b, PLAN.replace(/\n/g, '\r\n').replace('1. Open the page', '1. Open the page   \r\n\r\n\r\n'));
  assert.strictEqual(tools.hashCase(a, 'TC-E2E-01').hash, tools.hashCase(b, 'TC-E2E-01').hash);
});

test('hash-case: a case ends at the next ### or ## heading', () => {
  assert.match(tools.normalise(tools.caseText(PLAN, 'TC-E2E-01')), /Open the page$/);
  assert.doesNotMatch(tools.caseText(PLAN, 'TC-E2E-01'), /TC-E2E-02/);
  assert.strictEqual(tools.caseText(PLAN, 'TC-E2E-02'), '### TC-E2E-02 — Second case\nbody two');
});

test('hash-case: a TC-ID prefix does not match a longer ID; a missing case is an error', () => {
  const plan = '### TC-E2E-010 — other\nx\n### TC-E2E-01 — mine\ny';
  assert.strictEqual(tools.caseText(plan, 'TC-E2E-01'), '### TC-E2E-01 — mine\ny');
  const dir = tmpDir();
  fs.writeFileSync(path.join(dir, 'p.md'), PLAN);
  assert.strictEqual(tools.hashCase(path.join(dir, 'p.md'), 'TC-E2E-99').ok, false);
});

test('hash-case: a content change changes the hash', () => {
  const dir = tmpDir();
  const a = path.join(dir, 'a.md');
  fs.writeFileSync(a, PLAN);
  const h1 = tools.hashCase(a, 'TC-E2E-01').hash;
  fs.writeFileSync(a, PLAN.replace('Open the page', 'Open the items page'));
  assert.notStrictEqual(tools.hashCase(a, 'TC-E2E-01').hash, h1);
});

const JAVA = `package x;
public class T {
    // a comment with { an unbalanced brace
    @Test
    public void tcOne() {
        step("text with } and { braces");
        char c = '{';
        String block = """
            text block with } brace
            """;
        /* block comment } */
        if (true) { actor.attemptsTo(a()); }
    }

    public void other() throws Exception {
        tcOne();
    }
}
`;

test('hash-body: braces inside strings, char literals, text blocks and comments are skipped', () => {
  const body = tools.methodBody(JAVA, 'tcOne');
  assert.ok(body.includes('if (true) { actor.attemptsTo(a()); }'));
  assert.ok(!body.includes('public void other'));
});

test('hash-body: a call site is not mistaken for the declaration; throws clauses are allowed', () => {
  const body = tools.methodBody(JAVA, 'other');
  assert.strictEqual(body.trim(), 'tcOne();');
});

test('hash-body: stable across whitespace-only changes, sensitive to code changes', () => {
  const dir = tmpDir();
  const f = path.join(dir, 'T.java');
  fs.writeFileSync(f, JAVA);
  const h1 = tools.hashBody(f, 'tcOne').hash;
  fs.writeFileSync(f, JAVA.replace(/\n/g, '\r\n').replace('step("text', '\n\n\n        step("text'));
  assert.strictEqual(tools.hashBody(f, 'tcOne').hash, h1);
  fs.writeFileSync(f, JAVA.replace('a()', 'b()'));
  assert.notStrictEqual(tools.hashBody(f, 'tcOne').hash, h1);
  assert.strictEqual(tools.hashBody(f, 'missing').ok, false);
});

// ---------------------------------------------------------------------------------------------------
// Do-not-use and annotations

test('doNotUsePatterns: the reference table yields exactly the six patterns', () => {
  const p = tools.doNotUsePatterns();
  assert.strictEqual(p.length, 6);
  assert.ok(p.includes('\\bsoftly\\b'));
  assert.ok(p.includes('Launch\\.app\\('));
});

test('checkDoNotUse: each pattern is flagged; comments are ignored', () => {
  const p = tools.doNotUsePatterns();
  const bad = [
    'actor.wantsTo(Verify.uiElement(X).describedAs("x").isVisible());',
    'softly.verify("x");',
    'actor.wantsTo(Verify.page().title().contains("x"));',
    'Launch.app(on(u));',
    'urlService.getAppUrl();',
    'Type.text("a").on(X).ifDisplayed();',
  ];
  for (const line of bad) {
    assert.strictEqual(tools.checkDoNotUse(`class A { void m() { ${line} } }`, p).length, 1, line);
  }
  assert.strictEqual(tools.checkDoNotUse('class A { // softly is never used\n }', p).length, 0);
  assert.strictEqual(tools.checkDoNotUse('class A { void m() { Verify.uiElement(X).isNotVisible(); } }', p).length, 0);
});

test('checkAnnotations: a @Test without all three Novus annotations is flagged', () => {
  const ok = '@MetaData(author = "a", testCaseId = "1", category = "c")\n@Description("d")\n@Outcome("o")\n@Test\npublic void t() {}';
  const missing = '@MetaData(author = "a", testCaseId = "1", category = "c")\n@Test\npublic void t() {}';
  const after = '@Test\n@Description("d")\n@Outcome("o")\n@MetaData(author = "a", testCaseId = "1", category = "c")\npublic void t() {}';
  assert.strictEqual(tools.checkAnnotations(ok).length, 0);
  assert.deepStrictEqual(tools.checkAnnotations(missing)[0].missing, ['Description', 'Outcome']);
  assert.strictEqual(tools.checkAnnotations(after).length, 0);
  assert.strictEqual(tools.checkAnnotations('// @Test in a comment\nclass A {}').length, 0);
});

// ---------------------------------------------------------------------------------------------------
// URL literals

test('urlProblem: URLs, IPv4 and host names are flagged; emails, dotted ids and versions are not', () => {
  assert.strictEqual(tools.urlProblem('https://dev.example.com/x'), 'url');
  assert.strictEqual(tools.urlProblem('http://localhost:3000'), 'url');
  assert.strictEqual(tools.urlProblem('10.0.0.5'), 'ipv4');
  assert.strictEqual(tools.urlProblem('dev.example.com'), 'host');
  assert.strictEqual(tools.urlProblem('api.app.io:8443/v1'), 'host');
  assert.strictEqual(tools.urlProblem('shop.example.de'), 'host');
  assert.strictEqual(tools.urlProblem('qa+123@example.com'), null);
  assert.strictEqual(tools.urlProblem('item.name'), null);
  assert.strictEqual(tools.urlProblem('1.0.0'), null);
  assert.strictEqual(tools.urlProblem('[data-testid=\'item-name\']'), null);
  assert.strictEqual(tools.urlProblem('Item saved'), null);
});

test('checkUrlsJava: string literals are scanned; package, import and comments are not', () => {
  const src = 'package com.tpg.automation.app;\nimport com.tpg.actions.Launch;\n// see https://example.com\nclass A { String u = "https://dev.example.com"; String e = "qa@example.com"; }';
  const f = tools.checkUrlsJava(src);
  assert.strictEqual(f.length, 1);
  assert.strictEqual(f[0].line, 4);
});

test('checkUrlsProperties: values are scanned; comments, placeholders and aut.allowedHosts are exempt', () => {
  const src = '# https://comment.example.com\naut.baseUrl=${AUT_BASE_URL:}\naut.allowedHosts=dev.example.com\nemailable.report.name=Shop E2E\naut.other=https://qa.example.com';
  const f = tools.checkUrlsProperties(src);
  assert.strictEqual(f.length, 1);
  assert.strictEqual(f[0].line, 5);
});

test('scanDir: aggregates findings by file and skips target/; url-scan ignores do-not-use', () => {
  const dir = tmpDir();
  fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'target'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'src', 'A.java'), 'class A {\n@Test\npublic void t() { softly.x(); String u = "https://x.example.com"; }\n}');
  fs.writeFileSync(path.join(dir, 'target', 'B.java'), 'class B { void m() { softly.x(); } }');
  const full = tools.scanDir(dir);
  assert.strictEqual(full.ok, false);
  assert.deepStrictEqual(full.findings.map((f) => f.check).sort(), ['annotations', 'do-not-use', 'url-literal']);
  assert.ok(full.findings.every((f) => f.file === 'src/A.java'));
  const urls = tools.scanDir(dir, { urlOnly: true });
  assert.deepStrictEqual(urls.findings.map((f) => f.check), ['url-literal']);
});

test('scanDir: the reference worked examples are clean', () => {
  const ref = fs.readFileSync(path.join(__dirname, '..', 'aire-workflow', 'extensions', 'testing', 'novus-automation', 'novus-syntax-reference.md'), 'utf8');
  const blocks = [...ref.matchAll(/```java novus-example\n([\s\S]*?)```/g)].map((m) => m[1]);
  assert.ok(blocks.length >= 4, 'expected at least four worked-example blocks');
  const dir = tmpDir();
  blocks.forEach((b, i) => fs.writeFileSync(path.join(dir, `Example${i}.java`), b));
  const r = tools.scanDir(dir);
  assert.deepStrictEqual(r.findings, []);
});

// ---------------------------------------------------------------------------------------------------
// Probe

function server(handler) {
  return new Promise((resolve) => {
    const s = http.createServer(handler).listen(0, '127.0.0.1', () => resolve(s));
  });
}

test('probe: 200, 401 and 302→200 are ok; 503 is not', async () => {
  const s = await server((req, res) => {
    if (req.url === '/redirect') { res.writeHead(302, { Location: '/ok' }); res.end(); return; }
    const code = { '/ok': 200, '/auth': 401, '/down': 503 }[req.url] || 404;
    res.writeHead(code); res.end();
  });
  const base = `http://127.0.0.1:${s.address().port}`;
  try {
    assert.strictEqual((await tools.probe(`${base}/ok`)).ok, true);
    assert.strictEqual((await tools.probe(`${base}/auth`)).status, 401);
    assert.strictEqual((await tools.probe(`${base}/auth`)).ok, true);
    const r = await tools.probe(`${base}/redirect`);
    assert.strictEqual(r.status, 200);
    assert.ok(r.finalUrl.endsWith('/ok'));
    assert.strictEqual((await tools.probe(`${base}/down`)).ok, false);
  } finally {
    s.close();
  }
});

test('probe: a server that never answers times out', async () => {
  const s = await server(() => { /* never respond */ });
  try {
    const r = await tools.probe(`http://127.0.0.1:${s.address().port}/`, { timeoutMs: 300 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.error, 'timeout');
  } finally {
    s.closeAllConnections();
    s.close();
  }
});

test('probe: a refused connection and an invalid URL are failures', async () => {
  assert.strictEqual((await tools.probe('http://127.0.0.1:1/')).ok, false);
  assert.strictEqual((await tools.probe('not a url')).ok, false);
});
