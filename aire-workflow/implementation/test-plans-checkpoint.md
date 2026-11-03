# Test Plans (STOP CHECKPOINT — every story, before any code)

**Purpose**: author the **manual test plan** (`test-plans/<cycle>/<TICKET-ID>-<title>/`, on the Base
Branch — `common/branching-strategy.md` Section 7) for **EVERY
story of the cycle** while the design is still on the table — **before a single line of code is
generated** — and put the whole set in front of the user for review in ONE pass, exactly like every
other design-phase artifact.

**When it runs** — at the STOP CHECKPOINT, after `architecture.md` and **before** the design commit and
the Development Handoff:

| Cycle | Invoked from | Scope |
|---|---|---|
| Epic | `CLAUDE.md` MANDATORY STOP **Step 1.2** | EVERY story in the `## Story Tracker` |
| Bug | `workflows/bug-fix.md` **Step 8.5** | the cycle's single story (`bug-<TICKET-ID>`) |
| Enhancement | `workflows/enhancement-implement.md` **Step 8.5** | the cycle's single story (`enhancement-<TICKET-ID>`) |

**Load this file when**: executing that step, or when an implement workflow needs the backfill rule
(Section 5) because a story's test plan is missing.

---

## 0. First — UI/UX Mockups (only when enabled)

If `## Extension Configuration` records `UI/UX Mockups` = Yes, run
`extensions/design/ui-ux/ui-ux-mockups.md` in full **now**, before writing any test plan, and continue
with Section 2 only after that stage has returned. In `generate` and `figma` modes, that means after
the user has approved the mockups or the Figma design page. A missing row, or `No`, means skip this
section silently. Log the skip.

This order lets the test plans use the screen names, labels and messages in the approved mockups. The
mockups under `spec/plans/ui-ux/` (or, in the Figma modes, `ui-ux-design.md` with its frame links)
ride the same design commit as the test plans.

---

## 1. Why the test plans are written here

A manual test plan is **what the Verification Engineer executes** once a story's code is on the
integration branch. It is derived from the acceptance criteria and the approved design — never from
the implementation — so it is knowable the moment the design stages close.

Writing them here buys three things:

1. **A human reviews every plan before the code is written**, in the same 2-option pattern as every
   other design artifact.
2. **The Verification Engineer starts from a reviewed plan.** The approved plans are pushed straight
   after the design commit (Section 4), so `/ve-implement` opens an existing, approved plan to refine
   rather than authoring one from a blank page.
3. **One coherent pass over the whole cycle.** Gaps in the acceptance criteria across stories surface
   while every story is in view.

🔴 **This stage is NOT Verification Engineer sign-off.** `ve-list-work` Option B remains the only
sign-off path. `/ve-implement` stays available for optional rework of a plan, on the Verification
Engineer's own schedule.

---

## 2. Writing the test plans — INVOKE `ve-implement` in WORKFLOW MODE

🔴 **Never re-implement the skill.** The mechanics live in ONE place
(`agents/ve-implement-agent.md` + `implementation/test-plan.md`).

**Epic cycle — open the test-plan worktree first** (`common/branching-strategy.md` Section 7.2 items
1–2), before the first plan is written, so every plan and every Request Changes edit lands in
`.aire-test-plans/test-plans/<cycle>/`. Bug and enhancement cycles write on the cycle branch itself.

For **each** story in scope, invoke the skill (Skill tool) with that story/ticket and
**`mode: workflow`**. Per its Mode Detection table that run:

- takes the story **as given** — its story-picker is never presented,
- 🔴 **cuts no `ve/…` branch, pushes nothing, raises no PR** — the generated files stay where they
  were written and are published by this stage (Section 4),
- auto-confirms `implementation/test-plan.md` Step 2's applicability table (announced, not asked) and
  **skips its Step 6 Approve/Request-Changes checkpoint** — this stage's own approval (Section 3)
  covers the whole set instead,
- still writes the story's test-plan folder (`common/branching-strategy.md` Section 7.1) and its
  `runtime-artifacts/audit.md` entry exactly as usual, stamped
  `Mode: workflow (invoked by the STOP CHECKPOINT test-plans stage) — no Verification Engineer approval, no Verification Engineer branch, no Verification Engineer PR`.

**Already present** → reuse as-is and say so; never overwrite a folder the Verification Engineer
already produced.

**Inputs** the skill reads: the tracker item and `spec/plans/stories.md` for acceptance criteria,
`spec/plans/requirements.md`, `spec/plans/architecture.md` and the approved design artifacts under
`spec/plans/` — plus, when Section 0 ran, the approved mockups for screen names, labels and messages.

🔴 Every rule of `implementation/test-plan.md` still binds — black-box derivation from acceptance
criteria, the `TC-[PLAN]-[nn]` format, the System Under Test precondition block, and the blocking
AC-coverage check. Skipping an approval never skips a check.

---

## 3. The approval — ONE gate for the whole set

### 3.1 Blocking coverage check — runs BEFORE the message is presented

Silent, automatic, and blocking — no user prompt:

1. **Every acceptance criterion of every in-scope story has ≥1 manual test case tracing to it**
   (`implementation/test-plan.md` Step 5's coverage table). A gap is fixed by extending the plan, then
   re-checking.
2. **Every story in scope has its test-plan folder.** A story with acceptance criteria is never
   `N/A`.

Do not present the message below until both hold.

### 3.2 The message

Present the **standardized 2-option completion message**, then **WAIT**. 🔴 Do not invent a 3-option
menu, and do not proceed on silence.

```markdown
# Test Plans Complete

 Manual test plans: [N] folder(s) in `[Test Plan Folder]` — [T] test cases
 AC coverage: [A]/[A] acceptance criteria have at least one test case

[One line per story: story — test plans generated — ACs covered]

> **<u>REVIEW REQUIRED:</u>**  
> Manual test plans: `[Test Plan Folder]`

> ** <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> **Request Changes** - Ask for modifications to any test case or coverage gap  
> **Continue to Next Stage** - Approve and proceed to the Development Handoff

---
```

- **Request Changes** → apply the change to the named test-plan file(s), re-run the coverage check,
  re-present this message, and return to this gate. Repeat until the user approves.
- **Continue to Next Stage** → record the approval and proceed with the STOP CHECKPOINT.
- 🔴 **Nothing after this gate runs until the user answers it** — not the state update, not the
  design commit, not the Development Handoff. Writing the last story's plan is never the approval.
- 🔴 Log the prompt before presenting it and the user's **complete raw response** after receiving it,
  per `common/audit-logging.md`.

---

## 4. Where the artifacts go, and when they are committed

The test plans live on the **Base Branch**, in the cycle's own Test Plan Folder
(`common/branching-strategy.md` Section 7). They never ride the epic branch.

- **Epic cycle** — after the design commit on the epic branch (`CLAUDE.md` MANDATORY STOP Step 3),
  publish the whole set from the test-plan worktree with Section 7.2 items 4–6: one `[TEST]` PR into
  the Base Branch carrying only `test-plans/<cycle>/`. That push is what unblocks the Verification
  Engineer, who reads the plans from that branch until the PR merges (Section 7.3).
- **Bug or enhancement cycle** — the plan is committed on the cycle branch with the rest of the STOP
  CHECKPOINT artifacts (the commit step in `bug-fix.md` / `enhancement-implement.md`) and reaches the
  Base Branch with the `[BUG]`/`[ENH]` PR (Section 7.4).

```text
test-plans/
└── PROJ-50-payment-portal/       # the cycle's Test Plan Folder (bug/enh: the ticket's own folder)
    └── PROJ-101-user-can-reset-password/
        ├── test-plan-summary.md
        └── <plan>-test-steps.md
```

---

## 5. Downstream — the implement workflows VERIFY, they do not author

`dev-implement`, `bug-fix-implement` and `enhancement-implement` **read** these plans in their test
plan check (`implementation/code-generation.md` Step 11d):

1. **Verify the plan exists** for this story, and announce it —
   ` Test plan: <story's test-plan folder> — written and approved at the STOP CHECKPOINT.` Read it
   per `common/branching-strategy.md` Section 7.3.
2. 🔴 **BACKFILL — only when the plan is genuinely absent** (a story added after the STOP CHECKPOINT,
   or an interrupted run): invoke `ve-implement` in WORKFLOW MODE **now**, per Section 2 — on an epic
   cycle inside the test-plan worktree, then publish it with Section 7.2 — **announce the backfill
   explicitly**, log it in `runtime-artifacts/audit.md` with the reason, and continue. A backfilled
   plan gets no approval gate inside the implement workflow.
3. 🔴 **Never overwrite or rewrite an approved plan** to match code that was written later.

A missing plan is never a reason to halt a story.

---

## 6. State and audit

Record in `runtime-artifacts/aire-state.md`:

```markdown
## Test Plans
- **Stories covered**: [N]
- **Manual test plans**: [Test Plan Folder] — [N] folder(s), [T] test cases
- **Test Plan PR**: [URL] (epic cycle; bug/enh: rides the [BUG]/[ENH] PR)
- **AC coverage**: [A]/[A]
- **Approved**: [ISO 8601 timestamp]
```

Log in `runtime-artifacts/audit.md`, per `common/audit-logging.md`: the stage entry, every
`ve-implement` WORKFLOW MODE invocation, the coverage-check outcome, the approval prompt (before
presenting) and the user's complete raw response (after receiving).

---

## Critical Rules

- 🔴 **Every story gets its manual test plan before any code.** A story with acceptance criteria is
  never `N/A`.
- 🔴 **UI/UX Mockups run first when enabled** (Section 0). No test plan is written while generated
  mockups are still awaiting approval.
- 🔴 **ONE approval for the whole set**, in the standardized 2-option format. Never a 3-option menu,
  never per-story approvals, never silent completion.
- 🔴 **INVOKE the `ve-implement` skill in WORKFLOW MODE** — never re-implemented inline, and never
  presented afterwards as Verification Engineer sign-off.
- 🔴 **The implement workflows VERIFY these plans; they never regenerate them.** Backfill only a
  genuinely absent plan, announced and logged.
- 🔴 **The plans go to the Base Branch, never the epic branch** — an epic cycle's `[TEST]` PR, raised
  right after the design commit, or a bug/enhancement cycle's own `[BUG]`/`[ENH]` PR
  (`common/branching-strategy.md` Section 7). The Verification Engineer cannot start until that push
  lands on origin.
