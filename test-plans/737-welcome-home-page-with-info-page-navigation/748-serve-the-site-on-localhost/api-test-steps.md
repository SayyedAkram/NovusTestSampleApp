# API Test Steps — 748 Serve the site on localhost

**Purpose**: verify, from outside, that the site server starts on the expected address and serves the
home page, the other pages and the stylesheet with the right status and content type.
**Scope**: Story 1.1 acceptance criteria AC-1 to AC-5. Refusal of unknown paths is Story 1.2 (749);
security headers are Story 1.3 (750).

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 1.1 (748), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: the team has no deployment pipeline for this local-only site — confirm with the dev team how the tested build is identified |
| Services the test needs | none |
| Test data / accounts to seed | none; a terminal, `curl` (or a browser with developer tools) |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-API-01 — Server starts on 127.0.0.1:3000 and prints its address

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-10 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | System Under Test as above; nothing else is listening on port 3000; `PORT` is not set in the terminal |
| **Test data** | none |

**Steps**
1. In a terminal at the project root, run `npm start`.
2. Read the first line(s) the command prints.
3. In a second terminal, run `curl -i http://127.0.0.1:3000/`.

**Expected result**
- The terminal prints a line containing the address `http://127.0.0.1:3000` (or `127.0.0.1:3000`).
- `curl` receives an HTTP response (status 200) — the server is listening on that address.

**Pass/Fail criteria**: PASS when the printed address is `127.0.0.1` port `3000` and the request is answered; anything else is a FAIL.
**Cleanup**: stop the server with Ctrl+C.

### TC-API-02 — Server is not reachable on a non-loopback address

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-10, REQ-NF-06 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running from TC-API-01; the machine's LAN IP address is known (for example from `ipconfig` / `ip addr`) |
| **Test data** | the machine's LAN IP, e.g. `192.168.x.y` |

**Steps**
1. Run `curl -i --max-time 5 http://<LAN-IP>:3000/`.

**Expected result**
- The connection is refused or times out; no HTTP response is received.

**Pass/Fail criteria**: PASS when no HTTP response comes back on the LAN address; a 200 (or any HTTP response) is a FAIL.
**Cleanup**: stop the server.

### TC-API-03 — PORT environment variable changes the port

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-10 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | No server running; port 4321 free |
| **Test data** | `PORT=4321` |

**Steps**
1. Start the server with the port set: `PORT=4321 npm start` (Bash) or `$env:PORT=4321; npm start` (PowerShell).
2. Read the printed address.
3. Run `curl -i http://127.0.0.1:4321/`.
4. Run `curl -i --max-time 5 http://127.0.0.1:3000/`.

**Expected result**
- The printed address shows port `4321`.
- Step 3 returns status 200.
- Step 4 gets no response (connection refused) — the default port is not used.

**Pass/Fail criteria**: PASS when the server listens on 4321 and not on 3000; anything else is a FAIL.
**Cleanup**: stop the server; clear `PORT` from the terminal session.

### TC-API-04 — Without PORT the default 3000 is used (boundary)

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-10 |
| **Type** | API |
| **Priority** | P3 |
| **Preconditions** | `PORT` explicitly unset in a fresh terminal |
| **Test data** | none |

**Steps**
1. Open a new terminal, confirm `PORT` is empty (`echo $PORT` / `echo $env:PORT`).
2. Run `npm start` and read the printed address.

**Expected result**
- The printed address shows port `3000`.

**Pass/Fail criteria**: PASS when port 3000 is used; any other port is a FAIL.
**Cleanup**: stop the server.

### TC-API-05 — Root path returns the home page as HTML

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-F-03, REQ-F-10 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running on 3000 |
| **Test data** | none |

**Steps**
1. Run `curl -i http://127.0.0.1:3000/`.
2. Run `curl -i "http://127.0.0.1:3000/?ref=test"` (a query string on the root).

**Expected result**
- Both requests return status `200`.
- `Content-Type` is `text/html; charset=utf-8`.
- The body is the home page HTML (it contains the text `Welcome User` once Story 2.1 is merged; before that, it is the `index.html` file present in the site folder).

**Pass/Fail criteria**: PASS when both return 200 with `text/html; charset=utf-8` and the home page body; anything else is a FAIL.
**Cleanup**: none.

### TC-API-06 — Each page and the stylesheet are served by path with the right content type

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-F-10 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running on 3000; the site files that exist at the time of testing are present (all four pages and `styles.css` once Stories 2.1 and 3.1–3.3 are merged) |
| **Test data** | paths `/index.html`, `/personal-information.html`, `/contact-information.html`, `/hobby.html`, `/styles.css` |

**Steps**
1. For each path, run `curl -i http://127.0.0.1:3000<path>`.
2. Record the status and `Content-Type` of each.

**Expected result**
- Every `.html` path that exists returns `200` with `Content-Type: text/html; charset=utf-8`.
- `/styles.css` returns `200` with `Content-Type: text/css; charset=utf-8`.
- Each body is the content of the matching file.

**Pass/Fail criteria**: PASS when every existing file returns 200 with its matching content type; a wrong status or content type is a FAIL. A file not yet merged by its own story is recorded as "not yet available", not a FAIL.
**Cleanup**: none.

### TC-API-07 — Content type is not confused between HTML and CSS (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-F-10 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running; `styles.css` and at least one page present |
| **Test data** | `/styles.css`, `/index.html` |

**Steps**
1. Run `curl -sI http://127.0.0.1:3000/styles.css`.
2. Run `curl -sI http://127.0.0.1:3000/index.html`.

**Expected result**
- `/styles.css` is never labelled `text/html`; `/index.html` is never labelled `text/css` or `application/octet-stream`.

**Pass/Fail criteria**: PASS when each file carries only its own content type; any mismatch is a FAIL.
**Cleanup**: none.

### TC-API-08 — Server runs with no runtime packages and unit tests meet the coverage gate

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-02, REQ-NF-05 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Story 1.1 PR merged; its unit-test evidence published under `reports/unit-test-evidence/` on the epic branch |
| **Test data** | none |

**Steps**
1. In the project root, run `npm ls --omit=dev --depth=0`.
2. Run `npm test` and note the result line.
3. Open Story 1.1's unit-test evidence report and read the changed-line coverage figure.

**Expected result**
- Step 1 lists no runtime dependencies (empty dependency tree under the project).
- Step 2 completes with all tests passing, run by Node's built-in test runner (`node --test`).
- The evidence report shows changed-line coverage of at least 90%.

**Pass/Fail criteria**: PASS when there are no runtime dependencies, all tests pass and coverage is at least 90%; anything else is a FAIL.
**Cleanup**: none.

### TC-API-09 — A runtime dependency would fail the check (negative review)

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-02 |
| **Type** | API |
| **Priority** | P3 |
| **Preconditions** | Repository at the merged state |
| **Test data** | none |

**Steps**
1. Open `package.json` from the merged `feat/NovusTestSampleApp` in the repository web view (not a local edit).
2. Look for a `dependencies` section.

**Expected result**
- There is no `dependencies` section, or it is empty; the only package is under `devDependencies`.

**Pass/Fail criteria**: PASS when no runtime dependency is declared; any entry under `dependencies` is a FAIL.
**Cleanup**: none.
