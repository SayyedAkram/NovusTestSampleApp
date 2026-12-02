# Remediate - Detailed Steps

**Purpose**: Fix defects identified in a code-review report — story-wise (from a `<story-key>` report — `story-*`, `bug-*` or `enhancement-*`) or across all stories (from an `all-stories` report) — using fix → unit test → green — and annotate the report in place with resolution evidence.

**Remediation story**: the same steps build one story created from a standalone review
(`implementation/remediation-stories.md`). It exists only on the board: a work item tagged
`remediate-story`, whose description carries Remediates (the report), Findings (the findings it
fixes), Covers, Touches and Test changes, and whose Acceptance Criteria field holds its ACs. The differences are marked **Remediation story**
in each step. Its ID is `Remediate-<n>` and its key, used below for the fragment, branch, plan and
evidence, is `remediate-<n>`. Its dependencies on other remediation stories are in
`spec/plans/remediation-graph.yml` (`implementation/remediation-stories.md` Section 2.1), never in the
Epic's `dependency-graph.yml`.
- it is claimed and gets its own branch (Step 1.5);
- its backlog is its findings (Step 3);
- it runs every code gate and the automatic Code Review (Step 4.6);
- it raises a `[REMEDIATE]` PR (Step 7).

> **Report format intake** (matches what `implementation/code-review.md` produces): issues are named `ISS-XXX` (story reports), `S[N.M]-ISS-XXX` (all-stories reports), **`SEC-ISS-XXX`** (Security Baseline findings from the review's Phase 2.5) or **`CG-ISS-XXX`** (coding-guideline findings from Phase 2.6), each tied to a specific **AC/Requirement**, **SECURITY-XX rule** or **coding guideline file**, with ONLY two severities — **Blocker** (AC/requirement Not Met, a defect that breaks it, or a Critical security violation) and **High** (AC/requirement Partially Met / deviates from spec, a High security violation, or a broken coding guideline). There are no Medium / Low findings; the report's `##  Security — Advisory (non-blocking)` section is **out of scope here**.

**Recommended execution**: Run as a code-editing workflow, scoped strictly to the issues in the named report.

## Agent Role
**DEV** — fixes code based on a review report; every fix lands with a unit test.

## Before Starting
- [ ] **Automatic mode** (the SH-LOOP-4 loop of an implement workflow): the report is passed in — `story-<N.M>-`, `bug-<TICKET-ID>-` or `enhancement-<TICKET-ID>-code-review-v<X>.md` — so skip this check and Step 1.
- [ ] **Standalone — check for reports** (do NOT read yet): `reports/reviews/<key>-code-review-v*.md` for every story key (`story-*`, `bug-*`, `enhancement-*`) and `reports/reviews/all-stories-code-review-v*.md`
- [ ] Also list the `ToDo` remediation stories: the board's work items tagged `remediate-story` under the Parent Epic,
  with their live status. `remediate <TICKET-ID>` names one directly: skip Step 1 and go to Step 1.5.
- [ ] If none exist, **STOP**: "Run Code Review (implementation/code-review.md) first to produce a report to remediate from."

---

## Step 1 — Tell Me Which Report or Remediation Story (ask FIRST)

**Never guess.** Enumerate the newest version per story (plus the newest all-stories report) and present all available reports:

```
Which report or remediation story should I remediate?

 CODE REVIEW REPORTS (reports/reviews/):
  STORY REPORTS (fix one story):
  1. story-1.2-code-review-v2.md      —  CHANGES REQUESTED  (2 Blocker, 1 )
  2. story-2.1-code-review-v1.md      —  APPROVED WITH COMMENTS (0 Blocker, 3 )
  ALL-STORIES REPORTS (fix across all stories):
  3. all-stories-code-review-v1.md    —  CHANGES REQUESTED  (1 Blocker, 4 )

 REMEDIATION STORIES (ToDo — each on its own remediate/ branch and [REMEDIATE] PR):
  4. Remediate-1 (4871) — payments — input validation and naming — 7 ACs — wave 1, ready now
  5. Remediate-3 (4873) — payments — module registration — 5 ACs — wave 2, waits for Remediate-1

Type your choice (e.g., "1"):
```

Read the chosen report end-to-end before touching code. A remediation story → Step 1.5 first.

## Step 1.5 — Remediation Story: Claim, Branch, Baseline (remediation story only)

1. **It must be a remediation story.** The work item is not tagged `remediate-story` → STOP:
   `<TICKET-ID> is not a remediation story. Type: dev-implement`.
2. **Resume after a halt.** Its fragment `runtime-artifacts/stories/remediate-<n>/state.md` has a
   `HALTED —` record and its `remediate/` branch exists → follow `common/self-heal-limit-guidance.md`
   Section 4. Skip items 3–6 and re-run from the first gate of Step 4.6.
3. **Docs worktree.** Open `.aire-docs/` on the epic branch (`common/branching-strategy.md` Section 4
   item 1). From here on:
   - every `spec/…`, `runtime-artifacts/…` and `reports/…` path means its `.aire-docs/` copy;
   - audit and state go only to the fragment `runtime-artifacts/stories/remediate-<n>/`
     (`common/parallel-work-state.md`).
3.5. **Dependency check, before the claim.** Read the story's `requires` from
   `spec/plans/remediation-graph.yml` on the refreshed epic branch. Every story it requires must have its
   `[REMEDIATE]` PR merged into the Base Branch, checked live (`common/repo-host.md` RH-2; the PR URL is
   in that story's fragment `## Story Tracker Row`) — merge state, never the board status. A story with
   no entry in the file (created before the graph existed) has no prerequisites. Any prerequisite not
   merged → stop, claim nothing, and show:
   ```
   Remediate-<n> waits for <Remediate-<m> (PR <url> | not started)> — <R2 | R6>: <reason>.
   Ready now: <each ToDo remediation story whose prerequisites are all merged, with its TICKET-ID | none>
   Type:  remediate <TICKET-ID>
   ```
4. **Claim.** Run `implementation/story-selection.md` Steps 5–6 for this story, with the ID already
   given, the fragment `remediate-<n>` and `remediate <TICKET-ID>` in place of `dev-implement` in its
   messages. The fragment's `## Story Tracker Row` is built from the work item, because no Story
   Tracker row exists. Item 3.5 stands in for the Doability Gate. This
   covers:
   - `ToDo → In Progress` on the board and in the fragment, verified;
   - the operator assigned;
   - the first-story Epic move;
   - the `## Claim` block, then commit and push of the claim.

   A story already past `ToDo` → report its status and assignee, and stop.
5. **Branch.** `git fetch origin`, then cut `remediate/<n>-<kebab-title>` from `origin/<base>`.
   Announce the branch.
6. **Baselines, before any edit.**
   - Run the entire test suite (`tests/unit/` and `tests/api/`) and save it to
     `reports/unit-test-evidence/remediate-<n>/baseline-regression.log`. Record the baseline SHA, the
     counts and the failing tests in the audit.
   - Capture the static eval baseline (`implementation/code-generation.md` Step 11c.5 item 1).

## Step 2 — Load Review Target Context
- [ ] **Determine report type** from the filename:
  - `<story-key>-*` (`story-*`, `bug-*`, `enhancement-*`) → story report: read the story from `spec/plans/stories.md` — acceptance criteria, IN/OUT of scope
  - `all-stories-*` → all-stories report: read the `## Story Tracker` in `runtime-artifacts/aire-state.md` and, for every story that has issues in the report (per the `S[N.M]-ISS-*` prefixes / per-story sections), its acceptance criteria from `stories.md`
- [ ] **Remediation story**: read the work item from the board. Read the report at its Remediates path, and in it every finding its Findings line names. Take the ACs, Touches and Test changes from the work item. Findings the story does not name are out of scope.
- [ ] Read the actual files named in the report's File column (on a bug or enhancement cycle, also its `reports/ticket-summary/` summary)

## Step 3 — Build Remediation Backlog & Confirm Scope
- [ ] Build a backlog from the report: `{id, severity, ac/requirement, file:line, summary}` (issue IDs are `ISS-XXX`, or `S[N.M]-ISS-XXX` in all-stories reports — keep the ID exactly as the report names it)
- [ ] **Skip already-resolved items** — any issue already carrying a `Status:  Resolved` marker (re-entrant; surface the skipped count)
- [ ] **Remediation story**:
  - **Re-locate findings.** The backlog is the story's findings. The code may have moved since the
    review, so re-locate each `file:line` on the branch. A finding already fixed there is recorded
    with its evidence, its AC is verified as Met, and no code changes for it.
  - **Plan file, before any code.** Write the backlog to
    `spec/spec-generation/remediate-<n>-code-generation.md`:
    - the line `Coding guidelines: applied — …` (`implementation/code-generation.md` Step 1.8);
    - the line `Cross-platform: …` (`implementation/code-generation.md` Step 1.9);
    - one checkbox step per AC, with its finding IDs, `file:line`, rule and planned fix.

    Mark each step `[x]` as it completes. Every file it changes is in `**Touches**:`.
- [ ] **Severity scope**: reports contain only Blocker + High — BOTH are MANDATORY to fix (an issue is always an unmet/partially-met AC or requirement, a Security Baseline violation, or a broken coding guideline)
- [ ] ** `SEC-ISS-XXX` issues are security-baseline findings** from the review's Phase 2.5 — fix them exactly like any other Blocker/High, using the SECURITY-XX rule, the violated verification criterion and the remediation the report gives. NEVER "fix" one by suppressing it — no `// nosec`, no `eslint-disable-next-line security/*`, no allowlist widening, no downgrading it to advisory. Suppression is not remediation; the finding must be closed in the code
- [ ] **Ignore the report's `##  Security — Advisory (non-blocking)` section entirely** — Medium/Low findings and pre-existing violations on untouched lines are deliberately NOT in scope here (they belong to `/raise-defect`). Pulling them in restarts the churn loop the severity scope exists to prevent
- [ ] **Scope confirmation depends on how this was invoked**:
  - ** AUTOMATIC MODE — invoked by a workflow** (`dev-implement`, `bug-fix-implement`, `enhancement-implement` auto-remediate loop): SKIP the confirmation entirely. Every Blocker/High finding is in scope by definition, nothing is deferred, and the invoking workflow has no approval gate. Announce the backlog and start fixing:
    ```
     Auto-remediating <report> — fixing all findings:
       ISS-001 — [AC-2, Story 1.2 — summary]   ISS-002 — [AC-3, Story 1.2 — summary]
    ```
  - **REMEDIATION STORY**: no confirmation. The scope was approved when the story was created. Announce the backlog and start. Nothing is deferred.
  - **STANDALONE MODE — the user typed `remediate`**: summarize the plan and HALT until the user confirms (deferring an issue requires explicit user consent):
    ```
    Remediation plan from <report>:
      Will fix:  ISS-001 — [AC-2, Story 1.2 — summary]   ISS-002 — [AC-3, Story 1.2 — summary]
     Proceed? (yes / adjust scope / cancel)
    ```
    Do NOT touch code before this confirmation.
- [ ] **Do NOT change the Story Tracker status.** Every story being remediated keeps its status (`In Progress` while it is being built) — the statuses and who moves each one are defined only in `common/status-model.md`. You MAY refresh `Recorded` → now to note that remediation started, but leave `Status` unchanged.

## Step 4 — Remediate Per Issue

Iterate the backlog in severity order (Blocker → High). Every fix follows the team's coding guidelines, re-read at their latest version (`implementation/code-generation.md` Step 1.8), and is portable across Windows, macOS and Linux (Step 1.9). For EACH issue:
- [ ] 1. **Apply the fix**: follow the report's "Suggested Fix" when sound; deviate only with a logged justification
- [ ] 2. Write/Update a unit test that reproduces the defect scenario against the fixed code; run it — must pass
- [ ] If the issue is non-testable — pure rename/doc — note this explicitly instead of a test
- [ ] **Run the unit tests of the story (or stories) in scope** — 100% pass; fix any breakage you cause immediately
- [ ] **Mark the issue resolved in the report** (append a Resolution block — never delete original text)

## Step 4.5 — Full Regression (once, after the whole backlog)
- [ ] Re-run the ENTIRE repo test suite and diff it against the story's `baseline-regression.log`, exactly as the Full Regression gate does (`implementation/code-generation.md` Step 11c) — zero NEW failures — then re-run the static evals against their baseline (Step 11c.5) — zero NEW findings. In automatic mode the invoking workflow's remediate loop performs these re-runs; in standalone mode run them here. Refresh `full-regression.log`, `reports/eval-evidence/<story-key>/static/`, the scorecard (`implementation/code-generation.md` Step 11c.7) and the changed-line coverage figure in the story's `evidence-manifest.md`.

## Step 4.6 — Remediation Story: Every Code Gate, Then Code Review (remediation story only)

Replaces Step 4.5. Evidence goes under the `remediate-<n>` key (`common/story-artifacts.md`).

1. **The gates, in order**, each exactly as `implementation/code-generation.md` defines it:
   - 11a unit tests, with at least 90% coverage on changed lines;
   - 11a.5 API contract tests;
   - 11b test placement;
   - 11c full regression against the baseline;
   - 11c.5 static evals against the baseline;
   - 11c.6 judge scores J1/J2 of at least 0.85;
   - 11c.7 the scorecard;
   - 11d the test plan check.
2. **Test changes check.** Every existing test the branch modifies or deletes
   (`git diff --name-status $(git merge-base origin/<base> HEAD) -- tests/`) is on the story's
   `**Test changes**:` list. One that is not → restore it from the merge-base and fix the code instead.
   Every listed change is done; new tests are always allowed. Write the result to
   `reports/unit-test-evidence/remediate-<n>/test-impact-reconciliation.md` and record PASS or FAIL in
   that folder's `evidence-manifest.md`.
3. **Code Review.** Run `workflows/code-review.md` for this story in automatic mode: no prompt and no
   test re-run. It checks the story's ACs (read from the work item), the Security
   Baseline and the coding guidelines on the changed lines, and writes `reports/reviews/remediate-<n>-code-review-v<X>.md`. Findings → this file in
   automatic mode on that report. If non-test code changed, re-run the regression, static evals and
   judge scores, then review again, until the verdict is clean.
4. **Self-healing limits.** Each gate in items 1–2 and the review loop in item 3 has its own budget of 3
   fix-and-recheck attempts:
   - state the root cause before each attempt, and log every attempt;
   - an attempt that changes nothing and gets the same result ends the budget;
   - never weaken, skip or delete a test, suppress a finding, or edit a lint, type-check or security
     config to pass.

   On exhaustion: stop, commit nothing, record `HALTED — <gate>` in the fragment's `## Progress`, push
   the fragment, and show the Self-Heal Limit message (`common/self-heal-limit-guidance.md` Section 2)
   with the resume keyword `remediate <TICKET-ID>`.

## Step 5 — Annotate the Source Report (in place)
- [ ] **Stamp the top-of-report status banner** (template below): ` Resolved` if all in-scope issues fixed, else `Partially Remediated (X/Y)`
- [ ] Append a Remediation Section at the end of the report (template below)
- [ ] **Never create a separate remediation log file** — all evidence lives inside the source report (one source of truth)
- [ ] **Remediation story**: annotate the source report (the work item's Remediates path, on the epic branch). Add a Resolution block under each of the story's findings, and update the top banner to count only the findings resolved so far across its stories.

## Step 6 — Record Remediation Outcome (NO Status Change)
- [ ] **Remediation story**: the story stays `In Progress` from its Step 1.5 claim until the developer moves it after the merge and the DEV deploy (`common/status-model.md` S4).
- [ ] **Do NOT change the Story Tracker status.** Every story covered by the remediation keeps its status (it moves to `Ready for Testing` only after two approvals, the merge into the development branch and the DEV deploy — by the developer, on the board, `common/status-model.md` S4). You MAY refresh `Recorded` → now, but leave `Status` unchanged.
- [ ] Because no status changes, there is normally no tracker transition here. If your team's process requires a board comment/move on remediation, apply the Tracker Sync Rule (`common/tracker-sync.md` Section 4/Section 10, confirm-first, verify) with an evidence comment (tests X/X; coverage %) — but do NOT change the local tracker Status.
- [ ] Log the remediation outcome — findings fixed by severity, files changed, unit-test evidence — in `runtime-artifacts/audit.md` with timestamps

---

## Output

### Top-of-Report Status Banner (insert directly under the report's H1)
```markdown
> ##  Remediation Status:  Resolved
> - **Remediated**: [YYYY-MM-DD] by DEV (aire)
> - **Fixed**: [N] issue(s) — [a] / [b]
> - **Deferred (with user consent)**: [M] — see Remediation Section
> - **Tests**: [P/P] passing | **Coverage**: [Z]%
```
(Use `Partially Remediated (X/Y)` if anything was deferred.)

### Per-Issue Resolution Block (append under each fixed issue)
```markdown
**Resolution** ([YYYY-MM-DD], DEV):
- Fix: [1-line description]
- Change ref: `path/file.ext:45-58`
- Test evidence: `path/file.test.ext` (all green)
- Status:  Resolved
```

### Remediation Section (append to END of the report)
```markdown
---
# Remediation — [YYYY-MM-DD]
**Severity Scope**: Blocker + High
**Target**: [Story N.M | All Stories]

## Issues Remediated
| ID | Severity | AC/Requirement | File:Line | Summary | Resolution | Test Added |
|----|----------|----------------|-----------|---------|------------|------------|

## Issues Deferred (with user consent)
| ID | Severity | Reason |
|----|----------|--------|

## Files Changed
| File | Change Type | Description |
|------|-------------|-------------|

## Testing Summary
- Targeted tests added: [X]
- Story unit tests: [Y/Y] passing | Coverage: [Z]%
- Full regression: [0] new failures vs baseline

## Next Steps
- [ ] Re-request Code Review (implementation/code-review.md) — required if any fixed
```

> **Re-runs**: if a Remediation Section dated today already exists, replace it; older dates are kept (append a new dated section). Always update the top banner to the latest state.

---

## Rules
- ALWAYS read the source report end-to-end before touching code
- Show every prompt and output block in this file as written, with nothing before or after it: no
  notes, caveats or summaries. Anything worth recording goes in the report or the audit
- A remediation story is claimed, branched and baselined before any edit (Step 1.5). It runs every code gate and the automatic Code Review (Step 4.6), and ends in an automatic `[REMEDIATE]` PR (Step 7). It changes only the existing tests its `**Test changes**:` line lists
- Confirm scope BEFORE writing code in STANDALONE mode only — HALT until the user says proceed. In AUTOMATIC mode (invoked by a workflow's auto-remediate loop) the confirmation is SKIPPED — all Blocker/High findings are fixed without asking, and nothing is deferred
- Fix order is always fix → unit test → green. No fix lands without a test (unless non-testable — note it)
- Run the in-scope story's unit tests after EVERY issue, and the full regression once after the whole backlog (Step 4.5)
- Never silently downgrade a Blocker/High — if you cannot fix it, STOP and surface it
- Never modify the report's original issue text — only APPEND (banner, per-issue Resolution blocks, end Section). The `Status:  Resolved` line is the idempotency marker; skip such items on re-runs
- No tracker writes without explicit user confirmation, and always VERIFY on the board — except a remediation story's automatic claim (Step 1.5)

---

## After Remediation — Mandatory Next-Step Output

** AUTOMATIC MODE (invoked by a workflow's auto-remediate loop)**: present NO menu and ask NOTHING. Report the round's outcome and hand control straight back to the invoking workflow, which re-runs Code Review automatically:
```
 Auto-remediation round complete — <report filename>
   Fixed: [X] ([a] [b])
   Tests: [P/P] | Coverage: [Z]%
Re-running automated Code Review.
```

**REMEDIATION STORY**: no menu — go straight to Step 7.

**STANDALONE MODE (the user typed `remediate`)**: present the menu:
```
 Remediation complete — <report filename>
   Fixed: [X] ([a] [b])  |  Deferred: [Y]
   Tests: [P/P] | Coverage: [Z]%

Next step:
1.  Code Review (implementation/code-review.md)  ← required if any was fixed
2.  Satisfied with the remediation? Raise a PR of these changes (Step 7b)

Type your choice (1 / 2).
```

Log this prompt and the user's complete raw choice in `runtime-artifacts/audit.md` with timestamps.

## Step 7 — Remediation Story: Commit, `[REMEDIATE]` PR, Handoff (automatic)

1. **Evidence check**: `common/story-artifacts.md` Section 4 for `remediate-<n>`. A missing file is
   fixed from its real output, or its gate is re-run.
2. **Commit.**
   - Code and tests go on the `remediate/` branch, after the Docs Isolation Check
     (`common/branching-strategy.md` Section 4 item 4), with the subject
     `[Remediate-<n> / TRACKER-ID] <summary>` and the `AIRE-Version: [N]` trailer.
   - The plan, the evidence, the annotated report and the fragment are committed in `.aire-docs/`,
     after the State Isolation Check (`common/parallel-work-state.md` Section 5.5), and pushed.
3. **Pull before push.**
   - `git fetch origin`, then `git merge --no-ff` each of `origin/<this branch>` and `origin/<base>`
     that HEAD does not contain. Never rebase or force-push.
   - On a conflict, keep both sides' code and tests.
   - When the merge brought in `src/` or `tests/` changes, re-run the full suite and the static evals,
     fixing under their loops.
4. **PR.** Invoke `pr-generator` in workflow mode, with the Base Branch as the proposed target and the
   Tracker ID as the work item. It asks which branch the PR goes into and raises a `[REMEDIATE]` PR.
   The body carries the Tests & Review block, the source report and the findings resolved. Read the
   body back to check it.
5. **PR review.** Invoke `pr-review` in AUTO MODE on the PR.
6. **Record.**
   - In the fragment's `## Story Tracker Row`: PR set to the URL, Merged set to `no`, Recorded set to
     now. Status stays `In Progress`.
   - Commit and push in `.aire-docs/`, then close it (`common/branching-strategy.md` Section 4 item 6).
7. **Handoff**: this block verbatim, every placeholder filled in, as the run's last output. Put nothing
   before it in the same message and nothing after it: no summary, no notes, no caveats, no "things you
   should know" list, no gap list, no suggestions. A fact the reviewer needs (a behaviour change, a
   conflict between a tool and a guideline, the self-review note) goes in the PR body; a run event goes in
   the audit. A mandatory step that was skipped is done before the handoff, never disclosed instead
   (`workflows/dev-implement.md` "READ FIRST", item 4).
   `<stitch-command>` is `/stitch-delta-local` for a local-RE cycle and `/stitch-delta` otherwise; drop
   that line on a greenfield cycle.
   ```
   Remediate-<n> — [title] is ready for review.

      Pull request   <PR URL>   ([REMEDIATE] → <base>)
      Status         In Progress — it stays here until the PR is merged and deployed to DEV.
      Findings       [x] resolved from reports/reviews/<report>.md

   NEXT STEPS
      1. Review and merge the pull request — approving and merging are manual steps.
         Changes needed? Leave review comments on the PR, then type:  pr-fix <PR URL>
      2. Once CI/CD has deployed it to DEV, move Remediate-<n> to Ready for Testing on the board.
      3. Once it has merged into <base-branch>, on <base-branch> type:  <stitch-command>
      4. [Remediation stories ready now (spec/plans/remediation-graph.yml) — type:  remediate <TICKET-ID>| The rest wait for this PR to merge: <Remediate-<m>, …> | All remediation stories are done — build the Epic's remaining stories, type:  dev-implement]

   Please type the keyword exactly as shown — other phrasing does not start a framework workflow.
   ```

## Step 7b — On Choice 2: Raise the PR via pr-generator

When the user picks 2 (standalone invocations only — the automatic mode never shows this menu):
1. Invoke the `pr-generator` skill (`.claude/skills/pr-generator`) via the Skill tool, passing the appropriate target branch (a story, bug or enhancement branch targets the recorded Base Branch from `runtime-artifacts/aire-state.md` `## Branching`). Follow the skill EXACTLY as written — do NOT modify it or bypass its own confirmations (it handles uncommitted changes, pushes the branch, and raises the PR with confirm-first gates).
2. Log the resulting PR URL in `runtime-artifacts/audit.md` with timestamp.
3. If the user picks 1 instead, the changes stay local — a PR can be raised anytime later by invoking the pr-generator skill.
