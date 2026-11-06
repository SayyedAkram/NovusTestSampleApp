#!/usr/bin/env node
'use strict';

// Bundles the framework files from the AIRE-Annexus repo root into payload/ for
// `npm pack`: CLAUDE.md, .gitattributes, .claude/settings.json (the hooks), aire-workflow/**,
// .claude/skills/<skill>/**.
// Not needed for a git clone + npm link install, which reads the clone live.
// Fails if the package version does not match the canonical "AIRE Framework
// Version" line in CLAUDE.md.
//
// Usage: node scripts/build-payload.js [--out <dir>]

const fs = require('fs');
const path = require('path');
const { normHash, toAbs, lstatOrNull } = require('../lib/fsutil');
const { createPayload } = require('../lib/payload');
const { collectSourceFiles, sourceGitInfo, expectedPackageMinor, SOURCE_PATHS } = require('../lib/source');

const PKG_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(PKG_DIR, '..', '..');
const PKG = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'package.json'), 'utf8'));

function fail(msg) {
  console.error(`build-payload: ${msg}`);
  process.exit(1);
}

function main() {
  const outIdx = process.argv.indexOf('--out');
  const outDir = outIdx > -1 ? path.resolve(process.argv[outIdx + 1] || fail('--out needs a directory')) : path.join(PKG_DIR, 'payload');

  for (const need of SOURCE_PATHS) {
    if (!lstatOrNull(toAbs(REPO_ROOT, need))) fail(`${need} not found at the repo root ${REPO_ROOT}`);
  }

  let files;
  let payload;
  const { sourceCommit, sourceDirty } = sourceGitInfo(REPO_ROOT);
  try {
    files = collectSourceFiles(REPO_ROOT);
    payload = createPayload({ files, packageVersion: PKG.version, sourceCommit, sourceDirty });
  } catch (e) {
    fail(e.message);
  }

  // package version major.minor must equal the framework version (patch is free for package-only fixes).
  const want = expectedPackageMinor(payload.frameworkVersion);
  const have = PKG.version.split('.').slice(0, 2).join('.');
  if (have !== want) {
    fail(`package.json version ${PKG.version} does not match AIRE Framework Version ${payload.frameworkVersion} in CLAUDE.md. Set "version" to ${want}.<patch>.`);
  }

  fs.rmSync(outDir, { recursive: true, force: true });
  const meta = {
    packageVersion: PKG.version,
    frameworkVersion: payload.frameworkVersion,
    sourceCommit,
    sourceDirty,
    files: {},
  };
  for (const [rel, buf] of files) {
    const dest = toAbs(path.join(outDir, 'files'), rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
    meta.files[rel] = normHash(buf);
  }
  fs.writeFileSync(path.join(outDir, 'payload.json'), `${JSON.stringify(meta, null, 2)}\n`);

  console.log(`build-payload: AIRE v${payload.frameworkVersion}, ${files.size} files, ${payload.skills.length} skills, commit ${sourceCommit.slice(0, 12)} -> ${path.relative(PKG_DIR, outDir) || outDir}`);
  if (sourceDirty) console.warn('build-payload: WARNING - framework files have uncommitted changes; this payload does not match any commit.');
}

main();
