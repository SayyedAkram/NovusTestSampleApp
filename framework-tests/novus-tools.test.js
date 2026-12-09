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

// ---------------------------------------------------------------------------------------------------
// Markers (NA-09, NA-17) — which generated methods a fix round may change, and the re-stamp after it.

function markedClass(bodies) {
  // bodies: { methodName: { tc, body, stampedBody } } — the marker carries stampedBody's hash.
  const parts = ['package com.tpg.automation.sample.t4821;', '', 'public class T4821E2eTests {'];
  for (const [name, m] of Object.entries(bodies)) {
    const stamped = tools.sha256(tools.normalise(m.stampedBody === undefined ? m.body : m.stampedBody));
    parts.push(`    // aire:novus ${m.tc} case=${'c'.repeat(64)} body=${stamped}`);
    parts.push('    @MetaData(testCaseId = "' + m.tc + '")', '    @Test', `    public void ${name}() {${m.body}}`, '');
  }
  parts.push('}');
  return parts.join('\n');
}

test('markers: a method whose body still matches is clean; a changed one is hand-edited', () => {
  const body = '\n        step("Open the items page");\n    ';
  const src = markedClass({
    tcE2e01Save: { tc: 'TC-E2E-01', body },
    tcE2e02Edit: { tc: 'TC-E2E-02', body: '\n        step("changed by a person");\n    ', stampedBody: body },
  });
  const r = tools.markersInSource(src);
  assert.deepStrictEqual(r.map((m) => [m.tc, m.method, m.state]), [
    ['TC-E2E-01', 'tcE2e01Save', 'clean'],
    ['TC-E2E-02', 'tcE2e02Edit', 'hand-edited'],
  ]);
  assert.strictEqual(r[0].caseHash, 'c'.repeat(64));
  // CRLF and trailing spaces do not count as an edit.
  assert.strictEqual(tools.markersInSource(src.replace(/\n/g, '  \r\n'))[0].state, 'clean');
});

test('markers: a fix round re-stamps only the method it changed; the hand edit stays protected', () => {
  const dir = tmpDir();
  const file = path.join(dir, 'T4821E2eTests.java');
  const original = '\n        step("Press Save");\n    ';
  fs.writeFileSync(file, markedClass({
    tcE2e01Save: { tc: 'TC-E2E-01', body: original },
    tcE2e02Edit: { tc: 'TC-E2E-02', body: '\n        step("hand edit");\n    ', stampedBody: original },
  }));
  let r = tools.markersIn(dir);
  assert.deepStrictEqual(r.markers.map((m) => m.state), ['clean', 'hand-edited']);

  // The fix round changes TC-E2E-01's body, then writes the new body hash into its marker (hash-body).
  let src = fs.readFileSync(file, 'utf8').replace('step("Press Save");', 'step("Press Save");\n        actor.wantsTo(check);');
  fs.writeFileSync(file, src);
  assert.strictEqual(tools.markersIn(file).markers[0].state, 'hand-edited', 'before the re-stamp it looks edited');
  const fixed = tools.hashBody(file, 'tcE2e01Save');
  src = src.replace(/(aire:novus TC-E2E-01 case=\S+ body=)\S+/, `$1${fixed.hash}`);
  fs.writeFileSync(file, src);
  r = tools.markersIn(file);
  assert.deepStrictEqual(r.markers.map((m) => m.state), ['clean', 'hand-edited']);
  assert.strictEqual(r.ok, true);
});

test('markers: a marker with no method after it is reported', () => {
  const r = tools.markersInSource('class X {\n    // aire:novus TC-E2E-09 case=a body=b\n}\n');
  assert.strictEqual(r[0].state, 'no-method');
  const dir = tmpDir();
  fs.writeFileSync(path.join(dir, 'X.java'), 'class X {\n    // aire:novus TC-E2E-09 case=a body=b\n}\n');
  assert.strictEqual(tools.markersIn(dir).ok, false);
});

// ---------------------------------------------------------------------------------------------------
// Failures (NA-18) — failed methods from testng-results.xml, mapped to TC-IDs and screenshots.

const TESTNG_RESULTS = `<?xml version="1.0" encoding="UTF-8"?>
<testng-results ignored="0" total="4" passed="1" failed="2" skipped="1">
  <suite name="4821 Novus automation" duration-ms="9000">
    <test name="4821" duration-ms="9000">
      <class name="com.tpg.automation.sample.t4821.T4821E2eTests">
        <test-method is-config="true" signature="openBrowser()" name="openBrowser" status="FAIL" duration-ms="1">
          <exception class="java.lang.IllegalStateException"><message><![CDATA[config failure, not a case]]></message></exception>
        </test-method>
        <test-method signature="tcE2e01Save()[pri:0]" name="tcE2e01Save" status="FAIL" duration-ms="4100" description="Save an item">
          <exception class="java.lang.AssertionError">
            <message>
              <![CDATA[confirmation is shown: expected text "Item stored" but was "Item saved"
second line of detail]]>
            </message>
            <full-stacktrace><![CDATA[java.lang.AssertionError: ...]]></full-stacktrace>
          </exception>
        </test-method>
        <test-method signature="tcE2e02Edit()[pri:0]" name="tcE2e02Edit" status="SKIP" duration-ms="0"/>
      </class>
      <class name="com.tpg.automation.sample.t4821.T4821ApiTests">
        <test-method signature="tcApi01List()[pri:0]" name="tcApi01List" status="PASS" duration-ms="200"/>
        <test-method signature="tcApi02Create()[pri:0]" name="tcApi02Create" status="FAIL" duration-ms="300">
          <exception class="java.lang.AssertionError"><message><![CDATA[status code: expected 201 but was 500]]></message></exception>
        </test-method>
      </class>
    </test>
  </suite>
</testng-results>
`;

function failureFixture() {
  const dir = tmpDir();
  const results = path.join(dir, 'testng-results.xml');
  fs.writeFileSync(results, TESTNG_RESULTS);
  const tests = path.join(dir, 'java');
  fs.mkdirSync(tests);
  fs.writeFileSync(path.join(tests, 'T4821E2eTests.java'), markedClass({ tcE2e01Save: { tc: 'TC-E2E-01', body: '\n    ' } }));
  fs.writeFileSync(path.join(tests, 'T4821ApiTests.java'), markedClass({ tcApi02Create: { tc: 'TC-API-02', body: '\n    ' } }));
  const shots = path.join(dir, 'screenshots');
  fs.mkdirSync(shots);
  for (const n of ['T4821E2eTests_tcE2e01Save1700000000000.jpg', 'T4821E2eTests_tcE2e01Save1700000009999.jpg', 'T4821E2eTests_tcE2e01SaveAll1700000099999.jpg']) fs.writeFileSync(path.join(shots, n), 'jpg');
  return { results, tests, shots };
}

test('failures: only FAIL test methods count — not config methods, skips or passes', () => {
  const f = tools.failedMethods(TESTNG_RESULTS);
  assert.deepStrictEqual(f.map((x) => [x.simpleClass, x.method]), [['T4821E2eTests', 'tcE2e01Save'], ['T4821ApiTests', 'tcApi02Create']]);
  assert.strictEqual(f[0].message, 'confirmation is shown: expected text "Item stored" but was "Item saved" · second line of detail', 'the first two non-empty lines');
  assert.strictEqual(f[0].exception, 'java.lang.AssertionError');
});

test('failures: each failure gets its TC-ID from the markers and its newest own screenshot', () => {
  const { results, tests, shots } = failureFixture();
  const r = tools.failuresIn(results, tests, shots);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.count, 2);
  assert.deepStrictEqual(r.failures.map((x) => x.tc), ['TC-E2E-01', 'TC-API-02']);
  assert.strictEqual(path.basename(r.failures[0].screenshot), 'T4821E2eTests_tcE2e01Save1700000009999.jpg', 'newest, and not tcE2e01SaveAll');
  assert.strictEqual(r.failures[1].screenshot, null, 'API tests take no screenshot');
});

test('failures: a failed method with no marker is reported (ok false); no screenshots folder is fine', () => {
  const { results, tests } = failureFixture();
  fs.rmSync(path.join(tests, 'T4821ApiTests.java'));
  const r = tools.failuresIn(results, tests, path.join(tests, 'missing'));
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.failures[1].tc, null);
  assert.strictEqual(r.failures[0].screenshot, null);
});

// ---------------------------------------------------------------------------------------------------
// Menu lists (NA-19)

const PLANS = [
  'origin/develop\ttest-plans/4800-items/4821-item-management/e2e-test-steps.md',
  'origin/develop\ttest-plans/4800-items/4821-item-management/api-test-steps.md',
  'origin/develop\ttest-plans/4800-items/4822-item-search/e2e-test-steps.md',
  'origin/develop\ttest-plans/4800-items/4823-item-export/e2e-test-steps.md',
  'origin/develop\ttest-plans/4800-items/4824-item-delete/e2e-test-steps.md',
  'origin/develop\ttest-plans/4800-items/4825-item-audit/e2e-test-steps.md',
  'origin/develop\ttest-plans/4800-items/4826-item-tags/e2e-test-steps.md',
  'origin/develop\ttest-plans/4800-items/4827-item-bug/e2e-test-steps.md',
  'origin/develop\ttest-plans/4800-items/4828-item-progress/e2e-test-steps.md',
  'origin/develop\ttest-plans/4800-items/README.md',
  'origin/enhancement/4900-csv\ttest-plans/4900-csv-export/e2e-test-steps.md',
  'origin/enhancement/4901-other\ttest-plans/4821-item-management/e2e-test-steps.md',
].join('\n');

const boardItem = (id, type, state, column, tags = '', title = `Story ${id}`) => ({
  id,
  fields: {
    'System.Id': id, 'System.WorkItemType': type, 'System.State': state, 'System.BoardColumn': column,
    'System.Title': title, ...(tags ? { 'System.Tags': tags } : {}),
  },
});

const BOARD = [
  boardItem(4821, 'User Story', 'Active', 'In Testing'),                                    // A
  boardItem(4822, 'User Story', 'Closed', 'Closed', 've-verified'),                         // A (Closed, untagged)
  boardItem(4823, 'User Story', 'Active', 'In Testing'),                                    // B (open PR, new comment)
  boardItem(4824, 'User Story', 'Active', 'In Testing'),                                    // waiting (all answered)
  boardItem(4825, 'User Story', 'Closed', 'Closed'),                                        // C (merged)
  boardItem(4826, 'User Story', 'Closed', 'Closed', 'automation-verified; ve-verified'),    // done: nowhere
  boardItem(4827, 'Bug', 'Active', 'In Testing'),                                           // bugs never
  boardItem(4828, 'User Story', 'Active', 'Bug fixing'),                                    // Bug fixing: nowhere
  boardItem(4900, 'Enhancement', 'Active', 'In Testing'),                                   // A, from its cycle branch
];

const autoPr = (number, head, state, comments = [], title) => ({
  number, url: `https://example.test/pr/${number}`, state, head, comments,
  title: title || `[AUTOMATION][${head.split('/')[1].split('-')[0]}] Novus tests`,
});

const PRS = [
  autoPr(11, 'automation/4823-item-export', 'OPEN', [
    { author: 'rev', body: 'Use a data-testid here', at: '2026-12-01T10:00:00Z' },
    { author: 'me', body: 'AIRE novus-automate: FIX-LOCATOR — done', at: '2026-12-01T12:00:00Z' },
    { author: 'rev', body: 'Also check the toast', at: '2026-12-02T09:00:00Z' },
  ]),
  autoPr(12, 'automation/4824-item-delete', 'OPEN', [
    { author: 'rev', body: 'Rename this', at: '2026-12-01T10:00:00Z' },
    { author: 'me', body: 'AIRE novus-automate: FIX-STRUCTURE — renamed', at: '2026-12-01T12:00:00Z' },
    { author: 'rev', body: 'Resolved nit', at: '2026-12-02T09:00:00Z', resolved: true },
    { author: 'rev', body: '   ', at: '2026-12-02T09:30:00Z' },
  ]),
  autoPr(13, 'automation/4825-item-audit', 'MERGED'),
  autoPr(14, 'automation/4826-item-tags', 'MERGED'),
  autoPr(15, 'automation/4822-item-search', 'CLOSED'),                                      // closed unmerged: still A
  autoPr(16, 'automation/4821-item-management', 'OPEN', [], '[AUTO][4821] Novus tests'),     // old prefix: ignored
];

const menu = (over = {}) => tools.menuLists({
  plansText: PLANS, prs: PRS, board: BOARD, inTesting: 'Active/In Testing', closed: 'Closed', ...over,
});
const ids = (l) => l.map((e) => e.id);

test('lists: A, B, C and waiting are sorted from plans, PRs and the board', () => {
  const r = menu();
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(ids(r.A), ['4821', '4822', '4900']);
  assert.deepStrictEqual(ids(r.B), ['4823']);
  assert.deepStrictEqual(ids(r.C), ['4825']);
  assert.deepStrictEqual(ids(r.waiting), ['4824']);
  assert.strictEqual(r.B[0].pr.openComments, 1, 'only the comment after the last own reply counts');
  assert.strictEqual(r.waiting[0].pr.openComments, 0, 'resolved and empty comments do not count');
  assert.deepStrictEqual(r.A.find((e) => e.id === '4822'), {
    id: '4822', title: 'Story 4822', type: 'User Story', status: 'Closed',
    plan: { ref: 'origin/develop', folder: 'test-plans/4800-items/4822-item-search' },
  });
  assert.strictEqual(r.A.find((e) => e.id === '4821').plan.ref, 'origin/develop', 'the first ref listed wins');
  assert.strictEqual(r.A.find((e) => e.id === '4900').plan.folder, 'test-plans/4900-csv-export');
});

test('lists: bugs, other statuses and automation-verified stories (any spelling) are never offered', () => {
  const r = menu();
  const all = [...r.A, ...r.B, ...r.C, ...r.waiting].map((e) => e.id);
  for (const id of ['4826', '4827', '4828']) assert.ok(!all.includes(id), `${id} must not be listed`);
});

test('lists: the older Automation-Verified spelling still counts as tagged', () => {
  const plansText = `${PLANS}
origin/develop	test-plans/4800-items/4829-item-notes/e2e-test-steps.md`;
  const prs = [...PRS, autoPr(18, 'automation/4829-item-notes', 'MERGED')];
  const untagged = menu({ plansText, prs, board: [...BOARD, boardItem(4829, 'User Story', 'Active', 'In Testing')] });
  assert.ok(ids(untagged.C).includes('4829'), 'untagged with a merged PR goes to C');
  for (const tags of ['Automation-Verified', 'automation-verified', ' AUTOMATION-VERIFIED ; ve-verified']) {
    const r = menu({ plansText, prs, board: [...BOARD, boardItem(4829, 'User Story', 'Active', 'In Testing', tags)] });
    const all = [...r.A, ...r.B, ...r.C, ...r.waiting].map((e) => e.id);
    assert.ok(!all.includes('4829'), `tagged "${tags}" must not be listed`);
  }
});

test('lists: an open PR wins over a merged earlier round; a merged round alone goes to C', () => {
  const prs = [...PRS, autoPr(17, 'automation/4825-item-audit-r2', 'OPEN', [{ author: 'rev', body: 'x', at: '2026-12-03T00:00:00Z' }])];
  const r = menu({ prs });
  assert.deepStrictEqual(ids(r.B), ['4823', '4825']);
  assert.deepStrictEqual(ids(r.C), []);
  assert.strictEqual(r.B[1].pr.number, 17);
});

test('lists: a story missing from the board is a note; state-only map values work; inputs are required', () => {
  const board = BOARD.filter((w) => w.id !== 4900).map((w) => (w.id === 4821 ? boardItem(4821, 'User Story', 'In Testing', '') : w));
  const r = menu({ board: { value: board }, inTesting: 'In Testing' });
  assert.deepStrictEqual(r.notes, ['4900: not found on the board']);
  assert.deepStrictEqual(ids(r.A), ['4821', '4822']);
  assert.strictEqual(tools.menuLists({ plansText: '', prs: [], board: [], inTesting: '', closed: 'Closed' }).ok, false);
});

test('lists: flags are validated', () => {
  assert.deepStrictEqual(
    tools.parseListFlags(['--plans', 'p', '--prs', 'r', '--board', 'b', '--in-testing', 'Active/In Testing', '--closed', 'Closed']),
    { plans: 'p', prs: 'r', board: 'b', inTesting: 'Active/In Testing', closed: 'Closed' },
  );
  assert.ok(tools.parseListFlags(['--plans', 'p']).error);
  assert.ok(tools.parseListFlags(['--bogus', 'x']).error);
});

test('lists: the CLI reads its three input files', async () => {
  const dir = tmpDir();
  fs.writeFileSync(path.join(dir, 'plans.txt'), PLANS);
  fs.writeFileSync(path.join(dir, 'prs.json'), JSON.stringify(PRS));
  fs.writeFileSync(path.join(dir, 'board.json'), JSON.stringify(BOARD));
  const out = [];
  const write = process.stdout.write;
  process.stdout.write = (s) => { out.push(String(s)); return true; };
  let code;
  try {
    code = await tools.main(['lists', '--plans', path.join(dir, 'plans.txt'), '--prs', path.join(dir, 'prs.json'),
      '--board', path.join(dir, 'board.json'), '--in-testing', 'Active/In Testing', '--closed', 'Closed']);
  } finally { process.stdout.write = write; }
  assert.strictEqual(code, 0);
  assert.deepStrictEqual(ids(JSON.parse(out.join('')).C), ['4825']);
});

// A later round for answered TO CONFIRM cases (NA-19 Option A, NA-03)

const SUMMARY_4825 = [
  '# Novus Automation — 4825 Item audit', '', '## Source', '', 'none', '', '## Cases', '',
  '| TC | Plan file | Priority | Selected | State | Reason | Test method | Checks | Preconditions | Cleanup | Locator sources | Case hash |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|',
  '| TC-E2E-01 | `e2e-test-steps.md` | High | yes | pass | | tcE2e01 | 2 | 0 | 0 | data-testid | abc |',
  '| TC-E2E-02 | `e2e-test-steps.md` | Medium | no | not-automated | TO CONFIRM | | | | | | |',
  '| TC-E2E-03 | e2e-test-steps.md | Low | no | not-automated | TO CONFIRM | | | | | | |',
  '| TC-API-01 | test-plans/4800-items/4825-item-audit/api-test-steps.md | High | no | not-automated | TO CONFIRM | | | | | | |',
  '| TC-E2E-04 | e2e-test-steps.md | Low | no | not-automated | unresolved locator | | | | | | |',
  '', '## Novus Gaps', '', 'none', '',
].join('\n');

const PLAN_4825 = (e2e02, e2e03) => [
  '## Test cases', '',
  '### TC-E2E-01 — Audit row', 'Steps: open the audit page', '',
  `### TC-E2E-02 — Filter`, `Expected: ${e2e02}`, '',
  `### TC-E2E-03 — Export`, `Expected: ${e2e03}`, '',
].join('\n');

function recheckDir(files) {
  const dir = tmpDir();
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
}

test('lists: toConfirmCases reads the not-automated TO CONFIRM rows of a summary', () => {
  assert.deepStrictEqual(tools.toConfirmCases(SUMMARY_4825), [
    { tc: 'TC-E2E-02', planFile: 'e2e-test-steps.md' },
    { tc: 'TC-E2E-03', planFile: 'e2e-test-steps.md' },
    { tc: 'TC-API-01', planFile: 'api-test-steps.md' },
  ]);
  assert.deepStrictEqual(tools.toConfirmCases('# no cases heading'), []);
});

test('lists: a merged story with an answered TO CONFIRM case is offered in A for the next round', () => {
  const dir = recheckDir({
    '4825/summary.md': SUMMARY_4825,
    '4825/plans/e2e-test-steps.md': PLAN_4825('Rows filtered by date', 'TO CONFIRM: which columns'),
  });
  const r = menu({ recheckDir: dir });
  const entry = r.A.find((e) => e.id === '4825');
  assert.ok(entry, 'answered → back in A');
  assert.deepStrictEqual(entry.resolved, ['TC-E2E-02'], 'only the case without the marker; a missing plan file answers nothing');
  assert.strictEqual(entry.round, 2);
  assert.strictEqual(entry.plan.folder, 'test-plans/4800-items/4825-item-audit');
  assert.deepStrictEqual(ids(r.C), ['4825'], 'still in C until it is tagged');
});

test('lists: still marked, case removed, no summary or no recheck folder → no later round', () => {
  const marked = recheckDir({
    '4825/summary.md': SUMMARY_4825,
    '4825/plans/e2e-test-steps.md': PLAN_4825('TO CONFIRM: date or name', 'TO CONFIRM: which columns'),
  });
  const removed = recheckDir({ '4825/summary.md': SUMMARY_4825, '4825/plans/e2e-test-steps.md': '## Test cases\n\n### TC-E2E-01 — Audit row\n' });
  const noSummary = recheckDir({ '4825/plans/e2e-test-steps.md': PLAN_4825('Rows filtered', 'All columns') });
  for (const dir of [marked, removed, noSummary, undefined]) {
    const r = menu({ recheckDir: dir });
    assert.ok(!ids(r.A).includes('4825'), `not in A (${dir})`);
    assert.deepStrictEqual(ids(r.C), ['4825']);
  }
});

test('lists: a tagged story comes back for answered cases; an open round still goes to B or waiting', () => {
  const dir = recheckDir({
    '4826/summary.md': SUMMARY_4825,
    '4826/plans/e2e-test-steps.md': PLAN_4825('Rows filtered', 'All columns'),
    '4823/summary.md': SUMMARY_4825,
    '4823/plans/e2e-test-steps.md': PLAN_4825('Rows filtered', 'All columns'),
  });
  const prs = [...PRS, autoPr(17, 'automation/4823-item-export', 'MERGED')];
  const r = menu({ recheckDir: dir, prs });
  const tagged = r.A.find((e) => e.id === '4826');
  assert.deepStrictEqual(tagged && tagged.resolved, ['TC-E2E-02', 'TC-E2E-03'], 'tagged automation-verified → still offered');
  assert.ok(!ids(r.C).includes('4826'), 'a tagged story is never in C');
  assert.ok(!ids(r.A).includes('4823') && ids(r.B).includes('4823'), 'an open round wins: B, not A');
  const later = menu({ recheckDir: dir, prs: [...PRS.filter((p) => p.number !== 14), autoPr(14, 'automation/4826-item-tags-r2', 'MERGED')] });
  assert.strictEqual(later.A.find((e) => e.id === '4826').round, 3, 'round follows the latest merged round');
});

test('lists: the CLI takes an optional --recheck folder', async () => {
  const dir = tmpDir();
  fs.writeFileSync(path.join(dir, 'plans.txt'), PLANS);
  fs.writeFileSync(path.join(dir, 'prs.json'), JSON.stringify(PRS));
  fs.writeFileSync(path.join(dir, 'board.json'), JSON.stringify(BOARD));
  const re = recheckDir({ '4825/summary.md': SUMMARY_4825, '4825/plans/e2e-test-steps.md': PLAN_4825('Rows filtered', 'All columns') });
  const run = async (extra) => {
    const out = [];
    const write = process.stdout.write;
    process.stdout.write = (s) => { out.push(String(s)); return true; };
    try {
      const code = await tools.main(['lists', '--plans', path.join(dir, 'plans.txt'), '--prs', path.join(dir, 'prs.json'),
        '--board', path.join(dir, 'board.json'), '--in-testing', 'Active/In Testing', '--closed', 'Closed', ...extra]);
      return { code, json: JSON.parse(out.join('')) };
    } finally { process.stdout.write = write; }
  };
  const ok = await run(['--recheck', re]);
  assert.strictEqual(ok.code, 0);
  assert.deepStrictEqual(ok.json.A.find((e) => e.id === '4825').resolved, ['TC-E2E-02', 'TC-E2E-03']);
  assert.strictEqual((await run(['--recheck', path.join(dir, 'plans.txt')])).code, 2, 'a file, not a folder, is refused');
  assert.deepStrictEqual(tools.parseListFlags(['--plans', 'p', '--prs', 'r', '--board', 'b', '--in-testing', 'x', '--closed', 'y', '--recheck', 'd']).recheck, 'd');
});
