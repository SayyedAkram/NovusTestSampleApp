# Code Generation Plan — Story 2.2: Home page link list

> **Tracker ID**: [752](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/752) · **Epic**: [737](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/737)
> **Branch**: `story/2.2-home-page-link-list` (cut from `origin/feat/NovusTestSampleApp` @ 97b26ba)
> **Requires**: 2.1 (PR #4 merged) · **Enables**: none · **Touches**: `src/site/index.html`, `tests/unit/site/home-links.test.js`
> **AIRE**: v1.1 · This plan is the single source of truth for this story's code generation.

Coding guidelines: none — `spec/context-project/coding-guidelines/` does not exist; skipped.
Design reference: none covers this component — built from ACs, `architecture.md` Sections 3, 5 (navigation contract) and REQ-F-02, REQ-F-09, REQ-NF-03.
UI/UX design standards: N/A — UI/UX Mockups not enabled (requirements Extension Configuration: No).
Figma exact match: N/A — no exact-match Figma design.

## Story context

- **ACs**: AC-1 below the heading, a numbered list holds exactly three links in order "Personal
  Information", "Contact Information", "Hobby" · AC-2 they point to `personal-information.html`,
  `contact-information.html`, `hobby.html` · AC-3 no `target` attribute; same tab; Back returns home ·
  AC-4 each link is reachable with Tab and shows a visible focus indicator · AC-5 unit tests check the
  list type, the links' text, order and targets and the absence of `target`, covering at least 90% of
  the lines added or changed.
- **Covers**: REQ-F-02, REQ-F-09, REQ-NF-03, REQ-NF-05.
- **Interfaces**: architecture Section 5 navigation contract — relative page links from home, no
  `target`. The three target pages are created by Stories 3.1–3.3 and are already on the server's
  allow-list; until they merge the links answer 404 (expected, not a defect of this story).
- **Styles**: none added. `styles.css` (Story 2.1) already centres the `ol`, spaces the `li`, colours
  links (6.39:1, visited 9.39:1) and gives `a:focus-visible` a 3px outline; this story touches markup only.
- **Data**: none.

## Steps

- [x] **Step 1: Project structure setup** — N/A: `src/site/` exists.
- [x] **Step 2: Package installs** — N/A: `node-html-parser` 9.0.10 is already a dev dependency.
- [x] **Step 3: Business logic** — N/A: no server change; the allow-list already maps the three pages.
- [x] **Step 4: Business logic summary** — N/A (Step 3).
- [x] **Step 5: API layer generation** — N/A: no endpoint. API contract tests: N/A — no endpoint added or changed.
- [x] **Step 6: Repository layer / database migrations** — N/A: no data.
- [x] **Step 7: Frontend — the link list** (REQ-F-02, REQ-F-09, REQ-NF-03; AC-1 to AC-4):
      in `src/site/index.html`, directly after the `<h1>` inside `<main>`, a plain `<ol>` with three
      `<li><a href="...">...</a></li>` items in AC order. Relative `href`s, no `target`, no `rel`, no
      `tabindex` (native links are in the tab order), no inline style or script.
- [x] **Step 8: Unit tests** (REQ-NF-05, REQ-F-02, REQ-F-09, REQ-NF-03; AC-1 to AC-5) —
      `tests/unit/site/home-links.test.js` with `node:test` and `node-html-parser`:
      - AC-1: exactly one list on the page, an `<ol>` (no `<ul>`, no `type`/`reversed`/`start`
        changing the 1-2-3 numbering), the next element after the `<h1>`; exactly three `<li>`, each
        holding exactly one link; link texts exactly in order.
      - AC-2: `href`s exactly as specified, relative (no scheme, no leading `/`), and each target is on
        the server's allow-list (checked through `createServer()`, which answers 404 only because the
        page file does not exist yet, never because the path is refused — asserted with a temporary
        site folder holding the three pages).
      - AC-3: no `target` on any link or `<base>` element anywhere; no `javascript:` or `onclick`.
      - AC-4: no `tabindex` on the links or their ancestors, links are real `<a href>` elements (focusable),
        and `styles.css` keeps the `a:focus-visible` outline rule.
      - Served end-to-end: `GET /` returns the page with the list.
- [x] **Step 9: API contract tests** — N/A (Step 5).
- [x] **Step 10: Test placement** — page tests in `tests/unit/site/` (architecture Section 3).
- [x] **Step 11: Full regression vs baseline** — baseline 99/99; zero new failures (Story 2.1's
      `home-heading.test.js` must stay green with the list added).
- [x] **Step 12: Static evals** — D2 `node --check` on the new test, D4 `npm audit`, D5 licences (no
      change), D7 secrets scan; D1, D3, D6 N/A (no tool).
- [x] **Step 13: Judge score checkpoint** — J1 and J2 against `spec/plans/judge-rubrics.md` v1.0.0.
- [x] **Step 14: Eval scorecard** — `eval.json` and `eval-summary.md`.
- [x] **Step 15: Test plan check** — `test-plans/737-welcome-home-page-with-info-page-navigation/752-home-page-link-list/` on the base branch (10 cases).
- [x] **Step 16: Documentation** — none; deployment artifacts N/A (local only).

## Trace summary (REQ / AC → plan steps)

| REQ / AC | Plan steps |
|---|---|
| REQ-F-02 | 7, 8 |
| REQ-F-09 | 7, 8 |
| REQ-NF-03 | 7, 8 |
| REQ-NF-05 | 8 |
| AC-1 | 7, 8 |
| AC-2 | 7, 8 |
| AC-3 | 7, 8 |
| AC-4 | 7, 8 |
| AC-5 | 8 |

Trace completeness: 4/4 covered REQ-IDs and 5/5 ACs appear in at least one tagged step.

## Execution notes

- **Step 7 outcome**: `src/site/index.html` lines 12–16 — a plain `<ol>` directly after the `<h1>` with
  three `<li><a href>` items: "Personal Information" → `personal-information.html`, "Contact
  Information" → `contact-information.html`, "Hobby" → `hobby.html`. No `target`, `rel`, `tabindex`,
  inline style or script. `styles.css` unchanged — its existing `ol`, `li`, `a`, `a:visited` and
  `a:focus-visible` rules (Story 2.1) style the list.
- **Coverage gate exception**: N/A — the only changed source file is HTML, which holds no executable
  lines; V8 coverage instruments JavaScript only and no HTML line-coverage tool exists in this stack.
  Structural coverage: all 5 added lines asserted (list type and position, item count, texts, hrefs,
  no target/base/tabindex). Surfaced to the user.
- **Navigation note**: the three targets (Stories 3.1–3.3) are on the allow-list but not yet on the base
  branch, so the live links answer 404 until those stories merge; the test serves them from a temporary
  site folder to prove the allow-list accepts them.
- **Results**: unit tests 116/116 (17 new); coverage N/A (above); API contract N/A; placement PASS;
  regression 0 new failures (baseline 99/99); static D2, D4, D5, D7 PASS, D1, D3, D6 N/A; J1 1.000,
  J2 1.000; test plan present (752-home-page-link-list, 10 cases, AC-1..AC-5 each traced). Story 2.1's
  `home-heading.test.js` stays green with the list added. All self-healing loops 0/3.
