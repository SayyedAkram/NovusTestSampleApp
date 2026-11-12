'use strict';

// Marker-block merging for the two files aire-annexus shares with the user:
// CLAUDE.md (AIRE block on top, user content below) and .gitattributes
// (AIRE block appended, user entries kept). Only the text between the markers
// is ever replaced; every byte outside it is preserved, including the file's
// line-ending style and UTF-8 BOM.

const { AireError, isBinary } = require('./fsutil');

const CLAUDE_START = '<!-- aire-annexus:START - managed by aire-annexus, do not edit inside this block. Put your project instructions below the aire-annexus:END line. -->';
const CLAUDE_END = '<!-- aire-annexus:END -->';
const CLAUDE_START_RE = /^<!-- aire-annexus:START\b.*-->\s*$/;
const CLAUDE_END_RE = /^<!-- aire-annexus:END\b.*-->\s*$/;

// Same markers the framework's own .gitattributes (and distribute-framework.yml) use,
// so repos installed by either channel are recognised. The start pattern is exact:
// AIRE v0.5 wrote "# === AIRE SDLC Agentic Framework — auto-managed ..." blocks, which
// are not ours and are left alone.
const GA_DEFAULT_START = '# === AIRE — auto-managed (do not edit by hand) ===';
const GA_DEFAULT_END = '# === end AIRE ===';
const GA_START_RE = /^# === AIRE (—|-) auto-managed\b/;
const GA_END_RE = /^# === end AIRE ===\s*$/;

// Present in every AIRE CLAUDE.md; both together identify an unmarked (legacy) install.
const LEGACY_VERSION_RE = /^\*\*AIRE Framework Version: [0-9]/m;
const LEGACY_PRIORITY_RE = /^# PRIORITY: This workflow OVERRIDES all other built-in workflows/m;

const BOM = '\uFEFF';

function decodeText(buf, label) {
  if (buf.length >= 2 && ((buf[0] === 0xff && buf[1] === 0xfe) || (buf[0] === 0xfe && buf[1] === 0xff))) {
    throw new AireError(`${label} is UTF-16 encoded. Convert it to UTF-8 and re-run.`);
  }
  if (isBinary(buf)) throw new AireError(`${label} contains binary data; refusing to merge into it.`);
  let text = buf.toString('utf8');
  const bom = text.startsWith(BOM);
  if (bom) text = text.slice(1);
  return { text, bom };
}

function detectEol(text) {
  const crlf = (text.match(/\r\n/g) || []).length;
  const lf = (text.match(/\n/g) || []).length - crlf;
  return crlf > 0 && crlf >= lf ? '\r\n' : '\n';
}

function splitLines(text) {
  const lines = text.split(/\r?\n/);
  if (/\r?\n$/.test(text)) lines.pop();
  return lines;
}

function joinLines(lines, eol, bom) {
  return Buffer.from((bom ? BOM : '') + lines.join(eol) + eol, 'utf8');
}

function findBlock(lines, startRe, endRe) {
  const starts = [];
  const ends = [];
  lines.forEach((l, i) => {
    if (startRe.test(l)) starts.push(i);
    else if (endRe.test(l)) ends.push(i);
  });
  if (starts.length === 0 && ends.length === 0) return { status: 'none' };
  if (starts.length === 1 && ends.length === 1 && starts[0] < ends[0]) {
    return { status: 'one', start: starts[0], end: ends[0] };
  }
  let reason = `found ${starts.length} start marker line(s) and ${ends.length} end marker line(s)`;
  if (starts.length === 1 && ends.length === 1) reason = 'the end marker comes before the start marker';
  return { status: 'invalid', reason };
}

function assertNoMarkers(lines, startRe, endRe, label) {
  if (lines.some((l) => startRe.test(l) || endRe.test(l))) {
    throw new AireError(`${label} contains a line that looks like an aire-annexus marker; the payload is invalid.`);
  }
}

// ── CLAUDE.md ────────────────────────────────────────────────────────────

// frameworkBody: the framework CLAUDE.md as an LF string.
function mergeClaudeMd(existingBuf, frameworkBody) {
  const innerLines = splitLines(frameworkBody.replace(/\n+$/, '') + '\n');
  assertNoMarkers(innerLines, CLAUDE_START_RE, CLAUDE_END_RE, 'The framework CLAUDE.md');
  const newInner = innerLines.join('\n');
  const block = [CLAUDE_START, ...innerLines, CLAUDE_END];

  if (existingBuf === null) return { action: 'created', content: joinLines(block, '\n', false) };

  const { text, bom } = decodeText(existingBuf, 'CLAUDE.md');
  const eol = detectEol(text);
  if (text.trim() === '') return { action: 'created', content: joinLines(block, eol, bom) };

  const lines = splitLines(text);
  const found = findBlock(lines, CLAUDE_START_RE, CLAUDE_END_RE);
  if (found.status === 'invalid') {
    throw new AireError(`CLAUDE.md has broken aire-annexus markers (${found.reason}). Leave exactly one "<!-- aire-annexus:START ... -->" line and one "${CLAUDE_END}" line after it, then re-run.`);
  }
  if (found.status === 'one') {
    const merged = [...lines.slice(0, found.start), ...block, ...lines.slice(found.end + 1)];
    const content = joinLines(merged, eol, bom);
    return { action: content.equals(existingBuf) ? 'unchanged' : 'updated', content };
  }
  if (LEGACY_VERSION_RE.test(text) && LEGACY_PRIORITY_RE.test(text)) {
    // An AIRE CLAUDE.md copied in without markers (e.g. by distribute-framework.yml).
    const identical = lines.join('\n').replace(/\s+$/, '') === newInner.replace(/\s+$/, '');
    return { action: identical ? 'adopted' : 'adopted-legacy', content: joinLines(block, eol, bom) };
  }
  return { action: 'prepended', content: joinLines([...block, '', ...lines], eol, bom) };
}

// ── .gitattributes ───────────────────────────────────────────────────────

// Builds the managed block from the framework's .gitattributes. Lines the framework
// keeps outside its own markers (e.g. "*.sh text eol=lf") are moved inside the block,
// so a user repo gets every framework rule and nothing outside the block is ever ours.
function buildManagedGitattributes(frameworkText) {
  const lines = splitLines(frameworkText.replace(/\r\n/g, '\n'));
  const found = findBlock(lines, GA_START_RE, GA_END_RE);
  if (found.status === 'invalid') throw new AireError(`The framework .gitattributes has invalid AIRE markers (${found.reason}).`);
  const trim = (arr) => {
    const a = [...arr];
    while (a.length && a[0].trim() === '') a.shift();
    while (a.length && a[a.length - 1].trim() === '') a.pop();
    return a;
  };
  let start = GA_DEFAULT_START;
  let end = GA_DEFAULT_END;
  let inner;
  let outside = [];
  if (found.status === 'one') {
    start = lines[found.start];
    end = lines[found.end];
    inner = trim(lines.slice(found.start + 1, found.end));
    outside = trim([...lines.slice(0, found.start), '', ...lines.slice(found.end + 1)]);
  } else {
    inner = trim(lines);
  }
  const body = outside.length ? [...inner, '', ...outside] : inner;
  assertNoMarkers(body, GA_START_RE, GA_END_RE, 'The framework .gitattributes');
  return [start, ...body, end];
}

function mergeGitattributes(existingBuf, blockLines) {
  if (existingBuf === null) return { action: 'created', content: joinLines(blockLines, '\n', false) };

  const { text, bom } = decodeText(existingBuf, '.gitattributes');
  const eol = detectEol(text);
  if (text.trim() === '') return { action: 'created', content: joinLines(blockLines, eol, bom) };

  const lines = splitLines(text);
  const found = findBlock(lines, GA_START_RE, GA_END_RE);
  if (found.status === 'invalid') {
    throw new AireError(`.gitattributes has broken AIRE markers (${found.reason}). Leave exactly one "# === AIRE ..." line and one "${GA_DEFAULT_END}" line after it, then re-run.`);
  }
  if (found.status === 'one') {
    const merged = [...lines.slice(0, found.start), ...blockLines, ...lines.slice(found.end + 1)];
    const content = joinLines(merged, eol, bom);
    return { action: content.equals(existingBuf) ? 'unchanged' : 'updated', content };
  }
  const kept = [...lines];
  while (kept.length && kept[kept.length - 1].trim() === '') kept.pop();
  return { action: 'appended', content: joinLines([...kept, '', ...blockLines], eol, bom) };
}

module.exports = {
  CLAUDE_START,
  CLAUDE_END,
  GA_DEFAULT_END,
  mergeClaudeMd,
  mergeGitattributes,
  buildManagedGitattributes,
  splitLines,
  detectEol,
  decodeText,
  BOM,
};
