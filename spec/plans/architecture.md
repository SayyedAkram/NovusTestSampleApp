# Architecture — Welcome Home Page with Info Page Navigation

> **Version**: 1.0.0 · **Generated**: 2026-12-04T12:11:26Z · **AIRE**: v1.1
> **Derived from**: spec/plans/requirements.md, spec/plans/stories.md, spec/plans/dependency-graph.yml, spec/plans/package-dependencies.md, spec/plans/executions.md, spec/plans/epic-brief.md
> **Existing-system baseline**: none (greenfield)

**Design stages**: Application Design, Functional Design, NFR Requirements, NFR Design and
Infrastructure Design were all skipped (`spec/plans/executions.md`). This document therefore
assembles its decisions from the approved requirements, the stories' acceptance criteria and
`Touches` lines, and the approved package list. Where a section would normally come from a skipped
stage, it says so and states the default the system follows. No design references were registered.

---

## 1. System Context

A person opens the site in a browser on their own machine. A small Node.js server, started with
`npm start`, serves four static HTML pages and one stylesheet from `127.0.0.1` (REQ-F-10,
REQ-NF-06). The site calls nothing external. Novus automated browser tests, run by a Developer /
Tester, reach the same local address.

```mermaid
C4Context
  title System Context — Welcome Home Page with Info Page Navigation
  Person(visitor, "Site Visitor", "Opens the pages in Chrome, Edge or Firefox")
  Person(dev, "Developer / Tester", "Starts the site locally and runs Novus tests")
  System(site, "Welcome Site", "Static server on 127.0.0.1 serving four HTML pages and one stylesheet")
  System_Ext(novus, "Novus test suite", "Java + Playwright browser tests from tests/e2e")
  Rel(visitor, site, "Browses", "HTTP on localhost")
  Rel(dev, site, "Starts with npm start")
  Rel(novus, site, "Drives a browser against", "HTTP on localhost")
```

Text alternative: the Site Visitor browses the Welcome Site over HTTP on localhost; the Developer /
Tester starts it with `npm start`; the Novus test suite drives a browser against the same address.

## 2. Component Inventory

| Component | Responsibility | Status | Source |
|---|---|---|---|
| Static Server (`src/server.js`) | Starts on `127.0.0.1:3000` (or `PORT`); maps an allow-listed request path to a site file; sets content type and security headers; answers 404 and generic 500 | new | REQ-F-03, REQ-F-10, REQ-NF-02, REQ-NF-06; Stories 1.1, 1.2, 1.3 |
| Home page (`src/site/index.html`) | "Welcome User" heading and the numbered list of three links | new | REQ-F-01, REQ-F-02; Stories 2.1, 2.2 |
| Personal Information page (`src/site/personal-information.html`) | Heading and "Back to Home" link | new | REQ-F-04, REQ-F-07, REQ-F-08; Story 3.1 |
| Contact Information page (`src/site/contact-information.html`) | Heading and "Back to Home" link | new | REQ-F-05, REQ-F-07, REQ-F-08; Story 3.2 |
| Hobby page (`src/site/hobby.html`) | Heading and "Back to Home" link | new | REQ-F-06, REQ-F-07, REQ-F-08; Story 3.3 |
| Shared stylesheet (`src/site/styles.css`) | Every style the site uses: centred heading, numbered list, top-right link, focus indicator, AA colours | new | REQ-NF-01, REQ-NF-03, REQ-NF-07; Story 2.1 |
| Unit tests (`tests/unit/`) | Node.js built-in test runner: server behaviour and each page's structure | new | REQ-NF-05; every story |

```mermaid
flowchart TB
  subgraph Browser
    Visitor[Site Visitor or Novus browser]
  end
  subgraph Server["Static Server - src/server.js"]
    Router[Allow-list path map]
    Headers[Security headers]
    Errors[404 and generic 500]
  end
  subgraph Site["Site files - src/site"]
    Home[index.html]
    Personal[personal-information.html]
    Contact[contact-information.html]
    Hobby[hobby.html]
    Css[styles.css]
  end
  Visitor -->|GET path| Router
  Router -->|known path| Site
  Router -->|unknown or unsafe path| Errors
  Headers -.->|added to every response| Visitor
  Home --> Css
  Personal --> Css
  Contact --> Css
  Hobby --> Css
```

Text alternative: a browser sends a path to the Static Server; the allow-list path map returns the
matching site file, or a 404 / generic 500 for anything else; security headers are added to every
response. All four pages link the one shared stylesheet.

## 3. Layering and Boundaries

- **Two parts only**: the Static Server (`src/server.js`) and the site files (`src/site/`). There is
  no other application code.
- **The server knows paths, not page content.** It never reads, rewrites or templates page markup;
  it sends the file bytes unchanged.
- **Allow-list, never a filesystem lookup from the URL** (REQ-NF-06 "serves only the known site
  files"). The server holds a fixed map from request path to file name:

  | Request path | File in the site folder | Content type |
  |---|---|---|
  | `/` and `/index.html` | `index.html` | `text/html; charset=utf-8` |
  | `/personal-information.html` | `personal-information.html` | `text/html; charset=utf-8` |
  | `/contact-information.html` | `contact-information.html` | `text/html; charset=utf-8` |
  | `/hobby.html` | `hobby.html` | `text/html; charset=utf-8` |
  | `/styles.css` | `styles.css` | `text/css; charset=utf-8` |

  Any path not in the map — including every traversal attempt, encoded or not, and every folder
  path — is a 404 before any file is touched. The query string is ignored when matching.
- **Pages contain no scripts and no inline styles** (REQ-NF-01, REQ-NF-07). All styling lives in
  `styles.css`; pages reference it with a relative link.
- **Testable server module**: `src/server.js` exports a function that creates the server for a given
  site folder (so unit tests can use a temporary folder), and starts listening only when run directly
  (`npm start`). The site folder defaults to `src/site/`.
- **Module format**: CommonJS (Node.js default; no build step). Not decided by a design stage — this
  is the default.
- **Tests**: unit tests in `tests/unit/` (server tests at the top level, page tests in
  `tests/unit/site/`). `tests/e2e/` is reserved for Novus (`/novus-automate`); no story writes there.

## 4. Data Architecture

None. The system has no data store, no schema, no persistence and no user input beyond the request
path. (Functional Design skipped — no data models.) No data model diagram applies.

## 5. API and Integration Contracts

The only externally reachable surface is HTTP on `127.0.0.1:<PORT>` (default 3000), serving files.
There are no API endpoints with request bodies, parameters or authentication.

| Request | Response |
|---|---|
| A path in the Section 3 allow-list | 200, the file's bytes, the matching `Content-Type` |
| Any other path (unknown, traversal, folder) | 404, `Content-Type: text/plain; charset=utf-8`, body `Not Found` |
| A failure reading an allow-listed file other than "not found" | 500, `Content-Type: text/plain; charset=utf-8`, body `Internal Server Error` |
| An allow-listed file missing from the site folder | 404 (treated as not found) |

Every response, whatever its status, carries the Section 6 security headers.

**Navigation contract between pages** (REQ-F-02, REQ-F-07, REQ-F-09): the home page links to
`personal-information.html`, `contact-information.html` and `hobby.html` (relative); each info page's
"Back to Home" link points to `/`. No link carries a `target` attribute.

**Integration**: Novus tests reach the site at `http://127.0.0.1:<PORT>/` — a loopback URL, which
`/novus-automate` accepts.

## 6. Cross-Cutting Decisions

- **Authentication / authorisation**: none — local, public, read-only static site (Epic
  out-of-scope: login).
- **Security headers** (REQ-NF-06, Story 1.3) on every response:
  - `Content-Security-Policy: default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: no-referrer`
- **Error handling**: 404 for anything outside the allow-list or a missing file; 500 with a fixed
  generic body for any other read failure. A response body never contains a stack trace, an error
  message from Node.js, or a filesystem path.
- **Logging**: the server writes one start-up line to standard output with the address it serves
  on. An unexpected read failure is written to standard error with the error code only — no request
  data beyond the path, no stack trace in any response.
- **Configuration**: one setting, `PORT` (environment variable, default `3000`). The bind address is
  fixed at `127.0.0.1`. No secrets exist.
- **Resilience / observability**: not applicable beyond the above (Resiliency Baseline not enabled;
  local-only tool).

## 7. Non-Functional Targets

| Concern | Target | Source | How it is verified |
|---|---|---|---|
| Technology | Plain HTML5 + one CSS file, no JS in pages, no frameworks | REQ-NF-01 | Unit tests (no `<script>`, no `style` attribute); code review |
| Server dependencies | Node.js built-ins only; no runtime packages | REQ-NF-02, package-dependencies.md | `package.json` has no `dependencies`; code review |
| Accessibility | WCAG 2.1 AA basics: one `h1`, `title`, `lang="en"`, descriptive links, keyboard focus visible, contrast at least 4.5:1 | REQ-NF-03 | Unit tests (structure); manual test plans (keyboard, contrast) |
| Browsers | Current Chrome, Edge, Firefox | REQ-NF-04 | Manual test plans; Novus browser tests |
| Unit test coverage | At least 90% of each story's changed lines | REQ-NF-05 | `node --test --experimental-test-coverage` |
| Security | Localhost binding, allow-list serving, security headers, no stack traces | REQ-NF-06 | Unit tests (Stories 1.1–1.3); Security Baseline review |
| Runtime | Node.js 26.14.0 approved; `engines` `>=24.0.0` | package-dependencies.md | `npm start` / `npm test` on the developer machine |

## 8. Infrastructure and Deployment

Local only (Infrastructure Design skipped). One process, started with `npm start`
(`node src/server.js`), bound to `127.0.0.1`. No containers, cloud resources, CI deployment or
environments beyond the developer's machine. The development branch's CI/CD, if any, is outside this
cycle.

## 9. Delta from the Existing System

Not applicable — greenfield.

## 10. Explicitly Out of Scope

- Login, sessions, cookies or any authentication
- Forms, data entry, storage, databases or backend APIs
- JavaScript in the pages, front-end or CSS frameworks, build tools or bundlers
- HTTPS / TLS (the site binds to loopback only)
- Templating or generating pages on the server
- Any styling beyond centred headings, the numbered list, the top-right link, focus and colours
- Deployment anywhere other than localhost

## 11. Security Decisions

None. No Security Baseline rule is made inapplicable anywhere by the approved requirements or design.
