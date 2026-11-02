# Branching Strategy (Development Branch ← Story Branches; Epic Branch for Docs; Bug Branch)

**Purpose**: Single source of truth for ALL git branching in aire. Loaded by Workspace Detection (epic branch creation), Requirements Analysis Step 10 (epic branch commit and push), `workflows/dev-implement.md` (story branches and the docs worktree), and the bug workflows (`workflows/bug-fix.md` / `bug-fix-implement.md` — see the Bug Branch Model at the end). The model is identical on GitHub and Azure Repos; every PR operation it relies on dispatches on `## Repo Host` per `common/repo-host.md`.

## The Model

```text
develop  (the Base Branch = the team's development branch; its CI/CD deploys to DEV)
 ├── epic/PROJ-50-payment-portal     ← DOCS ONLY: spec/, runtime-artifacts/, reports/
 ├── story/1.1-user-registration     ← CODE ONLY: cut from develop, [STORY] PR into develop
 ├── story/1.2-login-endpoint        ← cut from develop
 └── story/2.1-profile-page          ← cut from develop once 1.1 is merged into it
```

- **Base Branch = the development branch.** Story PRs merge straight into it, so each merged story is
  deployed to DEV by the team's own pipeline and moves through the status lifecycle
  (`common/status-model.md`) on its own.
- **Epic branch** → created ONCE at workflow start from the Base Branch and carries **only the cycle's
  documents**: `spec/`, `runtime-artifacts/` and `reports/`. It never carries `src/` or `tests/`. At
  cycle end `archive-epic` moves those documents into `aire-archives/` and raises the `[EPIC]` PR, which
  carries only the archive.
- **Story branches** → one per story at `dev-implement`, cut from the refreshed Base Branch, carrying
  **only code and unit tests** (`src/` or the recorded Code Root, `tests/unit/`). Their PRs target the
  Base Branch.
- **Docs worktree** → during a story run the epic branch is checked out beside the code at
  `.aire-docs/` (Section 4), so the run's documents are committed to the epic branch while its code is
  committed to the story branch.

---

## 1. Epic Branch Creation (at workflow start — automatic)

Runs during Workspace Detection, AFTER the runtime-artifacts/aire-state.md resume check and Parent Epic capture. **Skip** if `## Branching` already exists in `runtime-artifacts/aire-state.md` (resumed project) — verify the recorded epic branch still exists and switch to it.

1. Record the **Base Branch**: `git branch --show-current` — the development branch the story PRs merge into and the epic branch is cut from. It is NOT assumed to be `main` or `develop`; use whatever the repo is on, and announce it plainly so a wrong start is caught now:
   ```text
   Base Branch: <base> — story and bug PRs merge here, and its CI/CD deploys them to DEV.
   (If your development branch is a different one, say so now.)
   ```
   A correction is an interrupt: switch to the named branch (it must exist on origin), re-record it, log the raw response.
2. **Approval policy check (non-blocking)**: read the Base Branch's required approvals with `common/repo-host.md` RH-11. Fewer than **2**, or not readable → warn once, log it, continue:
   ```text
   Note: <base> does not require 2 approvals on a pull request (found: <n | not readable>).
   AIRE never approves or merges — ask a repo admin to set a 2-approval branch policy.
   ```
3. Derive the epic branch name:
   - Epic ID + title available (from `## Tracker` / epic-brief): `epic/<EPIC-ID>-<kebab-case-epic-title>` (e.g., `epic/PROJ-50-payment-portal` for JIRA, `epic/4821-payment-portal` for an ADO/GitHub numeric Epic ID). Truncate the title part to keep the whole name ≤ 60 chars.
   - No Epic provided (plain natural-language request): derive a short kebab slug from the intent. ** AUTOMATIC — do NOT ask the user to confirm the derived name**; announce it instead (` Epic branch: <name> (docs only, cut from <base>)`). The user can rename it later with an ordinary git command if they dislike it.
4. Create it automatically (working tree must be clean; if not, show `git status` and ask how to proceed — that is the ONLY question in this section):
   ```
   git fetch origin
   git checkout -b epic/<EPIC-KEY>-<kebab-title>
   ```
5. Record in `runtime-artifacts/aire-state.md`:
   ```markdown
   ## Branching
   - Base Branch: develop         (the development branch — story PRs merge here)
   - Epic Branch: epic/PROJ-50-payment-portal   (docs only)
   - Docs Worktree: .aire-docs
   - Epic PR: (not raised — raised by archive-epic at cycle end)
   ```
6. Log the creation (name, base branch, the policy check result) in `runtime-artifacts/audit.md`.
7. **All Planning and design artifacts are committed on the epic branch** — never directly on the Base Branch.

## 2. Epic Branch Commit & Push (after requirements.md approval — Requirements Analysis Step 10)

1. Commit the Planning artifacts produced so far (`spec/` requirements, state, audit) on the **epic branch**.
2. Push the epic branch to origin (`git push origin <epic-branch>`). **🔴 Do NOT raise an Epic → Base PR at this point.** The `[EPIC]` PR is raised by `archive-epic` at cycle end, once every story is `Closed`, and carries only the archive.
3. Log the commit hash and push confirmation in runtime-artifacts/audit.md.
4. The epic branch keeps receiving document commits all cycle long (planning, design, test plans, and every story run's state, audit and evidence through the docs worktree). It never receives code.

## 3. Story Branch Creation (at `dev-implement`, per story)

Runs after Story Selection resolves the story and the Doability Gate passes, BEFORE any code generation.

1. Derive the story branch name automatically: `story/<N.M>-<kebab-case-story-title>` (prefix with the story's Tracker ID when it is JIRA-style and non-LOCAL, e.g., `story/PROJ-102-1.2-login-endpoint`; for a bare numeric ADO/GitHub ID, which reads poorly as a prefix, keep the Story ID `N.M` as the prefix instead and mention the Tracker ID in the PR body per `common/tracker-sync.md` Section 11 — e.g., `story/1.2-login-endpoint`). ** AUTOMATIC — do NOT ask the user to confirm or override the name.** The name is fully determined by the story ID and title, so announce it (` Story branch: <name> (cut from <base>)`) and create it. The only exception is a name collision with an existing branch — then append a short disambiguating suffix automatically and announce that too. Never generate code on the Base Branch or the epic branch.
2. Refresh first — ALWAYS: `git fetch origin`.
3. **Dependency-merge check**:
   - Read the story's `requires` from `dependency-graph.yml`.
   - For EACH prerequisite story, determine whether its PR has been **MERGED into the Base Branch** (its live state via `common/repo-host.md` RH-2, or `git branch -r --merged origin/<base>` listing its story branch). In the normal `dev-implement` flow the Doability Gate ran first and already checked this live (`implementation/story-selection.md` Step 4) — the gate never merges anything itself, so anything still unmerged here is exactly what the Doability Gate already stopped on. This check stays as a safety net (e.g. a merge reverted between the gate and the branch cut). A prerequisite's **status** is never proof of a merge (`common/tracker-sync.md` Section 4.1).
   - **Case A — no prerequisites, or ALL prerequisites merged into the Base Branch**: cut from the refreshed Base Branch:
     ```
     git checkout -b story/<N.M>-<kebab-title> origin/<base>
     ```
   - **Case B — one or more prerequisites NOT yet merged**:  **WARN AND STOP** (mandatory — never proceed, never offer an alternative base):
     ```
      Cannot start Story [N.M] yet.
        It depends on story [X.Y], whose PR is NOT yet merged into <base> —
        its code would be missing from any branch cut now.

     Get story [X.Y]'s PR approved and merged into <base> first, then run `dev-implement`
        again to start Story [N.M]. (Unmerged prerequisites: [list all])
     ```
     Do NOT create a story branch. Do NOT cut from the unmerged dependency's branch. Log the warning, revert the story's status from `In Progress` back to `ToDo` in the Story Tracker (and the external tracker, verified) since development is not starting, and END the `dev-implement` run — the user re-invokes it after the merge.
4. Verify the branch is active (`git branch --show-current`), record the story branch name + base used in the story's fragment audit, and carry it forward as the commit/push/PR target. (This is a self-check, not a user prompt.)

## 4. The Docs Worktree (every story run on an epic cycle)

A story run needs the cycle's documents (stories, architecture, test plans, the dependency graph) and
writes its own state, audit and evidence — but none of them may enter the story branch, which merges
into the development branch.

1. **Open it at the start of every story run, before Story Selection** — selection already reads
   `stories.md`, the dependency graph and the Story Tracker — or reuse it when `.aire-docs/` already
   holds the epic branch:
   ```bash
   git fetch origin
   grep -qxF '.aire-docs/' .git/info/exclude || echo '.aire-docs/' >> .git/info/exclude
   git checkout <base>                               # only if the main tree is on the epic branch
   git worktree add .aire-docs <epic-branch>         # first time in this clone
   git -C .aire-docs pull --ff-only                  # every later run
   ```
   The exclude is local to the clone — nothing is committed to ignore it. Git allows a branch in one
   worktree only, so the main tree leaves the epic branch first (planning ends there; the working tree
   must be clean). The main tree then holds the Base Branch or a story branch, never the epic branch.
2. **Path rule**: in a story run, every `spec/…`, `runtime-artifacts/…` and `reports/…` path in any
   rule file, skill or agent means **`.aire-docs/spec/…`, `.aire-docs/runtime-artifacts/…`,
   `.aire-docs/reports/…`**. Code (`src/` or the Code Root) and `tests/unit/` stay in the main working
   tree on the story branch.
3. **Docs commit**: commit in the worktree, then push with a rebase so parallel developers never block
   each other (each story writes only its own fragment and evidence paths, so the rebase cannot
   conflict):
   ```bash
   git -C .aire-docs add <own paths> && git -C .aire-docs commit -m "<msg>" -m "AIRE-Version: [N]"
   git -C .aire-docs pull --rebase && git -C .aire-docs push origin <epic-branch>
   ```
   Documents can be committed at any point of the run — before or after the PR exists — because they
   never change the PR's head.
4. **Docs Isolation Check** before every story-branch commit:
   `git diff --name-only --cached -- spec/ runtime-artifacts/ reports/ aire-archives/` must print
   nothing. Anything listed is unstaged from the story branch, moved to its worktree path and committed
   per item 3.
5. After the STOP CHECKPOINT, every AIRE step that needs the epic branch (`ve-list-work`,
   `ve-implement`, `raise-defect`'s LOCAL record, `archive-epic`) uses `.aire-docs/` when it exists in
   the clone, and otherwise checks the epic branch out as before.

## 5. Story PR (dev-implement Section D)

- Invoke **`pr-generator`** passing the **Base Branch** from `## Branching` as the proposed target; it asks the developer which branch the PR goes into. The PR title carries the **`[STORY]`** prefix (pr-generator applies it).
- The PR needs two approvals under the Base Branch's policy; humans approve and merge. After the merge the team's CI/CD deploys it to DEV, and the developer moves the story to `Ready for Testing` on the board (`common/status-model.md` S4).
- After the merge, stories that `require` this one become cuttable from the Base Branch (Case A).

---

## Rules

- 🔴 The epic branch is created automatically at workflow start and carries documents only; code lives only on story branches, cut from the refreshed Base Branch.
- 🔴 ALWAYS run the dependency-merge check; when any prerequisite is unmerged, WARN AND STOP (Case B). NEVER cut a story branch from an unmerged dependency branch, and never proceed silently.
- 🔴 A story branch never contains `spec/`, `runtime-artifacts/`, `reports/` or `aire-archives/` changes (Docs Isolation Check); the epic branch never contains code.
- 🔴 Branch names (epic and story) are derived and created **automatically — never confirmed with the user**; they are announced. Only a dirty working tree (epic branch creation) still asks.
- 🔴 Story PRs (`dev-implement`, `epic-enhance`, `epic-bugfix`, `epic-change-request`) and bug/enhancement PRs go to the **Base Branch** by default. Pass it explicitly to `pr-generator` — invoked this way it runs in **workflow mode** and pushes and opens the PR **automatically** (Phase 5 skipped; the invoking workflow's gate is the authorization). From `dev-implement`, `bug-fix-implement` and `enhancement-implement` it first asks which branch the PR goes into, with the Base Branch recommended; the other workflows' PRs go to the Base Branch without the question. Every PR title is prefixed **`[STORY]`**, **`[BUG]`**, **`[ENH]`** or **`[EPIC]`** accordingly — pr-generator enforces this.
- 🔴 AIRE never approves, merges or deploys; the two approvals are the Base Branch policy's job (RH-11).
- 🔴 Record every branch created (name, base, chooser's raw response) in the audit and keep `## Branching` in runtime-artifacts/aire-state.md current.

---

## 6. Bug Branch Model (`bug-fix` / `bug-fix-implement`)

The bug flow uses **ONE branch for the entire cycle** — no epic branch, no story branches:

```text
develop (the Base Branch — the development branch the workflow started on; its CI/CD deploys to DEV)
 └── bug/PROJ-123-login-timeout      ← created at bug-fix start; ALL docs + code live here
```

1. **Creation** (during `bug-fix` workspace detection, automatic): record the base branch (`git branch --show-current` — never assume `main`), then `git fetch origin && git checkout -b bug/<TICKET-ID>-<kebab-case-ticket-title>` (whole name ≤ 60 chars; clean working tree required, else show `git status` and ask; for `Type: LOCAL`, `<TICKET-ID>` is the locally-minted `BUG-LOCAL-N` per `common/tracker-sync.md` Section 8). Record in `runtime-artifacts/aire-state.md`:
   ```markdown
   ## Branching
   - Base Branch: develop
   - Bug Branch: bug/PROJ-123-login-timeout
   - Bug PR: (pending — raised by bug-fix-implement after code review approval)
   ```
   Skip creation if `## Branching` already records a Bug Branch (resumed bug) — verify it exists and switch to it. A bug sent back to `Active` after a failed retest (`common/status-model.md` B9) is fixed in a new cycle on `bug/<TICKET-ID>-<kebab-title>-r2` (`-r3`, …), because the first cycle's branch has already merged. Log in runtime-artifacts/audit.md.
2. **Single PR, at the END**: no PR is raised at requirements approval. `bug-fix-implement` raises the one PR — via **`pr-generator`**, target = the recorded **Base Branch**, title prefixed **`[BUG]`** — only after the automated code review's verdict is clean (findings are auto-remediated and re-reviewed until they are — there is no approval gate).
3. **Rules**: 🔴 never cut story branches in the bug flow; 🔴 never commit to the base branch directly; 🔴 the `[BUG]` PR targets the Base Branch (there is no epic branch to target); 🔴 record the PR URL in `## Branching` (`Bug PR: <url>`) and log every branching action in runtime-artifacts/audit.md.
