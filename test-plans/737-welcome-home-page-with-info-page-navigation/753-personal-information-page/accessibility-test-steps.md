# Accessibility Test Steps — 753 Personal Information page

**Purpose**: verify the Personal Information page's "Back to Home" link can be reached and used by keyboard with a
visible focus indicator, and the page is structured for assistive technology.
**Scope**: Story 3.1 AC-3 (keyboard and focus), with AC-1's structure checked for screen readers.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 3.1 (753), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: how the tested build is identified (no deployment pipeline) |
| Services the test needs | the site server, started with `npm start` |
| Test data / accounts to seed | none; Chrome, Edge, Firefox; NVDA or VoiceOver; Lighthouse |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-A11Y-01 — Tab reaches "Back to Home" with a visible focus indicator; Enter opens home

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-NF-03 (WCAG 2.1.1, 2.4.7) |
| **Type** | Accessibility |
| **Priority** | P1 |
| **Preconditions** | `http://127.0.0.1:3000/personal-information.html` freshly loaded; mouse not used; repeat in Chrome, Edge and Firefox |
| **Test data** | none |

**Steps**
1. Press Tab once.
2. Press Enter.

**Expected result**
- Focus lands on `Back to Home` with a clearly visible outline or highlight.
- Enter opens the home page in the same tab.

**Pass/Fail criteria**: PASS when the link is reached, visibly focused and activated by Enter in all three browsers; otherwise FAIL.
**Cleanup**: none.

### TC-A11Y-02 — Focus indicator is not removed (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-NF-03 (WCAG 2.4.7) |
| **Type** | Accessibility |
| **Priority** | P2 |
| **Preconditions** | Page open in Chrome |
| **Test data** | none |

**Steps**
1. Tab to `Back to Home`.
2. Developer tools, Elements, select it, force `:focus-visible`, read the computed `outline`.

**Expected result**
- A visible focus style applies from `styles.css`; not `outline: none` without a replacement.

**Pass/Fail criteria**: PASS when a visible focus style applies; otherwise FAIL.
**Cleanup**: clear the forced state.

### TC-A11Y-03 — Screen reader announces one level-1 heading and a named link

| Field | Value |
|-------|-------|
| **Traces to** | AC-1, AC-3 / REQ-NF-03 (WCAG 1.3.1, 2.4.4, 3.1.1) |
| **Type** | Accessibility |
| **Priority** | P2 |
| **Preconditions** | Page open; NVDA or VoiceOver running |
| **Test data** | none |

**Steps**
1. Open the screen reader's elements list (NVDA: Insert+F7) and view headings, then links.

**Expected result**
- One level-1 heading, `Personal Information`, read in English.
- One link, `Back to Home`.

**Pass/Fail criteria**: PASS when exactly that heading and link are announced; otherwise FAIL.
**Cleanup**: none.

### TC-A11Y-04 — Text contrast meets 4.5:1

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-NF-03 (WCAG 1.4.3) |
| **Type** | Accessibility |
| **Priority** | P2 |
| **Preconditions** | Page open in Chrome |
| **Test data** | none |

**Steps**
1. Run Lighthouse, Accessibility category only.

**Expected result**
- No contrast failure for the heading or the link.

**Pass/Fail criteria**: PASS when Lighthouse reports no contrast failure; otherwise FAIL.
**Cleanup**: none.
