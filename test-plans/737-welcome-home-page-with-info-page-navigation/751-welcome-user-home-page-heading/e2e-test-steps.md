# E2E Test Steps — 751 Welcome User home page heading

**Purpose**: verify, as a visitor in a real browser, that the home page shows the "Welcome User" heading
centred at the top, styled only by the shared stylesheet.
**Scope**: Story 2.1 AC-1, AC-2, AC-3 and AC-5. Contrast (AC-4) is in accessibility-test-steps.md.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 2.1 (751), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: the team has no deployment pipeline for this local-only site — confirm with the dev team how the tested build is identified |
| Services the test needs | the site server (Story 1.1), started with `npm start` |
| Test data / accounts to seed | none; current Chrome, Edge and Firefox |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-E2E-01 — Home page shows one "Welcome User" heading and the right title

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-01, REQ-F-03 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | none |

**Steps**
1. In Chrome, open `http://127.0.0.1:3000/`.
2. Read the browser tab title.
3. Open developer tools, Console, and run `document.documentElement.lang` and `document.querySelectorAll('h1').length` and `document.querySelector('h1').textContent.trim()`.

**Expected result**
- The tab title is `Welcome User`.
- `lang` is `en`; there is exactly `1` h1; its text is `Welcome User`.

**Pass/Fail criteria**: PASS when all four values match; any mismatch is a FAIL.
**Cleanup**: none.

### TC-E2E-02 — Heading text is exact (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-01 |
| **Type** | E2E |
| **Priority** | P3 |
| **Preconditions** | Home page open |
| **Test data** | none |

**Steps**
1. Look at the heading on the page.

**Expected result**
- It reads exactly `Welcome User` — not `Welcome, User`, `Welcome user`, `Welcome Back` or a name.

**Pass/Fail criteria**: PASS when the visible text is exact; any variant is a FAIL.
**Cleanup**: none.

### TC-E2E-03 — Heading is centred at the top in Chrome, Edge and Firefox

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-01, REQ-NF-04 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | window widths 1366 px and 768 px |

**Steps**
1. Open `http://127.0.0.1:3000/` in Chrome at a window about 1366 px wide.
2. Check the heading's position; resize the window to about 768 px and check again.
3. Repeat steps 1 and 2 in Edge and in Firefox.

**Expected result**
- In every browser and width, the heading is horizontally centred (equal space left and right, by eye) and is the first content at the top of the page.

**Pass/Fail criteria**: PASS when the heading is centred at the top in all three browsers at both widths; any off-centre or lower placement is a FAIL.
**Cleanup**: none.

### TC-E2E-04 — Centring holds when zoomed (boundary)

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-01 |
| **Type** | E2E |
| **Priority** | P3 |
| **Preconditions** | Home page open in Chrome |
| **Test data** | browser zoom 200% |

**Steps**
1. Zoom to 200% (Ctrl and +).

**Expected result**
- The heading stays centred and fully visible, with no horizontal scroll bar needed to read it.

**Pass/Fail criteria**: PASS when the heading stays centred and readable; clipping or off-centre is a FAIL.
**Cleanup**: reset zoom (Ctrl and 0).

### TC-E2E-05 — Page uses only the shared stylesheet, no inline styles or scripts

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-NF-01, REQ-NF-07 |
| **Type** | E2E |
| **Priority** | P2 |
| **Preconditions** | Home page open in Chrome |
| **Test data** | none |

**Steps**
1. In the Console, run `document.querySelectorAll('link[rel=stylesheet]').length`, `document.querySelector('link[rel=stylesheet]').getAttribute('href')`, `document.querySelectorAll('script, style, [style]').length`.
2. Open `http://127.0.0.1:3000/styles.css` directly.

**Expected result**
- Exactly `1` stylesheet link, pointing to `styles.css`; `0` script, style blocks or inline `style` attributes.
- The stylesheet opens and contains rules for the heading, the list, the top-right link and the focus style.

**Pass/Fail criteria**: PASS when there is one shared stylesheet and no inline styles or scripts; otherwise FAIL.
**Cleanup**: none.

### TC-E2E-06 — Heading loses its centring when the stylesheet is blocked (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-NF-07 |
| **Type** | E2E |
| **Priority** | P3 |
| **Preconditions** | Home page open in Chrome |
| **Test data** | none |

**Steps**
1. Developer tools, Network tab, right-click `styles.css`, choose "Block request URL", reload.

**Expected result**
- The heading falls back to the browser's default left alignment — showing the centring comes from `styles.css`, not from inline markup.

**Pass/Fail criteria**: PASS when the heading is no longer centred with the stylesheet blocked; if it is still centred, styling is inline and it is a FAIL.
**Cleanup**: unblock the request and reload.

### TC-E2E-07 — Unit-test evidence covers the page structure

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-05 |
| **Type** | E2E |
| **Priority** | P2 |
| **Preconditions** | Story 2.1 PR merged; its unit-test evidence published under `reports/unit-test-evidence/` |
| **Test data** | none |

**Steps**
1. Run `npm test` at the project root.
2. Open Story 2.1's unit-test evidence report.

**Expected result**
- All tests pass; the report names tests for the `lang`, title, single h1 text, stylesheet link and absence of inline styles and scripts.

**Pass/Fail criteria**: PASS when the structure checks exist and pass; otherwise FAIL.
**Cleanup**: none.
