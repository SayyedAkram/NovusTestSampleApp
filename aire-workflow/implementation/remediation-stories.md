# Remediation Stories — from a standalone Code Review report

Turns the findings of a STANDALONE code review report into stories on Azure DevOps Boards, linked to
the Parent Epic, each built later with `remediate <TICKET-ID>`.

A remediation story is separate from the Epic's planned stories:
- it is named `Remediate-<n>`, never a story number such as 3.2;
- it lives on the board, as a work item tagged `remediate-story`, and in the remediation graph
  `spec/plans/remediation-graph.yml` (Section 2.1). It is never written to `stories.md`, the Story
  Tracker or the Epic's `dependency-graph.yml`;
- it may `require` other remediation stories, so the set is built in waves, in parallel across the
  pod (Section 2.1). It never requires, and is never required by, one of the Epic's planned stories;
- it is built before the Epic's remaining stories;
- it gets a test plan and the status lifecycle (`common/status-model.md`), and it must be `Closed`
  before `archive-epic` and the Parent Epic's move to `Closed`.

Every `spec/…`, `runtime-artifacts/…` and `reports/…` path below is in `.aire-docs/`, where the
standalone review has the epic branch open.

---

## 1. Eligible findings

- Every Blocker and High finding in the report: `ISS-`, `S<N.M>-ISS-`, `SEC-ISS-` and `CG-ISS-`. None is
  dropped or deferred. The `Security — Advisory (non-blocking)` section is not a finding.
- The finding's code must be merged into the Base Branch, and no Epic story in flight (`In Progress`,
  a branch on origin or an open PR) may touch its file. Otherwise it is fixed in that story's PR with
  `pr-fix`. List those findings separately in the announcement (Section 4) and make no story for them.
  A file an earlier remediation story touches and has not merged yet is not a reason to exclude: the
  new story `requires` that one instead (Section 2.1).
- No eligible finding: say so, log it and stop.

## 2. Sizing — each story is one reviewable PR

Hard limits: **at most 5 stories per report, and at most 10 ACs per story, the closing AC included.**
Build the set in this order:

1. **One file, one story.** Group the findings by the file they are in. Every file that holds a finding
   goes to exactly one story, so most stories can be built in parallel. A shared file that two fixes
   both need becomes a `requires` edge between them (Section 2.1).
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

### 2.1 Dependencies, waves and lanes — the remediation graph

The set is built in parallel by the pod, so every story's dependencies are worked out before the
approval and recorded in `spec/plans/remediation-graph.yml`. `requires` is inferred, never asked.

1. **Edges.** Story B `requires` story A only when one of these holds, each recorded with a one-line
   reason (`Remediate-4 requires Remediate-2 — R6: both touch src/payments/PaymentModule.cs`):
   - **R2 — the fix needs A's change**: B's fix uses a symbol, type, contract or file that A's fix
     creates, renames or changes. Prefer keeping such fixes in one story (Section 2 step 2); the edge is
     for when the size limits split them.
   - **R6 — a shared path**: A and B both list the same path in `**Touches**:` (a shared file a fix
     needs, such as a registration or configuration file). Two stories that can run at the same time
     never touch the same path, so their PRs cannot conflict. The lower-numbered story goes first.
   - **An earlier remediation story not merged yet** (any `Remediate-<n>` already in the graph whose
     `[REMEDIATE]` PR is not merged into the Base Branch) that touches the same path: the new story
     requires it.
   Order, narrative or severity alone is never an edge. The graph is acyclic; a cycle means two stories
   must be merged into one, within the Section 2 limits.
2. **Waves**: a story's wave is 1 + the highest wave of the stories it requires; wave 1 requires
   nothing. Computed from scratch over every remediation story in the graph, of every earlier set too.
3. **Lanes**: split the stories across `dev-1` … `dev-<team_size>` (`team_size` from
   `runtime-artifacts/aire-state.md`), filling each wave in story order and keeping a story in the lane
   of the story it requires when that keeps the lanes even. A story already in a lane keeps it. Lanes are
   a suggestion: any developer may pick any ready story; the dependency check of `remediate` enforces
   readiness (`implementation/remediate.md` Step 1.5).
4. **Maximum parallel width**: the size of the largest wave.

**`spec/plans/remediation-graph.yml`** — one file for the cycle; each later set is added to it and
the waves, lanes and width are recomputed:

```yaml
version: 1
team_size: 3
max_parallel_width: 2     # the size of the largest wave

waves:                    # one line per wave, labelled with its number, in order;
                          # each story as <id>(<tracker_id>)
  wave 1: ["Remediate-1(4871)", "Remediate-2(4872)"]
  wave 2: ["Remediate-3(4873)"]

lanes:                    # suggested split across the pod; every story in exactly one lane
  dev-1: ["Remediate-1", "Remediate-3"]
  dev-2: ["Remediate-2"]

stories:
  - id: Remediate-1
    tracker_id: "4871"
    title: payments — input validation and naming
    report: reports/reviews/all-stories-code-review-v2.md
    requires: []
    touches:
      - src/payments/PaymentService.cs
      - src/payments/PaymentModule.cs
      - tests/unit/payments/PaymentServiceTests.cs
  - id: Remediate-3
    tracker_id: "4873"
    title: payments — module registration
    report: reports/reviews/all-stories-code-review-v2.md
    requires: ["Remediate-1"]   # R6: both touch src/payments/PaymentModule.cs
    touches:
      - src/payments/PaymentModule.cs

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
**Requires**: none | Remediate-<n> — <R2 | R6>: <reason>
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

  Story         Title                                   ACs  Files  Requires     Findings
  Remediate-1   <area> — <what is fixed>                7    4      none         ISS-002, CG-ISS-004, ...
  Remediate-3   <area> — <what is fixed>                5    2      Remediate-1  CG-ISS-007, ...
  ...

  Waves (built in parallel within a wave; max parallel width <W> for a pod of <team_size>)
    wave 1: [Remediate-1, Remediate-2]
    wave 2: [Remediate-3]
  Suggested lanes   dev-1: [Remediate-1, Remediate-3] · dev-2: [Remediate-2]
  Edges             Remediate-3 requires Remediate-1 — R6: both touch src/payments/PaymentModule.cs | none

  [Full text of each story]

  Issues not converted into stories because it's file is being edited by some other story (fix in that story's PR with pr-fix): <finding ID> — Story X.Y, PR <url> | none

A) Request Changes — say what to change
B) Approve and Push — create them on Azure DevOps Boards, linked to the Parent Epic
[Answer]:
```

**A**: apply the change, keep Sections 2, 2.1 and 3, show the set again and ask again. **B**: Section 5.
Log the complete raw answer.

## 5. On approval — automatic, in this order

1. **Number check**: query the board again. If `Remediate-<n>` is now taken, renumber.
2. **Create each story on the board** with `common/tracker-sync.md` Section 3:
   - Title: `Remediate-<n>: <title>`.
   - Acceptance Criteria field: the ACs.
   - Description: the narrative, then one `<p><b>…:</b> …</p>` line each for Remediates
     (`reports/reviews/<report>.md on <epic-branch>`), Findings, Requires, Covers, Touches and Test changes, then
     the `Built with AIRE v[N]` footer. The remediation run reads these lines from the board.
   - Tags: `ai-generated;aire-anx-v[N];remediate-story`.
   - Parent: linked to the Parent Epic (Section 6). With `Parent Epic: none`, there is no link.
   - Status: `ToDo`.

   Verify each item. A failed create or link is retried once, then reported and the run stops.
3. **Parent Epic already `Closed`**: move it back to `In Progress`. The approval authorises this.
   Verify and log it.
4. **Remediation graph**: write `spec/plans/remediation-graph.yml` (Section 2.1): add the new
   stories with their `tracker_id`, `requires` and `touches`, then recompute the waves, lanes and
   maximum parallel width over every story in the file, each wave labelled with its number and each
   story written as `<id>(<tracker_id>)`.
5. **Test plans**: open the test-plan worktree (`common/branching-strategy.md` Section 7.2 items 1–2).
   Invoke the `ve-implement` skill in WORKFLOW MODE once per story, reading the story from the board.
   Check that every AC has at least one test case, and fix any gap silently. Then publish with items
   4–6, which raise or update the cycle's `[TEST]` PR.
6. **Audit**: log the created IDs, titles, links, findings per story, the waves and edges, and the
   `[TEST]` PR in `runtime-artifacts/audit.md`, then commit and push it with
   `spec/plans/remediation-graph.yml` on the epic branch (`common/branching-strategy.md` Section 4
   item 3) with the message `[Remediation] Remediate-<first>..Remediate-<last> from <report filename>`
   and the `AIRE-Version: [N]` trailer. Apart from the test plans, no other file is written.

Then show this block verbatim, every placeholder filled in, as the run's last output. Put nothing
before it in the same message and nothing after it: no notes, caveats or summaries. Anything worth
recording goes in the audit.

```
Remediation stories created from reports/reviews/<report>.md, linked to Epic <EPIC-ID>

  Remediate-1  <work item URL>  <title>  (<a> ACs)  requires: none
  ...

  Waves (spec/plans/remediation-graph.yml)
    wave 1: [Remediate-1(<ID>), Remediate-2(<ID>)]
    wave 2: [Remediate-3(<ID>)]
  Suggested lanes   dev-1: [Remediate-1, Remediate-3] · dev-2: [Remediate-2]

  Test plans   <[TEST] PR URL> — the Verification Engineer reviews them there.

Finish every remediation story first, then go back to the Epic's other stories.
  1. Build the remediation stories wave by wave. Every story in wave 1 can start now, one developer
     each, in parallel. A later story starts once the stories it requires are merged.
     Type:  remediate <TICKET-ID>
     Each runs on its own remediate/<n>-<title> branch through every code check
     and raises a [REMEDIATE] pull request into <base-branch>.
  2. When all remediation stories are done, build the Epic's remaining stories by dev-implement
```

When the user also answered `2 A` to the review's questions (`implementation/code-review.md` "After
Review"), show this line instead of the block above, and continue with the change request that
amends the stories not developed yet to follow the coding guidelines. Its handoff carries the
remediation stories' waves and is the run's last output.
```
Remediation stories created: Remediate-<first>(<ID>) .. Remediate-<last>(<ID>). Now the change request for the stories not developed yet.
```
