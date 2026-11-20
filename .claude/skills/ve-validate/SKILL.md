---
name: ve-validate
description: >
  Validates ONE story against its code, the way the AIRE v0.5 aire-qa-validate workflow does. Epic
  cycle: runs on the Base Branch and asks which story (Ready for Testing or In Testing, read live from
  Azure DevOps Boards). Bug or enhancement cycle: runs on the bug or enhancement branch, before its
  [BUG]/[ENH] PR merges, on the cycle's one ticket. Pulls the branch, reads every test case of the
  story's test plan and crawls the code to check it is built the way each case says (Matches,
  Differs, Missing, or Cannot tell from code), runs the unit and API contract tests with coverage,
  traces every acceptance criterion and requirement of the story to a passing test, checks the
  quality gates (unit coverage 85 percent or more, API contract tests all passing, no open Critical
  or High bug linked to the story, security scan clean), and writes
  validation-report-v<n>-<YYYY-MM-DD>.md into the story's test-plan folder
  (test-plans/<cycle>/<TICKET-ID>-<title>/ through the epic's [TEST] PR, or
  test-plans/<TICKET-ID>-<title>/ committed on the bug or enhancement branch). Needs no deployed
  environment. Never changes story or bug status, never edits code,
  tests or the test plan, and never raises a bug.
when_to_use: >
  Trigger when the user says: "ve-validate", "/ve-validate 1.2", "/ve-validate 4822",
  "validate story 1.2", "validate this story", "validate this bug", "validate this enhancement",
  "run the tests for story 1.2", "check the story's code", "validation report for 4822",
  "qa validate".
allowed-tools: Read Grep Glob Edit Write Bash
---

# ve-validate: Validate One Story Against Its Code

The Verification Engineer runs this. It checks two things:
- **The code against the test plan**: every test case of the story's test plan is checked against
  the code.
- **The tests and the quality gates**: the unit and API contract tests pass and the gates are met.

**Where it runs, by cycle:**

| | Epic cycle | Bug or enhancement cycle |
|---|---|---|
| Run it on | the Base Branch | the cycle branch, `bug/<ID>-<title>` or `enhancement/<ID>-<title>`, before `/archive-epic` runs on it |
| Story | one story, Ready for Testing or In Testing | the cycle's one ticket, once its code is committed |
| `<story-key>` | `story-<N.M>` | `bug-<ID>` or `enhancement-<ID>` |
| `<docs>`: where `spec/`, `runtime-artifacts/` and `reports/` are read | `git show origin/<epic-branch>:<path>` | the working tree |
| The story's test plan | `<Test Plan Folder><TICKET-ID>-<title>/`, from the open `[TEST]` pull request's branch when there is one for this cycle, otherwise the working tree (Step 3) | the Test Plan Folder, `test-plans/<TICKET-ID>-<title>/`, in the working tree |
| The report and the audit entry go | the report into the `[TEST]` pull request; the audit entry to `runtime-artifacts/audit.md` on the epic branch | both in one commit on the cycle branch, so into the `[BUG]`/`[ENH]` pull request |

**What it reads:**

| What | Where |
|---|---|
| The story, its acceptance criteria and requirement IDs | `spec/plans/stories.md` and `spec/plans/requirements.md` in `<docs>` |
| Live story status and the bugs linked to the story | Azure DevOps Boards, with the Azure CLI |
| The test commands | `reports/unit-test-evidence/<story-key>/evidence-manifest.md` and `reports/api-contract-test-evidence/<story-key>/evidence-manifest.md` in `<docs>` (`Commands run`) |
| The code and the tests | the working tree, after a pull |

**Boundaries:**
- Runs only on the branch the table names, and never switches it.
- Never runs anything against DEV or any other deployed environment.
- Writes only its report (into the story's test-plan folder) and one audit entry. Never edits code,
  tests, the test plan, the Story Tracker or any status, and never raises a bug.

---

## Step 1: Preconditions and the Cycle

1. **Find the cycle.** `git fetch origin`, then `git branch --show-current`:
   - **`bug/…` or `enhancement/…`**: this branch is the cycle. `runtime-artifacts/aire-state.md` must
     exist in the working tree. Otherwise stop:
     `This cycle is already archived. Run /ve-validate before /archive-epic.`
   - **Any other branch**: find the open epic cycle on origin:
     ```bash
     git for-each-ref --format='%(refname:short)' refs/remotes/origin/epic/
     git cat-file -e <ref>:runtime-artifacts/aire-state.md          # succeeds = the cycle is open
     git grep -l "<story or Tracker ID>" <open refs> -- runtime-artifacts/   # when the request names one
     ```
     One open cycle, use it. Several and none named, ask which, listing each branch.
2. Read `## Tracker` (Organization, Project, `### Status Map`), `## Branching` (Base Branch, Test Plan
   Folder) and `## Repo Host` from `runtime-artifacts/aire-state.md` in `<docs>`.
3. **Branch check:**
   - Epic cycle: `git branch --show-current` must print the Base Branch. Otherwise stop:
     `Run /ve-validate on <base-branch>: git switch <base-branch>`.
   - `git status --porcelain` must print nothing. Otherwise stop:
     `Commit or stash your changes on <branch>, then run /ve-validate again.`
   - `git pull --ff-only`.
4. `az account show` must succeed. Otherwise stop: `Run az login first.`
5. On a GitHub repo host, `gh auth status` must succeed. Otherwise stop: `Run gh auth login first.`

---

## Step 2: The Story

**Bug or enhancement cycle**: the story is the cycle's one ticket, from the `## Story Tracker`. Ask
nothing. Its code is committed when `reports/unit-test-evidence/<story-key>/evidence-manifest.md`
exists. Otherwise stop:
`The code for <TICKET-ID> is not committed yet. Run /ve-validate once bug-fix-implement (or enhancement-implement) has committed it.`

**Epic cycle**: for every story in the `## Story Tracker` of `runtime-artifacts/aire-state.md` and
the `runtime-artifacts/stories/*/state.md` fragments, read its live board column:
`az boards work-item show --id <Tracker ID> --org "<Organization>" --fields System.BoardColumn System.State -o json`,
and map it back through the Status Map. Skip the question when the request already names a story.

```markdown
 Which story do you want to validate?

   A) 1.2 (4822) <title>   Ready for Testing
   B) 2.3 (4828) <title>   In Testing

[Answer]:
```

Offer only stories that read **Ready for Testing** or **In Testing**. Refuse a named story in any
other status, with its live status:
- `In Progress`: its code is not merged yet.
- `Bug fixing`: validate it again when it is back in Ready for Testing.
- `Closed`: already closed.

None to offer, say `No story is Ready for Testing or In Testing.` and stop.

---

## Step 3: Pre-Validation Checks

1. **Test plan.**
   - **Bug or enhancement cycle**: the Test Plan Folder in the working tree.
   - **Epic cycle**: `<cycle>` is the Test Plan Folder name without `test-plans/`.
     - List the cycle's test-plan branches:
       `git for-each-ref --format='%(refname:short)' 'refs/remotes/origin/test-plans/<cycle>*'`.
     - Find the one with an open `[TEST]` pull request: `gh pr list --head <branch> --state open --json number,url`
       (GitHub) or `az repos pr list --org "<Org>" --project "<Project>" --repository "<Repo>" --source-branch <branch> --status active -o json`
       (Azure Repos).
     - **Open PR found**: read the story's folder from it:
       `git ls-tree -r --name-only origin/<branch> -- <Test Plan Folder>` to find the folder starting
       `<TICKET-ID>-`, then `git show origin/<branch>:<file>` for each file.
     - **None open**: read the folder starting `<TICKET-ID>-` in `<Test Plan Folder>` in the working
       tree.

   Read `test-plan-summary.md` and every `*-test-steps.md` in it. No test plan, ask:
   ```markdown
    No test plan found for <Story N.M | TICKET-ID>.

      A) Stop, and run /ve-implement <N.M | TICKET-ID> first   (recommended)
      B) Validate without a test plan

   [Answer]:
   ```
   On B, skip Step 6 item 1 and say so in the report.
2. **Requirements in scope.** From `stories.md`, the story's acceptance criteria (`AC-<n>`) and the
   requirement IDs it references. From `requirements.md`, the text of each of those requirements.
3. **Test commands.** The exact commands, working directories and coverage flags from the two
   evidence manifests. A manifest missing, use the project's standard unit or API test command for
   its stack and record that in the report.
4. **The story's own tests.** The test files listed in the same evidence folders and in
   `coverage/changed-lines-coverage.json`.

---

## Step 4: Prepare the Code

1. Record the commit under test: `git rev-parse --short HEAD`.
2. Install the project's dependencies from its lockfile only (for example `npm ci`,
   `pip install -r requirements.txt`, `mvn -q dependency:resolve`, `dotnet restore`). Never add or
   upgrade a package. An install that fails is a BLOCKED result: record the error and go to Step 8.

---

## Step 5: Run the Unit and API Contract Tests

Run with the Step 3 commands and keep the full output of each run:

1. **Unit tests** (`tests/unit/`), with coverage. Record the overall line coverage from the coverage
   tool's summary.
2. **API contract tests** (`tests/api/`).
3. **Security scan**, for the tools the project's stack can run:
   - dependency audit: `npm audit --json`, `pip-audit`, `govulncheck ./...`,
     `dotnet list package --vulnerable --include-transitive`, or the OWASP dependency-check plugin;
   - static security: `semgrep --config auto`, `bandit -r src`, `gosec ./...`, or SpotBugs with
     find-sec-bugs.

   A tool that cannot run is recorded as not run.

Never assume a result. A test run that does not start is a failure with its error.

---

## Step 6: Check the Code and the Requirements

1. **Code against the test plan.** For every test case in the story's plan (`TC-<PLAN>-<nn>`), read
   its preconditions, test data, steps and expected result, then crawl the code: start where the
   steps start (the screen, route, endpoint or command), follow the call path through handlers,
   services, validation and data access, and decide whether the code does what the case expects.
   For example, a step that submits an expired token and expects a 401 with a message means finding
   the token check, the status it returns and the message text. Record for each case:
   - **Code verdict**:
     - `Matches`: the code does what the case expects;
     - `Differs`: the code does something else, and what it does instead;
     - `Missing`: no code implements the step;
     - `Cannot tell from code`: the result depends on runtime, data or the deployed environment.
   - **Code evidence**: the file and line references that show the verdict. A verdict without
     references is `Cannot tell from code`.
   - **Unit or API test**: the tests that exercise the same behaviour and their Step 5 result, or
     `none`.

   Group the cases: happy path, edge cases, error handling, integration points, non-functional.
   A `Differs` or `Missing` case is an issue in Step 7, even when every test passes.
2. **Requirements coverage.** For every acceptance criterion and requirement ID of the story, find at
   least one unit or API test that checks it and passed in Step 5. Read the test code; the test name
   alone is not proof. Each one is `Covered`, `Failing` (its test failed) or `Not covered`.

---

## Step 7: Quality Gates and Issues

**Quality gates**, each with its target, actual value and evidence:

| Gate | Target |
|---|---|
| Unit test coverage (overall) | 85 percent or more |
| API contract tests | all passing |
| Open Critical bugs linked to the story | 0 |
| Open High bugs linked to the story | 0 |
| Security scan | no Critical or High finding |

Linked bugs: `az boards work-item show --id <Tracker ID> --org "<Organization>" --expand relations -o json`,
the `System.LinkTypes.Related` targets whose type is `Bug` and whose live status is not `Closed`,
with their `Microsoft.VSTS.Common.Severity`. For a bug cycle, the ticket itself is not counted.

**Issues.** Every `Differs` or `Missing` test case, failing test, failing gate and `Not covered`
acceptance criterion or requirement is one issue, numbered `ISSUE-<nn>`, with the fields
`/raise-defect` asks for:
- **Severity**: Critical (a core behaviour of the story is broken, data loss, a security finding),
  High (an acceptance criterion fails, a workaround exists), Medium (an edge case or error path
  fails), Low (minor or cosmetic);
- **Steps to reproduce**: the test case and the code path (file and line), or the command, working
  directory, commit and failing test;
- **Expected result** and **Actual result**;
- **Evidence**: the code references or the relevant lines of the test output.

**Overall status**: PASS (every gate passed, no issue), PARTIAL (only Medium or Low issues), FAIL
(any Critical or High issue, or any failed gate), BLOCKED (the tests could not run).

---

## Step 8: Write the Validation Report

1. **Where to write it.**
   - **Bug or enhancement cycle**: in the Test Plan Folder in the working tree.
   - **Epic cycle**: open the test-plan worktree on the branch the report goes to, and write in
     `.aire-test-plans/<story folder>`:
     ```bash
     grep -qxF '.aire-test-plans/' .git/info/exclude || echo '.aire-test-plans/' >> .git/info/exclude
     # open [TEST] PR found in Step 3: reuse its branch
     git worktree add .aire-test-plans <branch> && git -C .aire-test-plans pull --ff-only
     # none open: a new branch from the Base Branch
     git worktree add -b <new-branch> .aire-test-plans origin/<base-branch>
     ```
     `<new-branch>` is `test-plans/<cycle>` the first time, then `test-plans/<cycle>-2`, `-3`: one
     higher than any branch a PR of this cycle has used, open or closed (`gh pr list --state all
     --search "head:test-plans/<cycle>"`, or `az repos pr list … --status all`).
2. **File**: `validation-report-v<n>-<YYYY-MM-DD>.md` in the story's folder, where `<n>` is one
   higher than the highest `validation-report-v*` already in that folder (1 when none). Never
   overwrite an earlier report.

```markdown
# Validation Report: <Story N.M | Bug | Enhancement> (<TICKET-ID>) <title>

**Date**: <YYYY-MM-DD>
**Validated by**: <session email>, with /ve-validate
**Test plan used**: <story folder>
**Code under test**: <branch> at <short sha>
**AIRE version**: <N, read live from CLAUDE.md>

## Summary

**Overall status**: PASS | PARTIAL | FAIL | BLOCKED

<two or three plain sentences on what was checked and what was found>

**Recommendation**:
- [ ] Ready to close
- [ ] Ready to close with minor issues (listed below)
- [ ] Not ready: Critical or High issues must be fixed
- [ ] Blocked: <reason>

## Code Against the Test Plan

| Test case | Group | Code verdict | Code evidence | Unit or API test | Result |
|-----------|-------|--------------|---------------|------------------|--------|
| TC-INT-01 | Happy path | Matches | <file:line, file:line> | <test file and name> | Pass |
| TC-API-03 | Error handling | Differs: returns 400, the case expects 401 | <file:line> | none | ISSUE-03 |
| TC-PERF-01 | Non-functional | Cannot tell from code | | none | |

Matches <a>, differs <b>, missing <c>, cannot tell from code <d>, of <total> test cases.

## Requirements Coverage

| ID | Description | Status | Evidence (test) | Notes |
|----|-------------|--------|-----------------|-------|
| AC-1 | <text> | Covered | <test file and name> | |
| REQ-3 | <text> | Not covered | | ISSUE-02 |

Total <X>, covered <Y>, failing <Z>, not covered <W>, coverage <Y/X> percent.

## Test Execution Summary

| Tests | Command | Total | Passed | Failed | Skipped |
|-------|---------|-------|--------|--------|---------|
| Unit | <command> | | | | |
| API contract | <command> | | | | |

Unit coverage (overall): <x> percent.
Failing tests: <every failing test, file and name, or "none">.

## Quality Gates

| Gate | Target | Actual | Status | Notes |
|------|--------|--------|--------|-------|

**Overall quality gate**: PASSED | FAILED

## Issues Found

| ID | Severity | Description | Steps to reproduce | Expected | Actual |
|----|----------|-------------|--------------------|----------|--------|

## Test Evidence

<the summary lines and the failure output of each run>

## Recommendations

**Must fix before the story is closed**: <Critical and High issues, or "none">
**Should fix**: <Medium issues, or "none">
**Can fix later**: <Low issues, or "none">
```

---

## Step 9: Publish, Log and Close

The audit entry, appended at the end of `runtime-artifacts/audit.md`:

```markdown
## Verification Engineer Validation (ve-validate)
**Timestamp**: <ISO 8601, real clock>
**User Email**: <session email, read live>
**User Input**: "<complete raw input>"
**TRACKER ITEM**: "[#<id>](<work-item URL>)"
**Code under test**: "<branch> at <short sha>"
**Result**: "<PASS | PARTIAL | FAIL | BLOCKED>, <a>/<total> test cases match the code, <P> tests passing, <F> failing, <I> issues"
**Report**: "<report path>, <[TEST] PR URL (updated | raised) | pushed to <cycle-branch>>"
**AIRE VERSION**: "<N, read live from CLAUDE.md>"
**Context**: ve-validate skill

---
```

1. **Publish and log.** Ask nothing.
   - **Bug or enhancement cycle**: append the audit entry, then commit the report and the audit
     entry together and push; the push updates the `[BUG]`/`[ENH]` pull request when it is open:
     ```bash
     git add <Test Plan Folder> runtime-artifacts/audit.md
     git commit -m "Validation report for <TICKET-ID>" -m "AIRE-Version: <N>"
     git pull --rebase && git push origin <cycle-branch>
     ```
   - **Epic cycle**: publish the report, then log on the epic branch:
     ```bash
     git -C .aire-test-plans add <story folder>
     git -C .aire-test-plans commit -m "Validation report for Story <N.M> (<TICKET-ID>)" -m "AIRE-Version: <N>"
     git -C .aire-test-plans pull --rebase          # reused branch only
     git -C .aire-test-plans push -u origin <branch>
     git worktree remove .aire-test-plans
     ```
     - **Open `[TEST]` PR**: the push updated it. Add one line to its body naming the report
       (`gh pr edit <n> --body-file <file>`, or `az repos pr update --id <n> --org "<Org>" --description "<body>"`).
     - **None open**: raise it into the Base Branch with the title
       `[TEST][<EPIC-ID>] Test plans — <epic title>`, the labels `ai-generated` and `aire-anx-v<N>`,
       and a body naming the report and ending with `AIRE Framework: v<N>`:
       `gh pr create --base <base-branch> --head <branch> --title "<title>" --body-file <file> --label "ai-generated" --label "aire-anx-v<N>"`
       (create a missing label first with `gh label create`), or
       `az repos pr create --org "<Org>" --project "<Project>" --repository "<Repo>" --source-branch <branch> --target-branch <base-branch> --title "<title>" --description "<body>" --labels "ai-generated" "aire-anx-v<N>" -o json`.

     ```bash
     grep -qxF '.aire-docs/' .git/info/exclude || echo '.aire-docs/' >> .git/info/exclude
     git worktree add .aire-docs <epic-branch>      # a leftover .aire-docs/: git worktree remove --force .aire-docs first
     # append the audit entry to .aire-docs/runtime-artifacts/audit.md
     git -C .aire-docs add runtime-artifacts/audit.md
     git -C .aire-docs commit -m "Audit: ve-validate Story <N.M>" -m "AIRE-Version: <N>"
     git -C .aire-docs pull --rebase && git -C .aire-docs push origin <epic-branch>
     git worktree remove .aire-docs
     ```
2. **Clean the working tree.** The tree was clean at Step 1, so every path `git status --porcelain`
   now lists as untracked was created by this run: delete them. Never touch a tracked file.
3. **Print only this block:**

   ```markdown
   # Validation complete: <Story N.M | Bug | Enhancement> (<TICKET-ID>)

   **Report**: <report path>, <in the [TEST] pull request <URL> | pushed to <cycle-branch>>
   **Result**: <PASS | PARTIAL | FAIL | BLOCKED>. <I> issues found.
   **Code against the test plan**: <a> of <total> test cases match the code, <b> differ, <c> missing,
   <d> cannot be told from code.
   **Unit and API contract tests**: <P> passing, <F> failing.

   **Next step:** run /ve-regression for <Story N.M | TICKET-ID>.
   ```

Say nothing after it.

---

## Critical Rules

- **Every test case of the plan gets a code verdict**, backed by file and line references. Passing
  tests never stand in for reading the code.
- **Actually run the tests.** Never assume a result; a run that cannot start is a failure.
- **Every acceptance criterion and requirement of the story gets a status**, backed by a named test.
- **Run only on the branch for the cycle** (the Base Branch, or the bug or enhancement branch), with
  a clean working tree, and never switch it.
- **Never run anything against a deployed environment.**
- **Never change status, code, tests or the test plan, and never raise a bug.**
- **Never overwrite an earlier report.**
