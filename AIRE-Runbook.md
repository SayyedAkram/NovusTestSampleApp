# HELIX AIRE EXAMPLE RUNBOOK

**Prepared by:** Helix AIRE v1 Team
**Date:** 2026-10-26


---

## Why This Document Exists

Here's the question this document answers:

> *"A pod is handed an intent and a codebase. What should they actually do with AIRE v1?"*

This playbook shows you exactly what to do. It maps out who runs each step, what to type, which
questions you will be asked, which documents you approve, and what you have at the end, taking you
from a product intent to a reviewed, merged Epic and a complete archive of the cycle.

## Three Ways to Run AIRE

The **same AIRE framework** (same stages, same approval checkpoints, same artifacts) can be run in **three
ways**.

| | **Way 1 (Local)** | **Way 2 (Helix MCP)** | **Way 3 ( Helix Enterprise Studio Build)** |
|---|---|---|---|
| **You work in** | Claude Code (terminal, desktop app or IDE) inside your repository | Claude Code in your repository, with the **Helix MCP** connected | *(TBD)* |
| **Where the Epic comes from** | You create it (`/intent-intake`, `/intent-refinement`) or point to one in Jira, Azure DevOps or GitHub | **Fetched from your Helix ATLAS solution** when it exists there otherwise created with `/intent-intake` and `/intent-refinement` | *(TBD)* |
| **Existing-system description** | Reverse engineering runs locally (when no deep dive is in the repository) | **Deep dive fetched from ATLAS** when it exists there otherwise reverse engineering generates it | *(TBD)* |
| **Where it runs** | Your machine | Your machine | *(TBD)* |
| **Read** | **Way 1** (Phases 0–2, Steps 1–16) | **Way 2** (Steps 1–8) | *(TBD)* |


The cycle runs in three phases:

```
PHASE 0: Prepare          PHASE 1: Planning           PHASE 2: Implementation
--------------------      ----------------------      ------------------------------------------
Setup + Intent        --> Using AIRE              --> System design stages
(intent-intake,           Reverse engineering         architecture.md
 intent-refinement)       (when needed)(Local)        UI/UX mockups (optional)
                          Requirements                Test plans for every story
                          Stories                     dev-implement per story, PR review + merge,
                                                      stitch after every story merge
                          Dependency graph            Verification Engineer testing
                          Workflow planning           archive-epic
                          Application design          stitch-delta-local (Way 1) / stitch-delta (Way 2)
```

### Who's Who

| Role | What they do in AIRE |
|---|---|
| **Intent Architect** | Shapes the Epic/Bug/Enhancemnet, starts the workflow, answers the planning questions, approves requirements and the stories, closes the cycle |
| **Architect** | Answers the design questions and approves each design document and the test plans |
| **Developer** | Builds one story at a time with `dev-implement`, reviews and merges story pull requests with Verification Engineer |
| **Verification Engineer** | Owns and approves the test plans, tests each merged story and signs it off with `ve-list-work` |

The framework never merges a story, bug, enhancement or Epic pull request on anyone's behalf, every merge is a human decision.

---

# WAY 1 — Local (Claude Code in Your Repository)

---

## Phase 0 — Prepare

### What This Section Covers
What has to be in place before the first `Using AIRE`, and how to turn a raw idea into an Epic the
framework can build from.

---

### Step 1 — One-Time Setup

1. **Get the framework into your repository.** Ask an HELIX AIRE maintainer to add your repository to the
   subscriber registry. An installation pull request arrives carrying `CLAUDE.md`, `aire-workflow/`,
   `.claude/skills/`, the AIRE section of `.gitattributes` and `.aire-version`. **Review and merge it.**
   Later framework versions arrive the same way, as update pull requests.
2. **Install the prerequisites** (full instructions in the README's Prerequisites section of the HELIX AIRE repo):

   | Tool | 
   |---|
   | Claude Code (CLI, desktop app or IDE extension)  | 
   | GitHub CLI `gh` (repository on GitHub, or GitHub Issues tracker) | 
   | Atlassian MCP server |  
   | Azure CLI + `azure-devops` extension (repository on Azure Repos, or Azure DevOps tracker) | 


3. **Turn off Claude Code's built-in `code-review` skill.** AIRE has its own `code-review` workflow and the
   built-in one would intercept it. Add this to `~/.claude/settings.json` and restart Claude Code:

   ```json
   "skillOverrides": {
       "code-review": "off"
   }
   ```

---

### Step 2 — Capture the Idea (Optional)

**Who:** Intent Architect · **Type:** `/intent-intake`

Skip Steps 2 and 3 if your Epic already exists in your tracker.

1. **Type** `/intent-intake`. The skill asks whether you have a document to work from (a PRD, research
   notes, a Confluence page) or would rather explain in plain English.
2. **Answer the six baseline fields:** the outcome, how success is measured, the success signal, what is
   out of scope, the known constraints, and your confidence with the open unknowns.
3. **Confirm the draft.** The skill creates an Epic in Jira, Azure DevOps or GitHub, labelled
   `intent-intake`.

The skill first asks what to create: an **Epic**, an **Enhancement story** or a **Change request story**.
The two story types are created as stories, never as Epics, labelled `intent-intake` plus
`enhancement` or `change-request`. A change request story is linked to the Epic you name; an
enhancement story stands alone. Build an enhancement story with `ticket-implement <KEY>`; apply a
change request story with `epic-change-request <KEY>`. `/intent-refinement` refines either story type the same way as an Epic.

**What you get:** a baseline Epic 

---

### Step 3 — Refine the Epic (Optional)

**Who:** Intent Architect (with engineers) · **Type:** `/intent-refinement`

1. **Type** `/intent-refinement` and give the Epic created using `/intent-intake`.
2. The skill fetches the Epic, shows what is present and missing, and works through focused question
   batches: measurable success criteria with thresholds, scope and exclusions, constraints, the domain
   model, quality expectations and risks.
3. **Confirm.** The same Epic is updated and labelled `intake-refined`, and the skill tells you how to
   start AIRE.

**What you get:** an Epic that is detailed and verifiable — the primary input to everything that follows.

---

## Phase 1 — Planning

### What This Section Covers
The **WHAT and WHY**: how the framework starts, what it asks you, and how an Epic becomes approved
requirements, an approved story set in your tracker, a dependency graph, a workflow plan and when new
components are needed.

---

### Step 4 — Start the Workflow

**Who:** Intent Architect · **Type:** `Using AIRE, <epic reference>`

1. **Open Claude Code in the repository** and check out your **base branch** (for example, a
   development branch such as `develop`): the branch story pull requests merge into and whose CI/CD
   deploys to the DEV environment. AIRE records it as the base branch for the cycle.
2. **Type one of:** to provide the Intent

   ```
   Using AIRE, https://yoursite.atlassian.net/browse/PROJ-42                  # Jira
   Using AIRE, https://dev.azure.com/myorg/MyProject/_workitems/edit/4821     # Azure DevOps
   Using AIRE, https://github.com/my-org/my-repo/issues/42                    # GitHub
   Using AIRE, <a plain description of what to build>                         # Local only
   ```
   

3. **Work through Workspace Detection.** It always runs in this order:
   - **Welcome message**, stamped with the framework version.
   - **Resume check:** If `runtime-artifacts/aire-state.md` already exists, the workflow resumes where it
     stopped instead of starting over.
   - **Tracker question:** JIRA, ADO, GITHUB or LOCAL. Asked once per Cycle.
   - **Epic capture:** The Epic is recorded as the Parent Epic and copied into `spec/plans/epic-brief.md`.
   - **Project Type Detection:** New (greenfield) or existing (brownfield) codebase.
   - **Deep dive check** (for existing codebases).
   - **Base branch:** the branch you are on becomes your base branch (for example, a development
     branch). Story and bug pull requests merge into it. AIRE warns, without
     stopping, if it does not require two approvals on a pull request.
   - **Epic branch:** `epic/<EPIC-ID>-<title>` is cut from the base branch. It holds only the cycle's
     documents (`spec/`, `runtime-artifacts/`, `reports/`); code is built on story branches.
   - **Context question:** Answer each part with a path or `no`:

     ```
     1) Existing knowledge: notes on how the current system works.
        Place under spec/context-project/existing-knowledge/      (existing codebases only)
     2) New references: what to build (wireframes, mockups, API specs, diagrams).
        Place under spec/context-project/new-references/
        A Figma design can be given as its figma.com/design/... link instead.
     ```

     **If you give a Figma link in part 2**, the framework builds the screens exactly as the Figma
     frames show them: layout, spacing, sizes, colours, fonts, text, icons and images. It reads the
     frames through the Figma MCP, so Figma must be connected (see
     [README Prerequisite 7](README.md#7-figma-mcp-connection)). After building each screen, the
     framework checks it against its frame, element by element, and it fixes any difference before the
     code is committed. If a frame fails an accessibility check that only a visual change would fix
     (for example, low text contrast), the screen is still built as drawn, and the gap is reported
     in the pull request so the design can be fixed in Figma.

   **The deep dive check:**

   | What the framework finds | What happens |
   |---|---|
   | `spec/plans/atlas-deep-dive.md` already in the repository | Reused as it is. Reverse engineering is skipped. |
   | No deep dive in the repository | Reverse engineering runs locally by the framework. |


#### Understanding the Three Kinds of Interaction

Every AIRE interaction is one of three kinds. Here's how to handle each:

**Question files** — Every planning and design questions are written to a file under
`spec/spec-generation/` (for example `requirement-verification-questions.md`). Each question has lettered
options with an "Other" choice. Write your answer after the `[Answer]:` tag, save the file, and reply
`done` in the chat. If an answer is ambiguous, the framework asks a follow-up rather than guessing.

```
## Question 3
Where should session data live?

A) In-memory store
B) Relational database
C) Distributed cache
D) Other (please describe after [Answer]: tag below)

[Answer]: B
```

**Approval checkpoints** — every document that shapes the build waits for an explicit decision:

| Checkpoints | Your choices |
|---|---|
| Requirements, story set, Application Design | **Request Changes** or **Approve & Continue** |
| Functional, NFR, Infrastructure Design, UI/UX mockups, test plans | **Request Changes** or **Continue to Next Stage** |

Choose **Request Changes** and say what to change in the chat. The framework revises the document and
presents the checkpoint again. It never moves on without your explicit approval.

**Chat-only questions** — three questions are always asked in the chat, never in a file: the tracker,
whether to push the cycle's artifacts to ATLAS, and the context folders.


> **Sessions are disposable.** Every answer, approval and stage is recorded in
> `runtime-artifacts/aire-state.md` and `runtime-artifacts/audit.md`. Close the session, switch machines or
> hand over to a colleague, the next session picks up exactly where the last one stopped.

---

### Step 5 — Reverse Engineering (Existing Codebases Only, When Needed)

**Runs:** automatically, only when the deep dive check finds no deep dive
and no earlier reverse-engineering documents exist anywhere in the repository (including the ones
`stitch-delta-local` keeps current, Step 16)

1. The framework analyses the code and writes the business overview, architecture, code
   structure, APIs, component inventory, interaction diagrams, technology stack and dependencies
   in `spec/plans/`.
2. **Review and approve the result.** The workflow does not continue until you do.

**What you get:** a detailed description of the current system that every later stage builds the change against.


---

### Step 6 — Requirements Analysis

**Who:** Intent Architect · **Checkpoint:** Request Changes / Approve & Continue

1. The framework reads `epic-brief.md` (plus the existing-system documents on brownfield work) and picks a
   depth: **minimal** for a clear, simple request, **standard** for normal work, **comprehensive** for
   complex or high-risk work.
2. **Answer the questions** in `spec/spec-generation/requirement-verification-questions.md` and reply
   `done`. The file also asks whether to turn on the optional extensions (resiliency, property-based
   testing and UI/UX mockups). The Security Baseline is always on and is never asked.

   **The UI/UX mockups question** decides whether the design handoff (Step 10) includes a mockup
   review:

   | Your answer | What happens at Step 10 |
   |---|---|
   | **A) Yes, design mockups with Claude Design for review** | The framework designs every screen the stories touch with Claude Design's guidance, saves them as HTML mockups in `spec/plans/ui-ux/`, and reviews them with you |
   | **B) Yes, design it in Figma** | Paste your project's Figma file link after `[Answer]:`, or write `new`. The framework adds a new page for this cycle to that file (or, after asking you, creates a new file), designs every screen there and reviews it with you. Figma must be connected in Claude Code (`/mcp`) |
   | **C) No, designs already exist** | Place your designs in `spec/context-project/new-references/` (or paste a Figma link) and enter the path after `[Answer]:`. The framework uses them instead of producing mockups |
   | **D) No, skip this step** | No mockup stage. Choose this when the work has no user interface |

   If you already gave designs at the context question (Step 4), the question asks only whether to
   design the screens your designs do not cover, as HTML mockups or in Figma.
3. **Review `spec/plans/requirements.md`.** Every requirement has a permanent identifier such as `REQ-F-03`.
4. **Approve.** The planning documents are committed and pushed on the Epic branch. No pull request is
   raised.

**What you get:** the agreed definition of *what* to build — every story, test and review later traces
back to these identifiers.

> **This is the right place to freeze the right a misunderstanding.** A wrong requirement caught here costs one
> edit. Caught after stories are built, it costs an `epic-change-request` (Step 14).

---

### Step 7 — User Stories and the Dependency Graph

**Who:** Intent Architect · **Checkpoint:** Request Changes / Approve & Continue

1. **Answer the pod-size question** in `spec/spec-generation/team-size-question.md` (how many
   developers will build the stories), then **the story plan questions** in
   `spec/spec-generation/story-generation.md`, replying `done` after each.
2. **Review the story set.** `spec/plans/stories.md` and `spec/plans/personas.md` are written in one pass.
   Every story lists its acceptance criteria and the requirements it covers, and every requirement must
   be covered by at least one story.
3. **Approve the story set.** On **Approve & Continue**:
   - Each story is created in your tracker, set to **ToDo**, labelled with the AIRE
     version, linked to the Parent Epic, and its tracker ID is written back. For Local, nothing leaves the
     repository.
   - **Dependency Graph (automatic):** the framework works out which stories need which others first,
     writes `spec/plans/dependency-graph.yml`, and shows which stories can start now. Stories, personas
     and graph are committed and pushed together.
   - **Workflow Planning (automatic):** the framework decides which design stages this Epic needs and
     records why in `spec/plans/executions.md`.

**What you get:** an approved story set in your tracker and a graph that tells every developer which
stories they can pick up in parallel.


---

### Step 8 — Application Design (When Needed)

**Who:** Architect · **Checkpoint:** Request Changes / Approve & Continue

This stage runs only when Workflow Planning finds that new components or services are needed. Otherwise
it is skipped, and the skip is recorded.

1. **Answer the questions** in `spec/spec-generation/application-design-generation.md` and reply `done`.
2. **Review `spec/plans/application-design.md`:** the components, their methods, the services and how they
   depend on each other.
3. **Approve.** On **Approve & Continue** the workflow moves into the Implementation phase.

**What you get:** the component boundaries every later design stage and story builds within.

---

### End of Planning Checkpoint

At this point the Epic branch should hold:
- `spec/plans/epic-brief.md`, `requirements.md`, `stories.md`, `personas.md`, `dependency-graph.yml`,
  `executions.md`, and `application-design.md` if that stage ran
- `atlas-deep-dive.md` (or the local reverse-engineering documents) on existing codebases

Your tracker should hold every story at **ToDo**, linked to the Parent Epic.

---

## Phase 2 — Implementation

### What This Section Covers
The **HOW**, in three parts:
- **Design (Steps 9–10):** the system-level design, the architecture document, and every story's
  test plan.
- **Build (Steps 11–14):** how developers build stories one at a time, how pull requests are reviewed and
  fixed, how the Verification Engineer signs each story off, and what to do when a change arrives mid-Epic.
- **Close (Steps 15–16):** how to raise the Epic pull request, archive the cycle and refresh the
  local reverse-engineering documents.

---

### Step 9 — System-Level Design Stages

**Who:** Architect · **Checkpoint:** one per stage

These stages run once for the whole system, and only the ones Workflow Planning selected. Each asks its
own questions in a file, writes its document, and waits for your decision. No code is written here.

| Stage | Runs when | Document | Checkpoint |
|---|---|---|---|
| Functional Design | New data models or complex business rules | `functional-design.md` | Request Changes / Continue to Next Stage |
| NFR Requirements | Performance, security or scalability targets, or a stack choice | `nfr.md` | Request Changes / Continue to Next Stage |
| NFR Design | NFR Requirements ran | `nfr.md` | Request Changes / Continue to Next Stage |
| Infrastructure Design | Environments, hosting or cloud resources change | `infrastructure-design.md` | Request Changes / Continue to Next Stage |

On existing codebases, the existing-system architecture is the starting point and each document records the change
from it.

---

### Step 10 — The Design Handoff Checkpoint

**Who:** Architect  · **Checkpoint:** Approval for package versions, and for all test plans

This step runs once for the whole Epic, in this order:

1. **`spec/plans/package-dependencies.md`** — every package and runtime the code will use, at the latest stable version looked up live from its registry. Existing packages keep their installed version, with the latest shown beside it. **Approve the versions** or choose Request Changes. Code generation in every flow installs only these versions; a package it needs that was missed is added at its latest stable version and named in the pull request.
2. **`spec/plans/architecture.md`** — assembled from the approved design documents and the existing-system documents. It always contains a System Context and a Component Architecture diagram.
   Right after it, **`spec/plans/judge-rubrics.md`**: the architecture rubric derived from `architecture.md` (the J1 judge) and the security rubric from the OWASP Top 10 2025 (the J2 judge).
3. **UI/UX mockups** (Optional). See
   [The UI/UX Mockups Stage](#the-uiux-mockups-stage) below.
4. **Test plans for every story**, before any code exists:
   - `test-plans/<EPIC-ID>-<title>/<TICKET-ID>-<title>/`.
   - A coverage check: every acceptance criterion has at least one test case.
   - When mockups were approved, the test steps use the same screen names, labels and messages.

   **Review the whole set with Verification Engineer** and choose Request Changes or Continue to Next Stage.
5. **Commit and push** the design documents on the Epic branch. The test plans go to the development
   branch instead, in their own `[TEST]` pull request that carries only them; review and merge it like
   any other pull request. Later test plan changes in the Epic go the same way.
6. **Development Handoff.** The framework reports how many stories exist, which can start now and which
   design stages ran.

#### The UI/UX Mockups Stage

**Who:** The Intent Architect · **Checkpoint:** Request Changes / Continue to Next Stage

This stage runs only if you opted in at Requirements Analysis. It skips itself, when no
story changes the user interface.

1. **Answer the design questions,** if any. The framework reads the requirements, the stories, the
   design documents and, on existing codebases, the current interface first. It then writes
   `spec/spec-generation/ui-ux-design-questions.md` with only the points still open. These can include:
   visual basis, supported screen sizes, accessibility level, information density, navigation, feedback
   style, loading style, and brand colour and tone. Answer them and reply `done`. If nothing is open, no
   file is written.
2. **The framework builds the mockups** in `spec/plans/ui-ux/`: an `index.html` that links every
   screen, and one self-contained HTML file per screen covering its default, empty, loading, error and
   success states. It designs them with Claude Design's own design guidance and your Claude Design
   systems. The mockups stay local. On a new product with no brand to follow,
   it may first show the first screen in two or three directions and ask which one to build in.
3. **Review the mockups.** The framework opens `index.html` in your browser and summarises the screens in
   `spec/plans/ui-ux-design.md`.
   - **Request Changes:** describe what to change in the chat. The framework updates the screens, opens
     them again and presents the checkpoint again. Repeat as often as needed.
   - **Continue to Next Stage:** the mockups are approved and recorded as the design reference for
     every story they cover.

**If you chose Figma**, steps 2 and 3 happen in Figma instead:
- The framework checks that Figma is connected. If it is not, it stops, shows the setup steps (the
  same as the README's "Figma MCP connection" prerequisite), and lets you connect it or switch this
  cycle to HTML mockups.
- It adds a page named after the cycle (for example `PROJ-12 — Customer Portal`) to your Figma file.
  If you wrote `new`, it first asks before creating a new file in your Figma account. It never changes
  any other page.
- It uses your team's Figma library when there is one. Otherwise it creates the colour tokens as
  Figma variables and builds reusable components. Every screen, state and supported screen size gets
  its own frame.
- You review the page in Figma. Ask for changes in the chat, or edit the page yourself and say so.
  On approval, the Figma page is the design: `dev-implement` reads the frames from Figma when it
  builds each story, so Figma must be connected in the developer's session too.

**What you get:** an approved picture of every screen before any code is written. `dev-implement`
builds each story's interface from it and applies the same accessibility, responsive and token
standards to the real code.

---

### End of Design Checkpoint

At this point the Epic branch should also hold:
- The design documents that ran, `package-dependencies.md`, `architecture.md` and `judge-rubrics.md`
- `spec/plans/ui-ux-design.md` and the approved mockups in `spec/plans/ui-ux/` (in Figma mode, the
  screen inventory links to the cycle's Figma page instead), if you opted in to UI/UX mockups

The `[TEST]` pull request into the base branch (for example, a development branch) holds one test plan folder per story.

---

### Step 11 — Build a Story with `dev-implement`

**Who:** Developer · **Type:** `dev-implement`

1. **Developer gets the latest from origin** (`git fetch origin`). There is no need to check out the
   Epic branch: each run commits the story's state, audit and evidence to it while the code goes on
   the story branch.

2. **Type** `dev-implement` exactly as shown, then name the story — its tracker key (`PROJ-102`) or its
   number (`1.2`).
3. **The run proceeds on its own:**

   | Stage | What happens |
   |---|---|
   | Doability check | Every prerequisite story's pull request must be merged into the base branch. If not, the run stops and names what is outstanding — get it approved and merged, then type `dev-implement` again |
   | Tracker | The story moves to In Progress on both trackers and is assigned to you. The first story also moves the Epic to In Progress |
   | Story branch | `story/N.M-<title>` is cut from the base branch |
   | Baseline | The full test suite and the static evals run *before* any code, so old failures and findings are never blamed on this story |
   | Plan | Written to `spec/spec-generation/story-N.M-code-generation.md`.|
   | Code | Application code into `src/` (or the Code Root), unit tests into `tests/unit/`, API contract tests into `tests/api/` |
   | Tests | Unit tests with at least 90 percent coverage of the changed lines → API contract tests for every endpoint the story adds or changes (not applicable when it touches none) → test placement → the full test suite, compared with the baseline |
   | Static evals | Lint, type check, security analysis, dependency vulnerabilities, secrets in the diff, complexity and licences, run as terminal commands with the project's own tools. New findings in changed files are fixed, never suppressed |
   | Judge score checkpoint | The J1 and J2 judge scores (0.85 minimum): J1 architecture against the rubric from `architecture.md`, J2 security against the OWASP Top 10 2025 rubric. A score below the minimum is fixed at the cited lines and scored again |
   | Code review | Acceptance criteria and the 16-rule Security Baseline on the changed code. Findings are fixed and re-reviewed automatically |
   | Commit | Every evidence file must exist and agree with the scorecard (`eval.json` and `eval-summary.md` in `reports/eval-evidence/`), and the commit carries an `AIRE-Version` trailer |
   | Pull request | You are asked which branch the PR goes into (the base branch is the recommended option); a `[STORY]` pull request is raised into it with the test and review results in its description, then an automatic PR review. The story stays In Progress |

> **Parallel development.** Every developer in the pod can run `dev-implement` on a different story at
> the same time, following the dependency graph's suggested lanes. Stories that can run in parallel
> never change the same file, so their pull requests cannot conflict; if a story's real changes would
> overlap an in-flight story, `dev-implement` stops before the commit and says which PR to merge first.

---

### Step 12 — Review and Merge the Story Pull Request

**Who:** Developer and reviewers

1. **Read the pull request:** the test and review results in the description, and the automatic PR
   review comment.
2. **If changes are needed,** leave review comments, then the developer types `pr-fix <PR-NUMBER>`:
   - It reads every unresolved comment and sorts each into issue.
   - It merges the latest base branch into the story branch, makes the fix,
     re-runs every `dev-implement` check, pushes to the **same** pull request and replies to each comment.
   - It asks a question only when a comment would change an approved acceptance criterion or two
     reviewers disagree.
3. **Approve and merge the pull request manually.** A story that depends on this one can start only after this merge.
4. **After CI/CD deploys it to the DEV environment,** the developer moves the story to **Ready for Testing** on the
   board. AIRE never makes this move.
5. **Stitch the story.** After the merge, pull the base branch and type `/stitch-delta-local`
   (Way 1) or `/stitch-delta` (Way 2, with ATLAS); `dev-implement`'s closing message names the right
   one. It refreshes the existing-system documents against the merged code, so the next Epic, or one
   running in parallel, never designs against code they are missing. `/stitch-delta` only updates the
   ATLAS deep dive (no pull request); `/stitch-delta-local` raises a `[STITCH]` pull request to merge
   manually. Skip it for a new project's first cycle. The same applies to the `[STORY]` pull requests
   from `epic-enhancement` and `epic-bugfix` (Step 14).

---

### Step 13 — The Verification Engineer Track

**Who:** Verification Engineer · **Works on:** starts from the base branch (for example, a development branch); decisions are recorded on the Epic branch

The statuses, and who moves each one, are defined in `aire-workflow/common/status-model.md`.

**After each story is deployed to the DEV environment and moved to Ready for Testing — test it:**
1. Type `/ve-list-work` and choose **A** to list stories and bugs by their live status. It then asks
   whether to move any Ready for Testing story to **In Testing** — name the ones you are picking up.
2. **Move the story to In Testing** (step 1, or on the board) and execute its test plan in the DEV environment. The test plans are
   on the base branch, under `test-plans/<EPIC-ID>-<title>/`.
3. Type `/ve-list-work` and choose **B**, with one decision per item, for example `1.1 approve, PROJ-103 reject`.
   - **Approve:** `ve-approved` label, story moves to **Closed**.
   - **Reject:** `ve-rejected` label, story moves to **Bug fixing**, and `/raise-defect` opens with the
     story linked. The bug is created in **New**.
4. Use **C** to add or adjust a manual test case. It edits the files only — commit and push them yourself.

**Bugs:** the developer claims the bug (**Active**), fixes it with `epic-bugfix`, and after the merge
and the deploy to the DEV environment moves the bug to **Resolved** and the story back to **Ready for Testing** on the
board. Retest it, then record it with **B**: `approve` moves the bug to **Closed**; `reject` moves it
back to **Active** with a comment. If the developer believes it is not a bug, they move it to
**In-Revision** with a comment; with **B** you `approve` (not a bug — it closes) or `reject` (it is a
bug — they move it back to Active). When the bug you close is the story's last open bug, the same
**B** moves the story to **Closed** too.

When every story is Closed, `ve-list-work` offers to move the Parent Epic to Closed.

---

### Step 14 — Handle Changes While the Epic Is Open

**Who:** Developer or Intent Architect

Changes that arrive mid Epic are delivered inside the Epic — specs on the Epic branch, code as a
`[STORY]` pull request into the base branch — never as a separate cycle.
Pick the workflow by what changed:

| Situation | Type | What you approve |
|---|---|---|
| Eg: "Make button yellow" - small enhancement | `epic-enhancement <TICKET-ID or description>` | One document, `spec/plans/change-story-N.M.md` |
| "X is broken" — a defect in work this Epic built | `epic-bugfix <TICKET-ID or description>` | One document, `spec/plans/bugfix-story-N.M.md` |
| "We agreed X, now we agree Y" — the requirement itself changed | `epic-change-request <TICKET-ID>` | One staged change request files |

- `epic-enhancement` and `epic-bugfix` build the change and raise a `[STORY]` pull request. Review, merge
  and stitch it as in Step 12.
- `epic-change-request` writes no code: it versions the requirement (`REQ-F-03@v2`), amends the affected
  specs and test plans, and creates new stories if required.

---

### End of Build Checkpoint

Before closing the cycle, confirm:
- Every story pull request is **merged** into the base branch, and stitched (Step 12).
- Every story, and every bug raised against the Epic, is **Closed** by the Verification Engineer.

---

### Step 15 — Raise the Epic Pull Request and Archive

**Who:** Intent Architect · **Type:** `/archive-epic` (on the Epic branch)

1. **Type** `/archive-epic` once every story is Closed. It checks that, then:
   - Writes the cycle's delta to `spec/plans/delta/<EPIC-ID>-<name>/`.
   - Copies `spec/`, `reports/` and `runtime-artifacts/` into
     `aire-archives/epics/<EPIC-ID>-<name>/` and verifies the copy.
   - Removes the live `spec/`, `reports/` and `runtime-artifacts/`. The test plans are not archived:
     they stay on the base branch. Before archiving, it checks that every story's test plan
     has merged there and that no `[TEST]` pull request of the Epic is still open.
   - Commits and pushes, then raises the `[EPIC]` pull request into the base branch. It
     carries only the archive — the code already merged story by story.
   - If you archive anyway while a story's pull request is not merged into the base branch,
     that story is recorded as "Not on Base Branch" in the delta and the archive manifest, and the
     stitch names it in its report.
2. **Review and merge the Epic pull request manually.**

**What you get:** a complete, self-contained record of the cycle in `aire-archives/` on the development
branch.

---

### Step 16 — Refresh the Local Reverse-Engineering Documents with `stitch-delta-local`

**Who:** Intent Architect · **Type:** `/stitch-delta-local` (on the base branch, after the merge)

Run this when the cycle worked on an existing codebase and its reverse-engineering documents were
generated locally (Step 5). Skip it for a new project for the first cycle.

You already ran it after every story merge (Step 12). Run it once more to close the cycle:

1. **Pull the base branch** after the Epic pull request has merged.
2. **Type** `/stitch-delta-local`. It finds every archived delta not yet stitched, and any story merged
   since the last stitch, and refreshes the local reverse-engineering documents against the merged
   code, in `aire-archives/local-re/spec/plans/`.
3. It raises a `[STITCH]` pull request. **Merge it manually.**

**What you get:** reverse-engineering documents that describe the system as it is after this cycle. The
next cycle copies them into `spec/plans/` at the start and skips reverse engineering.

> **Don't skip this.** Without it, the next cycle runs reverse engineering again from scratch.

---

### End of Cycle Checkpoint

- The `[EPIC]` pull request is merged.
- `aire-archives/epics/<EPIC-ID>-<name>/` holds the cycle record.
- On an existing codebase, the `[STITCH]` pull request is merged and `aire-archives/local-re/spec/plans/`
  describes the system as it is after this cycle.

---

# WAY 2 — MCP (Helix MCP)

You drive AIRE in **Claude Code**, exactly as in Way 1, but with the **Helix MCP connected**. Claude Code
can then reach your **Helix ATLAS solution** and fetch what already exists there: the **Epic** (the
intent) and the project **deep dive** document. Each one is fetched **only if it exists**.

### What Is Different from Way 1

| | **Way 1 — Local** | **Way 2 — MCP** |
|---|---|---|
| **Epic** | Created with `/intent-intake` and `/intent-refinement`, or read from a tracker link | **Fetched from ATLAS** when it exists there. If it does not, create it with `/intent-intake` and `/intent-refinement` |
| **Existing-system deep dive** | Never fetched. Reverse engineering writes it locally (Step 5), and `stitch-delta-local` keeps it current (Step 16) | **Fetched from ATLAS** when it exists there. If it does not, reverse engineering generates it locally |
| **Everything after that** | Steps 6–15 | **Identical: Steps 6–15 of Way 1** |
| **Closing the cycle** | Step 15, then Step 16 (**refresh the local documents**) | Way 1 Step 15, then Way 2 Step 8 (**refresh ATLAS**) |

### The Three Situations

What the run does depends on what your ATLAS solution already holds. The framework checks the **Epic** and
the **deep dive** independently.

| | **Epic on ATLAS** | **Deep dive on ATLAS** | Intent Intake and Refinement | Reverse Engineering |
|---|---|---|---|---|
| **Situation A** | Yes | Yes | **Skipped** (Epic is fetched) | **Skipped** (deep dive is fetched) |
| **Situation B** | **No** | Yes, or No | **Run them** (Steps 2–3 of Way 1) to create the Epic | **Skipped** if the deep dive is fetched, **runs** if it is not |
| **Situation C** | Yes | **No** | **Skipped** (Epic is fetched) | **Runs** and generates the deep dive |

---

### Step 1 — One-Time Setup

**Who:** The whole Pod

1. **Complete the Way 1 setup (Step 1)**: the framework in your repository, Claude Code, `gh`
   and the other prerequisites.
2. **Connect the Helix MCP in Claude Code:** Claude Code must be able to reach Helix. If it is not
   connected, nothing can be fetched and the run stops at the Helix checkpoint (Step 3).

---

### Step 2 — Create the Epic When It Is Not on ATLAS (Situation B Only)

**Who:** Intent Architect · **Type:** `/intent-intake`, then `/intent-refinement`

**Skip this step** when the Epic already exists on ATLAS (Situations A and C).

1. **Run `/intent-intake`** and then **`/intent-refinement`**, exactly as in Way 1 (Steps 2 and 3). They create
   and refine the Epic in your tracker.
2. **Keep the Epic reference** (for example its Jira link). You use it to start the workflow in Step 3.

---

### Step 3 — Start the Workflow

**Who:** Intent Architect · **Open Claude Code in the repository** and check out the team's development
branch (for example `develop`), as in Way 1, Step 4.

**Type the keyword that matches your situation:**

```
Using AIRE, implement the epic from Helix                       # Situations A and C: the Epic is on ATLAS
Using AIRE, https://yoursite.atlassian.net/browse/PROJ-42       # Situation B: the Epic you created in Step 2
```

**Work through Workspace Detection.** The order is the same as Way 1, Step 4, with these differences:
- **Tracker question:** JIRA, ADO, GITHUB or LOCAL, asked once, as in Way 1.
- **Epic capture:** in Situations A and C the Epic comes **from ATLAS through the Helix MCP**, not from a
  tracker fetch. It is copied verbatim into `spec/plans/epic-brief.md`, with its source recorded. In
  Situation B it is read from the tracker link, as in Way 1.
- **Project Type Detection:** existing codebase (brownfield), so the existing-system check follows.
- **Helix gate (below):** the deep dive is looked up on ATLAS in every situation, and the Epic as well in
  Situations A and C.
- **Epic branch and context question:** as in Way 1, Step 4.

#### The Helix Checkpoint

**Runs:** automatically during Workspace Detection

| What the framework finds | What happens |
|---|---|
| `spec/plans/atlas-deep-dive.md` already in the repository | Reused as it is. ATLAS is not asked for the deep dive again. Reverse engineering is skipped |
| The deep dive is on ATLAS | Fetched **verbatim** into `spec/plans/atlas-deep-dive.md`. Reverse engineering is skipped |
| The Epic is on ATLAS (Situations A and C) | Fetched **verbatim** into `spec/plans/epic-brief.md`. Intent Intake and Refinement are not used |
| The deep dive is **not** on ATLAS, or Helix MCP is not connected | The workflow **stops** at a checkpoint with options **A** and **B**. **A)** connect Helix MCP, or create the deep dive on ATLAS, and run again. **B)** continue without it: the framework generates the existing-system documents locally, marked *"Existing-system context derived locally"*. This is **Reverse Engineering (Step 5)** |
| The Epic is **not** on ATLAS, and you started with `implement the epic from Helix` | The Epic cannot be fetched. Create it first with `/intent-intake` and `/intent-refinement`, then start again with its reference |


---

### Step 4 — Push the Specs Back to ATLAS (Optional)

**Who:** Intent Architect · **You answer:** `yes` or `no`

The fetch works in both directions. Right after the Epic branch is created, before reverse engineering
and requirements, the framework **asks whether you want to push the specs to ATLAS**, *"Do you want to
push the specs to ATLAS?"*, and it never pushes without your answer.

| Your answer | What happens |
|---|---|
| **Yes** | The framework pushes the specs to your Helix ATLAS solution **through the Helix MCP**. They are then available on ATLAS along with other solution documents |
| **No** | Nothing is sent. The specs stay in the repository only, and the cycle continues unchanged |

- The push goes through the same **Helix MCP** you connected in Step 1. If it is not connected, the push
  cannot happen.
- Answering **no** never stops the cycle. You can still refresh the ATLAS deep dive at the end with
  `/stitch-delta` (Step 8).
- Every question and your answer are recorded in `runtime-artifacts/audit.md`, like every other decision.

---

### Step 5 — Reverse Engineering (Only When the Deep Dive Is Not on ATLAS)

**Runs:** automatically

The framework analyses the code, writes the business overview, architecture, code
structure, APIs, component inventory, technology stack and dependencies into `spec/plans/`, and waits for
your approval. The generated documents are the deep dive for this cycle. When the deep dive **was** fetched
from ATLAS, this step is skipped and the skip is logged.

---

### Step 6 — The Normal AIRE Flow Continues

From here **the AIRE framework works exactly as in Way 1**, whichever situation you were in. Nothing about
the stages, questions or gates changes.

| Stage | Follow |
|---|---|
| Requirements Analysis, using `epic-brief.md` and the deep dive | Way 1, **Step 6** |
| User Stories and the Dependency Graph | Way 1, **Step 7** |
| Application Design (when needed) | Way 1, **Step 8** |
| System-level design stages | Way 1, **Step 9** |
| Design handoff checkpoint (architecture.md, UI/UX mockups when opted in, test plans) | Way 1, **Step 10** |
| Build each story with `dev-implement` | Way 1, **Step 11** |
| Review and merge story pull requests | Way 1, **Step 12** |
| Verification Engineer testing (Closed or Bug fixing) | Way 1, **Step 13** |
| Changes while the Epic is open | Way 1, **Step 14** |
| Raise the Epic pull request and archive | Way 1, **Step 15** |

On the design documents, the deep dive (fetched or generated) is the starting point and each document
records the change from it.

---

### Step 7 — Check the Epic Branch Before Moving On

At the end of planning, the Epic branch should hold the Way 1 planning files, plus:

| File | Situation A | Situation B | Situation C |
|---|---|---|---|
| `spec/plans/epic-brief.md` | As **fetched from ATLAS** | From the Epic you created in Step 2 | As **fetched from ATLAS**, with its provenance block |
| `spec/plans/atlas-deep-dive.md` | As **fetched from ATLAS** | Fetched from ATLAS if it exists, otherwise the locally generated reverse-engineering documents | The locally generated reverse-engineering documents |

---

### Step 8 — Refresh ATLAS with `stitch-delta`

**Who:** Intent Architect · **Type:** `/stitch-delta` (on the base branch, after the merge)

You already ran it after every story merge (Way 1 Step 12): each of those runs refreshed **the whole**
ATLAS deep dive and moved its "Synced to" line, with no pull request. Run it once more to close the
cycle:

1. **Pull the base branch** after the Epic pull request has merged.
2. **Type** `/stitch-delta`. It finds every archived delta not yet stitched, and any story merged since
   the last stitch, and refreshes **the whole** ATLAS deep dive against the merged code.
3. It appends one row to `aire-archives/stitch-ledger.md` and raises a `[STITCH]` pull request. **Merge it manually.**

**What you get:** ATLAS deep dive document describes the system as it is after this cycle. The next cycle reads its
existing-system truth from there. In Situation C this is also how the deep dive first reaches ATLAS.

> **Don't skip this.** Without it, the next cycle starts from an out-of-date description of the system.

---

### End of Cycle Checkpoint

- The `[EPIC]` and `[STITCH]` pull requests are merged.
- `aire-archives/epics/<EPIC-ID>-<name>/` holds the cycle record.
- The ATLAS deep dive describes the system as it is after this cycle.

---

# WAY 3 — Web (Helix Enterprise Studio Build) 

> **TBD.** 

---

# Common Questions (All Three Ways)

## Common Questions

**Q: Do I have to follow this exact order?**
A: Yes for the phases the framework enforces it. Code cannot start before the design handoff, a story
cannot start before its prerequisites merge, and a cycle cannot close before its archive.

**Q: Can the framework merge a pull request for me?**
A: No. Story, bug, enhancement, Epic and stitch pull requests are always merged by a person.

**Q: We don't use Jira, Azure DevOps or GitHub Issues. Can we still use AIRE?**
A: Yes. Choose **LOCAL** at the tracker question. The Story Tracker in `runtime-artifacts/aire-state.md`
becomes the record and nothing is sent to an external tracker. Pull requests still go through your repo host (GitHub or
Azure Repos, whichever hosts `origin`).

**Q: Do we have to produce UI mockups?**
A: No. The UI/UX mockups stage is optional and is offered at Requirements Analysis. If you already have
wireframes or designs, place them in `spec/context-project/new-references/` (or paste a Figma link) and
the framework builds from them.

**Q: An approved acceptance criterion turns out to be wrong. Can I just edit `stories.md`?**
A: No — `dev-implement` builds against the approved acceptance criteria and test plan. Use `epic-change-request` if the requirement changed, or
`epic-enhancement` if it's a small enhancement. Both amend the specs and test plans properly and keep the history.

---
