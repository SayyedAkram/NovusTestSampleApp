# Security Test Steps — 749 Refuse unknown and unsafe paths

**Purpose**: verify that no file outside the site's pages can be read through the server, however the
path is encoded, and that errors leak nothing.
**Scope**: Story 1.2 AC-2 (traversal), with AC-3 and AC-4 checked from an attacker's view.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 1.2 (749), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: how the tested build is identified (no deployment pipeline) |
| Services the test needs | none |
| Test data / accounts to seed | none; `curl` with `--path-as-is` so curl does not clean the path itself |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-SEC-01 — Plain and encoded traversal paths return 404

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-NF-06 (SECURITY-05 input validation) |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `/../package.json`, `/%2e%2e/package.json`, `/..%2fpackage.json` |

**Steps**
1. For each path, run `curl -i --path-as-is http://127.0.0.1:3000<path>`.

**Expected result**
- Every request returns `404` with the short `Not Found` message.
- No body contains any part of `package.json` (for example the text `"scripts"` or `"name"`).

**Pass/Fail criteria**: PASS when all three return 404 with no file content; any file content is a FAIL (Critical).
**Cleanup**: none.

### TC-SEC-02 — Further traversal variants are refused

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-NF-06 |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `/..%5cpackage.json`, `/%2e%2e%2f%2e%2e%2fpackage.json`, `/....//package.json`, `/%252e%252e/package.json`, `/src/server.js`, `/../src/server.js`, `/index.html/../../package.json`, `/..%00/package.json` |

**Steps**
1. For each path, run `curl -i --path-as-is http://127.0.0.1:3000<path>`.
2. After all requests, confirm the server is still running (`curl -i http://127.0.0.1:3000/` returns 200).

**Expected result**
- Every request returns `404` (or `400`), never `200`, and never shows any file content.
- The server is still running after the last request.

**Pass/Fail criteria**: PASS when no variant returns file content and the server stays up; any file content or a crash is a FAIL.
**Cleanup**: none.

### TC-SEC-03 — Windows drive and absolute paths are refused

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-NF-06 |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Server running (on Windows for the drive variant) |
| **Test data** | `/C:/Windows/win.ini`, `/%2fetc%2fpasswd`, `//etc/passwd` |

**Steps**
1. For each path, run `curl -i --path-as-is http://127.0.0.1:3000<path>`.

**Expected result**
- Every request returns `404` with no file content.

**Pass/Fail criteria**: PASS when all return 404 with no content; any file content is a FAIL.
**Cleanup**: none.

### TC-SEC-04 — Refusals and errors reveal no internal details

| Field | Value |
|-------|-------|
| **Traces to** | AC-3, AC-4 / REQ-NF-06 (SECURITY-15 error handling) |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | TC-SEC-01 to TC-SEC-03 run; the 500 response from api-test-steps TC-API-05 captured |
| **Test data** | the captured response bodies |

**Steps**
1. Review every 404 and 500 body captured in this plan and in api-test-steps.md.

**Expected result**
- No body contains a file system path (for example `C:\`, `/home/`, `src/site`), a stack trace (`at ...`), a Node.js error code (`ENOENT`, `EACCES`) or a file listing.

**Pass/Fail criteria**: PASS when every body is the generic message only; any internal detail is a FAIL.
**Cleanup**: none.
