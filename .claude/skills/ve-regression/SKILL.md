---
name: ve-regression
description: >
  Regression check for ONE story, the way the AIRE v0.5 aire-qa-regression
  workflow does: needs a /ve-validate report for the story first, asks which earlier run to compare
  against (the latest validation or regression report, the test run dev-implement
  captured before the story's code was written, or a named report), runs all unit and API contract
  tests, and the integration, end-to-end and accessibility tests (if applicable), on the branch /ve-validate runs on (the Base Branch for an epic story, the bug or
  enhancement branch for a bug or enhancement ticket), and compares the results with
  that baseline: new failures (regressions), fixed tests, flaky tests and coverage changes, each new
  failure investigated with its probable cause, severity, steps to reproduce and evidence. Writes
  regression-report-v<n>-<YYYY-MM-DD>.md into the story's test-plan folder
  the same way /ve-validate publishes its report, then tells the Verification Engineer how to
  finish. Needs no deployed environment. Never changes status, code, tests or the test plan.
when_to_use: >
  Trigger when the user says: "ve-regression", "/ve-regression 1.2", "/ve-regression 4822",
  "regression for story 1.2", "regression for this bug", "run regression", "did anything else break",
  "compare with the last validation", "regression report", "qa regression".
allowed-tools: Read Grep Glob Edit Write Bash
---

# ve-regression: Check That Nothing Else Broke

The Verification Engineer runs this after `/ve-validate` for the same story. It runs all unit and
API contract tests, and the integration, end-to-end and accessibility tests (if applicable), on the
code and compares the results with an earlier run.

It runs on the same branch as `/ve-validate`, uses its `<story-key>` and `<docs>`, and follows its
boundaries.

---

## Step 1: Preconditions, the Cycle and the Story

1. Run `/ve-validate` Step 1 (cycle, `## Tracker`, `## Branching`, branch check and pull, `az` and
   repo host checks).
2. Pick the story as `/ve-validate` Step 2 does. When `/ve-validate` ran for a story earlier in this
   session, propose that story and skip the list.
3. **A validation report must exist.** Find the story's folder the way `/ve-validate` Step 3 item 1
   does. With no `validation-report-v*` file in it, stop:
   ```markdown
    No validation report found for <Story N.M | TICKET-ID>.
    Run /ve-validate <N.M | TICKET-ID> first.
   ```

---

## Step 2: Choose the Baseline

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

## Step 3: Set Up the Comparison

1. Note the baseline's totals: passed, failed, skipped, coverage, and its list of failing tests.
2. Prepare the code as `/ve-validate` Step 4 does, and record the commit under test.
3. **What changed since the baseline**:
   - `git log --oneline <baseline-sha>..HEAD`: the commits, and the stories they belong to (from
     the PR titles in the merge commits and the Story Tracker `PR` column);
   - `git diff --name-only --diff-filter=A <baseline-sha>..HEAD -- tests/`: tests added since.

---

## Step 4: Run All the Tests

Run `/ve-validate` Step 5 items 1 to 5 on every test of each kind, not only the story's. Keep the
full output. Never assume a result.

---

## Step 5: Compare and Investigate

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
- **Severity**, steps to reproduce, expected and actual result and evidence, in the same scale and
  form as `/ve-validate` Step 7, numbered `REG-<nn>`. Only Critical and High regressions are
  reported.

**Overall status:** NO REGRESSIONS, or REGRESSIONS FOUND (any Critical or High regression).

---

## Step 6: Write the Regression Report

**File**: `<story folder>regression-report-v<n>-<YYYY-MM-DD>.md`, where `<n>` is one higher than
the highest `regression-report-v*` already in the folder (1 when none). Write it where
`/ve-validate` Step 8 item 1 writes. Never overwrite an earlier report.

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
|----|------|-------|----------|-----|-------------------------------|----------|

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

<what must be fixed before the story is closed, what should be fixed, flaky tests to look at,
coverage to improve>

## Evidence

<the summary lines and the failure output of each run>
```

---

## Step 7: Publish, Log and Close

1. Publish the report, clean the working tree and log the run exactly as `/ve-validate` Step 9
   items 1 to 3 do. The audit entry is headed `## Verification Engineer Regression (ve-regression)`,
   adds `**Baseline**: "<report file | story baseline> at <short sha>"`, and its `**Result**` reads
   `<overall status>, <X> new failures, <Y> fixed, <Z> flaky`.
2. **Print only the block for the cycle:**

   **Epic cycle:**

   ```markdown
   # Regression complete: Story <N.M> (<TICKET-ID>)

   **Report**: <report path>, in the [TEST] pull request <URL>
   **Result**: <overall status>. <X> new failures, <Y> fixed, <Z> flaky.

   **What to do next:**
      1.  Move the story to In Testing (/ve-list-work Option A, or on the board) and run its manual
          test plan on DEV: <story folder>.
      2.  Found a bug, in either report or on DEV? Run /raise-defect and link it to Story <N.M>.
      3.  Record your decision with /ve-list-work Option B:
          - approve, for example `<N.M> approve`: the story moves to Closed
          - reject, for example `<N.M> reject`: the story moves to Bug fixing and /raise-defect
            opens with the story linked
      4.  Get the [TEST] pull request merged. The Epic cannot be archived while it is open.
   ```

   **Bug or enhancement cycle:**

   ```markdown
   # Regression complete: <Bug | Enhancement> <TICKET-ID>

   **Report**: <report path>, pushed to <cycle-branch>
   **Result**: <overall status>. <X> new failures, <Y> fixed, <Z> flaky.

   **What to do next:**
      1.  Found a problem in either report? Request changes on the <[BUG] | [ENH]> pull request
          <URL>, naming the issue IDs. The developer fixes it with pr-fix; then run /ve-validate
          again.
      2.  Once the pull request merges and the ticket is on DEV (a bug in Resolved, an enhancement
          in Ready for Testing), run its test plan on DEV: <story folder>.
      3.  Record your decision with /ve-list-work Option B:
          - bug: `<TICKET-ID> approve` (retest passed): Closed; `<TICKET-ID> reject`: back to Active
          - enhancement (move it to In Testing first, with /ve-list-work Option A or on the board):
            `<TICKET-ID> approve`: Closed; `<TICKET-ID> reject`: Bug fixing, and /raise-defect opens
            with it linked
   ```

Say nothing after it.

---

## Critical Rules

- **A validation report comes first.** No `validation-report-v*` for the story, stop and point to
  `/ve-validate`.
- **Always confirm the baseline** before running anything.
- **Run all the tests** (unit, API contract, and integration, end-to-end and accessibility if
  applicable) every time and never assume a result.
- **Every new failure is classified** as a regression or an expected change, with its evidence.
- **Never run anything against a deployed environment**, never change status, code, tests or the
  test plan.
- **Run only on the branch for the cycle** (the Base Branch, or the bug or enhancement branch), with
  a clean working tree, and never switch it.
- **Never overwrite an earlier report.**
