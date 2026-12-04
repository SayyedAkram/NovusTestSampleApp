# Accessibility Test Steps — 751 Welcome User home page heading

**Purpose**: verify the home page heading meets WCAG 2.1 AA basics: contrast, language and heading
structure.
**Scope**: Story 2.1 AC-4, with AC-1's structure checked for assistive technology.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 2.1 (751), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: how the tested build is identified (no deployment pipeline) |
| Services the test needs | the site server, started with `npm start` |
| Test data / accounts to seed | none; Chrome with Lighthouse (built into developer tools) |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-A11Y-01 — Heading and body text meet 4.5:1 contrast

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-03 (WCAG 1.4.3) |
| **Type** | Accessibility |
| **Priority** | P1 |
| **Preconditions** | Home page open in Chrome |
| **Test data** | none |

**Steps**
1. Developer tools, Elements, select the h1; in Styles, hover the colour swatch of `color` to read the contrast ratio.
2. Run Lighthouse, Accessibility category only.

**Expected result**
- The heading's contrast ratio against its background is at least 4.5:1.
- Lighthouse reports no "Background and foreground colors do not have a sufficient contrast ratio" failure.

**Pass/Fail criteria**: PASS when the ratio is at least 4.5:1 and Lighthouse shows no contrast failure; otherwise FAIL.
**Cleanup**: none.

### TC-A11Y-02 — Contrast holds in the browser's dark preference (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-03 |
| **Type** | Accessibility |
| **Priority** | P3 |
| **Preconditions** | Home page open in Chrome |
| **Test data** | none |

**Steps**
1. Developer tools, Rendering panel, set "Emulate CSS media feature prefers-color-scheme" to `dark`.
2. Repeat the contrast check from TC-A11Y-01.

**Expected result**
- The heading is still readable with a ratio of at least 4.5:1 (the page either keeps its colours or switches to a dark scheme that still passes).

**Pass/Fail criteria**: PASS when the ratio stays at least 4.5:1; otherwise FAIL.
**Cleanup**: reset the emulation.

### TC-A11Y-03 — Screen reader announces the language and one level-1 heading

| Field | Value |
|-------|-------|
| **Traces to** | AC-1, AC-4 / REQ-NF-03 (WCAG 1.3.1, 3.1.1) |
| **Type** | Accessibility |
| **Priority** | P2 |
| **Preconditions** | Home page open; NVDA (Windows) or VoiceOver (macOS) running |
| **Test data** | none |

**Steps**
1. Use the screen reader's heading navigation (NVDA: H; VoiceOver: VO+Cmd+H).
2. Open the screen reader's heading list (NVDA: Insert+F7).

**Expected result**
- It announces "Welcome User, heading level 1" in English.
- The heading list has exactly one level-1 heading.

**Pass/Fail criteria**: PASS when there is one level-1 heading announced correctly; otherwise FAIL.
**Cleanup**: none.
