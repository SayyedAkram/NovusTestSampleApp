# Code Generation Plan — Story 2.1: Welcome User home page heading

> **Tracker ID**: [751](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/751) · **Epic**: [737](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/737)
> **Branch**: `story/2.1-welcome-user-home-page-heading` (cut from `origin/feat/NovusTestSampleApp` @ 7d0b744)
> **Requires**: 1.1 (PR #2 merged) · **Enables**: 2.2, 3.1, 3.2, 3.3 · **Touches**: `src/site/index.html`, `src/site/styles.css`, `tests/unit/site/home-heading.test.js`
> **AIRE**: v1.1 · This plan is the single source of truth for this story's code generation.

Coding guidelines: none — `spec/context-project/coding-guidelines/` does not exist; skipped.
Design reference: none covers this component — built from ACs, `architecture.md` Sections 2, 3, 7 and REQ-F-01, REQ-NF-01, REQ-NF-03, REQ-NF-04, REQ-NF-07.
UI/UX design standards: N/A — UI/UX Mockups not enabled (requirements Extension Configuration: No).
Figma exact match: N/A — no exact-match Figma design.

## Story context

- **ACs**: AC-1 `src/site/index.html` is HTML5, `lang="en"`, title "Welcome User", exactly one `<h1>`
  reading "Welcome User" · AC-2 heading centred horizontally at the top in Chrome, Edge, Firefox · AC-3
  the page links the one shared `styles.css`, which holds every style the site uses (centred heading,
  numbered list, top-right "Back to Home" link, visible focus indicator); no inline styles, no scripts ·
  AC-4 text and link colours meet WCAG 2.1 AA (at least 4.5:1) · AC-5 unit tests check the page
  structure and cover at least 90% of the lines added or changed.
- **Covers**: REQ-F-01, REQ-NF-01, REQ-NF-03, REQ-NF-04, REQ-NF-07, REQ-NF-05.
- **Interfaces**: served by the existing allow-list (`/` and `/index.html` → `index.html`, `/styles.css`).
  Shared-style contract for later stories: the home page list is a plain `<ol>`; each info page's
  "Back to Home" link carries `class="back-home"` (Stories 3.1–3.3 only add markup and never edit
  `styles.css`, per the story notes).
- **Data**: none.

## Steps

- [x] **Step 1: Project structure setup** — create `src/site/` (the server's default site folder).
- [x] **Step 2: Package installs** — N/A: `node-html-parser` 9.0.10 is already a dev dependency (Story 1.1).
- [x] **Step 3: Business logic** — N/A: no server change; the allow-list already serves both files.
- [x] **Step 4: Business logic summary** — N/A (Step 3).
- [x] **Step 5: API layer generation** — N/A: no endpoint. API contract tests: N/A — no endpoint added or changed.
- [x] **Step 6: Repository layer / database migrations** — N/A: no data.
- [x] **Step 7: Frontend — the home page and the shared stylesheet** (REQ-F-01, REQ-NF-01, REQ-NF-03,
      REQ-NF-04, REQ-NF-07; AC-1 to AC-4):
      - `src/site/index.html`: `<!DOCTYPE html>`, `<html lang="en">`, `<meta charset="utf-8">`,
        a viewport meta, `<title>Welcome User</title>`, `<link rel="stylesheet" href="styles.css">`,
        and in `<body>` a single `<main>` whose first child is `<h1>Welcome User</h1>`. No `style`
        attribute, no `<style>`, no `<script>`. (Story 2.2 adds the list below the heading.)
      - `src/site/styles.css`: `color-scheme: light` with explicit text and background colours (so a
        dark browser preference keeps the passing contrast, TC-A11Y-02); `h1` centred with
        `text-align: center` at the top; `ol` styled as the centred numbered list; `.back-home`
        positioned top-right; `a` and `a:visited` colours; `a:focus-visible` with a 3px solid outline
        and offset. Colours: text `#1a1a1a` on `#ffffff`, links `#0b57d0`, visited `#6a1b9a`,
        focus outline `#1a1a1a` — each at least 4.5:1 against the background.
- [x] **Step 8: Unit tests** (REQ-NF-05, REQ-NF-03, REQ-NF-01, REQ-NF-07; AC-1 to AC-5) —
      `tests/unit/site/home-heading.test.js` with `node:test` and `node-html-parser`:
      - AC-1: doctype is HTML5; `html[lang="en"]`; exactly one `<title>` reading "Welcome User";
        exactly one `<h1>` with exact text "Welcome User" (not "Welcome user" or "Welcome, User").
      - AC-2: the `<h1>` is the first content element in the body; `styles.css` centres `h1`
        (`text-align: center`) and the page carries no alignment markup of its own.
      - AC-3: exactly one stylesheet link, `href="styles.css"`; no `style` attribute on any element,
        no `<style>`, no `<script>`, no inline event handler; `styles.css` has rules for `h1`, `ol`,
        `.back-home` (top-right) and `:focus-visible` (visible outline).
      - AC-4: every `color`, `background-color` and `outline` colour in `styles.css` is parsed and its
        WCAG contrast ratio against the page background computed (relative luminance formula) —
        each at least 4.5:1.
      - Served end-to-end through `createServer()` on the real `src/site/` folder: `/` returns this
        page and `/styles.css` returns the stylesheet with the right content types.
- [x] **Step 9: API contract tests** — N/A (Step 5).
- [x] **Step 10: Test placement** — page tests in `tests/unit/site/` (architecture Section 3).
- [x] **Step 11: Full regression vs baseline** — baseline 62/62; zero new failures.
- [x] **Step 12: Static evals** — D2 `node --check` on the new test, D4 `npm audit`, D5 licences (no
      change), D7 secrets scan; D1, D3, D6 N/A (no tool).
- [x] **Step 13: Judge score checkpoint** — J1 and J2 against `spec/plans/judge-rubrics.md` v1.0.0.
- [x] **Step 14: Eval scorecard** — `eval.json` and `eval-summary.md`.
- [x] **Step 15: Test plan check** — `test-plans/737-welcome-home-page-with-info-page-navigation/751-welcome-user-home-page-heading/` on the base branch.
- [x] **Step 16: Documentation** — none; deployment artifacts N/A (local only).

## Trace summary (REQ / AC → plan steps)

| REQ / AC | Plan steps |
|---|---|
| REQ-F-01 | 7, 8 |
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

Trace completeness: 6/6 covered REQ-IDs and 5/5 ACs appear in at least one tagged step.

## Execution notes

- **Step 7 outcome**: `src/site/index.html` (HTML5, `lang="en"`, title and single `<h1>` "Welcome User",
  one stylesheet link, no inline styles or scripts) and `src/site/styles.css` (9 rules: `:root`
  `color-scheme: light`, `body` colours, centred `h1`, `ol` centred list, `li`, `a`, `a:visited`,
  `a:focus-visible` 3px outline, `.back-home` top-right). Contrast against `#ffffff`: text `#1a1a1a`
  17.40:1, link `#0b57d0` 6.39:1, visited `#6a1b9a` 9.39:1, focus outline 17.40:1.
- **Shared-style contract** for Stories 2.2 and 3.1–3.3: the home list is a plain `<ol>`; the info
  pages' "Back to Home" link uses `class="back-home"`.
- **Coverage gate exception**: N/A — the changed source files are HTML and CSS, which hold no
  executable lines; the stack's V8 coverage instruments JavaScript only and no HTML/CSS line-coverage
  tool exists (c8, nyc not installed and JavaScript-only too). Structural coverage: every page element
  and 9/9 stylesheet rules asserted (a test fails if a rule is added without a check). Surfaced to the user.
- **Results**: unit tests 85/85 (23 new); coverage N/A (above); API contract N/A; placement PASS;
  regression 0 new failures; static D2, D4, D5, D7 PASS, D1, D3, D6 N/A; J1 1.000, J2 1.000; test plan
  present (751-welcome-user-home-page-heading, 10 cases). All self-healing loops 0/3.
