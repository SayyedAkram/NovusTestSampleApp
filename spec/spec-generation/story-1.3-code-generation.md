# Code Generation Plan — Story 1.3: Send security headers on every response

> **Tracker ID**: [750](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/750) · **Epic**: [737](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/737)
> **Branch**: `story/1.3-send-security-headers-on-every-response` (cut from `origin/feat/NovusTestSampleApp` @ 17a9e2a)
> **Requires**: 1.2 (PR #3 merged) · **Enables**: none · **Touches**: `src/server.js`, `tests/unit/server-headers.test.js`
> **AIRE**: v1.1 · This plan is the single source of truth for this story's code generation.

Coding guidelines: none — `spec/context-project/coding-guidelines/` does not exist; skipped.
Design reference: none covers this component — built from ACs, `architecture.md` Section 6, REQ-NF-06 and the Security Baseline (SECURITY-04).
UI/UX design standards: N/A — UI/UX Mockups not enabled; no UI touched by this story.
Figma exact match: N/A — no exact-match Figma design.

## Story context

- **ACs**: AC-1 every response (200, 404, 500) carries a CSP that allows no scripts, stylesheets only
  from the site, and forbids framing (`frame-ancestors 'none'`) · AC-2 `X-Content-Type-Options: nosniff`
  · AC-3 `X-Frame-Options: DENY` · AC-4 `Referrer-Policy: no-referrer` · AC-5 unit tests check all four
  headers on a 200 and a 404 and cover at least 90% of the lines this story adds or changes.
- **Covers**: REQ-NF-06 (security headers on every response), REQ-NF-05.
- **Interfaces**: `createServer()` and `SECURITY_HEADERS` in `src/server.js` (Story 1.1).
- **Data**: none.

## Starting state and gap

Story 1.1 (recorded scope decision) already sends `SECURITY_HEADERS` — the four architecture
Section 6 headers plus `Strict-Transport-Security` (SECURITY-04) — through `send()` on every 200, 404
and 500 the request handler writes. One response path skips them: a request Node's HTTP parser rejects
before the handler runs (malformed request line or headers) gets Node's built-in `400 Bad Request` with
no headers. Story 1.1's security review recorded this as SEC-001 (SECURITY-04) and the J2 judge scored
J2-A02 0.9 for it, assigning it to this story. "Every response" in AC-1 to AC-4 includes it.

## Steps

- [x] **Step 1: Project structure setup** — N/A: no new files outside the touch set.
- [x] **Step 2: Package installs** — N/A: no new package.
- [x] **Step 3: Business logic** (REQ-NF-06; AC-1 to AC-4) — in `src/server.js`:
      - Add a fixed `BAD_REQUEST_RESPONSE`: `HTTP/1.1 400 Bad Request`, every `SECURITY_HEADERS`
        entry, `Content-Type: text/plain; charset=utf-8`, `Content-Length`, `Connection: close`, body
        `Bad Request` — built once from `SECURITY_HEADERS`, so the header set has one source.
      - Add `handleClientError(err, socket)`: if the socket is no longer writable or the client reset
        the connection, destroy it; otherwise end it with `BAD_REQUEST_RESPONSE` (Node.js documented
        `clientError` pattern; no request data or error detail is echoed).
      - `createServer()` registers it with `server.on('clientError', handleClientError)`.
      - No change to the header values or to the 200/404/500 paths.
- [x] **Step 4: Business logic summary** — record the change in Execution notes.
- [x] **Step 5: API layer generation** — N/A: no endpoint. API contract tests: N/A — no endpoint added or changed.
- [x] **Step 6: Repository layer / database migrations** — N/A: no data.
- [x] **Step 7: Frontend components** — N/A: no UI.
- [x] **Step 8: Unit tests** (REQ-NF-06, REQ-NF-05; AC-1 to AC-5) — `tests/unit/server-headers.test.js`:
      - The four headers (and HSTS) with exact values on a 200 page, a 200 stylesheet, a 404 and a 500.
      - AC-1 CSP parsed into directives: `default-src 'none'` and no `script-src` (no scripts),
        `style-src 'self'` only (no `unsafe-inline`, no other source), `frame-ancestors 'none'`.
      - A malformed request sent over a raw socket gets `400 Bad Request` carrying all the headers,
        a plain-text generic body, and the server keeps serving afterwards.
      - `clientError` on a socket that is no longer writable, or after `ECONNRESET`, destroys the socket
        and writes nothing.
      - Run with `--experimental-test-coverage` and lcov; at least 90% of changed lines.
- [x] **Step 9: API contract tests** — N/A (Step 5).
- [x] **Step 10: Test placement** — `tests/unit/server-headers.test.js` at the top level of `tests/unit/`.
- [x] **Step 11: Full regression vs baseline** — baseline 85/85; zero new failures.
- [x] **Step 12: Static evals** — D2 `node --check`, D4 `npm audit`, D5 licences (no change), D7 secrets; D1, D3, D6 N/A.
- [x] **Step 13: Judge score checkpoint** — J1 and J2 against `spec/plans/judge-rubrics.md` v1.0.0.
- [x] **Step 14: Eval scorecard** — `eval.json` and `eval-summary.md`.
- [x] **Step 15: Test plan check** — `test-plans/737-welcome-home-page-with-info-page-navigation/750-send-security-headers-on-every-response/` on the base branch.
- [x] **Step 16: Documentation** — none; deployment artifacts N/A.

## Trace summary (REQ / AC → plan steps)

| REQ / AC | Plan steps |
|---|---|
| REQ-NF-06 | 3, 8 |
| REQ-NF-05 | 8 |
| AC-1 | 3, 8 |
| AC-2 | 3, 8 |
| AC-3 | 3, 8 |
| AC-4 | 3, 8 |
| AC-5 | 8 |

Trace completeness: 2/2 covered REQ-IDs and 5/5 ACs appear in at least one tagged step.

## Execution notes

- **Step 3 / Step 4 outcome**: `src/server.js` adds `BAD_REQUEST_RESPONSE` (line 44, a fixed 400 built
  from `SECURITY_HEADERS` plus `Content-Type`, `Content-Length`, `Connection: close` and body
  `Bad Request`) and `handleClientError(err, socket)` (line 85: destroy on `ECONNRESET` or an unwritable
  socket, otherwise end with the fixed 400), registered in `createServer()` (line 118). Header values
  and the 200/404/500 paths are unchanged. Closes Story 1.1 SEC-001 / J2-A02 0.9.
- **Results**: unit tests 99/99 (14 new); changed-line coverage 100% (26/26); API contract N/A;
  placement PASS; regression 0 new failures; static D2, D4, D5, D7 PASS, D1, D3, D6 N/A; J1 1.000,
  J2 1.000; test plan present (750-send-security-headers-on-every-response). All self-healing loops 0/3.
