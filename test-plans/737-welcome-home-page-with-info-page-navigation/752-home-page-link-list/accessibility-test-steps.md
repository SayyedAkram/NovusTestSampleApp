# Accessibility Test Steps — 752 Home page link list

**Purpose**: verify the three links can be reached and used by keyboard with a visible focus indicator,
and are announced as a list of links.
**Scope**: Story 2.2 AC-4.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 2.2 (752), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: how the tested build is identified (no deployment pipeline) |
| Services the test needs | the site server, started with `npm start` |
| Test data / accounts to seed | none; Chrome, Edge, Firefox; NVDA or VoiceOver |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-A11Y-01 — Tab reaches each link in order with a visible focus indicator

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-03 (WCAG 2.1.1, 2.4.3, 2.4.7) |
| **Type** | Accessibility |
| **Priority** | P1 |
| **Preconditions** | Home page freshly loaded; mouse not used; repeat in Chrome, Edge and Firefox |
| **Test data** | none |

**Steps**
1. Press Tab once, twice, three times, watching the page.
2. On each focused link, press Enter, then Back.

**Expected result**
- Focus moves to `Personal Information`, then `Contact Information`, then `Hobby`.
- Each focused link shows a clearly visible outline or highlight.
- Enter opens that link's page.

**Pass/Fail criteria**: PASS when every link is reached in order, visibly focused and activated by Enter in all three browsers; otherwise FAIL.
**Cleanup**: none.

### TC-A11Y-02 — Focus indicator is not removed (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-03 (WCAG 2.4.7) |
| **Type** | Accessibility |
| **Priority** | P2 |
| **Preconditions** | Home page open in Chrome |
| **Test data** | none |

**Steps**
1. Tab to the first link.
2. Developer tools, Elements, select it, force the `:focus-visible` state, and read the computed `outline` in Styles.

**Expected result**
- The focused link has a non-zero outline (or an equivalent visible style) from `styles.css`; it is not `outline: none` without a replacement.

**Pass/Fail criteria**: PASS when a visible focus style applies; `outline: none` with no replacement is a FAIL.
**Cleanup**: clear the forced state.

### TC-A11Y-03 — Screen reader announces a list of three links

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-03 (WCAG 1.3.1, 2.4.4) |
| **Type** | Accessibility |
| **Priority** | P2 |
| **Preconditions** | Home page open; NVDA or VoiceOver running |
| **Test data** | none |

**Steps**
1. Move into the list with the screen reader (NVDA: L for next list).
2. Read through its items.

**Expected result**
- It announces a list with 3 items, each as a link with its visible name.

**Pass/Fail criteria**: PASS when the list and three named links are announced; otherwise FAIL.
**Cleanup**: none.

### TC-A11Y-04 — Link text contrast meets 4.5:1

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-03 (WCAG 1.4.3) |
| **Type** | Accessibility |
| **Priority** | P2 |
| **Preconditions** | Home page open in Chrome |
| **Test data** | none |

**Steps**
1. Run Lighthouse, Accessibility category only.

**Expected result**
- No contrast failure is reported for the links.

**Pass/Fail criteria**: PASS when Lighthouse reports no contrast failure; otherwise FAIL.
**Cleanup**: none.
