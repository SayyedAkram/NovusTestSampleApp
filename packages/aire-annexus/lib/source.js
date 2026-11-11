'use strict';

// Reading the framework straight from an AIRE-Annexus git clone. Used two ways:
//   - at runtime, when aire-annexus runs from a clone (git clone + npm link), so a
//     `git pull` takes effect immediately with no rebuild;
//   - by scripts/build-payload.js, to bundle the same files into payload/ for npm pack.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { HelixError, normalizeEol, toAbs, walkFiles, lstatOrNull } = require('./fsutil');
const { isTreePath, VERSION_RE } = require('./payload');
const { SETTINGS_REL } = require('./settings');

const SOURCE_PATHS = ['CLAUDE.md', '.gitattributes', 'aire-workflow', '.claude/skills', SETTINGS_REL];
const SINGLE_FILES = new Set(['CLAUDE.md', '.gitattributes', SETTINGS_REL]);
const JUNK = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

function git(repoRoot, args) {
  try {
    return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (_) {
    return null;
  }
}

// The AIRE-Annexus repo root when pkgDir is <root>/packages/aire-annexus inside a clone,
// otherwise null. An installed copy (node_modules/aire-annexus) never matches: its
// parent folder is not "packages" and it ships without scripts/.
function findSourceRepo(pkgDir) {
  if (path.basename(path.dirname(pkgDir)) !== 'packages') return null;
  if (!lstatOrNull(path.join(pkgDir, 'scripts', 'build-payload.js'))) return null;
  const root = path.resolve(pkgDir, '..', '..');
  for (const p of ['aire-workflow', '.claude/skills', '.gitattributes']) {
    if (!lstatOrNull(toAbs(root, p))) return null;
  }
  let claude;
  try {
    claude = fs.readFileSync(path.join(root, 'CLAUDE.md'), 'utf8');
  } catch (_) {
    return null;
  }
  return VERSION_RE.test(claude) ? root : null;
}

// Map<relPosixPath, Buffer> of the framework files, text normalised to LF.
// With git: tracked files plus untracked ones that are not git-ignored.
function collectSourceFiles(repoRoot) {
  const rels = new Set();
  const listed = git(repoRoot, ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...SOURCE_PATHS]);
  if (listed !== null) {
    for (const r of listed.split('\0')) if (r) rels.add(r);
  } else {
    for (const f of SINGLE_FILES) rels.add(f); // a missing one is skipped below
    for (const base of ['aire-workflow', '.claude/skills']) {
      const { files, links } = walkFiles(toAbs(repoRoot, base));
      if (links.length) throw new HelixError(`Symbolic links are not allowed in the framework: ${links.map((l) => `${base}/${l}`).join(', ')}`);
      for (const f of files) rels.add(`${base}/${f}`);
    }
  }
  const files = new Map();
  for (const rel of [...rels].sort()) {
    if (JUNK.has(path.posix.basename(rel))) continue;
    const st = lstatOrNull(toAbs(repoRoot, rel));
    if (!st) continue; // tracked but deleted in the working tree
    if (st.isSymbolicLink()) throw new HelixError(`Symbolic links are not allowed in the framework: ${rel}`);
    if (!st.isFile()) continue;
    if (!SINGLE_FILES.has(rel) && !isTreePath(rel)) {
      throw new HelixError(`${rel} is not inside aire-workflow/ or a .claude/skills/<skill>/ folder`);
    }
    files.set(rel, normalizeEol(fs.readFileSync(toAbs(repoRoot, rel))));
  }
  return files;
}

function sourceGitInfo(repoRoot) {
  const sourceCommit = (git(repoRoot, ['rev-parse', 'HEAD']) || 'unknown').trim();
  const dirty = git(repoRoot, ['status', '--porcelain', '--', ...SOURCE_PATHS]);
  return { sourceCommit, sourceDirty: Boolean(dirty && dirty.trim()) };
}

// "1.0" -> "1.0", "2" -> "2.0": the major.minor the package version must carry.
function expectedPackageMinor(frameworkVersion) {
  const fw = frameworkVersion.split('.');
  return `${fw[0]}.${fw[1] || '0'}`;
}

module.exports = { findSourceRepo, collectSourceFiles, sourceGitInfo, expectedPackageMinor, SOURCE_PATHS };
