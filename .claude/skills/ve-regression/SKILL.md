---
name: ve-regression
description: >
  Regression check for ONE story. Epic
  cycle: runs on the Base Branch and asks which story, offering the stories that already have a
  validation report. Bug or enhancement cycle: runs on the bug or enhancement branch, before its
  [BUG]/[ENH] PR merges, on the cycle's one ticket. Needs a validation report for the story first.
  Asks which earlier run to compare against (the latest validation or regression report, the test
  run captured before the story's code was written, or a named report), runs all unit and API
  contract tests, and the integration (if applicable), end-to-end (if applicable) and accessibility (if applicable) tests, and
  compares the results with that baseline: new failures (regressions), fixed tests, flaky tests and
  coverage changes, each Critical or High regression investigated with its probable cause, steps to
  reproduce and evidence. Writes regression-report-v<n>-<YYYY-MM-DD>.md into the story's test-plan
  folder (through the epic's [TEST] PR, or committed on the bug or enhancement branch), then tells
  the Verification Engineer how to finish. Needs no deployed environment. Never changes status,
  code, tests or the test plan.
when_to_use: >
  Trigger when the user says: "ve-regression", "/ve-regression 1.2", "/ve-regression 4822",
  "regression for story 1.2", "regression for this bug", "run regression", "did anything else break",
  "compare with the last validation", "regression report", "qa regression".
allowed-tools: Read Grep Glob Edit Write Bash
---

# ve-regression: Check That Nothing Else Broke

The Verification Engineer runs this once a story has a validation report. It runs all unit and API
contract tests, and the integration (if applicable), end-to-end (if applicable) and accessibility (if applicable) tests, on the code
and compares the results with an earlier run. It reports only Critical and High regressions.

**Where it runs, by cycle:**

| | Epic cycle | Bug or enhancement cycle |
|---|---|---|
| Run it on | the Base Branch | the cycle branch, `bug/<ID>-<title>` or `enhancement/<ID>-<title>`, before `/archive-epic` runs on it |
| Story | one story with a validation report, asked in Step 2 | the cycle's one ticket |
| `<story-key>` | `story-<N.M>` | `bug-<ID>` or `enhancement-<ID>` |
| `<docs>`: where `spec/`, `runtime-artifacts/` and `reports/` are read | `git show origin/<epic-branch>:<path>` | the working tree |
| The story's folder | `<Test Plan Folder><TICKET-ID>-<title>/`, in the working tree and on the open `[TEST]` pull request's branch (Step 2) | the Test Plan Folder, `test-plans/<TICKET-ID>-<title>/`, in the working tree |
| The report and the audit entry go | the report into the `[TEST]` pull request; the audit entry to `runtime-artifacts/audit.md` on the epic branch | both in one commit on the cycle branch, so into the `[BUG]`/`[ENH]` pull request |

**Boundaries:**
- Runs only on the branch the table names, and never switches it.
- Never runs anything against DEV or any other deployed environment.
- Writes only its report (into the story's folder) and one audit entry. Never edits code, tests, the
  test plan, the Story Tracker or any status, and never raises a bug.

---

## Step 1: Preconditions and the Cycle

1. **Find the cycle.** `git fetch origin`, then `git branch --show-current`:
   - **`bug/…` or `enhancement/…`**: this branch is the cycle. `runtime-artifacts/aire-state.md` must
     exist in the working tree. Otherwise stop:
     `This cycle is already archived. Run /ve-regression before /archive-epic.`
   - **Any other branch**: find the open epic cycle on origin:
     ```bash
     git for-each-ref --format='%(refname:short)' refs/remotes/origin/epic/
     git cat-file -e <ref>:runtime-artifacts/aire-state.md          # succeeds = the cycle is open
     git grep -l "<story or Tracker ID>" <open refs> -- runtime-artifacts/   # when the request names one
     ```
     One open cycle, use it. Several and none named, ask which, listing each branch.
2. Read `## Tracker` (Organization, Project, `### Status Map`), `## Branching` (Base Branch, Test Plan
   Folder), `## Repo Host` and the `## Story Tracker` from `runtime-artifacts/aire-state.md` in
   `<docs>`, with the `runtime-artifacts/stories/*/state.md` fragments.
3. **Branch check:**
   - Epic cycle: `git branch --show-current` must print the Base Branch. Otherwise stop:
     `Run /ve-regression on <base-branch>: git switch <base-branch>`.
   - `git status --porcelain` must print nothing. Otherwise stop:
     `Commit or stash your changes on <branch>, then run /ve-regression again.`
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
   `Not signed in to Azure DevOps for <org-url>. Run: az devops login --organization <org-url> and paste a PAT (Work Items: Read & write; add Code: Read & write when the repository is on Azure Repos), then run /ve-regression again.`
5. On a GitHub repo host, `gh auth status` must succeed. Otherwise stop: `Run gh auth login first.`

---

## Step 2: The Story and Its Reports

**Bug or enhancement cycle**: the story is the cycle's one ticket. Its reports are the
`validation-report-v*` and `regression-report-v*` files in the Test Plan Folder in the working tree.

**Epic cycle**:
1. **Find the open `[TEST]` pull request.** `<cycle>` is the Test Plan Folder name without
   `test-plans/`. List the cycle's test-plan branches,
   `git for-each-ref --format='%(refname:short)' 'refs/remotes/origin/test-plans/<cycle>*'`, and find
   the one with an open PR: `gh pr list --head <branch> --state open --json number,url` (GitHub) or
   `az repos pr list --org "<Org>" --project "<Project>" --repository "<Repo>" --source-branch <branch> --status active -o json`
   (Azure Repos).
2. **Find the reports.** For every story in the Story Tracker, its reports are the
   `validation-report-v*` and `regression-report-v*` files in its folder (the folder starting
   `<TICKET-ID>-` in `<Test Plan Folder>`), in the working tree and, when a `[TEST]` pull request is
   open, on its branch: `git ls-tree -r --name-only origin/<branch> -- <Test Plan Folder>`. A report on
   the branch only is read with `git show origin/<branch>:<file>`.
3. **Ask which story**, offering only stories that have at least one validation report. Skip the
   question when the request names a story.
   ```markdown
    Which story do you want to check for regressions?

      A) 1.2 (4822) <title>   latest validation report: validation-report-v1-2026-11-20.md
      B) 2.3 (4828) <title>   latest validation report: validation-report-v2-2026-11-21.md

   [Answer]:
   ```

**No validation report for the story** (or none in the cycle), stop:
```markdown
 No validation report found for <Story N.M | TICKET-ID>.
 Run /ve-validate <N.M | TICKET-ID> first.
```

---

## Step 3: Choose the Baseline

```markdown
 Which earlier run should I compare against?

   A) latest: <newest validation or regression report in the story's folder>, run on <short sha>
   B) story baseline: the unit and API contract test run captured before the code of
      <Story N.M | TICKET-ID> was written, at <short sha>
   C) report <filename>: a specific validation or regression report from <Test Plan Folder>

[Answer]:
```

Mark one option `(recommended)`: **A** when the newest report ran on an older commit than `HEAD`
is now; otherwise **B**.

| Choice | Baseline results | Baseline commit |
|---|---|---|
| A or C | the report's Test Execution Summary, failing-test list and coverage | its `Code under test` line |
| B | `reports/unit-test-evidence/<story-key>/baseline-regression.log` in `<docs>` | the base SHA in that folder's `evidence-manifest.md` (`Branch / head`) |

With B, show coverage changes as N/A, and list the integration, end-to-end and accessibility
results without a comparison: the story baseline has only unit and API contract tests.

---

## Step 4: Set Up the Comparison

1. Note the baseline's totals: passed, failed, skipped, coverage, and its list of failing tests.
2. Record the commit under test: `git rev-parse --short HEAD`.
3. Install the project's dependencies from its lockfile only (for example `npm ci`,
   `pip install -r requirements.txt`, `mvn -q dependency:resolve`, `dotnet restore`). Never add or
   upgrade a package. An install that fails ends the run: record the error in the report.
4. **Test commands.**
   - **Unit and API contract**: the exact commands, working directories and coverage flags from
     `reports/unit-test-evidence/<story-key>/evidence-manifest.md` and
     `reports/api-contract-test-evidence/<story-key>/evidence-manifest.md` in `<docs>`
     (`Commands run`). A manifest missing, use the project's standard unit or API test command for its
     stack and record that in the report.
5. **What changed since the baseline**:
   - `git log --oneline <baseline-sha>..HEAD`: the commits, and the stories they belong to (from
     the PR titles in the merge commits and the Story Tracker `PR` column);
   - `git diff --name-only --diff-filter=A <baseline-sha>..HEAD -- tests/`: tests added since.

---

## Step 5: Run All the Tests

Run every test of each kind, not only the story's, and keep the full output of each run:

1. **Unit tests** (`tests/unit/`), with coverage. Record the overall line coverage and the coverage
   per top-level module of the code.
2. **API contract tests** (`tests/api/`).
3. **Integration tests** (if applicable).
4. **End-to-end tests** (if applicable).
5. **Accessibility tests** (if applicable).

When a test needs the application running, start it locally with the project's own start command
and stop it after. Never point a test at DEV or any other deployed environment. Never assume a
result. A test run that does not start is a failure with its error.

---

## Step 6: Compare and Investigate

**Compare test by test with the baseline:**

| Result now | At baseline | It is |
|---|---|---|
| fails | passed | a **new failure**, a candidate regression |
| fails | did not exist | a **new test failing**: not a regression, investigated the same way |
| passes | failed | **fixed** |
| fails | failed | already failing: listed, not counted as a regression |

**Flaky tests:** re-run each failing test twice more on its own. One that passes on any re-run is
flaky, not a regression; record its pass rate (for example 2 of 3).

**Coverage:** overall, and per top-level module of the code, now versus the baseline. A drop is
listed with the module.

**For each new failure:**
- **Regression or expected change.** An expected change is a test whose behaviour a later merged
  story changed on purpose (its requirement or acceptance criterion changed); name that story. All
  others are regressions.
- **Probable cause:** the commits since the baseline that touched the code the test covers
  (`git log --oneline <baseline-sha>..HEAD -- <files>`), and the story each belongs to.
- **Severity**: Critical (a core behaviour is broken, data loss, a security finding) or High (a
  feature no longer works as its acceptance criteria say). Only Critical and High regressions are
  reported, numbered `REG-<nn>`, with the fields `/raise-defect` asks for: steps to reproduce (the
  command, working directory, commit and failing test), expected result, actual result and
  evidence (the relevant lines of the test output).

**Overall status:** NO REGRESSIONS, or REGRESSIONS FOUND (any Critical or High regression).

---

## Step 7: Write the Regression Report

1. **Where to write it.**
   - **Bug or enhancement cycle**: in the Test Plan Folder in the working tree.
   - **Epic cycle**: open the test-plan worktree on the branch the report goes to, and write in
     `.aire-test-plans/<story folder>`:
     ```bash
     grep -qxF '.aire-test-plans/' .git/info/exclude || echo '.aire-test-plans/' >> .git/info/exclude
     # open [TEST] PR found in Step 2: reuse its branch
     git worktree add .aire-test-plans <branch> && git -C .aire-test-plans pull --ff-only
     # none open: a new branch from the Base Branch
     git worktree add -b <new-branch> .aire-test-plans origin/<base-branch>
     ```
     `<new-branch>` is `test-plans/<cycle>` the first time, then `test-plans/<cycle>-2`, `-3`: one
     higher than any branch a PR of this cycle has used, open or closed (`gh pr list --state all
     --search "head:test-plans/<cycle>"`, or `az repos pr list … --status all`).
2. **File**: `regression-report-v<n>-<YYYY-MM-DD>.md` in the story's folder, where `<n>` is one
   higher than the highest `regression-report-v*` already in that folder (1 when none). Never
   overwrite an earlier report.

```markdown
# Regression Report: <Story N.M | Bug | Enhancement> (<TICKET-ID>) <title>

**Date**: <YYYY-MM-DD>
**Checked by**: <session email>, with /ve-regression
**Code under test**: <branch> at <short sha>
**Baseline**: <report file, or "story baseline"> at <short sha>
**AIRE version**: <N, read live from CLAUDE.md>

## Summary

**Overall status**: NO REGRESSIONS | REGRESSIONS FOUND

New failures: <X>. Fixed: <Y>. Flaky: <Z>.

## What Changed Since the Baseline

<commits and the stories they belong to; tests added>

## Test Comparison

| Category | Baseline | Now | Change |
|----------|----------|-----|--------|
| Total tests | | | |
| Passed | | | |
| Failed | | | |
| Skipped | | | |
| Coverage | | | |

## New Failures

| ID | Test | Kind | Baseline | Now | Regression or expected change | Severity |
|----|------|------|----------|-----|-------------------------------|----------|

## Regression Details

### REG-01: <test name>
**Severity**: <Critical | High>
**Probable cause**: <analysis>
**Related changes**: <commits and stories>
**Steps to reproduce**: <command, working directory, commit, test>
**Expected result**: <from the test>
**Actual result**: <from the output>
**Evidence**: <output lines>

## Fixed Tests

| Test | Baseline | Now | Notes |
|------|----------|-----|-------|

## Flaky Tests

| Test | Pass rate | Recommendation |
|------|-----------|----------------|

## Coverage Changes

<overall change; modules that went up; modules that went down>

## Recommendations

<the regressions that must be fixed before the story is closed, flaky tests to look at>

## Evidence

<the summary lines and the failure output of each run>
```

---

## Step 8: Publish, Log and Close

The audit entry, appended at the end of `runtime-artifacts/audit.md`:

```markdown
## Verification Engineer Regression (ve-regression)
**Timestamp**: <ISO 8601, real clock>
**User Email**: <session email, read live>
**User Input**: "<complete raw input>"
**TRACKER ITEM**: "[#<id>](<work-item URL>)"
**Code under test**: "<branch> at <short sha>"
**Baseline**: "<report file | story baseline> at <short sha>"
**Result**: "<overall status>, <X> new failures, <Y> fixed, <Z> flaky"
**Report**: "<report path>, <[TEST] PR URL (updated | raised) | pushed to <cycle-branch>>"
**AIRE VERSION**: "<N, read live from CLAUDE.md>"
**Context**: ve-regression skill

---
```

1. **Publish and log.** Ask nothing.
   - **Bug or enhancement cycle**: append the audit entry, then commit the report and the audit
     entry together and push; the push updates the `[BUG]`/`[ENH]` pull request when it is open:
     ```bash
     git add <Test Plan Folder> runtime-artifacts/audit.md
     git commit -m "Regression report for <TICKET-ID>" -m "AIRE-Version: <N>"
     git pull --rebase && git push origin <cycle-branch>
     ```
   - **Epic cycle**: publish the report, then log on the epic branch:
     ```bash
     git -C .aire-test-plans add <story folder>
     git -C .aire-test-plans commit -m "Regression report for Story <N.M> (<TICKET-ID>)" -m "AIRE-Version: <N>"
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
     git -C .aire-docs commit -m "Audit: ve-regression Story <N.M>" -m "AIRE-Version: <N>"
     git -C .aire-docs pull --rebase && git -C .aire-docs push origin <epic-branch>
     git worktree remove .aire-docs
     ```
2. **Clean the working tree.** The tree was clean at Step 1, so every path `git status --porcelain`
   now lists as untracked was created by this run: delete them. Never touch a tracked file.
3. **Print only this block:**

   ```markdown
   # Regression complete: <Story N.M | Bug | Enhancement> (<TICKET-ID>)

   **Report**: <report path>, <in the [TEST] pull request <URL> | pushed to <cycle-branch>>
   **Result**: <overall status>. <X> new failures, <Y> fixed, <Z> flaky.

   **What to do next:**
      1.  Read the validation and regression reports and decide:
          - If you find a issue you find: reject the story with /ve-list-work Option B (`<N.M | TICKET-ID> reject`)
            and log the bug with /raise-defect, linked to <Story N.M | TICKET-ID>.
          - no issue found: approve the story with /ve-list-work Option B (`<N.M | TICKET-ID> approve`): it moves
            to Closed.
      2.  Review the [TEST] pull request <URL>, which now carries the validation and
          regression reports, and merge it.
   ```

Say nothing after it.

---

## Critical Rules

- **A validation report comes first.** No `validation-report-v*` for the story, stop and point to
  `/ve-validate`.
- **Always confirm the story and the baseline** before running anything.
- **Run all the tests** (unit, API contract, and integration (if applicable), end-to-end (if applicable) and accessibility (if applicable)) every time and never assume a result.
- **Every new failure is classified** as a regression or an expected change, with its evidence.
  Only Critical and High regressions are reported.
- **Run only on the branch for the cycle** (the Base Branch, or the bug or enhancement branch), with
  a clean working tree, and never switch it.
- **Never run anything against a deployed environment**, and never change status, code, tests or
  the test plan.
- **Never overwrite an earlier report.**
