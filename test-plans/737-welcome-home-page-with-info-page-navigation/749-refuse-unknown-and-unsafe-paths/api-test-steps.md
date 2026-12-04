# API Test Steps — 749 Refuse unknown and unsafe paths

**Purpose**: verify that the server answers anything outside the site's pages with a short refusal and
never exposes other files, folder listings or internal error details.
**Scope**: Story 1.2 acceptance criteria AC-1, AC-3, AC-4 and AC-5. Path traversal (AC-2) is in
security-test-steps.md.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 1.2 (749), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: the team has no deployment pipeline for this local-only site — confirm with the dev team how the tested build is identified |
| Services the test needs | none |
| Test data / accounts to seed | none; a terminal with `curl` |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-API-01 — Unknown page path returns 404 with a short plain-text message

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-10 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running with `npm start` |
| **Test data** | `/does-not-exist.html`, `/about`, `/server.js`, `/package.json` |

**Steps**
1. For each path, run `curl -i http://127.0.0.1:3000<path>`.

**Expected result**
- Every request returns status `404`.
- `Content-Type` is `text/plain` (with or without a charset).
- The body is a short message (`Not Found`), not an HTML page, not a file's content.

**Pass/Fail criteria**: PASS when every path returns 404 with the short plain-text message; any 200, file content or long body is a FAIL.
**Cleanup**: none.

### TC-API-02 — Site pages still load after refusals (positive control)

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-10 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running; TC-API-01 just run |
| **Test data** | `/`, `/index.html` |

**Steps**
1. Run `curl -i http://127.0.0.1:3000/` and `curl -i http://127.0.0.1:3000/index.html`.

**Expected result**
- Both return `200` with `text/html; charset=utf-8` — refusals did not break normal pages.

**Pass/Fail criteria**: PASS when both return 200; anything else is a FAIL.
**Cleanup**: none.

### TC-API-03 — Folder paths return 404 with no listing

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-NF-06 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `/site/`, `/src/`, `/tests/`, `/node_modules/`, `//` |

**Steps**
1. For each path, run `curl -i http://127.0.0.1:3000<path>`.

**Expected result**
- Every request returns `404` with the short `Not Found` message.
- No body lists file or folder names.

**Pass/Fail criteria**: PASS when no folder path returns a listing or 200; any listing is a FAIL.
**Cleanup**: none.

### TC-API-04 — Root `/` is the only folder-style path that is served (boundary)

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-F-03 |
| **Type** | API |
| **Priority** | P3 |
| **Preconditions** | Server running |
| **Test data** | `/` |

**Steps**
1. Run `curl -i http://127.0.0.1:3000/`.

**Expected result**
- Status `200` with the home page HTML — not a listing.

**Pass/Fail criteria**: PASS when `/` returns the home page; a listing or 404 is a FAIL.
**Cleanup**: none.

### TC-API-05 — An unexpected read failure returns 500 with a generic message

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-06 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server stopped; a disposable local copy of the repository at the merged state; permission to change file permissions on that copy only |
| **Test data** | the copy's `src/site/hobby.html` (or any allow-listed page) |

**Steps**
1. In the disposable copy, remove read permission from `src/site/hobby.html` (Linux/macOS: `chmod 000 src/site/hobby.html`; Windows: file Properties, Security, Deny Read for your user).
2. Start the server from the copy with `npm start`.
3. Run `curl -i http://127.0.0.1:3000/hobby.html`.
4. Look at the terminal running the server.

**Expected result**
- Status `500`, `Content-Type: text/plain`, body `Internal Server Error`.
- The body has no stack trace, no Node.js error code (for example `EACCES`) and no file path.
- The server keeps running: `curl -i http://127.0.0.1:3000/` still returns 200.

**Pass/Fail criteria**: PASS when the response is a generic 500 and the server stays up; a stack trace, error code, path in the body, or a crashed server is a FAIL.
**Cleanup**: restore the file's read permission; stop the server; delete the disposable copy.

### TC-API-06 — A missing allow-listed page returns 404, not 500 (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-F-10 |
| **Type** | API |
| **Priority** | P3 |
| **Preconditions** | Disposable copy of the repository; server stopped |
| **Test data** | rename the copy's `src/site/hobby.html` to `hobby.bak` |

**Steps**
1. In the disposable copy, rename `src/site/hobby.html` to `src/site/hobby.bak`.
2. Start the server from the copy and run `curl -i http://127.0.0.1:3000/hobby.html`.

**Expected result**
- Status `404` with the short `Not Found` message (architecture Section 5: a missing allow-listed file is a 404).

**Pass/Fail criteria**: PASS when the response is 404 with no error details; a 500 or error details is a FAIL.
**Cleanup**: rename the file back; stop the server; delete the copy.

### TC-API-07 — Unit-test evidence meets the coverage gate

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-05 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Story 1.2 PR merged; its unit-test evidence published under `reports/unit-test-evidence/` |
| **Test data** | none |

**Steps**
1. Run `npm test` at the project root.
2. Open Story 1.2's unit-test evidence report.

**Expected result**
- All tests pass, including the refusal tests.
- The report shows changed-line coverage of at least 90%, and tests for unknown paths, traversal, folders and read failures.

**Pass/Fail criteria**: PASS when tests pass and coverage is at least 90%; otherwise FAIL.
**Cleanup**: none.

### TC-API-08 — Evidence below the gate is rejected (negative review)

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-05 |
| **Type** | API |
| **Priority** | P3 |
| **Preconditions** | As TC-API-07 |
| **Test data** | none |

**Steps**
1. In the evidence report, find each of the four refusal cases (unknown path, traversal, folder, read failure).

**Expected result**
- Each of the four cases has at least one named, passing unit test.

**Pass/Fail criteria**: PASS when all four cases are tested; any missing case is a FAIL, even if total coverage is at least 90%.
**Cleanup**: none.
