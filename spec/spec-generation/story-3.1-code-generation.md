# Code Generation Plan — Story 3.1: Personal Information page

> **Tracker ID**: [753](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/753) · **Epic**: [737](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/737)
> **Branch**: `story/3.1-personal-information-page` (cut from `origin/feat/NovusTestSampleApp` @ cbccfac)
> **Requires**: 2.1 (PR #4 merged) · **Enables**: none · **Touches**: `src/site/personal-information.html`, `tests/unit/site/personal-information.test.js`
> **AIRE**: v1.1 · This plan is the single source of truth for this story's code generation.

Coding guidelines: none — `spec/context-project/coding-guidelines/` does not exist; skipped.
Design reference: none covers this component — built from ACs, `architecture.md` Sections 2, 3, 5 and REQ-F-04, REQ-F-07, REQ-F-08, REQ-F-09, REQ-NF-01, REQ-NF-03, REQ-NF-04, REQ-NF-07.
UI/UX design standards: N/A — UI/UX Mockups not enabled (requirements Extension Configuration: No).
Figma exact match: N/A — no exact-match Figma design.

## Story context

- **ACs**: AC-1 HTML5, `lang="en"`, title "Personal Information", exactly one `<h1>` "Personal
  Information" centred at the top · AC-2 a "Back to Home" link in the top-right corner pointing to `/` ·
  AC-3 same tab (no `target`), reachable with Tab, visible focus indicator · AC-4 only the heading and
  the link, the shared `styles.css`, no inline styles, no scripts · AC-5 unit tests check the structure
  and cover at least 90% of the lines added or changed.
- **Covers**: REQ-F-04, REQ-F-07, REQ-F-08, REQ-F-09, REQ-NF-01, REQ-NF-03, REQ-NF-04, REQ-NF-07, REQ-NF-05.
- **Interfaces**: served by the existing allow-list (`/personal-information.html`, architecture
  Section 3); the home page link (Story 2.2) already points here. Shared-style contract from Story 2.1:
  the link carries `class="back-home"` (absolute, top-right); `h1` is centred; `a:focus-visible` has a
  3px outline. This story adds markup only and never edits `styles.css`.
- **Data**: none.

## Steps

- [x] **Step 1: Project structure setup** — N/A: `src/site/` exists.
- [x] **Step 2: Package installs** — N/A: `node-html-parser` 9.0.10 is already a dev dependency.
- [x] **Step 3: Business logic** — N/A: no server change; the allow-list already maps the page.
- [x] **Step 4: Business logic summary** — N/A (Step 3).
- [x] **Step 5: API layer generation** — N/A: no endpoint. API contract tests: N/A — no endpoint added or changed.
- [x] **Step 6: Repository layer / database migrations** — N/A: no data.
- [x] **Step 7: Frontend — the page** (REQ-F-04, REQ-F-07, REQ-F-08, REQ-F-09, REQ-NF-01, REQ-NF-03,
      REQ-NF-04, REQ-NF-07; AC-1 to AC-4): `src/site/personal-information.html` — the same head as the
      home page (doctype, `lang="en"`, charset, viewport, title "Personal Information", one stylesheet
      link to `styles.css`); in `<body>`, `<a class="back-home" href="/">Back to Home</a>` first (it
      is the first stop in the tab order and is placed top-right by `styles.css`), then `<main>` holding
      only `<h1>Personal Information</h1>`. No `target`, `tabindex`, inline style or script.
- [x] **Step 8: Unit tests** (REQ-NF-05 and the REQs above; AC-1 to AC-5) —
      `tests/unit/site/personal-information.test.js` with `node:test` and `node-html-parser`:
      - AC-1: HTML5 doctype, `lang="en"`, charset and viewport, exactly one title "Personal Information",
        exactly one `<h1>` with that exact text, no other heading level; `styles.css` centres `h1`.
      - AC-2: exactly one link, text "Back to Home", `href="/"`, `class="back-home"`; `styles.css` places
        `.back-home` absolute, top and right set, no left.
      - AC-3: no `target`, no `<base>`, no `tabindex`; a real `<a href>`; `a:focus-visible` outline kept.
      - AC-4: body holds only the link and `<main>`, `<main>` only the `<h1>`; one stylesheet link to
        `styles.css`; no `style` attribute, `<style>`, `<script>`, inline handler or `javascript:`.
      - Served end-to-end: `GET /personal-information.html` returns this page as `text/html`, and the
        "Back to Home" target `/` returns the home page holding a link back to this page.
- [x] **Step 9: API contract tests** — N/A (Step 5).
- [x] **Step 10: Test placement** — page tests in `tests/unit/site/` (architecture Section 3).
- [x] **Step 11: Full regression vs baseline** — baseline 116/116; zero new failures.
- [x] **Step 12: Static evals** — D2 `node --check` on the new test, D4 `npm audit`, D5 licences (no
      change), D7 secrets scan; D1, D3, D6 N/A (no tool).
- [x] **Step 13: Judge score checkpoint** — J1 and J2 against `spec/plans/judge-rubrics.md` v1.0.0.
- [x] **Step 14: Eval scorecard** — `eval.json` and `eval-summary.md`.
- [x] **Step 15: Test plan check** — `test-plans/737-welcome-home-page-with-info-page-navigation/753-personal-information-page/` on the base branch (12 cases).
- [x] **Step 16: Documentation** — none; deployment artifacts N/A (local only).

## Trace summary (REQ / AC → plan steps)

| REQ / AC | Plan steps |
|---|---|
| REQ-F-04 | 7, 8 |
| REQ-F-07 | 7, 8 |
| REQ-F-08 | 7, 8 |
| REQ-F-09 | 7, 8 |
| REQ-NF-01 | 7, 8 |
| REQ-NF-03 | 7, 8 |
| REQ-NF-04 | 7 |
| REQ-NF-07 | 7, 8 |
| REQ-NF-05 | 8 |
| AC-1 | 7, 8 |
| AC-2 | 7, 8 |
| AC-3 | 7, 8 |
| AC-4 | 7, 8 |
| AC-5 | 8 |

Trace completeness: 9/9 covered REQ-IDs and 5/5 ACs appear in at least one tagged step.

## Execution notes

- **Step 7 outcome**: `src/site/personal-information.html` — HTML5, `lang="en"`, charset, viewport, title
  "Personal Information", one stylesheet link (line 7); body: `<a class="back-home" href="/">Back to
  Home</a>` (line 10) then `<main><h1>Personal Information</h1></main>`. No `target`, `tabindex`, inline
  style or script. `styles.css` unchanged — `.back-home` (absolute, top-right), centred `h1` and the
  `a:focus-visible` outline come from Story 2.1. The link (top 1rem, about 40px tall) clears the heading,
  which starts below the body's 3rem top padding, so it does not cover it at narrow widths (TC-E2E-04).
- **Coverage gate exception**: N/A — the only changed source file is HTML, which holds no executable
  lines; V8 coverage instruments JavaScript only and no HTML line-coverage tool exists in this stack.
  Structural coverage: every element of the page and the body's exact contents asserted. Surfaced to the user.
- **Results**: unit tests 137/137 (21 new); coverage N/A (above); API contract N/A; placement PASS;
  regression 0 new failures (baseline 116/116); static D2, D4, D5, D7 PASS, D1, D3, D6 N/A; J1 1.000,
  J2 1.000; test plan present (753-personal-information-page, 12 cases, AC-1..AC-5 each traced). All
  self-healing loops 0/3.
