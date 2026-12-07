# Code Generation Plan — Story 1.1: Serve the site on localhost

> **Tracker ID**: [748](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/748) · **Epic**: [737](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/737)
> **Branch**: `story/1.1-serve-the-site-on-localhost` (cut from `origin/feat/NovusTestSampleApp` @ 1edcd88)
> **Requires**: none · **Enables**: 1.2, 2.1 · **Touches**: `package.json`, `package-lock.json`, `src/server.js`, `tests/unit/server.test.js`
> **AIRE**: v1.1 · This plan is the single source of truth for this story's code generation.

Coding guidelines: none — `spec/context-project/coding-guidelines/` holds no files; skipped.
Design reference: none covers this component — built from ACs, `architecture.md` Sections 3, 5, 6 and the Security Baseline.
UI/UX design standards: N/A — UI/UX Mockups not enabled; no UI touched by this story.
Figma exact match: N/A — no exact-match Figma design.

## Story context

- **ACs**: AC-1 `npm start` on 127.0.0.1:3000 and prints the address · AC-2 `PORT` override · AC-3 `/`
  returns `src/site/index.html`, 200, `text/html; charset=utf-8` · AC-4 page or stylesheet by path, 200,
  matching content type with charset · AC-5 built-ins only; `npm test` uses `node --test`; at least 90% of
  changed lines covered.
- **Covers**: REQ-F-10 (Node static server, `npm start`, 127.0.0.1:3000, `PORT`, prints address, 404
  otherwise), REQ-F-03 (home at `/`), REQ-NF-02 (built-ins only), REQ-NF-05 (`node --test`, 90% changed
  lines).
- **Interfaces**: `src/server.js` exports `createServer({ siteDir, logError })`, `start({ port, siteDir,
  log, logError })`, `resolvePort(value)` and the constants `HOST`, `DEFAULT_PORT`, `ROUTES`,
  `SECURITY_HEADERS` (architecture Section 3: a server factory for a given site folder, listening only
  when run directly; CommonJS).
- **Data**: none (architecture Section 4).

## Scope decision (recorded deviation, framework precedence)

The Security Baseline is blocking on every story and wins over story boundaries
(`code-generation.md` Step 1.8 precedence). A server that serves HTML must, from its first version,
send the security headers (SECURITY-04), serve only known files (SECURITY-05, SECURITY-09 no
directory listing) and fail with a generic message (SECURITY-09, SECURITY-15). This story therefore
implements the complete server contract of `architecture.md` Sections 3, 5 and 6: the allow-list map,
200 / 404 / generic 500, and the security headers on every response. Stories 1.2 and 1.3 keep their
own ACs and add their dedicated test files (`tests/unit/server-refusals.test.js`,
`tests/unit/server-headers.test.js`), changing `src/server.js` only if their tests expose a gap.

Header set: the four headers of `architecture.md` Section 6, plus `Strict-Transport-Security:
max-age=31536000; includeSubDomains`, which SECURITY-04 requires and the architecture omitted
(browsers ignore it on plain HTTP, so it is harmless on loopback). `Referrer-Policy: no-referrer` is
kept: it is stricter than the baseline's `strict-origin-when-cross-origin` and is what REQ-NF-06 asks for.

## Steps

- [x] **Step 1: Project structure setup** (REQ-F-10, REQ-NF-02, REQ-NF-05; AC-1, AC-5) — create
      `package.json`: `private: true`, `scripts.start = "node src/server.js"`, `scripts.test = "node --test
      tests/unit/"` (or the equivalent form Node 24 accepts for a folder), `engines.node = ">=24.0.0"`, no
      `dependencies`.
- [x] **Step 2: Package installs** (REQ-NF-05; AC-5) — `npm install --save-dev --save-exact
      node-html-parser@9.0.10`, the only approved row of `package-dependencies.md`; commits
      `package-lock.json`. No runtime package.
- [x] **Step 3: Business logic — the static server** (REQ-F-10, REQ-F-03, REQ-NF-02; AC-1 to AC-5) —
      `src/server.js`, CommonJS, `node:` built-ins only:
      - `ROUTES` allow-list exactly as architecture Section 3 (`/`, `/index.html`,
        `/personal-information.html`, `/contact-information.html`, `/hobby.html`, `/styles.css`), matched on
        the raw path with the query string removed, by own-property lookup only.
      - `send()` writes status, `Content-Type`, `Content-Length` and the security headers on every response.
      - Unknown path → 404 `Not Found` (text/plain; charset=utf-8) before any file is touched; missing
        allow-listed file (`ENOENT`) → 404; any other read failure → 500 `Internal Server Error`, error code
        logged to standard error (no stack, no path in the body); a synchronous failure in the handler is
        caught and answered with the generic 500 (global handler, SECURITY-15).
      - `resolvePort(value)`: unset or empty → 3000; an integer 0–65535 → that port; anything else → an
        `Invalid PORT` error.
      - `start()` binds to `127.0.0.1` only, prints `Serving on http://127.0.0.1:<port>/`, and reports a
        listen error (for example port in use) on standard error with exit code 1.
      - `if (require.main === module)` runs `start()`; an invalid `PORT` prints the message and exits 1.
- [x] **Step 4: Business logic summary** — record the module's exports and behaviour in this plan's
      Execution notes.
- [x] **Step 5: API layer generation** — N/A: no endpoint with a body, parameters or authentication; the
      server serves files only (architecture Section 5). API contract tests: N/A — no endpoint added or
      changed (files only); the HTTP behaviour is covered by the unit tests through a real loopback socket.
- [x] **Step 6: Repository layer / database migrations** — N/A: no data (architecture Section 4).
- [x] **Step 7: Frontend components** — N/A: the pages belong to Stories 2.1 to 3.3.
- [x] **Step 8: Unit test and coverage** (REQ-NF-05; AC-1 to AC-5) — `tests/unit/server.test.js` with
      `node:test` and `node:assert`, against a temporary site folder: AC-1 / AC-2 by running
      `node src/server.js` as a child process (printed address, `PORT` override, invalid `PORT`) and through
      `start()` (bound address is 127.0.0.1, listen error); AC-3 `/` and `/index.html` with type and body;
      AC-4 every page path and `/styles.css` with matching types, query string ignored, HEAD has no body;
      the 404 / missing-file / 500 / handler-failure paths and the security headers on 200 and 404;
      AC-5 `src/server.js` requires only `node:` modules and `package.json` has no `dependencies`. Run
      with `--experimental-test-coverage` and the lcov reporter; at least 90% of changed lines.
- [x] **Step 9: API contract tests** — N/A (Step 5).
- [x] **Step 10: Test placement** — the test file sits in `tests/unit/` (server tests at the top level,
      architecture Section 3).
- [x] **Step 11: Full regression vs baseline** — the baseline has no suite; the whole suite after the
      change is this story's tests.
- [x] **Step 12: Static evals** — D2 `node --check` on changed `.js` files, D4 `npm audit`, D5 the licence of
      `node-html-parser`, D7 the `git diff` secrets scan; D1, D3, D6 N/A (no tool in the repo).
- [x] **Step 13: Judge score checkpoint** — J1 and J2 against `spec/plans/judge-rubrics.md` v1.0.0.
- [x] **Step 14: Eval scorecard** — `eval.json` and `eval-summary.md`.
- [x] **Step 15: Test plan check** — `test-plans/737-welcome-home-page-with-info-page-navigation/748-serve-the-site-on-localhost/` on the base branch.
- [x] **Step 16: Documentation** — a short "Run the site" section in `README.md` is NOT in the touch set,
      so no README change; the `start` / `test` scripts are self-describing. Deployment artifacts: N/A
      (local only, architecture Section 8).

## Trace summary (REQ / AC → plan steps)

| REQ / AC | Plan steps |
|---|---|
| REQ-F-10 | 1, 3, 8 |
| REQ-F-03 | 3, 8 |
| REQ-NF-02 | 1, 2, 3, 8 |
| REQ-NF-05 | 1, 2, 8 |
| AC-1 | 1, 3, 8 |
| AC-2 | 3, 8 |
| AC-3 | 3, 8 |
| AC-4 | 3, 8 |
| AC-5 | 1, 2, 3, 8 |

Trace completeness: 4/4 covered REQ-IDs and 5/5 ACs appear in at least one tagged step.

## Execution notes

- **Deviation (Step 1)**: the `test` script is `node --test "tests/unit/**/*.test.js"` instead of
  `node --test tests/unit/` — Node 24 rejects a folder argument (verified); the glob runs every unit
  test file, including `tests/unit/site/`.
- **Local hygiene**: the repo `.gitignore` does not list `node_modules/` and is outside this story's
  touch set; files are staged explicitly and `node_modules/` is excluded locally
  (`.git/info/exclude`), never committed.
- **Step 4 summary**: `src/server.js` exports `HOST` (127.0.0.1), `DEFAULT_PORT` (3000),
  `DEFAULT_SITE_DIR` (src/site), `ROUTES` (frozen allow-list), `SECURITY_HEADERS`,
  `createServer({ siteDir, logError })`, `resolvePort(value)` and
  `start({ port, siteDir, log, logError })`. Responses: 200 with the file bytes and matching type;
  404 `Not Found` for paths outside the allow-list and missing files; 500 `Internal Server Error` for
  other read failures and handler exceptions; security headers and `Content-Length` on every handled
  response.
- **Results**: unit tests 25/25; changed-line coverage 98.0% (146/149); API contract N/A; placement
  PASS; regression 0 new failures; static D2, D4, D5, D7 PASS, D1, D3, D6 N/A; J1 1.000, J2 0.975;
  test plan present (748-serve-the-site-on-localhost, 11 cases). All self-healing loops 0/3.
