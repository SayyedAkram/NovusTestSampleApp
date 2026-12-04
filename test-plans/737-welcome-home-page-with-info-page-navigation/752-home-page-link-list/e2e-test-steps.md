# E2E Test Steps — 752 Home page link list

**Purpose**: verify, as a visitor, that the home page shows a numbered list of the three links in order,
each opening its page in the same tab, with the Back button returning home.
**Scope**: Story 2.2 AC-1, AC-2, AC-3 and AC-5. Keyboard reach and focus (AC-4) are in
accessibility-test-steps.md.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 2.2 (752), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: the team has no deployment pipeline for this local-only site — confirm with the dev team how the tested build is identified |
| Services the test needs | the site server, started with `npm start` |
| Test data / accounts to seed | none; current Chrome, Edge and Firefox. The target pages come from Stories 3.1–3.3: until they merge, a link opening a 404 is expected and recorded "target not yet available", not a FAIL |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-E2E-01 — Numbered list of exactly three links in the right order

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-02 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Server running; home page open in Chrome |
| **Test data** | none |

**Steps**
1. Look at the list below the heading.
2. In the Console, run `document.querySelectorAll('ol a').length` and `[...document.querySelectorAll('ol a')].map(a=>a.textContent.trim())`.

**Expected result**
- The list shows numbers 1, 2, 3.
- Exactly `3` links, reading `Personal Information`, `Contact Information`, `Hobby`, in that order.

**Pass/Fail criteria**: PASS when there are three numbered links in that order with exact text; otherwise FAIL.
**Cleanup**: none.

### TC-E2E-02 — No extra or bullet-style links (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-02 |
| **Type** | E2E |
| **Priority** | P3 |
| **Preconditions** | Home page open |
| **Test data** | none |

**Steps**
1. In the Console, run `document.querySelectorAll('a').length` and `document.querySelectorAll('ul').length`.

**Expected result**
- `3` links in total on the page; `0` bullet lists — the list is numbered, not bulleted, and there is no fourth link.

**Pass/Fail criteria**: PASS when there are exactly three links and no bullet list; otherwise FAIL.
**Cleanup**: none.

### TC-E2E-03 — Each link points to its page

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-02, REQ-F-04, REQ-F-05, REQ-F-06 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Home page open |
| **Test data** | none |

**Steps**
1. Hover each link and read the address in the browser's status bar, or run `[...document.querySelectorAll('ol a')].map(a=>a.getAttribute('href'))`.
2. Click each link in turn, then return home.

**Expected result**
- The targets are `personal-information.html`, `contact-information.html`, `hobby.html`, in list order.
- Each click opens the page at `http://127.0.0.1:3000/<target>`.

**Pass/Fail criteria**: PASS when every link has its exact target and opens it; otherwise FAIL.
**Cleanup**: none.

### TC-E2E-04 — Links open in the same tab and Back returns home

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-F-09 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Home page open in a single tab; repeat in Chrome, Edge and Firefox |
| **Test data** | none |

**Steps**
1. Click `Personal Information`.
2. Check the number of open tabs, then press the browser's Back button.
3. Repeat steps 1 and 2 for `Contact Information` and `Hobby`.

**Expected result**
- Each link opens in the same tab (no new tab or window).
- Back returns to the home page at `/` with the heading and list shown.

**Pass/Fail criteria**: PASS when every link stays in the same tab and Back returns home in all three browsers; otherwise FAIL.
**Cleanup**: none.

### TC-E2E-05 — Links carry no target attribute (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-F-09 |
| **Type** | E2E |
| **Priority** | P2 |
| **Preconditions** | Home page open |
| **Test data** | none |

**Steps**
1. In the Console, run `document.querySelectorAll('a[target]').length`.

**Expected result**
- `0` — no link has a `target` attribute.

**Pass/Fail criteria**: PASS when the count is 0; otherwise FAIL.
**Cleanup**: none.

### TC-E2E-06 — Unit-test evidence covers the link list

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-05 |
| **Type** | E2E |
| **Priority** | P2 |
| **Preconditions** | Story 2.2 PR merged; its unit-test evidence published under `reports/unit-test-evidence/` |
| **Test data** | none |

**Steps**
1. Run `npm test` at the project root.
2. Open Story 2.2's unit-test evidence report.

**Expected result**
- All tests pass; the report names tests for the numbered list, three links, their order, text, targets and the absence of `target`.

**Pass/Fail criteria**: PASS when those checks exist and pass; otherwise FAIL.
**Cleanup**: none.
