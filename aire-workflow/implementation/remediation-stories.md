# Remediation Stories — from a standalone Code Review report

Turns the findings of a STANDALONE code review report into stories on Azure DevOps Boards, linked to
the Parent Epic, each built later with `remediate <TICKET-ID>`.

A remediation story is separate from the Epic's planned stories:
- it is named `Remediate-<n>`, never a story number such as 3.2;
- it exists only on the board, as a work item tagged `remediate-story`. It is never written to
  `stories.md`, the Story Tracker, the dependency graph or any other file; only the audit records it;
- it has no dependencies: no `requires`, no `enables`, and it adds no edge to any other story;
- it is built before the Epic's remaining stories;
- it gets a test plan and the status lifecycle (`common/status-model.md`), and it must be `Closed`
  before `archive-epic` and the Parent Epic's move to `Closed`.

Every `spec/…`, `runtime-artifacts/…` and `reports/…` path below is in `.aire-docs/`, where the
standalone review has the epic branch open.

---

## 1. Eligible findings

- Every Blocker and High finding in the report: `ISS-`, `S<N.M>-ISS-`, `SEC-ISS-` and `CG-ISS-`. None is
  dropped or deferred. The `Security — Advisory (non-blocking)` section is not a finding.
- The finding's code must be merged into the Base Branch, and no story in flight (`In Progress`, a
  branch on origin or an open PR) may touch its file. Otherwise it is fixed in that story's PR with
  `pr-fix`. List those findings separately in the announcement (Section 4) and make no story for them.
- No eligible finding: say so, log it and stop.

## 2. Sizing — each story is one reviewable PR

Hard limits: **at most 5 stories per report, and at most 10 ACs per story, the closing AC included.**
Build the set in this order:

1. **One file, one story.** Group the findings by the file they are in. Every file goes to exactly one
   story, so the stories never touch the same file and can be built in parallel.
2. **Group by area.** Put the files of one module or feature area in the same story, so each PR reads
   as one coherent change. Stories that hold Blocker findings come first.
   Findings whose fixes depend on each other go in the same story, for example a client call and the
   endpoint it calls.
3. **One AC per finding.** Each story holds at most 9 finding ACs plus the closing AC.
4. **Too many findings to fit 5 x 9 ACs** (for example 50 or more): the limits stay; findings are
   folded, never dropped and never spread over a sixth story. Each AC lists every finding ID it folds.
   Fold in this order, and stop as soon as the set fits:
   1. findings of the same rule in the same module: the same AC or requirement, the same SECURITY-XX
      rule, or the same guideline rule;
   2. findings from the same source in the same file: one guideline document, the Security Baseline,
      or one story's ACs;
   3. all findings in the same file;
   4. all findings in the same module.

   Folding at any level is part of the sizing: it needs no warning.
5. **Too small**: merge a story with fewer than 3 finding ACs into the story of the nearest area,
   provided the result stays within 9 finding ACs. A report with fewer than 3 eligible findings gives
   one story.
6. **Balance**: when one story changes more than twice as many files as another, move a whole area
   between them when that keeps step 2 intact. A reviewer then gets PRs of similar size.

## 3. Story content

**ID**: `Remediate-<n>`. Query the board for the work items tagged `remediate-story` under the
Parent Epic (`common/tracker-sync.md`); with `Parent Epic: none`, all such items in the project. Take
`n` as the highest `Remediate-<n>` in their titles, plus 1 (1 when there is none), and number the set
in the order from Section 2. The story's key, used for its fragment, branch, plan and evidence when it
is built, is the ID in lower case: `remediate-<n>`.

**Title**: `<area> — <what is fixed>`, for example `payments — input validation and naming`.

Drafted in this format, under the heading `### Remediate-<n>: <title>`. On the board the ACs go in
the Acceptance Criteria field and every other line in the description (Section 5 item 2):

```markdown
**Remediates**: reports/reviews/<report filename>.md
**Findings**: ISS-002, CG-ISS-004, CG-ISS-005, SEC-ISS-001
**Covers**: <REQ-IDs>
**Touches**: <paths>
**Test changes**: none | `<test file>` "<test name>" — update | delete — <finding ID>: <reason>

As a developer of <system>, I want <the area>'s review findings fixed, so that the code meets
<its acceptance criteria | the Security Baseline | the team's coding guidelines>.

**Acceptance Criteria**
- AC-1: <finding ID(s)> resolved — <the end state the finding's rule requires>; verified by <unit test or check>.
- AC-n: Existing behaviour unchanged — every existing test not listed under Test changes passes
  unmodified, and the full regression shows no new failure.
```

- **Remediates**: the report's path relative to the repository root, on the epic branch. It is how the
  remediation run finds each finding's file, line, rule and suggested fix.
- **ACs**: state the end state, not the edit. Example: `CG-ISS-004 resolved — every exported function in
  src/payments/ follows the camelCase rule of coding-guidelines/naming.md`. The closing AC is always
  the last one.
- **Covers**: the `**Covers**` REQ-IDs of the stories that own the story's files.
- **Touches**: the files that hold the findings, the unit tests added or changed for them, and any
  shared file the fix needs. Never a lint, type-check or security config edited to silence a finding.
- **Test changes**: only the existing tests the fix has to change, such as an assertion on a renamed
  symbol or on the wrong behaviour an AC finding names. Adding new tests is always allowed and is not
  listed here.
- A concern about a finding, such as a fix that changes a contract other stories rely on, goes in the
  narrative, where the reviewer reads it.

## 4. The one approval

Log the announcement, then show this block alone. Nothing before or after it: no warnings, notes or
"please check" lines.

```
Remediation stories drafted from reports/reviews/<report>.md — <k> stories, <n> findings.

  Story         Title                                   ACs  Files  Findings
  Remediate-1   <area> — <what is fixed>                7    4      ISS-002, CG-ISS-004, ...
  ...

  [Full text of each story]

  Issues not converted into stories because it's file is being edited by some other story (fix in that story's PR with pr-fix): <finding ID> — Story X.Y, PR <url> | none

A) Request Changes — say what to change
B) Approve and Push — create them on Azure DevOps Boards, linked to the Parent Epic
[Answer]:
```

**A**: apply the change, keep Sections 2 and 3, show the set again and ask again. **B**: Section 5.
Log the complete raw answer.

## 5. On approval — automatic, in this order

1. **Number check**: query the board again. If `Remediate-<n>` is now taken, renumber.
2. **Create each story on the board** with `common/tracker-sync.md` Section 3:
   - Title: `Remediate-<n>: <title>`.
   - Acceptance Criteria field: the ACs.
   - Description: the narrative, then one `<p><b>…:</b> …</p>` line each for Remediates
     (`reports/reviews/<report>.md on <epic-branch>`), Findings, Covers, Touches and Test changes, then
     the `Built with AIRE v[N]` footer. The remediation run reads these lines from the board.
   - Tags: `ai-generated;aire-anx-v[N];remediate-story`.
   - Parent: linked to the Parent Epic (Section 6). With `Parent Epic: none`, there is no link.
   - Status: `ToDo`.

   Verify each item. A failed create or link is retried once, then reported and the run stops.
3. **Parent Epic already `Closed`**: move it back to `In Progress`. The approval authorises this.
   Verify and log it.
4. **Test plans**: open the test-plan worktree (`common/branching-strategy.md` Section 7.2 items 1–2).
   Invoke the `ve-implement` skill in WORKFLOW MODE once per story, reading the story from the board.
   Check that every AC has at least one test case, and fix any gap silently. Then publish with items
   4–6, which raise or update the cycle's `[TEST]` PR.
5. **Audit**: log the created IDs, titles, links, findings per story and the `[TEST]` PR in
   `runtime-artifacts/audit.md`, then commit and push it on the epic branch
   (`common/branching-strategy.md` Section 4 item 3) with the message
   `[Remediation] Remediate-<first>..Remediate-<last> from <report filename>` and the
   `AIRE-Version: [N]` trailer. Apart from the test plans, no other file is written.

Then show this block verbatim, every placeholder filled in, as the run's last output. Put nothing
before it in the same message and nothing after it: no notes, caveats or summaries. Anything worth
recording goes in the audit.

```
Remediation stories created from reports/reviews/<report>.md, linked to Epic <EPIC-ID>

  Remediate-1  <work item URL>  <title>  (<a> ACs)
  ...

  Test plans   <[TEST] PR URL> — the Verification Engineer reviews them there.

Finish every remediation story first, then go back to the Epic's other stories.
  1. Build each remediation story. Type:  remediate <TICKET-ID>
     Each runs on its own remediate/<n>-<title> branch through every code check
     and raises a [REMEDIATE] pull request into <base-branch>.
  2. When all remediation stories are done, build the Epic's remaining stories by dev-implement
```
