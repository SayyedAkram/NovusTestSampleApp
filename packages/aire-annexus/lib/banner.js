'use strict';

// Proprietary notice shown at the start of `aire-annexus init` and `aire-annexus update`
// (same notice as the AIRE v0.5 CLI). The version comes from the framework's
// CLAUDE.md, never a literal, and every line is padded to the box width.

const WIDTH = 78; // characters between the two side borders

function center(text) {
  const left = Math.floor((WIDTH - text.length) / 2);
  return ' '.repeat(left) + text + ' '.repeat(WIDTH - text.length - left);
}

function indent(text) {
  return `  ${text}`.padEnd(WIDTH, ' ');
}

function bannerLines(frameworkVersion) {
  const body = [
    '',
    center(`AIRE Annexus V${frameworkVersion}`),
    center('by 3Pillar Global'),
    '',
    indent('Copyright © 2026 3Pillar Global, Inc. All Rights Reserved.'),
    indent('PROPERTY OF 3PILLAR GLOBAL, INC. - CONFIDENTIAL & PROPRIETARY'),
    indent(`License: Proprietary - 3Pillar Background IP  |  v${frameworkVersion}`),
    '',
    indent('This file contains 3Pillar Pre-Existing Materials. When used in client'),
    indent('deliveries, this component is licensed pursuant to the Master Services'),
    indent('Agreement between 3Pillar Global and the client.'),
    indent('USE RESTRICTIONS: Unauthorized use, reproduction, or distribution'),
    indent('is strictly prohibited.'),
    '',
  ].map((l) => `║${l.padEnd(WIDTH, ' ').slice(0, WIDTH)}║`);
  return ['', `╔${'═'.repeat(WIDTH)}╗`, ...body, `╚${'═'.repeat(WIDTH)}╝`, ''];
}

module.exports = { bannerLines, WIDTH };
