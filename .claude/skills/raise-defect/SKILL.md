---
name: raise-defect
description: >
  Helps a Verification Engineer raise a defect/bug in whichever tracker is configured (Jira, Azure DevOps, GitHub,
  or Local) with a fixed question set: Project, Title, Description, Steps to reproduce, Expected result,
  Actual result, Severity (Low / Medium / High / Critical), Iteration #, Attachments (screenshots,
  videos, files) and the Linked story when known. Creates the bug via the tracker-appropriate mechanism,
  uploads the attachments where the tracker allows it, sets the iteration and links the story,
  tagged with "bug", "ai-generated" and "aire-anx-v[N]" labels/tags (the framework version
  read live from CLAUDE.md), or records it in the local Story Tracker for Local. The bug is created in
  the New status; when the linked story is In Testing (or Ready for Testing) it moves that story to Bug
  fixing automatically once the defect is approved. Confirm-first: nothing is written to the tracker until the Verification Engineer
  reviews and approves the drafted ticket.
when_to_use: >
  Trigger when the user (Verification Engineer) says: "raise a defect", "raise a bug", "log a defect",
  "file a bug", "report a defect", "create a bug ticket", "found a bug", "new defect",
  "ve bug", "log this issue in Jira" (or ADO/GitHub/locally).
allowed-tools: Read Grep Glob Bash Write
---

# Raise Defect — Verification Engineer Bug Reporting to the Configured Tracker

You help the tester raise a defect by collecting ONLY the fields below, drafting the ticket, getting
**explicit approval**, and then creating it via the mechanism for whichever tracker is configured
(`## Tracker` → `Type` in `runtime-artifacts/aire-state.md`). **Do NOT ask for anything beyond these
fields.**

---

## Phase 0: Preconditions

1. Read `## Tracker` → `Type` and its `### Status Map` from `runtime-artifacts/aire-state.md`. Start
   on any branch, usually the Base Branch, and never switch it: find the cycle on origin per
   `aire-workflow/common/branching-strategy.md` Section 4 item 5 (a Linked story given → the cycle
   whose state holds it; several open cycles → ask which) and read its state with
   `git show origin/<cycle-branch>:runtime-artifacts/aire-state.md`. Every
   `runtime-artifacts/…` read below comes from there.
   If no open cycle has `## Tracker`, ask the Tracker Selection question
   (`aire-workflow/common/tracker-sync.md` Section 1) first.
2. Confirm the tracker's integration is available: **JIRA** — Atlassian MCP connected; **ADO** —
   `az account show` succeeds; **GITHUB** — `gh auth status` succeeds; **LOCAL** — nothing to check. If a
   required integration isn't connected, stop and tell the tester to connect it first — do not attempt
   workarounds.
3. Work out the **proposed project** for field 1 (skip for LOCAL): the one the tester already named, else
   `## Tracker` → `Project Key / Repo / Org` in `runtime-artifacts/aire-state.md`, else the identifier
   already used in `runtime-artifacts/audit.md`. With none of these, field 1 is asked with no proposal.

---

## Phase 1: Collect the Defect Fields (ONLY these — ask nothing else)

Present them as one short numbered list so the tester can answer inline. Fill in anything they already
told you and ask only for what's missing. Do not invent details. Fields 9 and 10 are optional — the
tester may answer `none`.

1. **Project** — where the defect goes: the **Jira project key**, the **ADO organization + project**, or
   the **GitHub `org/repo`**. Show the Phase 0 proposal (`Project: PROJ — press enter to keep, or type
   another`) so the tester confirms or changes it. Verify it exists before drafting: JIRA
   `getVisibleJiraProjects`; ADO `az devops project show --project "<project>" --org "<org>"`; GITHUB
   `gh repo view <org>/<repo>`. LOCAL: not asked.
2. **Title** — a concise, descriptive summary of the defect.
3. **Description** — what the defect is, in the tester's words (free text; use it as-is).
4. **Steps to reproduce** — numbered steps, as the tester gives them.
5. **Expected result** — what should have happened.
6. **Actual result** — what happened instead.
7. **Severity** — one of:
   ```
   A) Low

   B) Medium

   C) High

   D) Critical
   ```
8. **Iteration #** — the sprint/iteration the defect belongs to (a number or a name, e.g. `12` or
   `Sprint 12`).
9. **Attachments** (optional) — screenshots, videos or other files as evidence: local file paths and/or
   links (e.g. a video on a shared drive). Check every local path exists before drafting; ask again for
   any that does not.
10. **Linked story** (optional, if known) — the story the defect was found in: its Tracker ID
    (`PROJ-102`, an ADO work item ID, a GitHub issue number) or its local Story ID (`1.2`, resolved to the
    Tracker ID through the Story Tracker in `runtime-artifacts/aire-state.md`). Verify it exists in the
    same project before drafting, and **read its status live** (`aire-workflow/common/tracker-sync.md`
    Section 4, "Reading a status live"; LOCAL: the Story Tracker `Status`).

---

## Phase 2: Draft the Defect

Every tracker gets the same **description body**, built from the Phase 1 answers:
```markdown
### Description
[Description, as-is]

### Steps to Reproduce
1. [step]
2. [step]

### Expected Result
[Expected result]

### Actual Result
[Actual result]

### Severity
[Low/Medium/High/Critical]

### Iteration
[Iteration #]

### Evidence
- [file name] — attached        (one line per local file)
- [link]                        (one line per link)
(or: none)

### Linked Story
[Tracker ID — title]  (or: none)

---
Raised via the AIRE raise-defect skill by Verification Engineer. Drafted with AI ([MODEL NAME]).
AIRE Framework: v[N]
```
- `[MODEL NAME]` — the actual session model — never left as a placeholder.
- `[N]` — the framework version, read live at runtime from the "AIRE Framework Version" line in the
  project's `CLAUDE.md`. Never hardcode and never leave as a placeholder.

Then plan the creation per `## Tracker` → `Type`:

**JIRA**:
- **issueType**: `Bug` (fall back to the project's nearest defect type if `Bug` doesn't exist — check
  with `getJiraProjectIssueTypesMetadata` and confirm the chosen type with the tester).
- **summary**: the Title. **description**: the body above, in **real Markdown** — the Atlassian MCP
  converts Markdown to Jira's ADF automatically. Never use Jira wiki markup (`h3.`, `*`, `#`).
- **labels**: `bug`, `ai-generated`, `aire-anx-v[N]`, `severity:<low|medium|high|critical>`.
- **Severity field**: if the Bug type exposes a Severity field (`getJiraIssueTypeMetaWithFields`), set the
  option matching the answer; when its options do not map one-to-one to Low/Medium/High/Critical, show
  them and let the tester pick.
- **Sprint (Iteration #)**: if the Bug type exposes the Sprint field, resolve the sprint's ID — search
  `project = <KEY> AND sprint = "<iteration>"` (`searchJiraIssuesUsingJql`) and read the ID from any
  result's Sprint field — and set it. If it cannot be resolved, keep it in the description only and say
  so in the draft.
- **Status**: the mapped `New` (`aire-workflow/common/status-model.md` B1). If the created bug lands in
  a different initial status, move it per `aire-workflow/common/tracker-sync.md` Section 4.

**ADO**:
- `az boards work-item create --org "<org>" --project "<project>" --type "Bug" --title "<Title>"
  --description "<body as HTML>" --iteration "<iteration path>" --fields
  "Microsoft.VSTS.TCM.ReproSteps=<body as HTML>" "Microsoft.VSTS.Common.Severity=<1 - Critical|2 - High|3 - Medium|4 - Low>"
  "System.Tags=ai-generated; aire-anx-v[N]; bug; severity:<low|medium|high|critical>"`.
- **Iteration path**: resolve the answer against `az boards iteration project list --org "<org>"
  --project "<project>" --depth 5 -o json` (match the node name or its trailing number). More than one
  match, or none → show the candidates and let the tester pick.
- **Status**: `New` — state **and the `New` column** (`New=New/New`,
  `aire-workflow/common/status-model.md` Section 5: the column has the same name as the status). Azure
  DevOps sets only the initial state on create and drops the card in that state's first column, which
  can be another name (`To Do`), so 🔴 **right after creating, always set the `New` column** with the
  move in `aire-workflow/common/tracker-sync.md` Section 4 (state and column together), then read the
  bug back the full way — **the board column first, then the state** ("Reading a status live"), never
  `System.State` alone — and confirm the column is `New`. Before creating: a Status Map with no
  `- ADO Board:` line for `Bug`, or a Bug `New` entry whose column is not named `New` → run the board
  check first (status-model Section 5). The draft shows the column and board the bug will land in
  (`Status: New — column "New" on board "<board>"`).

**GITHUB**:
- `gh issue create --repo <org>/<repo> --title "<Title>" --body-file <body file> --label "bug" --label
  "ai-generated" --label "aire-anx-v[N]" --label
  "severity:<low|medium|high|critical>" --label "iteration:<iteration>" --label "status:new"` (create any
  missing label first, matching by exact name per `aire-workflow/common/tracker-sync.md` Sections 4 and 9).
- A linked story is referenced in the body as `Related story: #<n>` — GitHub cross-links it.

**LOCAL**:
- No external issue. Mint a local ID `BUG-LOCAL-N` (next unused N found by scanning
  `runtime-artifacts/aire-state.md`) and record the full description body as a new entry in the local
  Story Tracker with `Status: New` (or a local defects doc if the project keeps one) — the local file IS
  the ticket. Attachments are recorded by path or link; nothing is copied. The record is written on the
  docs branch as a docs-branch writer (`aire-workflow/common/parallel-work-state.md` Section 6) —
  through `.aire-docs/`, opened for the write and closed after (`branching-strategy.md` Section 4
  item 5).

**Linked story → Bug fixing** (only when a Linked story was given): when its live status is
`In Testing` or `Ready for Testing`, the story moves to `Bug fixing` automatically once the defect is
created (`aire-workflow/common/status-model.md` S7, Phase 4 step 2a) — show it in the draft, never ask
it as a separate question. Already `Bug fixing` → nothing to do. Any other status (`ToDo`,
`In Progress`, `Closed`) → leave it and say so in the draft; the bug is still raised and linked.

**Show the full drafted ticket to the tester**: project, type, title, the description body, labels/tags,
severity and iteration as they will be set, the status (`New`), the attachments and how each will be
added (uploaded, or listed for the tester to attach by hand — see Phase 4 step 3), the story link and
any planned move of the linked story. Do not create anything yet.

---

## Phase 3: Confirm Before Creating (REQUIRED — do not skip)

Ask explicitly: **"Create this defect in [Jira project / ADO project / GitHub repo] <KEY> with the
details above — yes/no?"** (for LOCAL: **"Record this defect locally as <BUG-LOCAL-N> — yes/no?"**)
Do not proceed without an explicit yes. If the tester wants edits, revise and re-confirm.

The yes also covers the linked story's move to `Bug fixing` shown in the draft — it is never asked
separately.

---

## Phase 4: Create the Defect (only after confirmation)

1. **Create the issue** per the Phase 2 plan (JIRA: `createJiraIssue` with fields set via their IDs from
   `getJiraIssueTypeMetaWithFields`; ADO: `az boards work-item create`; GITHUB: `gh issue create`; LOCAL:
   write the entry). **Verify** it was created (non-LOCAL) and capture the real **issue key/number/ID** —
   or the minted `BUG-LOCAL-N` for LOCAL.
2. **Link the story** (when given):
   - **JIRA**: `createIssueLink` with the `Relates` link type (confirm the exact name with
     `getIssueLinkTypes`), between the new bug and the story.
   - **ADO**: `az boards work-item relation add --org "<org>" --id <bug-id> --relation-type "Related"
     --target-id <story-id>`.
   - **GITHUB**: already in the body (`Related story: #<n>`).
   - **LOCAL**: already in the entry.
   Read the bug back and confirm the link is present.
2a. **Move the linked story to Bug fixing (AUTOMATIC — no question)**, when Phase 2 planned it: apply
   the move per `aire-workflow/common/tracker-sync.md` Section 4 (LOCAL: the Story Tracker `Status`
   cell), verify it landed, and update the story's Story Tracker row with a new `Recorded` (both sides,
   never one). Add a comment on the story naming the bug (`Moved to Bug fixing — defect <bug link>
   raised.`) and announce it: ` Story PROJ-102 — In Testing → Bug fixing (verified).` A rejected move →
   report it honestly; the defect stays raised and linked.
3. **Attach the files** (each local file; links are already in the Evidence section):
   - **JIRA** — the Atlassian MCP has no attachment upload. When `JIRA_EMAIL` and `JIRA_API_TOKEN` are
     set: `curl -s -u "$JIRA_EMAIL:$JIRA_API_TOKEN" -H "X-Atlassian-Token: no-check" -F "file=@<path>"
     "<site-base-url>/rest/api/3/issue/<KEY>/attachments"`.
   - **ADO** — when `AZURE_DEVOPS_EXT_PAT` is set (Work Items Read & write): upload with
     `curl -s -u ":$AZURE_DEVOPS_EXT_PAT" -H "Content-Type: application/octet-stream" --data-binary
     "@<path>" "<org>/<project>/_apis/wit/attachments?fileName=<name>&api-version=7.1"`, then attach the
     returned `url` to the bug: `curl -s -u ":$AZURE_DEVOPS_EXT_PAT" -X PATCH -H "Content-Type:
     application/json-patch+json" --data '[{"op":"add","path":"/relations/-","value":{"rel":"AttachedFile","url":"<url>"}}]'
     "<org>/<project>/_apis/wit/workitems/<bug-id>?api-version=7.1"`.
   - **GITHUB** — the API cannot upload files to an issue.
   - **LOCAL** — paths are recorded in the entry.
   🔴 Never print a token. Verify each upload by reading the issue's attachments back. **A file that
   could not be uploaded** (GitHub, no token set, or an upload error) does not block the defect: list it
   in the Phase 4 report as `attach by hand: <file>` with the issue link, so the tester can drag it onto
   the issue.
4. **Build the issue URL**: `<site-base-url>/browse/<ISSUE-KEY>` for JIRA (site base URL from
   `getAccessibleAtlassianResources`), the work-item/issue URL directly for ADO/GITHUB. LOCAL has no URL —
   use the local ID.
5. **No audit entry.** This skill writes nothing to `runtime-artifacts/audit.md` or to any story's
   audit fragment — the tracker issue, its comments and the report back (step 7) are the record.
6. **Docs-branch commit** — only when this run changed `aire-state.md` (a LOCAL record, or the linked
   story's Story Tracker row): make the change in `.aire-docs/` on the cycle's docs branch
   (`aire-workflow/common/branching-strategy.md` Section 4 item 1), commit and push it —
   `git pull --rebase` immediately before editing, push immediately after
   (`aire-workflow/common/parallel-work-state.md` Section 6), with the `AIRE-Version: [N]` trailer.
6a. **🔴 Remove `.aire-docs/` once the bug is raised** — the last repository action of every run that
   has the worktree in the clone, whether this run opened it or found it open, and also when the run
   stops early. Follow `aire-workflow/common/branching-strategy.md` Section 4 item 6 exactly: commit and
   push this run's change first (step 6), then remove the worktree, prune, and confirm `.aire-docs/` is
   gone (`git worktree list`, `test ! -e .aire-docs`). Uncommitted files that are not this run's are
   named in the report (this skill writes no audit) before item 6's forced removal.
   **Exception**: when `ve-list-work` invoked this skill (its Step 6), leave `.aire-docs/` for
   `ve-list-work`, which commits its own rows and removes the worktree at the end of its run.
7. **Report back** the created **defect ID as a clickable link** (or the local ID for LOCAL), its status
   (`New`), the iteration and story link as set, the linked story's status, and any `attach by hand`
   files.

---

## Execution Rules

1. **Never create a tracker issue without the Phase 3 confirmation** — non-negotiable gate (LOCAL: never
   record it without confirmation either).
2. **Only ask the Phase 1 fields** — Project, Title, Description, Steps to reproduce, Expected result,
   Actual result, Severity, Iteration #, Attachments, Linked story — never interview for anything else.
   Attachments and Linked story are optional.
3. **The project is always shown and confirmed** (field 1) — proposed from `## Tracker` when recorded,
   never silently assumed.
4. **Always tag `bug`, `ai-generated` and `aire-anx-v[N]` labels/tags** (JIRA/ADO/GITHUB)
   and set issueType to the project's bug/defect type. `[N]` is the framework version read live at
   runtime from the "AIRE Framework Version" line in the project's `CLAUDE.md` — never hardcode, never a
   placeholder. A pre-existing similar label (`AI Generated`, `ai_generated`, `bot`, etc.) is NOT a
   substitute for the exact `ai-generated` label. LOCAL records the version in the local entry's header
   instead.
5. **Always verify** creation, the `New` status, the story link, any move of the linked story and every
   upload (non-LOCAL); capture the real issue key/ID; never report a guessed key or an upload that did
   not land.
6. **A failed attachment never blocks the defect** — report it as `attach by hand`.
7. **Never write an audit entry** — not to `runtime-artifacts/audit.md`, not to a story fragment.
   **Always remove `.aire-docs/` after the bug is raised** (Phase 4 step 6a).
8. **Resolve `[MODEL NAME]`** to the actual session model and **`[N]`** to the framework version read
   live from `CLAUDE.md` — never leave either placeholder unresolved.
9. **The only status moves this skill makes** are the new bug's `New` and the automatic move of the
   linked story to `Bug fixing` once the defect is approved (`aire-workflow/common/status-model.md` B1,
   S7).
