# Requirements — Epic 737: Welcome Home Page with Info Page Navigation

- **Epic**: [737](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/737)
- **Version**: v1
- **Generated**: 2026-12-04T11:46:54Z
- **Depth**: Minimal-to-Standard (clear, small request; functional and non-functional requirements captured)
- **Inputs**: `spec/plans/epic-brief.md`; answers in `spec/spec-generation/requirement-verification-questions.md`
  and `spec/spec-generation/requirement-verification-clarification-questions.md`
- **Context Project artifacts consulted**: none (greenfield; no existing knowledge, new references or
  coding guidelines provided)
- **Design references consulted**: none registered

---

## 1. Intent Analysis

| Item | Value |
|---|---|
| **User request** | A home page headed "Welcome User" with a list of three links (Personal Information, Contact Information, Hobby); each link opens a page with that name as a centred heading and a top-right link back to the home page |
| **Request type** | New Project |
| **Scope estimate** | Single Component — four static pages, one shared stylesheet and a small local static server |
| **Complexity estimate** | Simple |
| **Business goal** | Validate the AIRE Annexus + Novus workflow end to end on a simple sample app (Epic KPI) |
| **Success signal** | All 4 pages load and navigation works both ways |

**Interpretation note**: the original request spelled two page names "Personal Informaiton" and
"Contact Informaiton". These are read as typing slips; the page names are **Personal Information**
and **Contact Information** throughout.

---

## 2. Functional Requirements

### Home page

**REQ-F-01 — Home page heading**
The home page shows the heading **Welcome User** as its only top-level heading, centred horizontally
at the top of the page. (Q3:A)

**REQ-F-02 — Home page link list**
Below the heading, the home page shows a **numbered list** of exactly three links, in this order
(Q2:A):
1. Personal Information
2. Contact Information
3. Hobby

Each link's visible text is the name of the page it opens.

**REQ-F-03 — Home page is the site entry point**
The home page is served at the site root (`/`), so opening the localhost address with no path shows
it.

### Info pages

**REQ-F-04 — Personal Information page**
Clicking **Personal Information** on the home page opens a page whose only top-level heading is
**Personal Information**, centred horizontally at the top of the page.

**REQ-F-05 — Contact Information page**
Clicking **Contact Information** on the home page opens a page whose only top-level heading is
**Contact Information**, centred horizontally at the top of the page.

**REQ-F-06 — Hobby page**
Clicking **Hobby** on the home page opens a page whose only top-level heading is **Hobby**, centred
horizontally at the top of the page.

**REQ-F-07 — Return link on every info page**
Each of the three info pages shows a link with the text **Back to Home** in the top-right corner of
the page. Clicking it opens the home page. (Q4:B)

**REQ-F-08 — Info pages show heading and return link only**
Each info page contains only its heading and the **Back to Home** link — no forms, no data, no other
content (Epic out-of-scope).

### Navigation behaviour

**REQ-F-09 — Same-tab navigation**
Every link (the three home-page links and each **Back to Home** link) opens its target in the
**same browser tab**. The browser's Back button returns to the previous page. (Q1:A)

### Local hosting

**REQ-F-10 — Local static server**
The project includes a small Node.js static server, started with `npm start`, that serves the four
pages and the stylesheet on localhost so they can be opened in a browser and tested by Novus
(Q6:A, Epic OQ-1). It:
- listens on `127.0.0.1` only, on port `3000` by default, overridable with the `PORT` environment
  variable;
- prints the address it is serving on when it starts;
- serves `/` as the home page and each page and the stylesheet at a stable path;
- answers a request for any other path with HTTP 404 and a short plain message.

---

## 3. Non-Functional Requirements

**REQ-NF-01 — Technology: plain HTML and one shared CSS file**
Pages are plain HTML5 with one small shared CSS file for the centred headings, the list and the
top-right link. No front-end framework, no CSS framework and no JavaScript in the pages. (Epic
constraint, Q5:A)

**REQ-NF-02 — Server uses Node.js built-ins only**
The static server uses only Node.js built-in modules — no runtime npm dependencies — so `npm start`
works on a clean clone after `npm install`. Test-only development dependencies are allowed
(REQ-NF-05).

**REQ-NF-03 — Accessibility: WCAG 2.1 AA basics** (Q8:A)
Every page has:
- exactly one `<h1>` (the page heading);
- a meaningful `<title>` matching the page name;
- `lang="en"` on the `<html>` element;
- descriptive link text (the page names and "Back to Home" — no "click here");
- links reachable and operable with the keyboard alone, with a visible focus indicator;
- text and link colours meeting WCAG 2.1 AA contrast (at least 4.5:1 for normal text).

**REQ-NF-04 — Browser support** (Q9:A)
The pages display and navigate correctly in the current versions of Chrome, Edge and Firefox.

**REQ-NF-05 — Testing** (Clarification Q1:A)
- **Unit tests** use Node.js's built-in test runner (`node --test`) and cover:
  - the static server (root and page routing, the stylesheet, 404 for unknown paths, content types,
    security headers, path-traversal refusal); and
  - each HTML page's structure (heading text, the three links with their text, order and targets,
    the **Back to Home** link and its target, title and `lang`), using a small HTML parser as a
    test-only development dependency.
- Unit tests cover at least **90% of the lines each story adds or changes** (AIRE Unit Test gate).
- **Browser (end-to-end) tests** are produced by Novus through `/novus-automate` from each story's
  approved manual test plan, under `tests/e2e/` (Novus Test Automation enabled).

**REQ-NF-06 — Security (AIRE Security Baseline, always enforced)**
The static server:
- binds to `127.0.0.1` only (not reachable from other machines);
- serves only the known site files; any path outside the site folder (path traversal such as
  `/../package.json` or encoded variants) is refused with 404 and never read;
- does not list directories;
- sends security headers on every response, including `Content-Security-Policy` (no scripts
  allowed), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (or CSP `frame-ancestors
  'none'`) and `Referrer-Policy: no-referrer`;
- sends a correct `Content-Type` for HTML and CSS;
- never returns a stack trace or internal path in an error response.

**REQ-NF-07 — Simplicity and maintainability**
Page markup follows one shared structure, all styling lives in the shared CSS file (no inline
`style` attributes), and file names are lower-case kebab-case.

---

## 4. Out of Scope

From the Epic, confirmed unchanged:
- Login and authentication
- Real content on the info pages — no forms, no saving or editing data
- Any database or backend API (the local static server only serves files)
- Styling beyond centred headings, the list and a top-right home link

Also out of scope:
- Deployment anywhere other than localhost
- JavaScript in the pages

---

## 5. Extension Decisions

| Extension | Decision | Effect |
|---|---|---|
| Security Baseline | Always enforced | REQ-NF-06; blocking at design, code and review |
| UI/UX Mockups | No (D — skip) | No mockup stage |
| Resiliency Baseline | No (B) | Not applied |
| Novus Test Automation | Yes (A) | `/novus-automate` enabled; browser tests under `tests/e2e/` |
| Property-Based Testing | No (C) | Not applied |

---

## 6. Requirements Summary

| ID | Requirement |
|---|---|
| REQ-F-01 | Home page heading "Welcome User", centred at top |
| REQ-F-02 | Numbered list of three links in fixed order |
| REQ-F-03 | Home page served at `/` |
| REQ-F-04 | Personal Information page with centred heading |
| REQ-F-05 | Contact Information page with centred heading |
| REQ-F-06 | Hobby page with centred heading |
| REQ-F-07 | "Back to Home" link top-right on each info page |
| REQ-F-08 | Info pages show heading and return link only |
| REQ-F-09 | All navigation in the same tab; Back button works |
| REQ-F-10 | Node.js static server via `npm start` on 127.0.0.1:3000 (PORT override), 404 otherwise |
| REQ-NF-01 | Plain HTML5 + one shared CSS file, no JS, no frameworks |
| REQ-NF-02 | Server uses Node.js built-ins only |
| REQ-NF-03 | WCAG 2.1 AA basics |
| REQ-NF-04 | Current Chrome, Edge, Firefox |
| REQ-NF-05 | Node test runner unit tests, at least 90% changed lines; browser tests via Novus |
| REQ-NF-06 | Security Baseline for the static server |
| REQ-NF-07 | Shared structure, styling only in CSS, kebab-case files |
