'use strict';

// The framework payload: the exact files aire-annexus installs, bundled into the
// package at build time (scripts/build-payload.js) as payload/files/** plus
// payload/payload.json (version, source commit, per-file hashes).

const fs = require('fs');
const path = require('path');
const { HelixError, normalizeEol, normHash, isSafeRel, toAbs } = require('./fsutil');
const { buildManagedGitattributes } = require('./blocks');
const { SETTINGS_REL, parseFrameworkHooks } = require('./settings');

const VERSION_RE = /^\*\*AIRE Framework Version: ([0-9]+(?:\.[0-9]+)*)\*\*/m;
const SKILL_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

function readFrameworkVersion(claudeText) {
  const m = VERSION_RE.exec(claudeText);
  return m ? m[1] : null;
}

function isTreePath(rel) {
  if (!isSafeRel(rel)) return false;
  if (rel.startsWith('aire-workflow/')) return true;
  const m = /^\.claude\/skills\/([^/]+)\/.+/.exec(rel);
  return Boolean(m && SKILL_NAME_RE.test(m[1]));
}

function skillOf(rel) {
  const m = /^\.claude\/skills\/([^/]+)\//.exec(rel);
  return m ? m[1] : null;
}

// files: Map<relPosixPath, Buffer> holding CLAUDE.md, .gitattributes, the tree files and, when the
// framework has one, .claude/settings.json (its Claude Code hooks).
function createPayload({ files, packageVersion, sourceCommit = 'unknown', sourceDirty = false }) {
  const claudeBuf = files.get('CLAUDE.md');
  const gaBuf = files.get('.gitattributes');
  if (!claudeBuf) throw new HelixError('Payload is missing CLAUDE.md.');
  if (!gaBuf) throw new HelixError('Payload is missing .gitattributes.');

  const claudeMdBody = normalizeEol(claudeBuf).toString('utf8').replace(/^\uFEFF/, '');
  const frameworkVersion = readFrameworkVersion(claudeMdBody);
  if (!frameworkVersion) throw new HelixError('Payload CLAUDE.md has no "**AIRE Framework Version: N**" line.');
  const gaText = normalizeEol(gaBuf).toString('utf8').replace(/^\uFEFF/, '');
  const gitattributesBlock = buildManagedGitattributes(gaText);

  const tree = new Map();
  const skills = new Set();
  for (const [rel, buf] of files) {
    if (rel === 'CLAUDE.md' || rel === '.gitattributes' || rel === SETTINGS_REL) continue;
    if (!isTreePath(rel)) {
      throw new HelixError(`Payload file "${rel}" is outside aire-workflow/ and .claude/skills/<skill>/.`);
    }
    const norm = normalizeEol(buf);
    tree.set(rel, { buf: norm, hash: normHash(norm) });
    const s = skillOf(rel);
    if (s) skills.add(s);
  }
  if (![...tree.keys()].some((r) => r.startsWith('aire-workflow/'))) {
    throw new HelixError('Payload has no aire-workflow/ files.');
  }
  // The hooks merged into the user's .claude/settings.json; absent in frameworks that predate them.
  const settingsBuf = files.get(SETTINGS_REL);
  const claudeHooks = settingsBuf ? parseFrameworkHooks(normalizeEol(settingsBuf).toString('utf8')) : null;
  return {
    frameworkVersion,
    packageVersion,
    sourceCommit,
    sourceDirty,
    claudeMdBody,
    gitattributesBlock,
    claudeHooks,
    tree,
    skills: [...skills].sort(),
  };
}

function loadPayload(dir) {
  const metaPath = path.join(dir, 'payload.json');
  if (!fs.existsSync(metaPath)) {
    throw new HelixError(`Framework payload not found at ${dir}. Reinstall aire-annexus, or install it from an AIRE-Annexus git clone with npm link.`);
  }
  let meta;
  try {
    meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  } catch (e) {
    throw new HelixError(`Framework payload metadata is unreadable (${e.message}). Reinstall aire-annexus.`);
  }
  if (!meta || typeof meta.files !== 'object' || meta.files === null) {
    throw new HelixError('Framework payload metadata has no file list. Reinstall aire-annexus.');
  }
  const files = new Map();
  for (const [rel, hash] of Object.entries(meta.files)) {
    if (!isSafeRel(rel)) throw new HelixError(`Framework payload lists an unsafe path "${rel}".`);
    let buf;
    try {
      buf = fs.readFileSync(toAbs(path.join(dir, 'files'), rel));
    } catch (e) {
      throw new HelixError(`Framework payload file "${rel}" is missing. Reinstall aire-annexus.`);
    }
    if (normHash(buf) !== hash) throw new HelixError(`Framework payload file "${rel}" is corrupted (hash mismatch). Reinstall aire-annexus.`);
    files.set(rel, buf);
  }
  const payload = createPayload({
    files,
    packageVersion: meta.packageVersion,
    sourceCommit: meta.sourceCommit,
    sourceDirty: meta.sourceDirty,
  });
  if (meta.frameworkVersion && meta.frameworkVersion !== payload.frameworkVersion) {
    throw new HelixError(`Framework payload metadata says v${meta.frameworkVersion} but its CLAUDE.md says v${payload.frameworkVersion}. Rebuild the package.`);
  }
  return payload;
}

function compareVersions(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d < 0 ? -1 : 1;
  }
  return 0;
}

module.exports = {
  VERSION_RE,
  SKILL_NAME_RE,
  readFrameworkVersion,
  isTreePath,
  skillOf,
  createPayload,
  loadPayload,
  compareVersions,
};
