# Code Review - Story 1.2: Refuse unknown and unsafe paths

**Date**: 2026-12-07
**Reviewed By**: REVIEWER (aire)
**Review Number**: 1
**Review Mode**: INITIAL_REVIEW
**Review Target**: Story 1.2
**Status**:  APPROVED
**Tracker ID**: 749

## Review Summary
**Components Reviewed**: `tests/unit/server-refusals.test.js` (new); `src/server.js` read as the code under test (unchanged)
**Stories in Scope**: 1.2
**Tests Reviewed**: Yes — statically; suite NOT re-run  **Changed-line coverage**: N/A — no testable source changed (from the Unit Test & Coverage gate; `src/server.js` whole file 97.99%)
**Security Baseline (SECURITY-01…16, diff-scoped)**: 16/16 checked · 3 compliant · 13 N/A · Findings: 0 Blocker / 0 High (blocking) · 0 Medium / 0 Low (advisory) · 3 pre-existing (Story 1.1, not re-reported) → report: `reports/code-security-reviews/story-1.2-security-review-v1.md`
**Overall Assessment**: Every acceptance criterion is met. The refusal behaviour is enforced by the allow-list Story 1.1 shipped (`src/server.js:46-51`, `:73-76`), and this story adds a thorough test suite that proves it, including that no file outside the site folder is ever read.

## AC & Requirements Verification

### Story 1.2: Refuse unknown and unsafe paths
| # | AC / Requirement | Verdict | Evidence / Gap |
|---|------------------|---------|----------------|
| AC-1 | Non-site path → 404 with a short plain-text message | Met | `src/server.js:73-76`; tests `tests/unit/server-refusals.test.js:99-124` (6 unknown paths, no file read, pages still load) |
| AC-2 | Traversal paths → 404, nothing outside the site folder read | Met | `src/server.js:50` (exact allow-list key before any fs call), `:78` (reads only `route.file`); tests `:126-174` (16 variants incl. the 3 AC paths, zero reads each, all reads inside the site folder, server stays up) |
| AC-3 | Folder path other than `/` → 404, no listing | Met | `src/server.js:50`; tests `:176-200` (8 folder paths, no file names in body; `/` returns the home page) |
| AC-4 | Unexpected read failure → 500, generic message, no stack or path | Met | `src/server.js:79-86`, `:62-68`; tests `:202-259` (EISDIR → 500 `Internal Server Error`, body free of path/code/stack, log line has code and file name only, server keeps serving; missing page is 404 not 500) |
| AC-5 | Unit tests cover the refusals; at least 90% of lines added or changed | Met | 37 new tests, 62/62 passing; no source lines changed (gate N/A by its rule); `src/server.js` 97.99% |
| REQ-F-10 | Any other path → 404 with a short plain message | Met | AC-1 evidence |
| REQ-NF-06 | Only known site files; traversal refused and never read; no listing; generic errors | Met | AC-2, AC-3, AC-4 evidence |
| REQ-NF-05 | `node --test` unit tests, 90% of changed lines | Met | `node:test` suite; gate N/A (test-only diff) |

## Issues Found

No issues — all acceptance criteria and requirements verified as Met; diff is clean against SECURITY-01…16 at Blocker and High.

## Issue Summary
| # | ID | Severity | AC/Requirement or SECURITY rule | File | Status |
|---|-----|----------|----------------|------|--------|

**Counts**: Blockers: 0 | High: 0 — of which security: 0 Blocker / 0 High · Advisory (non-blocking): 0

## Approval Status
**Decision**: APPROVED
**Reason**: All 5 ACs and the 3 covered requirements are Met with code and test evidence; no Blocker or High finding, security included.
