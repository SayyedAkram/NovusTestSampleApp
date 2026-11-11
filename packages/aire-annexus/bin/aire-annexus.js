#!/usr/bin/env node
'use strict';

const path = require('path');
const { run } = require('../lib/cli');

// AIRE_ANNEXUS_PAYLOAD_DIR is for the package's own tests. Normal use: the AIRE-Annexus
// clone this package lives in (git clone + npm link), else the bundled payload/.
process.exitCode = run(process.argv.slice(2), {
  payloadDir: process.env.AIRE_ANNEXUS_PAYLOAD_DIR || null,
  pkgDir: path.join(__dirname, '..'),
});
