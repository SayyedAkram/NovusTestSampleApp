# Novus automation — acceptance fixture

Used by the design's Verification Plan (`docs/designs/novus-test-automation.md`) and the Phase 4 check,
and by `framework-tests/check-novus-reference.test.js` (its API smoke test). Not distributed.

## Contents

| Path | What it is |
|---|---|
| `app/server.js` | A dependency-free Node app: `/signin`, `/items` (a form using `data-testid` and `id`), `/upload` (a file input — Novus has no upload action), and `GET/POST /api/items` behind `Authorization: Bearer <token>` |
| `plan/4821-item-management/e2e-test-steps.md` | 3 E2E cases with known outcomes |
| `plan/4821-item-management/api-test-steps.md` | 2 API cases using the "admin user" account |

## Expected outcomes

| Case | Expected state | Why |
|---|---|---|
| TC-E2E-01 | `fail`, labelled `likely product or environment` | Its Expected result says "Item stored"; the app shows "Item saved", so discovery never sees it |
| TC-E2E-02 | `not-automated` — `missing Novus action: file upload` | Novus core has no upload action |
| TC-E2E-03 | `not-automated` — `TO CONFIRM` | The case contains a `TO CONFIRM` marker |
| TC-API-01 | `pass` (with `AUT_ADMIN_TOKEN=fixture-token`) | |
| TC-API-02 | `pass` (with `AUT_ADMIN_TOKEN=fixture-token`) | |

With `AUT_ADMIN_TOKEN` unset, both API cases become `not-automated` —
`missing credentials: AUT_ADMIN_*`.

## Setup for an end-to-end run

1. Create a scratch Azure DevOps project and a scratch GitHub repository owned by the AIRE
   maintainers (never a team's real project).
2. In a clone of the scratch repo: `aire-annexus init`.
3. Run a minimal epic cycle with one story (Tracker ID 4821, "Item management"); answer **A) Yes** to
   the Novus Test Automation opt-in during Requirements Analysis.
4. Copy `plan/4821-item-management/` into the cycle's Test Plan Folder and merge it through the
   `[TEST]` PR.
5. On the scratch board, move story 4821 to **In Testing** and add the tag `ve-verified` — every run
   except `--publish` reads both live (NA-02), local runs included.
6. Start the app: `node app/server.js 3000` (optional: `FIXTURE_TOKEN=<token>`).
7. Set `NOVUS_HOME` to a Novus clone, connect the browser MCP, and set the API cases' credential in
   the environment the Claude Code session starts from — `AUT_ADMIN_TOKEN=fixture-token` (or the
   `FIXTURE_TOKEN` value from step 6). Without it both API cases end `not-automated`. Then run
   `/novus-automate 4821 --url http://localhost:3000`.

**Fix-round check (NA-17)**: on the `[AUTO]` PR, comment "TC-API-01 should also check the response
has an `items` array" (FIX-CHECK) and "add a Thread.sleep(2000) before Save" (DECLINE). Run
`/novus-automate 4821 --fix-pr --url http://localhost:3000`. Expect one new commit on the same branch,
a `Fix round 1` line in the PR body, a reply on each comment naming its class, the API test class
re-stamped `clean` (`node <tools> markers`), and no `Thread.sleep` anywhere.

The env-mode checks in the Verification Plan additionally need the `[AUTO]` PR merged (so the scaffold
is on the Base Branch) and a merged PR adding `127.0.0.2` to `aut.allowedHosts`; start the app bound
to that address for those runs.
