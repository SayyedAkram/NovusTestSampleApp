# Code Generation Plan — Story 1.2: Refuse unknown and unsafe paths

> **Tracker ID**: [749](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/749) · **Epic**: [737](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/737)
> **Branch**: `story/1.2-refuse-unknown-and-unsafe-paths` (cut from `origin/feat/NovusTestSampleApp` @ 0594bd4)
> **Requires**: 1.1 (PR #2 merged) · **Enables**: 1.3 · **Touches**: `src/server.js`, `tests/unit/server-refusals.test.js`
> **AIRE**: v1.1 · This plan is the single source of truth for this story's code generation.

Coding guidelines: none — `spec/context-project/coding-guidelines/` holds no files; skipped.
Design reference: none covers this component — built from ACs, `architecture.md` Sections 3, 5, 6, REQ-NF-06 and the Security Baseline.
UI/UX design standards: N/A — UI/UX Mockups not enabled; no UI touched by this story.
Figma exact match: N/A — no exact-match Figma design.

## Story context

- **ACs**: AC-1 a non-site path returns 404 with a short plain-text message · AC-2 traversal paths
  (`/../package.json`, `/%2e%2e/package.json`, `/..%2fpackage.json`) return 404 and no file outside the
  site folder is read · AC-3 a folder path other than `/` returns 404 and never lists contents · AC-4 an
  unexpected read failure returns 500 with a generic message, no stack trace or internal path · AC-5 unit
  tests cover these refusals and at least 90% of the lines this story adds or changes.
- **Covers**: REQ-F-10 (404 for any other path), REQ-NF-06 (only known site files; traversal refused and
  never read; no listing; generic errors), REQ-NF-05 (`node --test`, 90% of changed lines).
- **Interfaces**: uses `createServer({ siteDir, logError })` and `ROUTES` from `src/server.js` (Story 1.1).
- **Data**: none.

## Starting state and scope

Story 1.1 shipped the full server contract under its recorded scope decision: the request path must
equal a key of the frozen `ROUTES` allow-list (query string removed, own-property lookup) before any
file is touched, and the file read uses only the allow-listed name joined to the site folder. Every
refusal in this story's ACs and manual test plan (TC-API-01 to 06, TC-SEC-01 to 04) is therefore
already enforced by `src/server.js`. This story delivers the dedicated refusal test suite
`tests/unit/server-refusals.test.js`, and changes `src/server.js` only if a test exposes a gap.

## Steps

- [x] **Step 1: Project structure setup** — N/A: `package.json` and the test script exist (Story 1.1).
- [x] **Step 2: Package installs** — N/A: no new package.
- [x] **Step 3: Business logic** (REQ-F-10, REQ-NF-06; AC-1 to AC-4) — review `src/server.js` against
      every refusal case; change it only for a failing refusal test. Expected: no change.
- [x] **Step 4: Business logic summary** — record the outcome of Step 3 in Execution notes.
- [x] **Step 5: API layer generation** — N/A: no endpoint; files only (architecture Section 5).
      API contract tests: N/A — no endpoint added or changed.
- [x] **Step 6: Repository layer / database migrations** — N/A: no data.
- [x] **Step 7: Frontend components** — N/A: no UI.
- [x] **Step 8: Unit tests** (REQ-F-10, REQ-NF-06, REQ-NF-05; AC-1 to AC-5) —
      `tests/unit/server-refusals.test.js` with `node:test`, against a temporary site folder that has a
      sentinel file next to it (outside the site folder) and with `fs.readFile` observed:
      - AC-1: unknown page paths (`/about.html`, `/index.htm`, `/INDEX.HTML`, `/styles.css.map`) → 404
        `Not Found`, `text/plain; charset=utf-8`, and no file read; site pages still load afterwards.
      - AC-2: the three AC traversal paths and the test plan variants (backslash, double-encoded,
        repeated, null byte, `/src/server.js`, `/index.html/../../package.json`, drive and absolute
        paths) → 404, body never contains the sentinel, `fs.readFile` never called with a path outside
        the site folder; the server still answers `/` with 200 afterwards.
      - AC-3: folder paths (`/site/`, `/src/`, `/tests/`, `/node_modules/`, `//`, `/index.html/`) → 404,
        no listing; `/` → 200 home page (boundary).
      - AC-4: a read failure other than not-found (a folder where a page should be) → 500 `Internal
        Server Error`, body free of paths, stack frames and error codes; the logged line carries only the
        error code and the allow-listed file name; the server keeps serving.
      - Run with `--experimental-test-coverage` and the lcov reporter.
- [x] **Step 9: API contract tests** — N/A (Step 5).
- [x] **Step 10: Test placement** — `tests/unit/server-refusals.test.js` at the top level of
      `tests/unit/` (server tests, architecture Section 3).
- [x] **Step 11: Full regression vs baseline** — baseline 25/25; zero new failures.
- [x] **Step 12: Static evals** — D2 `node --check` on changed `.js`, D4 `npm audit`, D5 licences, D7 the
      `git diff` secrets scan; D1, D3, D6 N/A (no tool in the repo).
- [x] **Step 13: Judge score checkpoint** — J1 and J2 against `spec/plans/judge-rubrics.md` v1.0.0.
- [x] **Step 14: Eval scorecard** — `eval.json` and `eval-summary.md`.
- [x] **Step 15: Test plan check** — `test-plans/737-welcome-home-page-with-info-page-navigation/749-refuse-unknown-and-unsafe-paths/` on the base branch.
- [x] **Step 16: Documentation** — none needed; deployment artifacts N/A (local only).

## Trace summary (REQ / AC → plan steps)

| REQ / AC | Plan steps |
|---|---|
| REQ-F-10 | 3, 8 |
| REQ-NF-06 | 3, 8 |
| REQ-NF-05 | 8 |
| AC-1 | 3, 8 |
| AC-2 | 3, 8 |
| AC-3 | 3, 8 |
| AC-4 | 3, 8 |
| AC-5 | 8 |

Trace completeness: 3/3 covered REQ-IDs and 5/5 ACs appear in at least one tagged step.

## Execution notes

- **Step 3 / Step 4 outcome**: no change to `src/server.js`. Every refusal test passed against the
  Story 1.1 server unchanged: unknown, case-variant and folder paths, plain, encoded, double-encoded,
  backslash, null-byte, drive and absolute traversal paths all return 404 `Not Found` before any file
  is read, and a non-not-found read failure returns the generic 500. The diff is the new test file only.
- **Coverage gate**: N/A — no testable source changed (Step 11a rule). Whole-file coverage of
  `src/server.js` from the same run: 97.99% (146/149).
- **Self-healing**: SH-LOOP-1 attempt 1 of 3 — a test assertion defect (the leak list held `Error`,
  which the expected body `Internal Server Error` contains); fixed to `Error:`; 62/62 pass.
- **D7**: 2 pattern matches on `passwd` in the `/etc/passwd` traversal inputs — triaged, not secrets.
- **Results**: unit tests 62/62 (37 new); coverage N/A; API contract N/A; placement PASS; regression
  0 new failures; static D2, D4, D5, D7 PASS, D1, D3, D6 N/A; J1 1.000, J2 1.000; test plan present
  (749-refuse-unknown-and-unsafe-paths, 12 cases).
