---
name: ve-validate
description: >
  Validates ONE story against its code. Epic
  cycle: runs on the Base Branch and asks which story (Ready for Testing or In Testing, read live from
  Azure DevOps Boards). Bug or enhancement cycle: runs on the bug or enhancement branch, before its
  [BUG]/[ENH] PR merges, on the cycle's one ticket. Pulls the branch, reads every test case of the
  story's test plan and crawls the code to check it is built the way each case says (Matches,
  Differs or Missing), runs the unit and API contract tests with coverage
  and the integration (if applicable), end-to-end (if applicable) and accessibility (if applicable) tests,
  traces every acceptance criterion and requirement of the story to a passing test, checks the
  quality gates (unit coverage of the story's changed lines 90 percent or more, the story's API
  contract, integration (if applicable), end-to-end (if applicable) and accessibility (if
  applicable) tests all passing, no open Critical or High
  bug linked to the story, security scan clean), and writes
  validation-report-v<n>-<YYYY-MM-DD>.md into the story's test-plan folder
  (test-plans/<cycle>/<TICKET-ID>-<title>/ through the epic's [TEST] PR, or
  test-plans/<TICKET-ID>-<title>/ committed on the bug or enhancement branch). Needs no deployed
  environment. Checks only the story's own code and reports only Critical and High findings. Never
  changes story or bug status, never edits code, tests or the test plan, and never raises a bug.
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
- **The tests and the quality gates**: the unit and API contract tests, and the integration (if applicable),
  end-to-end (if applicable) and accessibility (if applicable) tests, pass and the quality gates are met.

It checks only the story's own code (the story scope, Step 3 item 5) and reports only Critical and
High findings in it.

**Where it runs, by cycle:**

| | Epic cycle | Bug or enhancement cycle |
|---|---|---|
| Run it on | the Base Branch | the cycle branch, `bug/<ID>-<title>` or `enhancement/<ID>-<title>`, before `/archive-epic` runs on it |
| Story | one story, Ready for Testing or In Testing | the cycle's one ticket, once its code is committed |
| `<story-key>` | `story-<N.M>` | `bug-<ID>` or `enhancement-<ID>` |
| `<docs>`: where `spec/`, `runtime-artifacts/` and `reports/` are read | `git show origin/<epic-branch>:<path>` | the working tree |
| The story's test plan | `<Test Plan Folder><TICKET-ID>-<title>/` in the working tree (the Base Branch), or from the open `[TEST]` pull request's branch when that branch has a newer version of the folder (Step 3) | the Test Plan Folder, `test-plans/<TICKET-ID>-<title>/`, in the working tree |
| The report and the audit entry go | the report into the `[TEST]` pull request; the audit entry to `runtime-artifacts/audit.md` on the epic branch | both in one commit on the cycle branch, so into the `[BUG]`/`[ENH]` pull request |

**What it reads:**

| What | Where |
|---|---|
| The story, its acceptance criteria and requirement IDs | `spec/plans/stories.md` and `spec/plans/requirements.md` in `<docs>` |
| Live story status and the bugs linked to the story | Azure DevOps Boards, with the Azure CLI |
| The test commands | unit and API contract: `reports/unit-test-evidence/<story-key>/evidence-manifest.md` and `reports/api-contract-test-evidence/<story-key>/evidence-manifest.md` in `<docs>` (`Commands run`); integration (if applicable), end-to-end (if applicable) and accessibility (if applicable): the project's package manifest or build file (Step 3) |
| The code and the tests | the working tree, after a pull |

**Boundaries:**
- Runs only on the branch the table names, and never switch it.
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
4. **ADO sign-in check** — run:
   ```bash
   az devops project list --organization "<org-url>" --top 1 --query "value[].name" -o tsv
   ```
   `<org-url>` is `Organization` under `## Tracker` in `runtime-artifacts/aire-state.md` read from
   `<docs>` (item 2) — never a hardcoded organization. Exit 0 → signed in, however the user signed in:
   `az devops login` with a PAT, `az login`, or `AZURE_DEVOPS_EXT_PAT`. Never use `az account show` —
   it is empty after a PAT sign-in. `az devops` not recognized → `az extension add --name
   azure-devops`, then run the check again. Any other failure → stop:
   `Not signed in to Azure DevOps for <org-url>. Run: az devops login --organization <org-url> and paste a PAT (Work Items: Read & write; add Code: Read & write when the repository is on Azure Repos), then run /ve-validate again.`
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
   - **Epic cycle**: the Base Branch holds every test plan whose `[TEST]` pull request has merged.
     `<cycle>` is the Test Plan Folder name without `test-plans/`.
     - Read the folder starting `<TICKET-ID>-` in `test-plans/` folder in the working tree.
     - Check for an open `[TEST]` pull request of this cycle. List the cycle's test-plan branches,
       `git for-each-ref --format='%(refname:short)' 'refs/remotes/origin/test-plans/<cycle>*'`,
       and find the one with an open PR: `gh pr list --head <branch> --state open --json number,url`
       (GitHub) or `az repos pr list --org "<Org>" --project "<Project>" --repository "<Repo>" --source-branch <branch> --status active -o json`
       (Azure Repos).
     - **Open PR that changes the story's folder** (`git diff --name-only HEAD origin/<branch> -- <Test Plan Folder>`
       lists a file under the folder starting `<TICKET-ID>-`): read the folder from that branch
       instead, with `git show origin/<branch>:<file>`. It holds the newer version, not merged yet.

   Read `test-plan-summary.md` and every `*-test-steps.md` in it. No test plan, ask:
   ```markdown
    No test plan found for <Story N.M | TICKET-ID>.

      A) Stop, and run /ve-implement <N.M | TICKET-ID> first   (recommended)
      B) Validate without a test plan

   [Answer]:
   ```
   On B, skip Step 6 item 1 and the test-plan parts of item 2, and say so in the report.
2. **Requirements in scope.** From `stories.md`, the story's acceptance criteria (`AC-<n>`) and the
   requirement IDs it references. From `requirements.md`, the text of each of those requirements.
3. **Test commands.**
   - **Unit and API contract**: the exact commands, working directories and coverage flags from the
     two evidence manifests. A manifest missing, use the project's standard unit or API test command
     for its stack and record that in the report

4. **The story scope.**
   - **Files**: the `files` in `reports/unit-test-evidence/<story-key>/coverage/changed-lines-coverage.json`
     and the paths on the story's `**Touches**:` line in `stories.md`. A file, route or endpoint on
     another story's `**Touches**:` line is outside the scope, whether that story is built or not.
   - **Changed lines**: `git diff --unified=0 <base> <head> -- <files>`, with the base and head from
     the `Branch / head` line of the unit evidence manifest. When the head commit is not reachable (a
     squash merge or a deleted branch), use the story's merge commit on the branch:
     `git diff --unified=0 <merge>^1 <merge> -- <files>`.

---

## Step 4: Prepare the Code

1. Record the commit under test: `git rev-parse --short HEAD`.
2. Install the project's dependencies from its lockfile only (for example `npm ci`,
   `pip install -r requirements.txt`, `mvn -q dependency:resolve`, `dotnet restore`). Never add or
   upgrade a package. An install that fails is a BLOCKED result: record the error and go to Step 8.

---

## Step 5: Run the Tests

Run with the Step 3 commands and keep the full output of each run:

1. **Unit tests** (`tests/unit/`), with coverage. Record the coverage of the story's changed lines:
   covered lines over changed executable lines (Step 3 item 5), from the coverage report's line
   records. A changed file the coverage report does not measure counts as uncovered.
2. **API contract tests** (`tests/api/`).
3. **Integration tests** (if applicable).
4. **End-to-end tests** (if applicable).
5. **Accessibility tests** (if applicable).

   When a test needs the application running, start it locally with the project's own start
   command and stop it after. Never point a test at DEV or any other deployed environment.
6. **Security scan**, for the tools the project's stack can run:
   - dependency audit: `npm audit --json`, `pip-audit`, `govulncheck ./...`,
     `dotnet list package --vulnerable --include-transitive`, or the OWASP dependency-check plugin;
   - static security: `semgrep --config auto`, `bandit -r src`, `gosec ./...`, or SpotBugs with
     find-sec-bugs.


Never assume a result. A test run that does not start is a failure with its error. A failing test
counts only when it is one of the story's own tests or it exercises code in the story scope; other
failures are not reported here.

---

## Step 6: Check the Code and the Requirements

1. **Code against the test plan.** For every test case in the story's test plan (`TC-<PLAN>-<nn>`), read
   its preconditions, test data, steps and expected result, then crawl the code: start where the
   steps start (the screen, route, endpoint or command), follow the call path through handlers,
   services, validation and data access, and decide whether the code does what the case expects.
   For example, a step that submits an expired token and expects a 401 with a message means finding
   the token check, the status it returns and the message text. Check only the steps whose code is
   in the story scope. Record for each case:
   - **Code verdict**:
     - `Matches`: the code does what the case expects;
     - `Differs`: the code does something else, and what it does instead;
     - `Missing`: no code implements the step;
     - `Out of scope`: every step of the case relies on code outside the story scope. Nothing more is
       recorded for it.
   - **Code evidence**: the file and line references that show the verdict. Every case in the story
     scope gets `Matches`, `Differs` or `Missing`, backed by references. A case about runtime
     behaviour (performance, rendering, accessibility, configuration) is judged from the code that
     produces it: the query and its limits, the markup and style rules, the settings it reads. Keep
     crawling until the references are found; never leave a case without a verdict.
   - **Test**: the unit, API contract, integration, end-to-end or accessibility tests that exercise
     the same behaviour and their Step 5 result, or `none`.

   Group the cases: happy path, edge cases, error handling, integration points, non-functional.
   A `Differs` or `Missing` case is an issue in Step 7, even when every test passes.
2. **Functional testing against the code.** In the story scope, check each of these against the
   code:
   - [ ] **Happy path scenarios** from the test plan: the code produces the expected result for each.
   - [ ] **Edge cases** from the test plan: the boundaries, empty and maximum inputs and limits the
     cases name are each handled the way the case expects.
   - [ ] **Error handling scenarios**: the test plan's error cases, and every error path in the
     story's changed code (invalid input, a failed call, a missing record). Each returns or shows
     what the requirements and the case expect, and none is swallowed silently.
   - [ ] **Integration points**: every call the story's code makes to another component, service,
     datastore or third party. The request and response match the contract the design documents
     name, and a failure of the call is handled.

   Each scenario gets a code verdict and code evidence, the way item 1 records them. A `Differs` or
   `Missing` scenario is an issue in Step 7.
3. **Requirements coverage.** For every acceptance criterion and requirement ID of the story, find at
   least one test that checks it and passed in Step 5. Read the test code; the test name
   alone is not proof. Each one is `Covered`, `Failing` (its test failed), `Not covered`, or
   `Out of scope` when only code outside the story scope delivers it.

---

## Step 7: Quality Gates and Issues

**Quality gates**, each with its target, actual value and evidence:

| Gate | Target |
|---|---|
| Unit test coverage of the story's changed lines | 90 percent or more |
| The story's API contract tests | all passing |
| Integration tests of the story's code (if applicable) | all passing |
| End-to-end tests of the story's code (if applicable) | all passing |
| Accessibility tests of the story's code (if applicable) | all passing |
| Open Critical bugs linked to the story | 0 |
| Open High bugs linked to the story | 0 |
| Security scan | no Critical or High finding in the story scope |

Linked bugs: `az boards work-item show --id <Tracker ID> --org "<Organization>" --expand relations -o json`,
the `System.LinkTypes.Related` targets whose type is `Bug` and whose live status is not `Closed`,
with their `Microsoft.VSTS.Common.Severity`. For a bug cycle, the ticket itself is not counted.

**Issues.** A `Differs` or `Missing` test case, failing test, failing gate or `Not covered`
acceptance criterion or requirement in the story scope is an issue only when it is Critical or High.
Medium and Low findings, and anything outside the story scope, are not reported. Each issue is
numbered `ISSUE-<nn>`, with the fields `/raise-defect` asks for:
- **Severity**: Critical (a core behaviour of the story is broken, data loss, a security finding) or
  High (an acceptance criterion fails, or a failed gate);
- **Steps to reproduce**: the test case and the code path (file and line), or the command, working
  directory, commit and failing test;
- **Expected result** and **Actual result**;
- **Evidence**: the code references or the relevant lines of the test output.

**Overall status**: PASS (every gate passed, no issue), FAIL (any issue), BLOCKED (the tests could
not run).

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

**Overall status**: PASS | FAIL | BLOCKED
**Story scope**: <the files checked>

<two or three plain sentences on what was checked and what was found>

**Recommendation**:
- [ ] Ready to close
- [ ] Not ready: the issues below must be fixed
- [ ] Blocked: <reason>

## Code Against the Test Plan

| Test case | Group | Code verdict | Code evidence | Test | Result |
|-----------|-------|--------------|---------------|------------------|--------|
| TC-INT-01 | Happy path | Matches | <file:line, file:line> | <test file and name> | Pass |
| TC-API-03 | Error handling | Differs: returns 400, the case expects 401 | <file:line> | none | ISSUE-03 |
| TC-PERF-01 | Non-functional | Matches: the list query is paged at 50 rows | <file:line> | none | Pass |
| TC-INT-04 | Integration points | Out of scope | | | |

Matches <a>, differs <b>, missing <c>, out of scope <e>, of <total> test cases.

## Functional Testing

### Happy Path Scenarios
- <scenario>: <Matches | Differs | Missing> (<file:line>) <ISSUE-nn when one>

### Edge Cases
- <scenario>: <verdict> (<file:line>)

### Error Handling
- <test plan error case, or error path in the story's code>: <verdict> (<file:line>)

### Integration Points
- <call to a component, service, datastore or third party>: <verdict> (<file:line>)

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
| Integration | <command, or "not applicable"> | | | | |
| End-to-end | <command, or "not applicable"> | | | | |
| Accessibility | <command, or "not applicable"> | | | | |

Unit coverage of the story's changed lines: <covered>/<changed> lines, <x> percent.
Failing tests in the story scope: <file and name of each, or "none">.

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

**Must fix before the story is closed**: <the issues, or "none">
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
**Result**: "<PASS | FAIL | BLOCKED>, <a>/<total> test cases match the code, <P> tests passing, <F> failing, <I> issues"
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
   **Result**: <PASS | FAIL | BLOCKED>. <I> Critical or High issues in the story's code.
   **Code against the test plan**: <a> of <total> test cases match the code, <b> differ, <c> missing,
   <e> out of scope.
   **Unit coverage of the story's changed lines**: <x> percent.
   **Tests**: <P> passing, <F> failing (unit, API contract<, integration, end-to-end, accessibility>).

   **Next step:** Read the report then run /ve-regression for <Story N.M | TICKET-ID>.
   **Issues found:** read the report and decide. To reject, use /ve-list-work Option B
   (`<N.M | TICKET-ID> reject`) and log each issue as a bug with /raise-defect, linked to
   <Story N.M | TICKET-ID>. 
   ```

   Print the `Issues found` line only when the report has at least one issue.

Say nothing after it.

---

## Critical Rules

- **Stay in the story scope.** Check only the story's own code, and report only Critical and High
  findings in it. Never report code another story owns, built or not.
- **Every test case of the plan gets a code verdict**, backed by file and line references. Passing
  tests never stand in for reading the code.
- **Actually run the tests.** Never assume a result; a run that cannot start is a failure.
- **Every acceptance criterion and requirement of the story gets a status**, backed by a named test.
- **Run only on the branch for the cycle** (the Base Branch, or the bug or enhancement branch), with
  a clean working tree, and never switch it.
- **Never run anything against a deployed environment.**
- **Never change status, code, tests or the test plan, and never raise a bug.**
- **Never overwrite an earlier report.**
