#!/usr/bin/env node
'use strict';
// novus-tools.cjs — deterministic helpers for the /novus-automate skill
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
//   lists --plans <file> --prs <file.json> --board <file.json> --in-testing <map value> --closed <map value>
//         [--recheck <dir>]          the /novus-automate menu lists (NA-19): A automatable stories (and
//                                    merged ones whose TO CONFIRM cases are answered, from <dir>),
//                                    B open Automation PRs with unanswered comments, C merged ones.
//
// Hashes, scans and the menu lists are computed here, never by the model.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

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
// Menu lists (NA-19): which stories Options A, B and C offer. Inputs are files the agent writes from
// git, the repo host and the board; this function only sorts them.

const AUTOMATION_TITLE = '[AUTOMATION]';
const AUTOMATION_TAG = 'automation-verified';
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

// The cases a merged summary (tests/e2e/automation/<ID>.md) recorded as not-automated with the reason
// TO CONFIRM: [{ tc, planFile }] from its "## Cases" table. planFile is the base name of the Plan file cell.
function toConfirmCases(summaryText) {
  const lines = String(summaryText || '').replace(/\r\n?/g, '\n').split('\n');
  const start = lines.findIndex((l) => /^## Cases\s*$/.test(l));
  if (start < 0) return [];
  const cells = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim().replace(/^`|`$/g, '').trim());
  let header = null;
  const out = [];
  for (let i = start + 1; i < lines.length && !/^## /.test(lines[i]); i++) {
    const l = lines[i].trim();
    if (!l.startsWith('|')) { if (header && l) break; continue; }
    const row = cells(l);
    if (!header) { header = row.map((c) => c.toLowerCase()); continue; }
    if (row.every((c) => /^:?-+:?$/.test(c))) continue;
    const col = (name) => row[header.indexOf(name)] || '';
    if (!eqi(col('state'), 'not-automated') || !col('reason').includes('TO CONFIRM')) continue;
    const tc = col('tc');
    const planFile = col('plan file').replace(/\\/g, '/').split('/').pop();
    if (tc && planFile) out.push({ tc, planFile });
  }
  return out;
}

// Recheck folder: <dir>/<ID>/summary.md (the merged summary on origin/<base>) and <dir>/<ID>/plans/<file>
// (each in-scope plan file as it is now). A TO CONFIRM case is answered when the current plan still has
// the case and its text no longer contains TO CONFIRM.
function answeredToConfirm(recheckDir, id) {
  if (!recheckDir) return [];
  const read = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };
  const summary = read(path.join(recheckDir, id, 'summary.md'));
  if (summary === null) return [];
  const answered = [];
  for (const { tc, planFile } of toConfirmCases(summary)) {
    const plan = read(path.join(recheckDir, id, 'plans', planFile));
    if (plan === null) continue;
    const text = caseText(plan, tc);
    if (text !== null && !text.includes('TO CONFIRM')) answered.push(tc);
  }
  return answered;
}

function menuLists({ plansText, prs, board, inTesting, closed, recheckDir }) {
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
    if (merged && plans.has(id)) {
      // A later round: TO CONFIRM cases answered since the merged round, tagged or not.
      const resolved = answeredToConfirm(recheckDir, id);
      if (resolved.length) lists.A.push({ ...base, plan: plans.get(id), round: prRound(merged) + 1, resolved });
    }
    if (tagged) continue;
    if (merged) { lists.C.push({ ...base, pr: pr(merged) }); continue; }
    if (plans.has(id)) lists.A.push({ ...base, plan: plans.get(id) });
  }
  return { ok: true, ...lists };
}

function parseListFlags(args) {
  const names = { '--plans': 'plans', '--prs': 'prs', '--board': 'board', '--in-testing': 'inTesting', '--closed': 'closed' };
  const optional = { '--recheck': 'recheck' };
  const out = {};
  for (let i = 0; i < args.length; i++) {
    const key = names[args[i]] || optional[args[i]];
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
  const usage = (detail) => { print({ ok: false, error: `${detail ? detail + ' — ' : ''}usage: probe <url> | hash-case <plan> <TC-ID> | hash-body <java> <method> | scan <dir> | url-scan <dir> | markers <java-file|dir> | failures <results.xml> <test-dir> [screenshots-dir] | lists --plans <file> --prs <file> --board <file> --in-testing <value> --closed <value> [--recheck <dir>]` }); return 2; };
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
          recheckDir: flags.recheck,
        };
        if (flags.recheck && !fs.statSync(flags.recheck).isDirectory()) throw new Error(`${flags.recheck} is not a folder`);
      } catch (e) { print({ ok: false, error: `cannot read the inputs: ${e.message}` }); return 2; }
      const r = menuLists(input);
      print(r);
      return r.ok ? 0 : 2;
    }
    default: return usage();
  }
}

module.exports = {
  normalise, sha256, caseText, hashCase, lexJava, stripComments, codeOnly, methodBody, hashBody,
  doNotUsePatterns, checkDoNotUse, checkAnnotations, urlProblem, checkUrlsJava, checkUrlsProperties,
  scanDir, probe, main,
  markersInSource, markersIn, failedMethods, failuresIn,
  planFolders, unansweredComments, boardItems, hasStatus, toConfirmCases, answeredToConfirm, menuLists, parseListFlags,
};

if (require.main === module) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { print({ ok: false, error: e.message }); process.exitCode = 2; });
}
