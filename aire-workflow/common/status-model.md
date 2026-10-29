# Status Model — Story and Bug Lifecycles

**Purpose**: Single source of truth for **which statuses exist, who moves each transition and what
AIRE does at each one**. The per-tracker commands that perform a move live in
`common/tracker-sync.md` Section 4; the branching that feeds the lifecycle lives in
`common/branching-strategy.md`. Every other rule file cites a transition from here instead of
restating it.

The Verification Engineer is the team's QA. "On the board" means the person moves the item in the
tracker's own UI (Jira board, ADO board, GitHub project, or — for LOCAL — the `Status` cell of the
`## Story Tracker`).

---

## 1. Canonical Statuses

| Item | Statuses, in lifecycle order |
|---|---|
| **Story** (epic stories, `epic-enhance` / `epic-change-request` change stories, enhancement tickets) | `ToDo` → `In Progress` → `Ready for Testing` → `In Testing` → `Bug fixing` → `Closed` |
| **Bug** (every defect: `raise-defect` bugs, `epic-bugfix` bugs, bug tickets) | `New` → `Active` → `In-Revision` → `Resolved` → `Closed` |
| **Parent Epic** | The story statuses — only `In Progress` and `Closed` are ever set by AIRE |

These are the only valid values of the Story Tracker `Status` column. A bug recorded in the Story
Tracker (LOCAL `BUG-LOCAL-N`, an `epic-bugfix` bugfix story, a bug cycle's ticket) uses the bug set.

---

## 2. Story Lifecycle

| # | Move | Who | How AIRE takes part |
|---|---|---|---|
| S1 | (created) → `ToDo` | AIRE, at the tracker push (User Stories Part 3) | Automatic — Story Set Approval already authorized it |
| S2 | `ToDo` → `In Progress` | Developer, by picking the story with `dev-implement` | **Automatic claim** — verified and announced, never asked (`implementation/story-selection.md` Step 5) |
| S3 | `In Progress` → PR → two approvals → merge into the development branch → CI/CD deploys to DEV | Developer, reviewers, the pipeline | AIRE raises the `[STORY]` PR and its comment-only auto review. 🔴 **AIRE never approves, merges or deploys.** The two approvals are enforced by the development branch's policy (`common/repo-host.md` RH-11). The story stays `In Progress` throughout |
| S4 | `In Progress` → `Ready for Testing` | Developer, **manually on the board**, once the DEV deploy is done | **None.** AIRE never makes this move; it reads it live (Section 6) |
| S5 | `Ready for Testing` → `In Testing` | Verification Engineer, **manually on the board**, when picking the story up | **None.** AIRE reads it live |
| S6 | `In Testing` → `Closed` | Verification Engineer, approving with `ve-list-work` Option B | Confirm-first. Refused while any linked bug is not `Closed` (the open bugs are named) |
| S7 | `In Testing` → `Bug fixing` | Verification Engineer, rejecting with `ve-list-work` Option B — or `raise-defect` with this story as the Linked story | Confirm-first. A rejection hands straight to `raise-defect` with the story linked |
| S8 | `Bug fixing` → `Ready for Testing` | Developer, **manually on the board**, once every linked bug is `Resolved` (fixed, merged, deployed to DEV) | **None.** `ve-list-work` Option A flags a story whose linked bugs are all `Resolved` or `Closed` |

The Verification Engineer then moves it to `In Testing` again (S5) and retests the story and its
bugs together.

---

## 3. Bug Lifecycle

| # | Move | Who | How AIRE takes part |
|---|---|---|---|
| B1 | (created) → `New` | Verification Engineer, with `raise-defect` | At creation |
| B2 | `New` → `Active` | Developer, by starting work on it (`ticket-implement` / `bug-fix` at the start of analysis, `epic-bugfix`) | **Automatic claim** — verified and announced, never asked |
| B3 | `Active` → `In-Revision` | Developer, who believes it is not a bug | Confirm-first, **offered only** when the bug cannot be reproduced or the reported "expected result" contradicts the approved requirements / acceptance criteria. AIRE drafts a comment to the Verification Engineer (why, with the evidence), posts it with the move, and the run **halts** — no fix, no branch, no PR |
| B4 | `In-Revision` → `Active` | Developer, after the Verification Engineer confirms on the bug that it is valid | Automatic claim on re-running the bug workflow (same as B2) |
| B5 | `In-Revision` → `Closed` | Verification Engineer, who agrees it is not a bug | Confirm-first, through `ve-list-work` Option B |
| B6 | `Active` → PR → two approvals → merge into the development branch → CI/CD deploys to DEV | Developer, reviewers, the pipeline | AIRE raises the `[BUG]` (or `[STORY]` for `epic-bugfix`) PR and its auto review; never approves, merges or deploys. The bug stays `Active` |
| B7 | `Active` → `Resolved` | Developer, **manually on the board**, once the DEV deploy is done | **None.** AIRE reads it live |
| B8 | `Resolved` → `Closed` | Verification Engineer, retest passed, through `ve-list-work` Option B | Confirm-first |
| B9 | `Resolved` → `Active` | Verification Engineer, retest failed, through `ve-list-work` Option B | Confirm-first, with a mandatory comment saying what still fails. The developer fixes it under the **same bug** — no new bug is raised (a bug cycle re-runs on a `-r2` branch, `common/branching-strategy.md` Section 6) |

---

## 4. Parent Epic

- **First story claimed** (S2 on the first story, read from the resolved Story Tracker and the live
  Epic) → Epic `In Progress` — automatic, verified, announced, logged.
- **Every story `Closed`** (read live) → Epic `Closed` — **confirm-first**, asked by `ve-list-work`
  after the approval that closes the last story. Any story not `Closed` → the Epic is not moved; list
  the stories still open.
- **Mid-epic work on a `Closed` Epic** (`epic-enhance`, `epic-bugfix`, `epic-change-request`) → Epic
  back to `In Progress`, authorised by that workflow's own approval, verified, logged. A `Closed`
  story is never reopened — the new change or bugfix story carries the retest.
- AIRE sets no other Epic status. Skip silently when `Parent Epic: none` or `Type: LOCAL`.

---

## 5. Status Map (per project)

Teams name these states differently on their boards. The names AIRE uses on the tracker are recorded
once, under `## Tracker` in `runtime-artifacts/aire-state.md`, at Tracker Selection
(`common/tracker-sync.md` Section 1):

```markdown
### Status Map
- Story: ToDo=ToDo · In Progress=In Progress · Ready for Testing=Ready for Testing · In Testing=In Testing · Bug fixing=Bug fixing · Closed=Closed
- Bug: New=New · Active=Active · In-Revision=In-Revision · Resolved=Resolved · Closed=Closed
```

Left of `=` is the canonical status; right is the tracker's own name. The defaults are the canonical
names. Every tracker move and every live read goes through this map — never a hardcoded name.

**Verification** (non-LOCAL, once, at Tracker Selection; re-run only when a move is rejected):

| Type | How the states are checked |
|---|---|
| JIRA | Checked at the **first move to each status** — `getTransitionsForJiraIssue` on the item; the target is the transition whose `to.name` equals the mapped name |
| ADO | `az devops invoke --org "<org-url>" --area wit --resource workItemTypeStates --route-parameters project="<project>" type="User Story"` and again with `type="Bug"` (use the process's requirement type when it is not `User Story`) |
| GITHUB | The status labels are created if missing: `gh label create "status:<slug>" --repo ORG/REPO --force` for every slug in `common/tracker-sync.md` Section 4 |
| LOCAL | Nothing to check — the canonical names are used as-is |

A mapped name the tracker does not have → show the person the tracker's real states and ask, in chat,
which one to use for that canonical status; record the answer in the map and log it. Never invent a
state, and never fall back silently to a different one.

---

## 6. Reading Status Live

Statuses moved **on the board** (S4, S5, S8, B7, and every confirm in the tracker UI) are never
written by AIRE, so the local Story Tracker can lag. Whenever AIRE needs an item's status — the
Doability Gate, `ve-list-work`, the Epic sync, `raise-defect`'s linked story, the resolved Story Tracker
view, resume — it **reads the status live** from the tracker, maps it back through the Status Map,
and, when it differs from the local `Status`, records the observed value in the Story Tracker row
(with a new `Recorded`) and logs `observed on the board`. That is a sync, not a move — it never
triggers a tracker call. LOCAL: the Story Tracker *is* the board, so there is nothing to read.

🔴 **Merge state is never inferred from status** — whether a story's code is merged is decided by its
PR (`common/tracker-sync.md` Section 4.1).

---

## 7. Rules

- 🔴 Only S1, S2, B1, B2, B4 and the Epic `In Progress` moves are automatic. S6, S7, B3, B5, B8, B9 and
  Epic `Closed` are confirm-first. S4, S5, S8 and B7 are **manual on the board — AIRE never makes
  them**, not even when asked inside a workflow run; it tells the person to move the item on the
  board. (LOCAL: the person edits the `Status` cell, or asks AIRE plainly to record the move — logged
  as a manual move.)
- 🔴 No implement workflow ever moves a story past `In Progress` or a bug past `Active`.
- 🔴 Every automatic or confirmed move is verified by re-reading the item, logged, and applied to both
  sides (tracker and local Story Tracker) — never one side only.
- 🔴 A status the Status Map does not contain is reported, never guessed.
