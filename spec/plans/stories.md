EPIC TICKET: https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/737

# User Stories — Epic 737: Welcome Home Page with Info Page Navigation

- **Generated**: 2026-12-04T11:59:55Z
- **Source**: `spec/plans/requirements.md` v1 (approved), `spec/plans/epic-brief.md`
- **Approach**: Feature-based — one story per page or server capability; each story owns its files
- **Personas**: Site Visitor, Developer / Tester (`spec/plans/personas.md`)
- **Acceptance criteria format**: short checklist statements
- **Stories**: 8 (team_size 2)

Paths in `Touches` lines are the planned layout: the server at `src/server.js`, the site files in
`src/site/`, unit tests in `tests/unit/` (mirroring `src/`).

---

## Feature 1 — Local Site Server

### Story 1.1: Serve the site on localhost

**Tracker ID**: 748 — https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/748
**Requires**: none

**Persona**: Developer / Tester

**Story**: As a Developer / Tester, I want to start the site on localhost with one command, so that I
can open the pages in a browser and point Novus tests at them.

**Acceptance Criteria**:
1. `npm start` starts the server on `127.0.0.1`, port `3000`, and prints the address it is serving on.
2. When the `PORT` environment variable is set, the server listens on that port instead of `3000`.
3. A request for `/` returns the home page (`src/site/index.html`) with status 200 and
   `Content-Type: text/html; charset=utf-8`.
4. A request for a site page or the stylesheet by its file path (for example `/hobby.html`,
   `/styles.css`) returns that file with status 200 and the matching content type (`text/html` or
   `text/css`, with `charset=utf-8`).
5. The server uses only Node.js built-in modules; `npm test` runs the unit tests with Node's built-in
   test runner, and they cover at least 90% of the lines this story adds or changes.

**Covers**: REQ-F-10, REQ-F-03, REQ-NF-02, REQ-NF-05
(AC-1, AC-2 → REQ-F-10 · AC-3 → REQ-F-03, REQ-F-10 · AC-4 → REQ-F-10 · AC-5 → REQ-NF-02, REQ-NF-05)

**Touches**: `package.json`, `package-lock.json`, `src/server.js`, `tests/unit/server.test.js`

**Notes**: Foundation story for the shared manifest. Besides the `start` script, it adds the `test`
script (`node --test`) and the test-only HTML parser development dependency that the page stories'
unit tests use, so no other story edits `package.json` or the lockfile. The server takes its site
folder as a setting, so its tests run against a temporary folder and do not depend on the page
stories.

---

### Story 1.2: Refuse unknown and unsafe paths

**Tracker ID**: 749 — https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/749
**Requires**: 1.1

**Persona**: Developer / Tester

**Story**: As a Developer / Tester, I want the server to refuse anything that is not a site file, so
that a wrong or malicious request never exposes other files on my machine.

**Acceptance Criteria**:
1. A request for a path that is not a site file returns status 404 with a short plain-text message.
2. Path-traversal requests (for example `/../package.json`, `/%2e%2e/package.json`,
   `/..%2fpackage.json`) return 404, and no file outside the site folder is read.
3. A request for a folder path other than `/` returns 404 and never lists the folder's contents.
4. If reading a site file fails unexpectedly, the server returns status 500 with a generic message
   and no stack trace or internal file path.
5. Unit tests cover these refusals and at least 90% of the lines this story adds or changes.

**Covers**: REQ-F-10, REQ-NF-06, REQ-NF-05
(AC-1 → REQ-F-10 · AC-2, AC-3, AC-4 → REQ-NF-06 · AC-5 → REQ-NF-05)

**Touches**: `src/server.js`, `tests/unit/server-refusals.test.js`

---

### Story 1.3: Send security headers on every response

**Tracker ID**: 750 — https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/750
**Requires**: 1.2

**Persona**: Developer / Tester

**Story**: As a Developer / Tester, I want every response to carry standard security headers, so that
the site follows the AIRE Security Baseline even though it only runs locally.

**Acceptance Criteria**:
1. Every response (200, 404 and 500) carries a `Content-Security-Policy` header that allows no
   scripts, allows stylesheets only from the site itself, and forbids framing
   (`frame-ancestors 'none'`).
2. Every response carries `X-Content-Type-Options: nosniff`.
3. Every response carries `X-Frame-Options: DENY`.
4. Every response carries `Referrer-Policy: no-referrer`.
5. Unit tests check all four headers on a 200 and a 404 response and cover at least 90% of the lines
   this story adds or changes.

**Covers**: REQ-NF-06, REQ-NF-05
(AC-1 to AC-4 → REQ-NF-06 · AC-5 → REQ-NF-05)

**Touches**: `src/server.js`, `tests/unit/server-headers.test.js`

---

## Feature 2 — Home Page

### Story 2.1: Welcome User home page heading

**Tracker ID**: 751 — https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/751
**Requires**: 1.1

**Persona**: Site Visitor

**Story**: As a Site Visitor, I want the home page to greet me with a clear "Welcome User" heading, so
that I know I am on the site's start page.

**Acceptance Criteria**:
1. `src/site/index.html` is an HTML5 page with `lang="en"`, the title "Welcome User", and exactly one
   `<h1>`, reading "Welcome User".
2. The heading is centred horizontally at the top of the page in current Chrome, Edge and Firefox.
3. The page links the one shared stylesheet `styles.css`, which holds every style the site uses (the
   centred heading, the numbered list, the top-right "Back to Home" link and a visible keyboard focus
   indicator); the page has no inline styles and no scripts.
4. Text and link colours in `styles.css` meet WCAG 2.1 AA contrast (at least 4.5:1).
5. Unit tests check the page structure (language, title, the single heading and its text, the
   stylesheet link, no inline styles, no scripts) and cover at least 90% of the lines this story adds
   or changes.

**Covers**: REQ-F-01, REQ-NF-01, REQ-NF-03, REQ-NF-04, REQ-NF-07, REQ-NF-05
(AC-1 → REQ-F-01, REQ-NF-03 · AC-2 → REQ-F-01, REQ-NF-04 · AC-3 → REQ-NF-01, REQ-NF-07 ·
AC-4 → REQ-NF-03 · AC-5 → REQ-NF-05)

**Touches**: `src/site/index.html`, `src/site/styles.css`, `tests/unit/site/home-heading.test.js`

**Notes**: Foundation story for the shared stylesheet — the info page stories only link to
`styles.css` and never edit it.

---

### Story 2.2: Home page link list

**Tracker ID**: 752 — https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/752
**Requires**: 2.1

**Persona**: Site Visitor

**Story**: As a Site Visitor, I want a numbered list of links on the home page, so that I can open
each information page from one place.

**Acceptance Criteria**:
1. Below the heading, a numbered list holds exactly three links, in this order: "Personal
   Information", "Contact Information", "Hobby".
2. The links point to `personal-information.html`, `contact-information.html` and `hobby.html`
   respectively.
3. No link opens a new tab or window (no `target` attribute); each opens its page in the same tab, and
   the browser's Back button returns to the home page.
4. Each link can be reached with the Tab key and shows a visible focus indicator.
5. Unit tests check the list type, the three links' text, order and targets, and the absence of a
   `target` attribute, and cover at least 90% of the lines this story adds or changes.

**Covers**: REQ-F-02, REQ-F-09, REQ-NF-03, REQ-NF-05
(AC-1, AC-2 → REQ-F-02 · AC-3 → REQ-F-09 · AC-4 → REQ-NF-03 · AC-5 → REQ-NF-05)

**Touches**: `src/site/index.html`, `tests/unit/site/home-links.test.js`

**Notes**: Owns the home → info page half of the navigation seam (REQ-F-09); each info page story
owns the return half.

---

## Feature 3 — Information Pages

### Story 3.1: Personal Information page

**Tracker ID**: 753 — https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/753
**Requires**: 2.1

**Persona**: Site Visitor

**Story**: As a Site Visitor, I want a Personal Information page that I can open from the home page
and leave again, so that I can reach that section and get back home.

**Acceptance Criteria**:
1. `src/site/personal-information.html` is an HTML5 page with `lang="en"`, the title "Personal
   Information", and exactly one `<h1>`, reading "Personal Information", centred horizontally at the
   top of the page in current Chrome, Edge and Firefox.
2. A link reading "Back to Home" sits in the top-right corner of the page and points to the home page
   (`/`).
3. The "Back to Home" link opens the home page in the same tab (no `target` attribute) and can be
   reached with the Tab key, showing a visible focus indicator.
4. The page contains only the heading and the "Back to Home" link, uses the shared `styles.css`, and
   has no inline styles and no scripts.
5. Unit tests check the page structure (language, title, heading text, the link's text and target, no
   `target` attribute, the stylesheet link, no other content) and cover at least 90% of the lines this
   story adds or changes.

**Covers**: REQ-F-04, REQ-F-07, REQ-F-08, REQ-F-09, REQ-NF-01, REQ-NF-03, REQ-NF-04, REQ-NF-07, REQ-NF-05
(AC-1 → REQ-F-04, REQ-NF-03, REQ-NF-04 · AC-2 → REQ-F-07 · AC-3 → REQ-F-09, REQ-NF-03 ·
AC-4 → REQ-F-08, REQ-NF-01, REQ-NF-07 · AC-5 → REQ-NF-05)

**Touches**: `src/site/personal-information.html`, `tests/unit/site/personal-information.test.js`

---

### Story 3.2: Contact Information page

**Tracker ID**: 754 — https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/754
**Requires**: 2.1

**Persona**: Site Visitor

**Story**: As a Site Visitor, I want a Contact Information page that I can open from the home page and
leave again, so that I can reach that section and get back home.

**Acceptance Criteria**:
1. `src/site/contact-information.html` is an HTML5 page with `lang="en"`, the title "Contact
   Information", and exactly one `<h1>`, reading "Contact Information", centred horizontally at the
   top of the page in current Chrome, Edge and Firefox.
2. A link reading "Back to Home" sits in the top-right corner of the page and points to the home page
   (`/`).
3. The "Back to Home" link opens the home page in the same tab (no `target` attribute) and can be
   reached with the Tab key, showing a visible focus indicator.
4. The page contains only the heading and the "Back to Home" link, uses the shared `styles.css`, and
   has no inline styles and no scripts.
5. Unit tests check the page structure (language, title, heading text, the link's text and target, no
   `target` attribute, the stylesheet link, no other content) and cover at least 90% of the lines this
   story adds or changes.

**Covers**: REQ-F-05, REQ-F-07, REQ-F-08, REQ-F-09, REQ-NF-01, REQ-NF-03, REQ-NF-04, REQ-NF-07, REQ-NF-05
(AC-1 → REQ-F-05, REQ-NF-03, REQ-NF-04 · AC-2 → REQ-F-07 · AC-3 → REQ-F-09, REQ-NF-03 ·
AC-4 → REQ-F-08, REQ-NF-01, REQ-NF-07 · AC-5 → REQ-NF-05)

**Touches**: `src/site/contact-information.html`, `tests/unit/site/contact-information.test.js`

---

### Story 3.3: Hobby page

**Tracker ID**: 755 — https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/755
**Requires**: 2.1

**Persona**: Site Visitor

**Story**: As a Site Visitor, I want a Hobby page that I can open from the home page and leave again,
so that I can reach that section and get back home.

**Acceptance Criteria**:
1. `src/site/hobby.html` is an HTML5 page with `lang="en"`, the title "Hobby", and exactly one `<h1>`,
   reading "Hobby", centred horizontally at the top of the page in current Chrome, Edge and Firefox.
2. A link reading "Back to Home" sits in the top-right corner of the page and points to the home page
   (`/`).
3. The "Back to Home" link opens the home page in the same tab (no `target` attribute) and can be
   reached with the Tab key, showing a visible focus indicator.
4. The page contains only the heading and the "Back to Home" link, uses the shared `styles.css`, and
   has no inline styles and no scripts.
5. Unit tests check the page structure (language, title, heading text, the link's text and target, no
   `target` attribute, the stylesheet link, no other content) and cover at least 90% of the lines this
   story adds or changes.

**Covers**: REQ-F-06, REQ-F-07, REQ-F-08, REQ-F-09, REQ-NF-01, REQ-NF-03, REQ-NF-04, REQ-NF-07, REQ-NF-05
(AC-1 → REQ-F-06, REQ-NF-03, REQ-NF-04 · AC-2 → REQ-F-07 · AC-3 → REQ-F-09, REQ-NF-03 ·
AC-4 → REQ-F-08, REQ-NF-01, REQ-NF-07 · AC-5 → REQ-NF-05)

**Touches**: `src/site/hobby.html`, `tests/unit/site/hobby.test.js`

---

## Persona Mapping

| Persona | Stories |
|---|---|
| Developer / Tester | 1.1, 1.2, 1.3 |
| Site Visitor | 2.1, 2.2, 3.1, 3.2, 3.3 |

## Requirements Coverage Matrix

| REQ-ID | Covering stories | Status |
|---|---|---|
| REQ-F-01 | 2.1 | Full |
| REQ-F-02 | 2.2 | Full |
| REQ-F-03 | 1.1 | Full |
| REQ-F-04 | 3.1 | Full |
| REQ-F-05 | 3.2 | Full |
| REQ-F-06 | 3.3 | Full |
| REQ-F-07 | 3.1, 3.2, 3.3 | Full |
| REQ-F-08 | 3.1, 3.2, 3.3 | Full |
| REQ-F-09 | 2.2 (home → pages, Back button), 3.1, 3.2, 3.3 (pages → home) | Full |
| REQ-F-10 | 1.1 (start, bind, port, serving), 1.2 (404) | Full |
| REQ-NF-01 | 2.1, 3.1, 3.2, 3.3 | Full |
| REQ-NF-02 | 1.1 | Full |
| REQ-NF-03 | 2.1, 2.2, 3.1, 3.2, 3.3 | Full |
| REQ-NF-04 | 2.1, 3.1, 3.2, 3.3 | Full |
| REQ-NF-05 | 1.1, 1.2, 1.3, 2.1, 2.2, 3.1, 3.2, 3.3 | Full |
| REQ-NF-06 | 1.2 (paths, listing, errors), 1.3 (headers); `127.0.0.1` binding in 1.1 AC-1 | Full |
| REQ-NF-07 | 2.1, 3.1, 3.2, 3.3 | Full |

Requirements coverage: 17/17 REQ-IDs fully covered by story ACs.
