# API Test Steps — 750 Send security headers on every response

**Purpose**: verify, from outside, that the four security headers are present on successful pages, the
stylesheet, refusals and errors.
**Scope**: Story 1.3 AC-5 (headers on a 200 and a 404, plus test evidence). The header values
themselves (AC-1 to AC-4) are in security-test-steps.md.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 1.3 (750), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: the team has no deployment pipeline for this local-only site — confirm with the dev team how the tested build is identified |
| Services the test needs | none |
| Test data / accounts to seed | none; a terminal with `curl` |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-API-01 — All four headers on a 200 page and the stylesheet

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-06 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `/`, `/styles.css` (once Story 2.1 is merged) |

**Steps**
1. Run `curl -sI http://127.0.0.1:3000/`.
2. Run `curl -sI http://127.0.0.1:3000/styles.css`.

**Expected result**
- Each response has `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options` and `Referrer-Policy`.

**Pass/Fail criteria**: PASS when all four headers are on both responses; any missing header is a FAIL.
**Cleanup**: none.

### TC-API-02 — All four headers on a 404 refusal

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-06 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `/does-not-exist.html`, `/src/` |

**Steps**
1. Run `curl -sI http://127.0.0.1:3000/does-not-exist.html` and `curl -sI http://127.0.0.1:3000/src/`.

**Expected result**
- Status `404`, and all four security headers are present on both.

**Pass/Fail criteria**: PASS when all four headers are on both 404s; any missing header is a FAIL.
**Cleanup**: none.

### TC-API-03 — Unit-test evidence checks the headers on a 200 and a 404

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-05 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Story 1.3 PR merged; its unit-test evidence published under `reports/unit-test-evidence/` |
| **Test data** | none |

**Steps**
1. Run `npm test` at the project root.
2. Open Story 1.3's unit-test evidence report.

**Expected result**
- All tests pass.
- The report names tests checking all four headers on a 200 and on a 404, and shows changed-line coverage of at least 90%.

**Pass/Fail criteria**: PASS when both response kinds are tested for all four headers and coverage is at least 90%; otherwise FAIL.
**Cleanup**: none.
