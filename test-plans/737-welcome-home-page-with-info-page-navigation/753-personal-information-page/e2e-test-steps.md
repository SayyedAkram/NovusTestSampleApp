# E2E Test Steps — 753 Personal Information page

**Purpose**: verify, as a visitor, that the Personal Information page shows its name as a centred heading, a "Back
to Home" link in the top-right corner, and nothing else.
**Scope**: Story 3.1 AC-1, AC-2, AC-4 and AC-5, plus the same-tab part of AC-3. Keyboard reach and
focus (AC-3) are in accessibility-test-steps.md.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 3.1 (753), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: the team has no deployment pipeline for this local-only site — confirm with the dev team how the tested build is identified |
| Services the test needs | the site server, started with `npm start` |
| Test data / accounts to seed | none; current Chrome, Edge and Firefox |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-E2E-01 — Page shows one centred "Personal Information" heading with the right title

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-04, REQ-NF-04 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | window widths 1366 px and 768 px |

**Steps**
1. In Chrome, open `http://127.0.0.1:3000/personal-information.html`.
2. Read the tab title; in the Console run `document.documentElement.lang`, `document.querySelectorAll('h1').length`, `document.querySelector('h1').textContent.trim()`.
3. Check the heading's position at about 1366 px and about 768 px wide.
4. Repeat steps 1 to 3 in Edge and Firefox.

**Expected result**
- The tab title is `Personal Information`; `lang` is `en`; exactly `1` h1 reading `Personal Information`.
- The heading is horizontally centred at the top in every browser and width.

**Pass/Fail criteria**: PASS when the title, language, single heading text and centring all match in the three browsers; otherwise FAIL.
**Cleanup**: none.

### TC-E2E-02 — Heading text is exact (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-04 |
| **Type** | E2E |
| **Priority** | P3 |
| **Preconditions** | Page open |
| **Test data** | none |

**Steps**
1. Read the heading and the tab title.

**Expected result**
- Both read exactly `Personal Information` — no misspelling, different case or extra words.

**Pass/Fail criteria**: PASS when both are exact; any variant is a FAIL.
**Cleanup**: none.

### TC-E2E-03 — "Back to Home" link sits in the top-right corner and opens the home page

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-07 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Page open; repeat in Chrome, Edge and Firefox |
| **Test data** | none |

**Steps**
1. Look for the `Back to Home` link.
2. In the Console, run `document.querySelector('a').getAttribute('href')`.
3. Click the link.

**Expected result**
- The link reads `Back to Home` and sits in the top-right corner, above or level with the heading.
- Its target is `/`.
- Clicking it opens `http://127.0.0.1:3000/` showing "Welcome User".

**Pass/Fail criteria**: PASS when the link is top-right, points to `/` and opens home in all three browsers; otherwise FAIL.
**Cleanup**: none.

### TC-E2E-04 — Top-right position holds at a narrow width (boundary)

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-07 |
| **Type** | E2E |
| **Priority** | P3 |
| **Preconditions** | Page open in Chrome |
| **Test data** | developer tools device toolbar at 375 px wide |

**Steps**
1. Turn on the device toolbar and set the width to 375 px.

**Expected result**
- `Back to Home` stays at the top right, readable and not overlapping the heading text.

**Pass/Fail criteria**: PASS when the link stays top-right and does not cover the heading; otherwise FAIL.
**Cleanup**: turn off the device toolbar.

### TC-E2E-05 — Full journey: home, page, back by link and by Back button, in the same tab

| Field | Value |
|-------|-------|
| **Traces to** | AC-2, AC-3 / REQ-F-09 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Home page open in a single tab (needs Story 2.2 merged; otherwise open the page directly and skip step 1) |
| **Test data** | none |

**Steps**
1. On the home page, click `Personal Information`.
2. Click `Back to Home`.
3. Click `Personal Information` again, then press the browser Back button.
4. Count open tabs; in the Console on the Personal Information page run `document.querySelectorAll('a[target]').length`.

**Expected result**
- Each step happens in the same tab; the home page shows after step 2 and step 3.
- No link has a `target` attribute (`0`).

**Pass/Fail criteria**: PASS when navigation works both ways in one tab with no `target`; otherwise FAIL.
**Cleanup**: none.

### TC-E2E-06 — Page holds only the heading and the link, styled by the shared stylesheet

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-F-08, REQ-NF-01, REQ-NF-07 |
| **Type** | E2E |
| **Priority** | P2 |
| **Preconditions** | Page open in Chrome |
| **Test data** | none |

**Steps**
1. Look at the page content.
2. In the Console run `document.querySelectorAll('a').length`, `document.body.innerText.trim()`, `document.querySelectorAll('link[rel=stylesheet]').length`, `document.querySelector('link[rel=stylesheet]').getAttribute('href')`, `document.querySelectorAll('script, style, [style]').length`.

**Expected result**
- The visible content is only `Back to Home` and `Personal Information`; exactly `1` link.
- One stylesheet link to `styles.css`; `0` scripts, style blocks or inline styles.

**Pass/Fail criteria**: PASS when only the heading and link are shown and styling comes only from `styles.css`; extra content, inline styles or scripts are a FAIL.
**Cleanup**: none.

### TC-E2E-07 — Layout depends on the shared stylesheet (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-07 |
| **Type** | E2E |
| **Priority** | P3 |
| **Preconditions** | Page open in Chrome |
| **Test data** | none |

**Steps**
1. Network tab, block `styles.css`, reload.

**Expected result**
- The heading is no longer centred and the link is no longer top-right — the layout comes from the shared stylesheet.

**Pass/Fail criteria**: PASS when the layout falls back with the stylesheet blocked; if it is unchanged, styling is inline and it is a FAIL.
**Cleanup**: unblock and reload.

### TC-E2E-08 — Unit-test evidence covers the page structure

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-05 |
| **Type** | E2E |
| **Priority** | P2 |
| **Preconditions** | Story 3.1 PR merged; its unit-test evidence published under `reports/unit-test-evidence/` |
| **Test data** | none |

**Steps**
1. Run `npm test` at the project root.
2. Open Story 3.1's unit-test evidence report.

**Expected result**
- All tests pass; the report names tests for the `lang`, title, single h1 text, the `Back to Home` link to `/`, no `target`, the stylesheet link and no inline styles or scripts.

**Pass/Fail criteria**: PASS when those checks exist and pass; otherwise FAIL.
**Cleanup**: none.
