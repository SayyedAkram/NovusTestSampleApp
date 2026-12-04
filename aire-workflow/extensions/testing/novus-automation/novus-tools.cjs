#!/usr/bin/env node
'use strict';
// novus-tools.cjs — deterministic helpers for the opt-in /novus-automate skill
// (extensions/testing/novus-automation/novus-automation.md). No dependencies. Every command prints JSON.
//
//   probe <url>                      HTTP GET, 15 s timeout, redirects followed, TLS errors reported.
//                                    Exit 0 when the final status is below 500.
//   hash-case <plan-file> <TC-ID>    SHA-256 of the normalised case text (NA-09).
//   hash-body <java-file> <method>   SHA-256 of the normalised method body (NA-09).
//   scan <dir>                       do-not-use patterns + missing @Test annotations (*.java)
//                                    + URL literals (*.java, *.properties). Exit 1 on findings.
//   url-scan <dir>                   URL literals only. Exit 1 on findings.
//   failures <testng-results.xml> <test-src-dir> [screenshots-dir]
//                                    failed test methods with TC-ID (via markers), first two error lines
//                                    and newest screenshot. Exit 1 when a failure has no TC-ID.
//   markers <java-file|dir>          every aire:novus marker and its method's state: clean (body hash
//                                    matches), hand-edited, or no-method. Exit 1 only on no-method.
//   preflight [--mode local|env] [--host GITHUB|AZURE_REPOS] [--publish] [--no-board] [--state <file>]
//             [--novus-home <dir>]   machine prerequisites (NA-15). Reports only, installs nothing.
//                                    Exit 0 when every mandatory item passes, 1 otherwise.
//   lists --plans <file> --prs <file.json> --board <file.json> --in-testing <map value> --closed <map value>
//                                    the /novus-automate menu lists (NA-19): A automatable stories,
//                                    B open Automation PRs with unanswered comments, C merged ones.
//
// Hashes, scans and prerequisite checks are computed here, never by the model.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const REFERENCE = path.join(__dirname, 'novus-syntax-reference.md');
const SKIP_DIRS = new Set(['.git', 'target', 'node_modules', 'reports', 'screenshots']);
const TLDS = new Set(['com', 'net', 'org', 'io', 'dev', 'app', 'cloud', 'ai', 'co', 'local', 'internal', 'test']);
const REQUIRED_ANNOTATIONS = ['MetaData', 'Description', 'Outcome'];

// ---------------------------------------------------------------------------------------------------
// Normalisation and hashing

function normalise(text) {
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n').map((l) => l.replace(/[ \t]+$/, ''));
  const out = [];
  for (const line of lines) {
    if (line === '' && out.length && out[out.length - 1] === '') continue;
    out.push(line);
  }
  while (out.length && out[0] === '') out.shift();
  while (out.length && out[out.length - 1] === '') out.pop();
  return out.join('\n');
}

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function escapeRx(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function caseText(planText, tcId) {
  const lines = String(planText).replace(/\r\n?/g, '\n').split('\n');
  const start = new RegExp('^### ' + escapeRx(tcId) + '(?=\\s|$)');
  const i = lines.findIndex((l) => start.test(l));
  if (i < 0) return null;
  let j = i + 1;
  while (j < lines.length && !/^(### |## )/.test(lines[j])) j++;
  return lines.slice(i, j).join('\n');
}

function hashCase(planFile, tcId) {
  const text = caseText(fs.readFileSync(planFile, 'utf8'), tcId);
  if (text === null) return { ok: false, error: `case ${tcId} not found in ${planFile}` };
  return { ok: true, tc: tcId, hash: sha256(normalise(text)) };
}

// ---------------------------------------------------------------------------------------------------
// Java-aware scanning: classify every character as code, comment or literal.

// Returns an array of segments {kind: 'code'|'comment'|'string'|'char', start, end} covering src.
function lexJava(src) {
  const segs = [];
  let i = 0;
  let segStart = 0;
  let kind = 'code';
  const n = src.length;
  const push = (k, s, e) => { if (e > s) segs.push({ kind: k, start: s, end: e }); };
  while (i < n) {
    const c = src[i];
    const d = src[i + 1];
    if (c === '/' && d === '/') {
      push(kind, segStart, i);
      let j = src.indexOf('\n', i);
      if (j < 0) j = n;
      push('comment', i, j);
      i = j; segStart = i; continue;
    }
    if (c === '/' && d === '*') {
      push(kind, segStart, i);
      let j = src.indexOf('*/', i + 2);
      j = j < 0 ? n : j + 2;
      push('comment', i, j);
      i = j; segStart = i; continue;
    }
    if (c === '"' && src.startsWith('"""', i)) {
      push(kind, segStart, i);
      let j = i + 3;
      while (j < n && !(src.startsWith('"""', j) && src[j - 1] !== '\\')) j++;
      j = Math.min(n, j + 3);
      push('string', i, j);
      i = j; segStart = i; continue;
    }
    if (c === '"' || c === '\'') {
      push(kind, segStart, i);
      let j = i + 1;
      while (j < n && src[j] !== c && src[j] !== '\n') { if (src[j] === '\\') j++; j++; }
      j = Math.min(n, j + 1);
      push(c === '"' ? 'string' : 'char', i, j);
      i = j; segStart = i; continue;
    }
    i++;
  }
  push(kind, segStart, n);
  return segs;
}

// The source with comments blanked (newlines kept), for pattern scans.
function stripComments(src) {
  let out = '';
  for (const s of lexJava(src)) {
    const t = src.slice(s.start, s.end);
    out += s.kind === 'comment' ? t.replace(/[^\n]/g, ' ') : t;
  }
  return out;
}

// The source with comments AND literal contents blanked, so braces and parentheses are structural.
function codeOnly(src) {
  let out = '';
  for (const s of lexJava(src)) {
    const t = src.slice(s.start, s.end);
    out += s.kind === 'code' ? t : t.replace(/[^\n]/g, ' ');
  }
  return out;
}

function methodBody(src, method) {
  const code = codeOnly(src);
  const decl = new RegExp('\\b' + escapeRx(method) + '\\s*\\(', 'g');
  let m;
  while ((m = decl.exec(code))) {
    // Skip calls: a declaration's '(' ... ')' is followed (after optional throws) by '{'.
    let k = m.index + m[0].length;
    let depth = 1;
    while (k < code.length && depth) { if (code[k] === '(') depth++; else if (code[k] === ')') depth--; k++; }
    const after = code.slice(k).match(/^\s*(throws\s+[\w.,\s]+)?\{/);
    if (!after) continue;
    const open = k + after[0].length - 1;
    let j = open + 1;
    depth = 1;
    while (j < code.length && depth) { if (code[j] === '{') depth++; else if (code[j] === '}') depth--; j++; }
    if (depth) return null;
    return src.slice(open + 1, j - 1);
  }
  return null;
}

function hashBody(javaFile, method) {
  const body = methodBody(fs.readFileSync(javaFile, 'utf8'), method);
  if (body === null) return { ok: false, error: `method ${method} not found in ${javaFile}` };
  return { ok: true, method, hash: sha256(normalise(body)) };
}

// ---------------------------------------------------------------------------------------------------
// Markers (NA-09, NA-17): every `// aire:novus <TC-ID> case=<hash> body=<hash>` line and whether the
// method it annotates still has the body it was generated (or last fixed) with.

function markersInSource(src) {
  const text = String(src).replace(/\r\n?/g, '\n');
  const lines = text.split('\n');
  const out = [];
  lines.forEach((line, i) => {
    const m = line.match(/^\s*\/\/ aire:novus (\S+) case=(\S+) body=(\S+)\s*$/);
    if (!m) return;
    // The method the marker annotates: the first "void <name>(" declaration after it.
    const decl = lines.slice(i + 1).join('\n').match(/\bvoid\s+(\w+)\s*\(/);
    const method = decl ? decl[1] : null;
    const body = method ? methodBody(text, method) : null;
    const actual = body === null ? null : sha256(normalise(body));
    out.push({
      tc: m[1], line: i + 1, method, caseHash: m[2], bodyHash: m[3], actualBodyHash: actual,
      state: actual === null ? 'no-method' : actual === m[3] ? 'clean' : 'hand-edited',
    });
  });
  return out;
}

function markersIn(target) {
  const files = fs.statSync(target).isDirectory() ? walk(target).filter((f) => f.endsWith('.java')) : [target];
  const markers = [];
  for (const file of files) {
    const rel = fs.statSync(target).isDirectory() ? path.relative(target, file).split(path.sep).join('/') : path.basename(file);
    for (const mk of markersInSource(fs.readFileSync(file, 'utf8'))) markers.push({ file: rel, ...mk });
  }
  return { ok: markers.every((mk) => mk.state !== 'no-method'), markers };
}

// ---------------------------------------------------------------------------------------------------
// Failures (NA-18): the failed test methods of one run, from TestNG's testng-results.xml, each mapped
// to its TC-ID through the aire:novus markers and to its screenshot (E2eTestBase names it
// <Class>_<method><epochMillis>.jpg under src/test/resources/screenshots/).

function xmlAttrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)) out[m[1]] = m[2].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  return out;
}

function failedMethods(resultsXml) {
  const xml = String(resultsXml);
  const out = [];
  for (const cls of xml.matchAll(/<class\s+name="([^"]+)"\s*>([\s\S]*?)<\/class>/g)) {
    for (const tm of cls[2].matchAll(/<test-method\b([^>]*?)(\/>|>([\s\S]*?)<\/test-method>)/g)) {
      const a = xmlAttrs(tm[1]);
      if (a.status !== 'FAIL' || a['is-config'] === 'true') continue;
      const body = tm[3] || '';
      const exClass = ((body.match(/<exception\s+class="([^"]+)"/) || [])[1]) || null;
      const raw = ((body.match(/<message>\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*<\/message>/) || [])[1]) || '';
      // The first two non-empty lines: Playwright states the expectation on the first and what it
      // received on the second ("Received: Item saved").
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 2).map((l) => l.slice(0, 200));
      const message = lines.length ? lines.join(' · ') : null;
      out.push({ class: cls[1], simpleClass: cls[1].split('.').pop(), method: a.name, exception: exClass, message });
    }
  }
  return out;
}

function failuresIn(resultsFile, testDir, screenshotsDir) {
  const failed = failedMethods(fs.readFileSync(resultsFile, 'utf8'));
  const marks = testDir && fs.existsSync(testDir) ? markersIn(testDir).markers : [];
  const shots = screenshotsDir && fs.existsSync(screenshotsDir) ? fs.readdirSync(screenshotsDir) : [];
  const failures = failed.map((f) => {
    const mk = marks.find((m) => m.method === f.method);
    const rx = new RegExp('^' + escapeRx(`${f.simpleClass}_${f.method}`) + '(\\d+)\\.jpg$');
    const shot = shots.map((n) => ({ n, t: Number((n.match(rx) || [])[1]) })).filter((s) => s.t).sort((x, y) => y.t - x.t)[0];
    return { tc: mk ? mk.tc : null, ...f, screenshot: shot ? path.join(screenshotsDir, shot.n) : null };
  });
  return { ok: failures.every((f) => f.tc), count: failures.length, failures };
}

// ---------------------------------------------------------------------------------------------------
// Do-not-use patterns, parsed from the reference's section 6 table.

function doNotUsePatterns(referenceText) {
  const text = referenceText === undefined ? fs.readFileSync(REFERENCE, 'utf8') : referenceText;
  const start = text.search(/^## 6\. Do-not-use list/m);
  if (start < 0) throw new Error('novus-syntax-reference.md has no "## 6. Do-not-use list" section');
  const rest = text.slice(start);
  const end = rest.slice(3).search(/^## /m);
  const section = end < 0 ? rest : rest.slice(0, end + 3);
  const out = [];
  for (const line of section.split(/\r?\n/)) {
    const m = line.match(/^\|\s*`([^`]+)`\s*\|/);
    if (m) out.push(m[1]);
  }
  if (!out.length) throw new Error('no do-not-use patterns found in section 6');
  return out;
}

// ---------------------------------------------------------------------------------------------------
// Checks

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

function checkDoNotUse(src, patterns) {
  const code = stripComments(src);
  const findings = [];
  for (const p of patterns) {
    const rx = new RegExp(p, 'g');
    let m;
    while ((m = rx.exec(code))) {
      findings.push({ check: 'do-not-use', pattern: p, line: lineOf(code, m.index) });
      if (m[0] === '') rx.lastIndex++;
    }
  }
  return findings;
}

function checkAnnotations(src) {
  const code = codeOnly(src);
  const lines = code.split('\n');
  const findings = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/(^|\s)@Test\b(?!\w)/.test(lines[i])) continue;
    // The annotation block: contiguous lines of annotations (and blanks) around @Test, up to the signature.
    const found = new Set();
    for (let j = i; j >= 0; j--) {
      const t = lines[j].trim();
      if (t === '' && j !== i) continue;
      if (!t.startsWith('@') && j !== i) break;
      for (const a of t.matchAll(/@(\w+)/g)) found.add(a[1]);
    }
    for (let j = i + 1; j < lines.length; j++) {
      const t = lines[j].trim();
      if (t === '') continue;
      if (!t.startsWith('@')) break;
      for (const a of t.matchAll(/@(\w+)/g)) found.add(a[1]);
    }
    const missing = REQUIRED_ANNOTATIONS.filter((a) => !found.has(a));
    if (missing.length) findings.push({ check: 'annotations', line: i + 1, missing });
  }
  return findings;
}

function looksLikeHost(value) {
  const v = value.trim();
  if (v.includes('@')) return false;
  const m = v.match(/^([a-z0-9-]+(?:\.[a-z0-9-]+)+)(:\d+)?(\/.*)?$/i);
  if (!m) return false;
  const last = m[1].split('.').pop().toLowerCase();
  return TLDS.has(last) || /^[a-z]{2}$/.test(last);
}

function urlProblem(value) {
  if (value.includes('@')) return null;
  if (/https?:\/\//i.test(value)) return 'url';
  if (/(^|[^\d.])(\d{1,3}\.){3}\d{1,3}(?![\d.])/.test(value)) return 'ipv4';
  if (looksLikeHost(value)) return 'host';
  return null;
}

function checkUrlsJava(src) {
  const findings = [];
  const lineStarts = [];
  for (const s of lexJava(src)) {
    if (s.kind !== 'string') continue;
    const lineNo = lineOf(src, s.start);
    if (!lineStarts[lineNo]) {
      const lineText = src.split('\n')[lineNo - 1] || '';
      lineStarts[lineNo] = /^\s*(package|import)\b/.test(lineText) ? 'skip' : 'scan';
    }
    if (lineStarts[lineNo] === 'skip') continue;
    const raw = src.slice(s.start, s.end).replace(/^"""|"""$|^"|"$/g, '');
    const problem = urlProblem(raw);
    if (problem) findings.push({ check: 'url-literal', kind: problem, line: lineNo, literal: raw });
  }
  return findings;
}

function checkUrlsProperties(src) {
  const findings = [];
  src.split(/\r?\n/).forEach((line, idx) => {
    const t = line.trim();
    if (!t || t.startsWith('#') || t.startsWith('!')) return;
    const eq = t.search(/[=:]/);
    if (eq < 0) return;
    const key = t.slice(0, eq).trim();
    if (key === 'aut.allowedHosts') return;
    const value = t.slice(eq + 1).trim();
    const problem = urlProblem(value.replace(/\$\{[^}]*\}/g, ''));
    if (problem) findings.push({ check: 'url-literal', kind: problem, line: idx + 1, literal: value });
  });
  return findings;
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(path.join(dir, e.name), out); }
    else out.push(path.join(dir, e.name));
  }
  return out;
}

function scanDir(dir, { urlOnly = false, patterns } = {}) {
  const pats = urlOnly ? [] : (patterns || doNotUsePatterns());
  const findings = [];
  for (const file of walk(dir)) {
    const rel = path.relative(dir, file).split(path.sep).join('/');
    if (file.endsWith('.java')) {
      const src = fs.readFileSync(file, 'utf8');
      const found = [
        ...(urlOnly ? [] : checkDoNotUse(src, pats)),
        ...(urlOnly ? [] : checkAnnotations(src)),
        ...checkUrlsJava(src),
      ];
      for (const f of found) findings.push({ file: rel, ...f });
    } else if (file.endsWith('.properties')) {
      for (const f of checkUrlsProperties(fs.readFileSync(file, 'utf8'))) findings.push({ file: rel, ...f });
    }
  }
  return { ok: findings.length === 0, findings };
}

// ---------------------------------------------------------------------------------------------------
// Probe

function probe(url, { timeoutMs = 15000, maxRedirects = 5 } = {}) {
  return new Promise((resolve) => {
    const started = Date.now();
    const go = (target, redirects) => {
      let u;
      try { u = new URL(target); } catch (e) { resolve({ ok: false, url, error: `invalid URL: ${target}` }); return; }
      const lib = u.protocol === 'https:' ? require('https') : u.protocol === 'http:' ? require('http') : null;
      if (!lib) { resolve({ ok: false, url, error: `unsupported protocol: ${u.protocol}` }); return; }
      const remaining = timeoutMs - (Date.now() - started);
      if (remaining <= 0) { resolve({ ok: false, url, error: 'timeout' }); return; }
      const req = lib.get(u, { timeout: remaining, headers: { 'User-Agent': 'aire-novus-probe' } }, (res) => {
        res.resume();
        const status = res.statusCode;
        if (status >= 300 && status < 400 && res.headers.location && redirects < maxRedirects) {
          go(new URL(res.headers.location, u).toString(), redirects + 1);
          return;
        }
        resolve({ ok: status < 500, url, finalUrl: u.toString(), status });
      });
      req.on('timeout', () => { req.destroy(new Error('timeout')); });
      req.on('error', (e) => resolve({ ok: false, url, error: e.code === 'ECONNRESET' && /timeout/.test(e.message) ? 'timeout' : (e.code || e.message) }));
    };
    go(url, 0);
  });
}

// ---------------------------------------------------------------------------------------------------
// Preflight (NA-15): machine prerequisites. It reports; it never installs or changes anything except
// the local state file (--state), which records tools found off PATH so later commands can use them.

const REQUIRED = {
  node: 18,
  git: '2.17.0',
  javaMin: 17,
  javaMax: 21,
  maven: '3.6.3',
  playwrightChromium: '1129',
};
const NOVUS_ARTIFACTS = ['novus', 'novus-core', 'novus-core-ui', 'novus-core-api'];
const OK_STATES = new Set(['ok', 'off-path', 'skipped']);
const OS_NAMES = { win32: 'windows', darwin: 'macos', linux: 'linux' };
const WIN_CMD = new Set(['mvn', 'npx', 'az']);   // .cmd launchers: need a shell on Windows

function referencePin(referenceText) {
  const text = referenceText === undefined ? fs.readFileSync(REFERENCE, 'utf8') : referenceText;
  const pin = (text.match(/Pinned commit \| `([0-9a-f]{40})`/) || [])[1];
  const version = (text.match(/Installed version \| `([^`]+)`/) || [])[1];
  if (!pin || !version) throw new Error('novus-syntax-reference.md section 1 has no pin or installed version');
  return { pin, version };
}

// Section 1.1 table rows: | `<id>` | item | required | mandatory when | agent may install |
function prerequisiteTable(referenceText) {
  const text = referenceText === undefined ? fs.readFileSync(REFERENCE, 'utf8') : referenceText;
  const start = text.search(/^### 1\.1 Prerequisites/m);
  if (start < 0) throw new Error('novus-syntax-reference.md has no "### 1.1 Prerequisites" section');
  const rest = text.slice(start + 4);
  const section = rest.slice(0, rest.search(/^#{2,3} /m) < 0 ? undefined : rest.search(/^#{2,3} /m));
  const rows = {};
  for (const line of section.split(/\r?\n/)) {
    const m = line.match(/^\|\s*`([a-z0-9-]+)`\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|/);
    const cell = (s) => s.trim().replace(/`/g, '');
    if (m) rows[m[1]] = { label: cell(m[2]), required: cell(m[3]), mandatoryWhen: cell(m[4]), agentMayInstall: /^yes/i.test(m[5].trim()) };
  }
  if (!Object.keys(rows).length) throw new Error('no prerequisite rows found in section 1.1');
  return rows;
}

// Section 1.2 blocks: "#### `<id>` — <windows|macos|linux|any>", optional prose, then one fenced block.
function installCommands(referenceText) {
  const text = (referenceText === undefined ? fs.readFileSync(REFERENCE, 'utf8') : referenceText).replace(/\r\n?/g, '\n');
  const out = {};
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const h = lines[i].match(/^#### `([a-z0-9-]+)` — (windows|macos|linux|any)\s*$/);
    if (!h) continue;
    let j = i + 1;
    while (j < lines.length && !/^```/.test(lines[j]) && !/^#{2,4} /.test(lines[j])) j++;
    if (j >= lines.length || !/^```/.test(lines[j])) continue;
    let k = j + 1;
    while (k < lines.length && !/^```\s*$/.test(lines[k])) k++;
    out[h[1]] = out[h[1]] || {};
    out[h[1]][h[2]] = lines.slice(j + 1, k).join('\n').replace(/\s+$/, '');
  }
  return out;
}

function compareVersions(a, b) {
  const pa = String(a).split(/[.\-_]/).map((x) => parseInt(x, 10) || 0);
  const pb = String(b).split(/[.\-_]/).map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

function parseJavaMajor(out) {
  const m = String(out).match(/version "(\d+)(?:\.(\d+))?/) || String(out).match(/Java version: (\d+)(?:\.(\d+))?/);
  if (!m) return null;
  const major = parseInt(m[1], 10);
  return major === 1 ? parseInt(m[2], 10) : major;
}

function parseMaven(out) {
  const v = (String(out).match(/Apache Maven (\d+\.\d+\.\d+[\w.-]*)/) || [])[1] || null;
  const javaLine = (String(out).match(/Java version: ([^\s,]+)/) || [])[1] || null;
  return { version: v, java: javaLine, javaMajor: javaLine ? parseJavaMajor(`Java version: ${javaLine}`) : null };
}

function defaultExec(cmd, args, { env } = {}) {
  const win = process.platform === 'win32';
  const base = path.basename(cmd).toLowerCase();
  const shell = win && (WIN_CMD.has(base) || base.endsWith('.cmd') || base.endsWith('.bat'));
  // With a shell, pass one command line: callers never put shell metacharacters in args.
  const line = shell ? [/\s/.test(cmd) ? `"${cmd}"` : cmd, ...args].join(' ') : cmd;
  const r = spawnSync(line, shell ? [] : args, { encoding: 'utf8', shell, env: env || process.env, timeout: 60000, windowsHide: true });
  if (r.error) return { code: null, out: '', error: r.error.code || r.error.message };
  return { code: r.status, out: `${r.stdout || ''}${r.stderr || ''}` };
}

function defaultContext(overrides = {}) {
  const os = require('os');
  return {
    platform: process.platform,
    env: process.env,
    home: os.homedir(),
    nodeVersion: process.versions.node,
    exec: defaultExec,
    exists: (p) => { try { fs.statSync(p); return true; } catch (e) { return false; } },
    readdir: (p) => { try { return fs.readdirSync(p); } catch (e) { return []; } },
    readFile: (p) => { try { return fs.readFileSync(p, 'utf8'); } catch (e) { return null; } },
    writeFile: (p, t) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); },
    reach: async (url) => { const r = await probe(url, { timeoutMs: 8000 }); return Boolean(r.status) || r.ok; },
    ...overrides,
  };
}

// Expand a path whose segments may contain '*' (one directory level per '*' segment).
function expandGlob(ctx, pattern) {
  const sep = /[\\/]/;
  const parts = pattern.split(sep);
  let paths = [parts[0] === '' ? '/' : /:$/.test(parts[0]) ? parts[0] + path.sep : parts[0]];
  for (const part of parts.slice(1)) {
    if (part === '') continue;
    const next = [];
    for (const p of paths) {
      if (part.includes('*')) {
        const rx = new RegExp('^' + part.split('*').map(escapeRx).join('.*') + '$', 'i');
        for (const e of ctx.readdir(p).sort().reverse()) if (rx.test(e)) next.push(path.join(p, e));
      } else next.push(path.join(p, part));
    }
    paths = next;
  }
  return paths.filter((p) => ctx.exists(p));
}

function candidateDirs(ctx, tool, state) {
  const e = ctx.env;
  const h = ctx.home;
  const win = ctx.platform === 'win32';
  const pf = e.ProgramFiles || 'C:\\Program Files';
  const list = [];
  if (tool === 'java') {
    if (state.JAVA_HOME) list.push(path.join(state.JAVA_HOME, 'bin'));
    if (e.JAVA_HOME) list.push(path.join(e.JAVA_HOME, 'bin'));
    if (win) {
      for (const v of ['Microsoft', 'Eclipse Adoptium', 'Java', 'Zulu', 'Amazon Corretto']) list.push(...expandGlob(ctx, path.join(pf, v, '*', 'bin')));
    } else {
      list.push(...expandGlob(ctx, '/Library/Java/JavaVirtualMachines/*/Contents/Home/bin'));
      list.push('/opt/homebrew/opt/openjdk@21/bin', '/usr/local/opt/openjdk@21/bin');
      list.push(...expandGlob(ctx, '/usr/lib/jvm/*/bin'));
    }
    list.push(...expandGlob(ctx, path.join(h, '.sdkman', 'candidates', 'java', '*', 'bin')));
  }
  if (tool === 'mvn') {
    if (state.MAVEN_BIN) list.push(state.MAVEN_BIN);
    if (e.MAVEN_HOME) list.push(path.join(e.MAVEN_HOME, 'bin'));
    if (e.M2_HOME) list.push(path.join(e.M2_HOME, 'bin'));
    if (win) {
      list.push(...expandGlob(ctx, path.join(h, 'tools', 'apache-maven-*', 'bin')));
      list.push(...expandGlob(ctx, 'C:\\maven\\*\\bin'), ...expandGlob(ctx, 'C:\\tools\\apache-maven-*\\bin'));
      list.push(...expandGlob(ctx, path.join(pf, 'Apache', '*maven*', 'bin')));
      list.push(path.join(h, 'scoop', 'apps', 'maven', 'current', 'bin'));
      list.push(...expandGlob(ctx, 'C:\\ProgramData\\chocolatey\\lib\\maven\\apache-maven-*\\bin'));
    } else {
      list.push('/opt/homebrew/bin', '/usr/local/bin', '/usr/share/maven/bin', ...expandGlob(ctx, '/opt/apache-maven-*/bin'));
    }
    list.push(path.join(h, '.sdkman', 'candidates', 'maven', 'current', 'bin'));
  }
  if (tool === 'git' && win) list.push(path.join(pf, 'Git', 'cmd'));
  const exe = win ? { java: 'java.exe', mvn: 'mvn.cmd', git: 'git.exe' }[tool] : tool;
  return [...new Set(list)].map((d) => path.join(d, exe)).filter((f) => ctx.exists(f));
}

function playwrightCache(ctx) {
  const e = ctx.env;
  if (e.PLAYWRIGHT_BROWSERS_PATH && e.PLAYWRIGHT_BROWSERS_PATH !== '0') return e.PLAYWRIGHT_BROWSERS_PATH;
  if (ctx.platform === 'win32') return path.join(e.LOCALAPPDATA || path.join(ctx.home, 'AppData', 'Local'), 'ms-playwright');
  if (ctx.platform === 'darwin') return path.join(ctx.home, 'Library', 'Caches', 'ms-playwright');
  return path.join(ctx.home, '.cache', 'ms-playwright');
}

function mavenSettings(ctx, mavenBin) {
  const files = [path.join(ctx.home, '.m2', 'settings.xml')];
  if (mavenBin) files.push(path.join(path.dirname(path.dirname(mavenBin)), 'conf', 'settings.xml'));
  let localRepository = null;
  let mirror = false;
  for (const f of files) {
    const t = ctx.readFile(f);
    if (!t) continue;
    const body = t.replace(/<!--[\s\S]*?-->/g, '');
    const lr = (body.match(/<localRepository>\s*([^<]+?)\s*<\/localRepository>/) || [])[1];
    if (lr && !localRepository) localRepository = lr.replace(/\$\{user\.home\}/g, ctx.home);
    // A mirror that serves Central (Maven's own default "http blocker" mirror does not).
    for (const mm of body.matchAll(/<mirror>([\s\S]*?)<\/mirror>/g)) {
      const of = (mm[1].match(/<mirrorOf>\s*([^<]+?)\s*<\/mirrorOf>/) || [])[1] || '';
      if (of.split(',').some((x) => ['*', 'central', 'external:*'].includes(x.trim()))) mirror = true;
    }
  }
  return { localRepository: localRepository || path.join(ctx.home, '.m2', 'repository'), mirror };
}

async function preflight(opts = {}, ctxOverrides = {}) {
  const ctx = defaultContext(ctxOverrides);
  const ref = opts.referenceText;
  const table = prerequisiteTable(ref);
  const commands = installCommands(ref);
  const { pin, version } = referencePin(ref);
  const osName = OS_NAMES[ctx.platform] || 'linux';
  const publish = Boolean(opts.publish);
  const state = (opts.state && JSON.parse(ctx.readFile(opts.state) || '{}')) || {};
  const recorded = {};
  const pathPrepend = [];
  const items = [];
  let validNovusHome = null;

  const add = (id, status, found, extra = {}) => {
    const row = table[id] || { label: id, required: '', mandatoryWhen: '', agentMayInstall: false };
    const cmd = (commands[id] || {})[osName] || (commands[id] || {}).any || null;
    const agentMayInstall = row.agentMayInstall && Boolean(cmd) && !/\bsudo\b/.test(cmd || '');
    const item = {
      id, label: row.label, required: row.required, status, found,
      mandatory: extra.mandatory !== undefined ? extra.mandatory : true,
      agentMayInstall, install: OK_STATES.has(status) ? null : cmd,
      ...(extra.path ? { path: extra.path } : {}), ...(extra.note ? { note: extra.note } : {}),
    };
    items.push(item);
    return item;
  };
  const envWith = () => {
    const sepChar = ctx.platform === 'win32' ? ';' : ':';
    const env = { ...ctx.env };
    const key = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') || 'PATH';
    if (pathPrepend.length) env[key] = [...pathPrepend, env[key] || ''].join(sepChar);
    if (recorded.JAVA_HOME) env.JAVA_HOME = recorded.JAVA_HOME;
    return env;
  };
  const versionOf = (bin, args, parse) => { const r = ctx.exec(bin, args, { env: envWith() }); return r.code === 0 ? parse(r.out) : null; };

  // node — this process is node, so it exists; check its version (and npx, which the browser MCP uses).
  const nodeMajor = parseInt(ctx.nodeVersion, 10);
  const npx = ctx.exec('npx', ['--version']);
  if (nodeMajor < REQUIRED.node) add('node', 'wrong-version', `node ${ctx.nodeVersion}`);
  else if (npx.code !== 0) add('node', 'missing', `node ${ctx.nodeVersion}, npx not found`);
  else add('node', 'ok', `node ${ctx.nodeVersion}`);

  // git
  const gitOf = (out) => (String(out).match(/git version (\d+\.\d+\.\d+)/) || [])[1] || null;
  let gitV = versionOf('git', ['--version'], gitOf);
  let gitStatus = gitV ? 'ok' : 'missing';
  if (!gitV) {
    for (const f of candidateDirs(ctx, 'git', state)) {
      const v = versionOf(f, ['--version'], gitOf);
      if (v) { gitV = v; gitStatus = 'off-path'; pathPrepend.push(path.dirname(f)); break; }
    }
  }
  if (gitV && compareVersions(gitV, REQUIRED.git) < 0) gitStatus = 'wrong-version';
  add('git', gitStatus, gitV ? `git ${gitV}` : 'not found');

  if (!publish) {
    // java 17–21 — PATH first, then the usual install folders.
    const inRange = (m) => m !== null && m >= REQUIRED.javaMin && m <= REQUIRED.javaMax;
    const onPath = versionOf('java', ['-version'], parseJavaMajor);
    let javaStatus;
    let javaFound = onPath === null ? 'not found' : `Java ${onPath}`;
    let javaPath = null;
    if (inRange(onPath)) javaStatus = 'ok';
    else {
      const hit = candidateDirs(ctx, 'java', state).map((f) => ({ f, m: versionOf(f, ['-version'], parseJavaMajor) }))
        .filter((c) => inRange(c.m)).sort((a, b) => b.m - a.m)[0];
      if (hit) {
        javaStatus = 'off-path'; javaPath = hit.f; javaFound = `Java ${hit.m} at ${hit.f}${onPath !== null ? ` (PATH has Java ${onPath})` : ''}`;
        recorded.JAVA_HOME = path.dirname(path.dirname(hit.f));
        pathPrepend.push(path.dirname(hit.f));
      } else javaStatus = onPath === null ? 'missing' : 'wrong-version';
    }
    add('java', javaStatus, javaFound, javaPath ? { path: javaPath } : {});

    // maven — PATH first, then the usual install folders; the Java Maven runs on must also be 17–21.
    const javaOk = OK_STATES.has(javaStatus);
    let mvn = versionOf('mvn', ['-v'], parseMaven);
    let mvnPath = null;
    if (!mvn || !mvn.version) {
      for (const f of candidateDirs(ctx, 'mvn', state)) {
        const r = versionOf(f, ['-v'], parseMaven);
        if (r && r.version) { mvn = r; mvnPath = f; break; }
      }
    }
    let mvnStatus;
    let mvnNote;
    if (!mvn || !mvn.version) mvnStatus = 'missing';
    else if (compareVersions(mvn.version, REQUIRED.maven) < 0) mvnStatus = 'wrong-version';
    else if (javaOk && mvn.javaMajor !== null && !inRange(mvn.javaMajor)) {
      mvnStatus = 'wrong-version';
      mvnNote = `Maven runs on Java ${mvn.javaMajor}; set JAVA_HOME to a Java 17–21 installation`;
    } else mvnStatus = mvnPath ? 'off-path' : 'ok';
    if (mvnPath && mvnStatus === 'off-path') { recorded.MAVEN_BIN = path.dirname(mvnPath); pathPrepend.push(path.dirname(mvnPath)); }
    add('maven', mvnStatus, mvn && mvn.version ? `Maven ${mvn.version}${mvn.java ? ` on Java ${mvn.java}` : ''}${mvnPath ? ` at ${mvnPath}` : ''}` : 'not found',
      { ...(mvnPath ? { path: mvnPath } : {}), ...(mvnNote ? { note: mvnNote } : {}) });

    // novus-pin — the pinned Novus artifacts in the local Maven repository.
    const settings = mavenSettings(ctx, mvnPath || null);
    const missingArtifacts = NOVUS_ARTIFACTS.filter((a) => !ctx.exists(path.join(settings.localRepository, 'com', '3pillarglobal', a, version, `${a}-${version}.pom`)));
    const pinOk = missingArtifacts.length === 0;
    add('novus-pin', pinOk ? 'ok' : 'missing', pinOk ? `${version} in ${settings.localRepository}` : `missing: ${missingArtifacts.join(', ')} ${version}`);

    // novus-home — a Novus clone holding the pinned commit; needed only to install the pin.
    const novusHome = opts.novusHome || ctx.env.NOVUS_HOME || state.NOVUS_HOME || null;
    let nhStatus;
    let nhFound;
    if (!novusHome) { nhStatus = 'missing'; nhFound = 'NOVUS_HOME not set'; }
    else if (!ctx.exists(path.join(novusHome, 'pom.xml')) || !ctx.exists(path.join(novusHome, '.git'))) { nhStatus = 'missing'; nhFound = `${novusHome} is not a Novus clone`; }
    else if (ctx.exec('git', ['-C', novusHome, 'cat-file', '-e', `${pin}^{commit}`], { env: envWith() }).code !== 0) { nhStatus = 'stale'; nhFound = `${novusHome} lacks commit ${pin.slice(0, 7)}`; }
    else {
      nhStatus = 'ok'; nhFound = novusHome; validNovusHome = novusHome;
      if (!ctx.env.NOVUS_HOME) recorded.NOVUS_HOME = novusHome;
    }
    add('novus-home', pinOk && nhStatus !== 'ok' ? 'skipped' : nhStatus, pinOk && nhStatus !== 'ok' ? 'not needed — the pin is installed' : nhFound, { mandatory: !pinOk });

    // playwright-browsers — the Chromium build Playwright (section 1 stack) launches.
    const cache = playwrightCache(ctx);
    const chromium = path.join(cache, `chromium-${REQUIRED.playwrightChromium}`);
    const pwOk = ctx.exists(path.join(chromium, 'INSTALLATION_COMPLETE'));
    add('playwright-browsers', pwOk ? 'ok' : 'missing', pwOk ? chromium : `no chromium-${REQUIRED.playwrightChromium} in ${cache}`);

    // maven-central — a warning only: a proxy or mirror can make Maven work when this probe cannot.
    if (settings.mirror) add('maven-central', 'skipped', 'a Maven mirror is configured', { mandatory: false });
    else {
      const up = await ctx.reach('https://repo.maven.apache.org/maven2/');
      add('maven-central', up ? 'ok' : 'unreachable', up ? 'reachable' : 'not reachable directly (fine if Maven uses a proxy)', { mandatory: false });
    }
  }

  // Repo host CLI (common/repo-host.md Section 2); az and its sign-in for the board gate (NA-02), which
  // reads the ticket's status and tags on every run except --publish.
  if (opts.host === 'GITHUB') {
    const gh = ctx.exec('gh', ['--version']);
    add('gh', gh.code === 0 ? 'ok' : 'missing', gh.code === 0 ? String(gh.out).split(/\r?\n/)[0] : 'not found');
    if (gh.code === 0) {
      const auth = ctx.exec('gh', ['auth', 'status']);
      add('gh-auth', auth.code === 0 ? 'ok' : 'signed-out', auth.code === 0 ? 'signed in' : 'not signed in');
    }
  }
  const board = !publish && !opts.noBoard;   // --fix-pr runs with --no-board (NA-17)
  const needAz = opts.host === 'AZURE_REPOS' || board;
  if (needAz) {
    const az = ctx.exec('az', ['--version']);
    add('az', az.code === 0 ? 'ok' : 'missing', az.code === 0 ? (String(az.out).match(/azure-cli\s+(\S+)/) || ['', 'installed'])[1] : 'not found');
    if (az.code === 0) {
      // az boards (the board gate) and az repos both need the extension.
      const ext = ctx.exec('az', ['extension', 'show', '--name', 'azure-devops']);
      add('az-devops', ext.code === 0 ? 'ok' : 'missing', ext.code === 0 ? 'installed' : 'not installed');
      if (board) {
        const acct = ctx.exec('az', ['account', 'show']);
        add('az-login', acct.code === 0 ? 'ok' : 'signed-out', acct.code === 0 ? 'signed in' : 'not signed in');
      }
    }
  }

  // Record tools found off PATH (and a valid NOVUS_HOME) for this clone's later commands.
  if (opts.state && Object.keys(recorded).length) {
    const merged = { ...state, ...recorded };
    if (JSON.stringify(merged) !== JSON.stringify(state)) ctx.writeFile(opts.state, JSON.stringify(merged, null, 2) + '\n');
  }

  const failing = items.filter((i) => i.mandatory && !OK_STATES.has(i.status));
  return {
    ok: failing.length === 0,
    platform: osName,
    items,
    failing: failing.map((i) => i.id),
    env: {
      pathPrepend,
      ...(recorded.JAVA_HOME ? { JAVA_HOME: recorded.JAVA_HOME } : {}),
      ...(validNovusHome ? { NOVUS_HOME: validNovusHome } : {}),
    },
  };
}

// ---------------------------------------------------------------------------------------------------
// Menu lists (NA-19): which stories Options A, B and C offer. Inputs are files the agent writes from
// git, the repo host and the board; this function only sorts them.

const AUTOMATION_TITLE = '[AUTOMATION]';
const AUTOMATION_TAG = 'Automation-Verified';
const OWN_REPLY = 'AIRE novus-automate:';

const eqi = (a, b) => String(a == null ? '' : a).trim().toLowerCase() === String(b == null ? '' : b).trim().toLowerCase();

// "<ref>\t<path>" lines (git ls-tree -r --name-only output, prefixed with its ref). A plan folder is a
// directory holding a *-test-steps.md file whose name starts with digits and a hyphen. The first ref
// listed wins when two refs hold the same ID.
function planFolders(text) {
  const out = new Map();
  for (const raw of String(text).replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const tab = line.indexOf('\t');
    const ref = tab >= 0 ? line.slice(0, tab).trim() : '';
    const file = (tab >= 0 ? line.slice(tab + 1) : line).trim().replace(/\\/g, '/');
    if (!/-test-steps\.md$/.test(file)) continue;
    const folder = file.slice(0, file.lastIndexOf('/'));
    const m = /^(\d+)-/.exec(folder.slice(folder.lastIndexOf('/') + 1));
    if (!m || out.has(m[1])) continue;
    out.set(m[1], { ref, folder });
  }
  return out;
}

// One normalised PR: { number, url, state: OPEN|MERGED|CLOSED, title, head, comments: [{ author, body, at, resolved }] }.
function prTicket(pr) {
  const m = /^automation\/(\d+)-/.exec(String(pr.head || ''));
  if (!m || !String(pr.title || '').startsWith(AUTOMATION_TITLE)) return null;
  return m[1];
}

function prRound(pr) {
  const m = /-r(\d+)$/.exec(String(pr.head || ''));
  return m ? Number(m[1]) : 1;
}

// Unanswered review comments: not resolved, not empty, not the skill's own reply, and newer than the
// skill's newest reply (every fix round replies to every comment it read).
function unansweredComments(pr) {
  const comments = Array.isArray(pr.comments) ? pr.comments : [];
  const time = (c) => { const t = Date.parse(c.at || ''); return Number.isNaN(t) ? 0 : t; };
  const own = comments.filter((c) => String(c.body || '').trim().startsWith(OWN_REPLY));
  const lastReply = own.reduce((max, c) => Math.max(max, time(c)), 0);
  return comments.filter((c) => {
    const body = String(c.body || '').trim();
    return body && !c.resolved && !body.startsWith(OWN_REPLY) && time(c) > lastReply;
  }).length;
}

// az boards query -o json: an array of { id, fields: {...} } (or { value | workItems: [...] }).
function boardItems(json) {
  const list = Array.isArray(json) ? json : (json && (json.value || json.workItems)) || [];
  const out = new Map();
  for (const w of list) {
    const f = (w && w.fields) || {};
    const id = String(f['System.Id'] != null ? f['System.Id'] : w.id);
    out.set(id, {
      type: f['System.WorkItemType'] || '',
      state: f['System.State'] || '',
      column: f['System.BoardColumn'] || '',
      title: f['System.Title'] || '',
      tags: String(f['System.Tags'] || '').split(';').map((t) => t.trim()).filter(Boolean),
    });
  }
  return out;
}

// A Status Map value is "<State>/<Column>" (a board column) or "<State>" (state only).
function hasStatus(item, mapValue) {
  const v = String(mapValue || '');
  const slash = v.indexOf('/');
  if (slash < 0) return eqi(item.state, v);
  return eqi(item.state, v.slice(0, slash)) && eqi(item.column, v.slice(slash + 1));
}

function menuLists({ plansText, prs, board, inTesting, closed }) {
  if (!inTesting || !closed) return { ok: false, error: 'the In Testing and Closed Status Map values are required' };
  const plans = planFolders(plansText || '');
  const items = boardItems(board);
  const byTicket = new Map();
  for (const pr of Array.isArray(prs) ? prs : []) {
    const id = prTicket(pr);
    if (!id) continue;
    if (!byTicket.has(id)) byTicket.set(id, []);
    byTicket.get(id).push(pr);
  }
  const ids = [...new Set([...plans.keys(), ...byTicket.keys()])].sort((a, b) => Number(a) - Number(b));
  const lists = { A: [], B: [], C: [], waiting: [], notes: [] };
  for (const id of ids) {
    const item = items.get(id);
    if (!item) { lists.notes.push(`${id}: not found on the board`); continue; }
    if (eqi(item.type, 'Bug')) continue;
    const status = hasStatus(item, inTesting) ? 'In Testing' : hasStatus(item, closed) ? 'Closed' : null;
    if (!status) continue;
    const tagged = item.tags.some((t) => eqi(t, AUTOMATION_TAG));
    const own = (byTicket.get(id) || []).slice().sort((a, b) => prRound(a) - prRound(b) || Number(a.number) - Number(b.number));
    const open = own.filter((p) => p.state === 'OPEN').pop();
    const merged = own.filter((p) => p.state === 'MERGED').pop();
    const pr = (p, extra = {}) => ({ number: p.number, url: p.url, head: p.head, ...extra });
    const base = { id, title: item.title, type: item.type, status };
    if (open) {
      const n = unansweredComments(open);
      (n ? lists.B : lists.waiting).push({ ...base, pr: pr(open, { openComments: n }) });
      continue;
    }
    if (tagged) continue;
    if (merged) { lists.C.push({ ...base, pr: pr(merged) }); continue; }
    if (plans.has(id)) lists.A.push({ ...base, plan: plans.get(id) });
  }
  return { ok: true, ...lists };
}

function parseFlags(args) {
  const out = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--publish') out.publish = true;
    else if (a === '--mode') out.mode = args[++i];
    else if (a === '--host') out.host = args[++i];
    else if (a === '--state') out.state = args[++i];
    else if (a === '--novus-home') out.novusHome = args[++i];
    else if (a === '--no-board') out.noBoard = true;
    else return { error: `unknown option: ${a}` };
  }
  if (out.mode && !['local', 'env'].includes(out.mode)) return { error: `--mode must be local or env, not ${out.mode}` };
  if (out.host && !['GITHUB', 'AZURE_REPOS'].includes(out.host)) return { error: `--host must be GITHUB or AZURE_REPOS, not ${out.host}` };
  return out;
}

function parseListFlags(args) {
  const names = { '--plans': 'plans', '--prs': 'prs', '--board': 'board', '--in-testing': 'inTesting', '--closed': 'closed' };
  const out = {};
  for (let i = 0; i < args.length; i++) {
    const key = names[args[i]];
    if (!key || i + 1 >= args.length) return { error: `unknown or incomplete option: ${args[i]}` };
    out[key] = args[++i];
  }
  const missing = Object.entries(names).filter(([, k]) => !out[k]).map(([f]) => f);
  return missing.length ? { error: `missing ${missing.join(', ')}` } : out;
}

// ---------------------------------------------------------------------------------------------------
// CLI

function print(obj) { process.stdout.write(JSON.stringify(obj, null, 2) + '\n'); }

async function main(argv) {
  const [cmd, a, b] = argv;
  const usage = (detail) => { print({ ok: false, error: `${detail ? detail + ' — ' : ''}usage: probe <url> | hash-case <plan> <TC-ID> | hash-body <java> <method> | scan <dir> | url-scan <dir> | markers <java-file|dir> | failures <results.xml> <test-dir> [screenshots-dir] | preflight [--mode local|env] [--host GITHUB|AZURE_REPOS] [--publish] [--no-board] [--state <file>] [--novus-home <dir>] | lists --plans <file> --prs <file> --board <file> --in-testing <value> --closed <value>` }); return 2; };
  switch (cmd) {
    case 'probe': {
      if (!a) return usage();
      const r = await probe(a);
      print(r);
      return r.ok ? 0 : 1;
    }
    case 'hash-case': { if (!a || !b) return usage(); const r = hashCase(a, b); print(r); return r.ok ? 0 : 2; }
    case 'hash-body': { if (!a || !b) return usage(); const r = hashBody(a, b); print(r); return r.ok ? 0 : 2; }
    case 'scan': { if (!a) return usage(); const r = scanDir(a); print(r); return r.ok ? 0 : 1; }
    case 'url-scan': { if (!a) return usage(); const r = scanDir(a, { urlOnly: true }); print(r); return r.ok ? 0 : 1; }
    case 'failures': { if (!a || !b) return usage(); const r = failuresIn(a, b, argv[3]); print(r); return r.ok ? 0 : 1; }
    case 'markers': { if (!a) return usage(); const r = markersIn(a); print(r); return r.ok ? 0 : 1; }
    case 'lists': {
      const flags = parseListFlags(argv.slice(1));
      if (flags.error) return usage(flags.error);
      let input;
      try {
        input = {
          plansText: fs.readFileSync(flags.plans, 'utf8'),
          prs: JSON.parse(fs.readFileSync(flags.prs, 'utf8')),
          board: JSON.parse(fs.readFileSync(flags.board, 'utf8')),
          inTesting: flags.inTesting,
          closed: flags.closed,
        };
      } catch (e) { print({ ok: false, error: `cannot read the inputs: ${e.message}` }); return 2; }
      const r = menuLists(input);
      print(r);
      return r.ok ? 0 : 2;
    }
    case 'preflight': {
      const flags = parseFlags(argv.slice(1));
      if (flags.error) return usage(flags.error);
      const r = await preflight(flags);
      print(r);
      return r.ok ? 0 : 1;
    }
    default: return usage();
  }
}

module.exports = {
  normalise, sha256, caseText, hashCase, lexJava, stripComments, codeOnly, methodBody, hashBody,
  doNotUsePatterns, checkDoNotUse, checkAnnotations, urlProblem, checkUrlsJava, checkUrlsProperties,
  scanDir, probe, main,
  REQUIRED, referencePin, prerequisiteTable, installCommands, compareVersions, parseJavaMajor, parseMaven,
  expandGlob, preflight, parseFlags, markersInSource, markersIn, failedMethods, failuresIn,
  planFolders, unansweredComments, boardItems, hasStatus, menuLists, parseListFlags,
};

if (require.main === module) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { print({ ok: false, error: e.message }); process.exitCode = 2; });
}
