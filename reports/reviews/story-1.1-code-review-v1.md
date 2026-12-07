# Code Review - Story 1.1: Serve the site on localhost

**Date**: 2026-12-07
**Reviewed By**: REVIEWER (aire)
**Review Number**: 1
**Review Mode**: INITIAL_REVIEW
**Review Target**: Story 1.1
**Status**:  APPROVED
**Tracker ID**: 748

## Review Summary
**Components Reviewed**: `src/server.js`, `tests/unit/server.test.js`, `package.json`, `package-lock.json`
**Stories in Scope**: 1.1
**Tests Reviewed**: Yes — statically; suite NOT re-run  **Changed-line coverage**: 98.0% (from the Unit Test & Coverage gate — not re-measured)
**Security Baseline (SECURITY-01…16, diff-scoped)**: 16/16 checked · 5 compliant · 8 N/A · Findings: 0 Blocker / 0 High (blocking) · 2 Medium / 1 Low (advisory) · 0 pre-existing → report: `reports/code-security-reviews/story-1.1-security-review-v1.md`
**Overall Assessment**: Every acceptance criterion and every covered requirement is met by the code, with unit tests for each. The security pass found no Critical or High issue on the changed surface; three advisory items are listed below.

## AC & Requirements Verification

### Story 1.1: Serve the site on localhost
| # | AC / Requirement | Verdict | Evidence / Gap |
|---|------------------|---------|----------------|
| AC-1 | `npm start` starts the server on 127.0.0.1:3000 and prints the address | Met | `package.json:8`; `src/server.js:10-11` (HOST, DEFAULT_PORT), `src/server.js:125-127` (listen on HOST, log); tests "running the server prints the address…", "start() binds to 127.0.0.1 only…" |
| AC-2 | `PORT` overrides the port | Met | `src/server.js:99-111` (resolvePort), `src/server.js:115` (default from `process.env.PORT`); tests in "AC-2" suite incl. invalid PORT exit 1 |
| AC-3 | `/` returns `src/site/index.html`, 200, `text/html; charset=utf-8` | Met | `src/server.js:12` (DEFAULT_SITE_DIR), `src/server.js:21`, `src/server.js:88`; tests "GET / returns index.html…" |
| AC-4 | Page or stylesheet by path, 200, matching type with charset | Met | `src/server.js:22-26` (ROUTES), `src/server.js:53-60` (send); one test per path, HEAD test |
| AC-5 | Built-ins only; `npm test` uses `node --test`; at least 90% changed lines | Met | `src/server.js:6-8` (`node:` only), `package.json` (no dependencies; test script `node --test …`); coverage 98.0% (146/149) |
| REQ-F-10 | Local static server: 127.0.0.1, 3000/PORT, prints address, serves `/` and each page and the stylesheet at a stable path, any other path 404 with a short plain message | Met | AC-1 to AC-4 evidence; `src/server.js:74-76` (404 `Not Found`, text/plain) |
| REQ-F-03 | Home page served at `/` | Met | `src/server.js:21` |
| REQ-NF-02 | Built-ins only, no runtime npm dependencies | Met | `src/server.js:6-8`; `package.json` has only `devDependencies` |
| REQ-NF-05 | `node --test` unit tests, at least 90% of changed lines | Met for this story's lines (98.0%). The page-structure tests and the traversal and header-specific tests belong to Stories 1.2, 1.3 and 2.1 to 3.3 | `tests/unit/server.test.js` |

## Issues Found

No issues — all acceptance criteria and requirements verified as Met; diff is clean against SECURITY-01…16 at Blocker and High.

## Security — Advisory (non-blocking)
- **SEC-001 (Medium, SECURITY-04)** — `src/server.js:71`: Node's built-in 400 reply to a malformed request carries no security headers (no `clientError` handler). Story 1.3 may take it.
- **SEC-002 (Medium, SECURITY-03)** — `src/server.js:39-41, 125`: console logging per architecture Section 6; no structured logger or central log service. Recommend recording it as a security decision in architecture.md Section 11.
- **SEC-003 (Low, SECURITY-10)** — `package.json`: no documented `npm audit` step or SBOM.

None of these is pre-existing; none is fed to remediation.

## Issue Summary
| # | ID | Severity | AC/Requirement or SECURITY rule | File | Status |
|---|-----|----------|----------------|------|--------|

**Counts**: Blockers: 0 | High: 0 — of which security: 0 Blocker / 0 High · Advisory (non-blocking): 3

## Approval Status
**Decision**: APPROVED
**Reason**: All 5 ACs and the 4 covered requirements are Met with code and test evidence; no Blocker or High finding, security included.
