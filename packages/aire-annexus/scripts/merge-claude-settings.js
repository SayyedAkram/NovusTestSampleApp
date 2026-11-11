#!/usr/bin/env node
'use strict';

// Merges the framework's Claude Code hooks (the framework's own .claude/settings.json) into a
// repository's .claude/settings.json with the same code aire-annexus uses, so the distribution pull
// request and the CLI write the same file. Used by .github/workflows/distribute-framework.yml.
//
// Usage: node scripts/merge-claude-settings.js <framework-root> <target-repo-root>
// Prints the action (created / added / updated / unchanged); exits 1, writing nothing, on a refusal.

const fs = require('fs');
const path = require('path');
const { HelixError, readFileOrNull, atomicWriteFile, checkPathSafe } = require('../lib/fsutil');
const { SETTINGS_REL, parseFrameworkHooks, mergeClaudeSettings } = require('../lib/settings');

function main([frameworkRoot, targetRoot]) {
  if (!frameworkRoot || !targetRoot) {
    console.error('usage: merge-claude-settings.js <framework-root> <target-repo-root>');
    return 2;
  }
  try {
    const hooks = parseFrameworkHooks(fs.readFileSync(path.join(frameworkRoot, SETTINGS_REL), 'utf8'));
    checkPathSafe(targetRoot, SETTINGS_REL, 'file'); // never write through a symlink, as aire-annexus does not
    const target = path.join(targetRoot, SETTINGS_REL);
    const res = mergeClaudeSettings(readFileOrNull(target), hooks);
    if (res.action !== 'unchanged') atomicWriteFile(target, res.content);
    console.log(`${SETTINGS_REL}: ${res.action}${res.hooksDisabled ? ' (warning: "disableAllHooks" is true, so the AIRE document checks will not run)' : ''}`);
    return 0;
  } catch (e) {
    if (!(e instanceof HelixError) && e.code !== 'ENOENT') throw e;
    console.error(e.message);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
