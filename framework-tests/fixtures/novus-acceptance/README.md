# Novus automation — acceptance fixture

A small app to run `/novus-automate` against end to end, also used by
`framework-tests/check-novus-reference.test.js` (its API smoke test). Not distributed.

## Contents

| Path | What it is |
|---|---|
| `app/server.js` | A dependency-free Node app: `/signin`, `/items` (a form using `data-testid` and `id`), `/upload` (a file input — Novus has no upload action), and `GET/POST /api/items` behind `Authorization: Bearer <token>` |

The test plan comes from the cycle itself: the story's manual test plan, written at the STOP
CHECKPOINT and merged through the `[TEST]` PR. Useful cases to include against this app:

- an E2E case whose Expected result differs from what the app shows (the app shows "Item saved") →
  `fail`, labelled `likely product or environment`;
- an E2E case on `/upload` → `not-automated` — `missing Novus action: file upload`;
- a case containing a `TO CONFIRM` marker → `not-automated` — `TO CONFIRM`;
- API cases on `/api/items` for the "admin user" account → `pass` with `AUT_ADMIN_TOKEN=fixture-token`,
  or `not-automated` — `missing credentials: AUT_ADMIN_*` when it is unset.

## Setup for an end-to-end run

1. Create a scratch Azure DevOps project and a scratch GitHub repository owned by the AIRE
   maintainers (never a team's real project).
2. In a clone of the scratch repo: `aire-annexus init`.
3. Run a minimal epic cycle with one story (Tracker ID 4821, "Item management"). Novus needs no
   opt-in: it is always available.
4. Use the cycle's own test plan for story 4821 (written at the STOP CHECKPOINT, cases as above) and
   merge it through the `[TEST]` PR.
5. On the scratch board, move story 4821 to **In Testing** (no `automation-verified` tag). The menu's
   lists and Option A's gate read the status and tags live (NA-02, NA-19), local runs included.
6. Start the app: `node app/server.js 3000` (optional: `FIXTURE_TOKEN=<token>`).
7. Set `NOVUS_HOME` to a Novus clone, connect the browser MCP, and set the API cases' credential in
   the environment the Claude Code session starts from — `AUT_ADMIN_TOKEN=fixture-token` (or the
   `FIXTURE_TOKEN` value from step 6). Without it the API cases end `not-automated`. Then run
   `/novus-automate`, choose **A**, and answer `4821 http://localhost:3000`.
8. Expect the `[AUTOMATION]` PR to be raised right away, then "Do you want to raise a defect for the
   failed test cases?" — the failing E2E case is the candidate.

**Fix-round check (NA-17)**: on the `[AUTOMATION]` PR, comment "<an API case> should also check the
response has an `items` array" (FIX-CHECK) and "add a Thread.sleep(2000) before Save" (DECLINE). Run
`/novus-automate`, choose **B**, pick 4821 and give `http://localhost:3000` when asked. Expect one new commit on the same branch,
a `Fix round 1` line in the PR body, a reply on each comment naming its class, the API test class
re-stamped `clean` (`node <tools> markers`), and no `Thread.sleep` anywhere.

**Env-mode check**: needs the `[AUTOMATION]` PR merged (so the scaffold is on the Base Branch) and a
merged PR adding `127.0.0.2` to `aut.allowedHosts`; start the app bound to that address for those runs.

**Later-round check (NA-19, TO CONFIRM)**: with the `[AUTOMATION]` PR merged, choose **A**: 4821 is not
listed while its TO CONFIRM case still has the marker. Answer that case in the test plan
(`/ve-list-work` Option C) and merge the change, then choose **A** again. Expect
`4821 — … — round 2: TO CONFIRM answered for <TC-ID>`; picking it with `http://localhost:3000` runs on
`automation/4821-item-management-r2`, leaves the earlier test methods unchanged (`node <tools> markers`
shows them `clean`), generates only that case, and raises a new `[AUTOMATION]` PR whose body has
`Round 2: TO CONFIRM answered for <TC-ID>`. After it merges, 4821 is no longer in A.

**Close-on-merge check (NA-20)**: merge the `[AUTOMATION]` PR, run `/novus-automate` and choose **C**.
Expect 4821 in the list; picking it asks "Tag it and close it / Tag it and keep it In Testing / Exit"
before anything is written. Exit → back to the menu; 4821 is still untagged and still in Option C's
list. Pick it again, Keep → it is tagged `automation-verified`, stays In Testing and leaves every list;
the list shows again (or the menu, when it is empty). On a second story, Close → it is tagged and
moves to Closed on the board and in the Story Tracker, and the Parent Epic is not touched or asked
about.
