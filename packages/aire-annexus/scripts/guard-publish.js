#!/usr/bin/env node
'use strict';

// Runs on `npm publish` (prepublishOnly). aire-annexus carries proprietary
// framework content, so publishing to the public npm registry by accident must
// be impossible. Publish to a private registry (npm --registry <url> publish, or
// "publishConfig" in package.json), or set AIRE_ANNEXUS_ALLOW_PUBLIC_NPM=1 if a
// public release has been approved.

const registry = process.env.npm_config_registry || '';
const isPublic = registry === '' || /^https?:\/\/registry\.npmjs\.org\/?$/i.test(registry) || /^https?:\/\/registry\.yarnpkg\.com\/?$/i.test(registry);

if (isPublic && process.env.AIRE_ANNEXUS_ALLOW_PUBLIC_NPM !== '1') {
  console.error(`guard-publish: refusing to publish aire-annexus to the public registry (${registry || 'default'}).`);
  console.error('Publish to your private registry instead, or set AIRE_ANNEXUS_ALLOW_PUBLIC_NPM=1 if a public release is approved.');
  process.exit(1);
}
