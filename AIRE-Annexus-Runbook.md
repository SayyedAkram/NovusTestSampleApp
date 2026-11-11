# AIRE ANNEXUS RUNBOOK

**Prepared by:** AIRE Annexus v1 Team
**Date:** 2026-11-06

---

## Why This Document Exists

> *"A pod is handed an intent and a codebase. What should they actually do with AIRE v1?"*

This runbook answers that question for every process AIRE supports. For each one it tells you:

- Who runs each step, and from which branch.
- Exactly what to type.
- Which questions you will be asked, and where you answer them.
- Which documents you approve, and what the framework does on its own.
- What you should have at the end of each step, and what to do when something stops.

The detailed flow diagrams for
every process are in [aire-workflow/aire-workflow-diagram.md](aire-workflow/aire-workflow-diagram.md).
Installation details are in the [README](README.md).

## Contents

- [Part 1: Reference Information](#part-1-reference-information)
- [Part 2: Epic Delivery Process](#part-2-epic-delivery-process)
- [Part 3: Bug-Fix Process](#part-3-bug-fix-process)
- [Part 4: Enhancement Process](#part-4-enhancement-process)
- [Part 5: Mid-Epic Changes](#part-5-mid-epic-changes)
- [Part 6: Verification Engineer Procedures](#part-6-verification-engineer-procedures)
- [Part 7: Rejected Pull Request Resolution](#part-7-rejected-pull-request-resolution)
- [Part 8: On-Demand Code Review and Remediation](#part-8-on-demand-code-review-and-remediation)
- [Part 9: Existing-System Documentation Maintenance](#part-9-existing-system-documentation-maintenance)
- [Part 10: AI-Origin Defect Detection](#part-10-ai-origin-defect-detection)
- [Part 11: Skills and Keywords Reference](#part-11-skills-and-keywords-reference)
- [Part 12: Troubleshooting](#part-12-troubleshooting)
- [Part 13: Quick Reference](#part-13-quick-reference)
- [Frequently Asked Questions](#frequently-asked-questions)

---

# Part 1: Reference Information

AIRE Annexus is a Agentic framework. It takes a business intent
through requirements, user stories, design, development and testing, and turns it into a fully
reviewed product. Each stage produces documents that the pod reviews and approves before the next
stage begins, and every decision is recorded in an audit trail kept in the project repository. Work
items are tracked in Azure DevOps Boards.

## 1.1 Roles and Responsibilities

| Role | Responsibilities |
|---|---|
| **Intent Architect** | Shapes the Epic, bug or enhancement, starts the workflow, answers the planning questions, approves the requirements and the stories, and closes the cycle |
| **Architect** | Answers the design questions and approves each design document, the package versions and the architecture |
| **Developer** | Builds one story at a time with `dev-implement`, addresses review comments with `pr-fix`, and reviews and merges pull requests together with the Verification Engineer |
| **Verification Engineer** | Owns and approves the test plans, tests each story in the DEV environment and records the outcome with `/ve-list-work` skill |


## 1.2 Work Item Statuses and Ownership

**Stories:**

| Status | Moved by | How |
|---|---|---|
| **ToDo** | AIRE v1, automatically | When the approved story set is pushed to Azure DevOps |
| **In Progress** | AIRE v1, automatically | When a developer picks the story with `dev-implement`. The story is also assigned to that developer |
| **Ready for Testing** | The Developer | Manually on the board after the pull request is merged manually |
| **In Testing** | The Verification Engineer | Manually On the board, or by naming the story when `/ve-list-work`skill Option A offers to move it |
| **Bug fixing** | The Verification Engineer | By rejecting the story in `/ve-list-work`skill Option B, or by raising a defect linked to the story with `/raise-defect` |
| **Closed** | The Verification Engineer | By approving the story in `/ve-list-work` skill Option B by approving the story|

**Bugs:**

| Status | Moved by | How |
|---|---|---|
| **New** | The Verification Engineer | Using `/raise-defect` skill it creates the bug in this status |
| **Active** | AIRE v1, automatically | When a developer starts the bug with `ticket-implement` or `epic-bugfix` |
| **In-Revision** | The Developer | Manually on the board when the bug cannot be reproduced or contradicts the approved requirements |
| **Resolved** | The Developer | Manually on the board after the bug fix PR is merged |
| **Closed** | The Verification Engineer | When the retest passes, or when the bug is agreed not to be a bug using `/ve-list-work` skill Option B |


> **Note:** The board must have a column for every status above, with the same name.


## 1.3 File Structure

| Location | Contents | 
|---|---|---|
| `src/` | All application code  | 
| `tests/unit/`, `tests/api/` | Unit tests and API contract tests| 
| `spec/plans/` | Every planning and design document, the deep dive, and the cycle's `delta/` at close | 
| `spec/spec-generation/` | Question files and generation plans | 
| `spec/context-project/` | Additional Documents or wireframes provided by the pod: `existing-knowledge/` and `new-references/` | 
| `test-plans/<cycle>/` | The manual test plans | 
| `reports/` | Evidence only: `unit-test-evidence/`, `api-contract-test-evidence/`, `eval-evidence/`, `reviews/`, `code-security-reviews/`, `ticket-summary/`, `pr-feedback/` | 
| `runtime-artifacts/` | `aire-state.md` (state), `audit.md` (audit trail) and `stories/<key>/` (one folder per story run) | 
| `aire-archives/` | One folder per closed cycle, the stitch ledger, and `local-re/` (the local existing-system documents) |


## 1.4 Process Selection

| Situation | Command |
|---|---|---|
| An idea with no Epic yet | `/intent-intake` skill, then `/intent-refinement` skill | 
| An Epic to build (new or existing codebase) | `using aire annexus implement <Epic link>` | 
| A bug ticket | `ticket-implement <TICKET-ID>`, answer **A** | 
| An enhancement ticket | `ticket-implement <TICKET-ID>`, answer **B** | 
| A small behaviour change while an Epic is open | `epic-enhancement <TICKET-ID or description>` | 
| A bug found in between an open Epic | `epic-bugfix <TICKET-ID or description>` | 
| To incorporate a major change mid-Epic cycle | `epic-change-request <TICKET-ID>` | 
| To fix comments on a open PR | `pr-fix <PR-NUMBER>` | 


---

# Part 2: Epic Delivery Process

The full path for a new piece of work, from idea to merged Epic, on a new (greenfield) or existing
(brownfield) codebase. The two differ only in Step 4 (existing-system truth). Everything else is the
same.


**Responsibilities:**

| Step | Owner |
|---|---|
| 1–2 Capture and refine the intent | Intent Architect |
| 3–11 Start the workflow, requirements, stories, planning | Intent Architect, with the pod |
| 11–13 Application Design, design stages, package versions, architecture | Architect, with the pod |
| 13 UI/UX mockups (when opted in) | Intent Architect, with the pod |
| 13 Test plans for every story | Verification Engineer |
| 14–17 Build each story, fix rejected pull requests, merge, stitch | Developer |
| 18 Test each story and record decisions | Verification Engineer |
| 20–22 Archive, merge the Epic pull request, final stitch | Intent Architect |

---

## Phase 0: Preparation

Skip Steps 1 and 2 if your Epic already exists in Azure DevOps Board.

### Step 1: Intent Capture 

**Who:** Intent Architect · **Branch:** any · **Type:** `/intent-intake`

1. Type `/intent-intake`. The skill first asks **what to create**:
   - an **Epic** (the normal case),
   - an **Enhancement story** (labelled `enhancement`, standalone, built later with
     `ticket-implement <TICKET-ID>`), or
   - a **Change request story** (labelled `change-request`, linked to a Epic, applied later
     with `epic-change-request <TICKET-ID>` command).
2. It asks whether you have a **document** to work from (a PRD, research notes, a Confluence page, a
   deck) or would rather **explain in plain English**.
3. Answer the **six baseline fields**: the outcome, how success is measured, the success signal, what is
   out of scope, the known constraints, and your confidence with the open unknowns.
4. **Confirm the draft.** The work item is created in Azure DevOps, labelled `intent-intake`.

### Step 2: Intent Refinement

**Who:** Intent Architect, with engineers · **Type:** `/intent-refinement`

1. Type `/intent-refinement`, say whether it is an Epic, an Enhancement story or a Change request
   story, and give its ID or link.
2. The skill fetches it, shows what is present and what is missing, and works through focused question
   batches covering measurable success criteria with thresholds, scope and exclusions, constraints, the domain
   model, quality expectations and risks.
3. **Confirm.** The same work item is updated and labelled `intake-refined`, and the skill tells you the
   keyword that starts the next step.

---

## Phase 1: Planning

### Step 3: Workflow Initiation

**Who:** Intent Architect, with the pod · **Branch:** your base branch

1. **Open Claude Code at the root of the repository.** Make sure the working tree is clean
   (`git status`), then check out and pull your **base branch**.

   ```bash
   git checkout <base branch>
   git pull
   ```

2. **Type one of:**

   ```
   using aire annexus implement https://dev.azure.com/myorg/MyProject/_workitems/edit/4800   # an Azure DevOps Epic
   using aire annexus implement 4800                                                         # an Epic ID (the project name is asked if it cannot be derived)
   ```

3. **Workspace Detection runs.** It always runs in this order. Most of it is automatic. What you see
   and answer is listed for each item.

   | # | What happens | What you see or answer |
   |---|---|---|
   | a | **Welcome message**, stamped with the framework version | Nothing to answer |
   | b | **Resume check.** If `runtime-artifacts/aire-state.md` exists, the workflow resumes instead of starting over | A "Welcome back" summary with the next step |
   | c | **Azure DevOps project.** The organization and project are taken from the Epic link, else from an Azure Repos `origin`. The board's columns are mapped to the statuses (Part 1.2) | Asked once in the chat only if they cannot be derived. Asked which team if the project has several |
   | d | **Epic capture.** The Epic is recorded as the Parent Epic and its content copied into `spec/plans/epic-brief.md` | If a different Epic is already recorded, you are asked which to keep. No Epic: nothing is asked now. Stories are linked later only if you give one |
   | e | **Code scan.** New (greenfield) or existing (brownfield) codebase. On brownfield, where the code lives is recorded as the Code Root | Nothing to answer |
   | f | **Existing-system truth** (brownfield, or a migration or integration) | See Step 4 |
   | g | **Base branch.** The branch you are on is recorded as the base branch | `Base Branch: develop — story and bug PRs merge here...` Say so now if that is wrong. A note appears if the branch does not require two approvals |
   | h | **Epic branch.** `epic/<EPIC-ID>-<title>` is cut from the base branch and recorded with the test plan folder `test-plans/<EPIC-ID>-<title>/` | Announced, never asked |
   | i | **ATLAS artifact question** (chat) | See Step 5 |
   | j | **Context question** (chat) | See Step 6 |

4. Workspace Detection ends with a completion message and moves on by itself: to reverse engineering
   (brownfield with nothing to reuse) or to Requirements Analysis.

### Step 4: Existing-System Documentation (Existing Codebases Only)

**Runs:** automatically during Workspace Detection, on an existing codebase, or when the Epic describes
a migration, re-platform, port, legacy rewrite or integration with an existing system. A greenfield
project with no existing system skips it silently.

AIRE never re-derives a description of the system that already exists and has been reviewed. It looks
in this order:

| # | What the framework finds | What happens |
|---|---|---|
| 1 | `aire-archives/local-re/spec/plans/` holds local documents kept current by `/stitch-delta-local` | Copied into `spec/plans/` and reused. Reverse engineering is skipped |
| 2 | `spec/plans/atlas-deep-dive.md` already in the repository | Reused as it is. ATLAS is not contacted. Reverse engineering is skipped |
| 3 | (Way 2) ATLAS holds a deep dive and the Helix MCP is connected | Copied verbatim into `spec/plans/atlas-deep-dive.md`, with its source recorded. Reverse engineering is skipped |
| 4 | None of the above | **The Helix connect checkpoint** (below) |

**The Helix connect checkpoint** stops the workflow with exactly two options:

```
 HELIX MCP REQUIRED — connect Atlas to continue
   ...
   A)  You connect Helix now, or you generate the deep dive document on Atlas yourself — AIRE stops
       here; re-run once it's connected/generated on the platform. (Recommended)
   B)  Proceed WITHOUT Atlas — AIRE generates reverse-engineering artifacts locally from the code
       in this workspace.

[Answer]:
```

- **Way 1 (local): answer `B`.** Reverse engineering then runs (below), and the cycle is recorded as
  working without ATLAS, so it closes with `/stitch-delta-local`.
- **Way 2: answer `A`**, connect Helix or create the deep dive on ATLAS, then type `using aire annexus implement <epic>` again.

**Reverse engineering** (after `B`):

1. The framework analyses every package and writes the business overview, architecture, code
   structure, API documentation, component inventory, interaction diagrams, technology stack,
   dependencies and code quality documents into `spec/plans/`. Each one carries a banner stating
   that it was derived locally without ATLAS.
2. **Review and approve** (Request Changes or Approve & Continue). The workflow waits for you.

**Outcome:** a description of the current system that every later stage builds the change
against. On brownfield, every design document records the change from it, never a fresh design.

### Step 5: ATLAS Artifact Synchronisation

**Who:** Intent Architect · **Answer:** `yes` or `no`, in the chat

Asked once per cycle, right after the Epic branch is created:

```
Push the artifacts this cycle creates (spec/, runtime-artifacts/, reports/ — never code) to Atlas
through the Helix MCP? (yes/no)
```

| Answer | What happens |
|---|---|
| **yes** | A team-visible folder named after the cycle (for example `4800-payment-portal`) is created on ATLAS, and before every commit the framework mirrors the documents, plans, state and evidence it wrote into it. Code, tests and `spec/context-project/` are never sent. A failed upload is retried at the next commit and never blocks the work |
| **no** | Everything stays in the repository only |

In Way 1, answer `no`. This question is about what AIRE **sends** to ATLAS. Step 4 is about what it
**reads** from ATLAS.

### Step 6: Context Documents

**Who:** Intent Architect · **Answer:** a path or `no` for each part, in the chat

Before answering, place any documents you want AIRE to read in the two folders it has just created:

```
spec/context-project/
  existing-knowledge/          notes on how the current system works (existing codebases only)
    Payments.Api/              one subfolder per module, named exactly after it
      interview.md
  new-references/              what to build
    wireframes/checkout-flow.png
    api-spec.yaml
```

```
1) Existing knowledge: notes on how the current system works.
   Place under spec/context-project/existing-knowledge/      (existing codebases only)
2) New references: what to build (wireframes, mockups, API specs, diagrams).
   Place under spec/context-project/new-references/
   A Figma design can be given as its figma.com/design/... link instead.
```

- Answer each part with the exact path (file or folder) or `no`. A `no` to one part does not skip the
  other. Only the paths you give are read. Nothing is scanned automatically.
- Every path or design link you give is registered as a design reference. AIRE reads its actual
  content in the stage that needs it and, when it disagrees with an approved document, follows the
  reference and says so plainly.
- **A Figma link** in part 2 means the screens are built exactly as the Figma frames show them (layout,
  spacing, sizes, colours, fonts, text, icons and images), read through the Figma MCP. After building
  each screen the framework compares it with its frame, element by element, and fixes every difference
  before the commit. An accessibility gap that only a visual change would fix (for example low contrast)
  is built as drawn and reported in the pull request, so the design can be fixed in Figma.

### Step 7: Requirements Analysis

**Who:** Intent Architect · **Checkpoint:** Request Changes / Approve & Continue

1. The framework reads `epic-brief.md` (plus the existing-system documents on brownfield) and picks a
   depth: **minimal** for a clear, simple request, **standard** for normal work, **comprehensive** for
   complex or high-risk work.
2. **Answer the questions** in `spec/spec-generation/requirement-verification-questions.md` and reply
   `done`. Expect follow-ups if an answer is ambiguous.
3. The same file asks which **optional extensions** to turn on. The Security Baseline (16 rules) is
   always on and is never asked.

   | Extension | What it adds when on |
   |---|---|
   | Resiliency | Resilience rules (timeouts, retries, degradation) enforced in design and code |
   | Property-based testing | Property-based tests alongside the unit tests |
   | UI/UX mockups | A mockup stage at the design handoff (Step 13), see the table below |

   **The UI/UX mockups question:**

   | Your answer | What happens at Step 13 |
   |---|---|
   | **A) Yes, design mockups with Claude Design for review** | Every screen the stories touch is designed as an HTML mockup in `spec/plans/ui-ux/` and reviewed with you |
   | **B) Yes, design it in Figma** | Paste your project's Figma file link after `[Answer]:`, or write `new`. A page for this cycle is added to that file (a new file is created only after asking you), and every screen is designed there |
   | **C) No, designs already exist** | Put them in `spec/context-project/new-references/` (or paste a Figma link) and give the path. They are used instead of mockups |
   | **D) No, skip this step** | No mockup stage. Choose this when the work has no user interface |

   If you already gave designs at the context question, this question only asks whether to design the
   screens your designs do not cover.
4. **Review `spec/plans/requirements.md`.** Every requirement has a permanent identifier such as
   `REQ-F-03` (functional) or `REQ-NF-02` (non-functional).
5. **Approve.** The planning documents are committed and pushed on the Epic branch. No pull request is
   raised.

**Outcome:** the agreed definition of *what* to build. Every story, test case and review finding
later traces back to these identifiers.

> **Note:** A requirement corrected at this stage costs one edit. After stories are built, the same
> correction requires an `epic-change-request` (Part 5.3).

### Step 8: User Stories

**Who:** Intent Architect · **Checkpoint:** Story Set Approval (Request Changes / Approve & Continue)

1. **Answer the pod-size question** in `spec/spec-generation/team-size-question.md`: how many
   developers will build the stories. It is asked once per cycle and reused. Stories are sized so that
   at least that many can be built in parallel.
2. **Answer the story plan questions** in `spec/spec-generation/story-generation.md` and reply `done`.
   The plan is announced, not approved separately.
3. All stories are generated in one pass into `spec/plans/stories.md`, with `spec/plans/personas.md`.
   Every story has:
   - a user-story narrative and numbered acceptance criteria.
   - `Covers:` the REQ-IDs it implements (every requirement must be covered by at least one story).
   - `Touches:` the files and components it will create or change.
4. **Review the story set and choose:**
   - **Request Changes:** say what to change. The set is revised and presented again.
   - **Approve & Continue:** every story is created in Azure DevOps as a User Story, set to **ToDo**,
     tagged `aire-anx-v<version>`, with `Built with AIRE v<version>` at the end of its description, and
     linked to the Parent Epic. Its work item ID is written back to the Story Tracker. Each creation and
     link is verified by reading it back.

**Outcome:** an approved story set, on the board, linked to the Epic.

### Step 9: Dependency Graph

**Who:** Automatic, immediately after the push

1. The framework works out, for every story, which other stories must exist first (its `requires`
   list), from the acceptance criteria and from what each story creates or uses. You are never asked.
2. **Independence rule:** two stories that can run in parallel never touch the same file, so their pull
   requests cannot conflict. Where two stories would share a file, one is made to require the other.
3. It writes `spec/plans/dependency-graph.yml`, adds `Requires` to every story, and shows the waves and
   one suggested lane per developer, with the stories that can start now.
4. `stories.md`, `personas.md`, `dependency-graph.yml`, the state and the audit are committed and pushed
   to the Epic branch together. If the push fails, push the Epic branch yourself before continuing.

If an inferred dependency is wrong, say so in the chat. The graph is corrected and the correction
logged.

### Step 10: Workflow Planning

The framework decides which design stages this Epic needs, and at what depth, and records the reasons
in `spec/plans/executions.md` with a diagram of the plan. It shows the plan and continues. You can add
or remove a stage at any point by saying so.

### Step 11: Application Design (Conditional)

**Who:** Architect · **Checkpoint:** Request Changes / Approve & Continue

Runs only when new components or services are needed, or component methods, business rules or
dependencies need defining. Otherwise it is skipped and the skip is recorded.

1. Answer the questions in `spec/spec-generation/application-design-generation.md` and reply `done`.
2. Review `spec/plans/application-design.md`: the components, their methods, the services and how they
   depend on each other.
3. Approve. The workflow moves into design.

### Planning Completion Criteria

The Epic branch now holds:

- `spec/plans/epic-brief.md`, `requirements.md`, `stories.md`, `personas.md`, `dependency-graph.yml`,
  `executions.md`, and `application-design.md` if that stage ran.
- on existing codebases, `atlas-deep-dive.md` or the local reverse-engineering documents.
- `runtime-artifacts/aire-state.md` and `audit.md`.

Azure DevOps holds every story at **ToDo**, linked to the Parent Epic.

---

## Phase 2: Design

### Step 12: System-Level Design Stages

**Who:** Architect · **Checkpoint:** one per stage, Request Changes / Continue to Next Stage

These stages run once for the whole Epic, and only the ones Workflow Planning selected. Each writes its
questions to a file under `spec/spec-generation/`, waits for `done`, writes its document to
`spec/plans/`, and waits for your decision. No code is written here.

| Stage | Runs when | Document |
|---|---|---|
| Functional Design | New data models or schemas, complex business logic or rules | `functional-design.md` |
| NFR Requirements | Performance, security or scalability targets, or a technology stack to choose | `nfr.md` |
| NFR Design | NFR Requirements ran | `nfr.md` (design section) |
| Infrastructure Design | Environments, hosting or cloud resources change | `infrastructure-design.md` |

On an existing codebase the existing architecture is the starting point, and each document records the
change from it.

### Step 13: Design Handoff Checkpoint

**Who:** Architect and Verification Engineer · **Checkpoints:** package versions, mockups (when opted
in), test plans

This runs once for the whole Epic, in this order.

1. **Package versions** (`spec/plans/package-dependencies.md`, approval). Every package and runtime the
   code will use, at the latest stable version looked up live from its registry. Existing packages keep
   their installed version, with the latest shown beside it. Approve, or Request Changes. Code
   generation installs only these versions. A package that was missed is added at its latest stable
   version and named in the pull request.
2. **Architecture** (`spec/plans/architecture.md`, automatic). Assembled from the approved design
   documents and the existing-system documents, never authored fresh. A skipped stage is stated as
   skipped. It always contains a System Context diagram and a Component Architecture diagram (plus an
   entity diagram when a data store changes). The file-level independence of parallel stories is
   checked again against the real file layout.
3. **Judge rubrics** (`spec/plans/judge-rubrics.md`, automatic). The J1 architecture rubric derived
   from `architecture.md`, and the J2 security rubric from the OWASP Top 10 (2025). Every story is
   scored against these.
4. **UI/UX mockups** (only when opted in and a story changes the user interface, see
   [UI/UX Mockup Stage](#uiux-mockup-stage) below).
5. **Test plans for every story** (approval), before any code exists:
   - one folder per story: `test-plans/<EPIC-ID>-<title>/<TICKET-ID>-<title>/`.
   - manual test steps for whichever kinds apply (integration, end to end, API, contract, security,
     performance, accessibility), each test case traced to an acceptance criterion.
   - each plan opens with a "System Under Test" precondition block.
   - a blocking coverage check: every acceptance criterion has at least one test case.
   - when mockups were approved, the steps use the same screen names, labels and messages.

   **Review the whole set with the Verification Engineer** and choose Request Changes or Continue to
   Next Stage.
6. **Commit and push** (automatic). The design documents go to the Epic branch. The test plans go to
   the base branch in their own `[TEST]` pull request (`test-plans/<cycle>` into `develop`), which
   carries nothing else. **Get the `[TEST]` pull request approved and merged** like any other. Until it
   merges the Verification Engineer reads the plans on its branch. Every later test-plan change in this
   Epic goes through the same `[TEST]` pull request, reused while it is open.
7. **Development handoff.** The framework shows one message and stops:

   ```
   # Design Done — Ready to Build
    12 user stories created during Planning.
    On Azure DevOps myorg / Payments — stories 4821 … 4832, all linked to Parent Epic 4800.
    Dependency Graph: 4 stories are ready to start now (no unfinished prerequisites).
    Design stages: Functional Design, NFR Requirements, NFR Design ran; Infrastructure Design skipped.
    Manual test plans: 12 of 12 stories — test-plans/4800-payment-portal/ ...
    Test plans PR: <url> — [TEST] PR into develop, carrying only the test plans.
    Epic branch: epic/4800-payment-portal — design artifacts committed and pushed (a1b2c3d).
    Story PRs merge into: develop
   ...
   Type `dev-implement` EXACTLY as shown
   ```

   **Code generation never starts on its own.** Nothing happens until a developer types
   `dev-implement`.

#### UI/UX Mockup Stage

**Who:** Intent Architect · **Checkpoint:** Request Changes / Continue to Next Stage

1. **Answer the design questions,** if any. The framework reads the requirements, stories, design
   documents and (on existing codebases) the current interface first, then writes
   `spec/spec-generation/ui-ux-design-questions.md` with only the points still open: visual basis,
   supported screen sizes, accessibility level (WCAG 2.2 AA minimum), information density, navigation,
   feedback style, loading style, brand colour and tone. If nothing is open, no file is written.
2. **The mockups are built** in `spec/plans/ui-ux/`: an `index.html` linking every screen, and one
   self-contained HTML file per screen covering its default, empty, loading, error and success states.
   They are designed with Claude Design's guidance and stay local. On a new product with no brand, the
   first screen may be shown in two or three directions first, for you to pick one.
3. **Review them.** `index.html` opens in your browser and `spec/plans/ui-ux-design.md` summarises the
   screens. Request Changes as often as needed. Continue to Next Stage approves them as the design
   reference for every story they cover.

**If you chose Figma:**

- The framework checks that Figma is connected. If it is not, it stops, shows the setup steps, and lets
  you connect it or switch this cycle to HTML mockups.
- It adds a page named after the cycle (for example `4800 — Payment Portal`) to your Figma file and
  never changes any other page. With `new`, it asks before creating a file in your account.
- It uses your team's Figma library when there is one. Otherwise it creates the colour tokens as Figma
  variables and builds reusable components. Every screen, state and screen size gets its own frame.
- Review the page in Figma. Ask for changes in the chat, or edit the page yourself and say so.
- Once approved, the Figma page is the design: `dev-implement` reads the frames when it builds each
  story, so **Figma must be connected in the developer's session too**.

### Design Completion Criteria

- The Epic branch also holds the design documents that ran, `package-dependencies.md`,
  `architecture.md`, `judge-rubrics.md` and, when opted in, `ui-ux-design.md` with `ui-ux/` (in Figma
  mode, links to the cycle's Figma page).
- A `[TEST]` pull request into the base branch holds one test plan folder per story. Merge it.
- `runtime-artifacts/aire-state.md` says `Design complete — awaiting dev-implement`.

---

## Phase 3: Implementation

### Step 14: Story Implementation

**Who:** Developer · **Branch:** any, usually the base branch (the run switches branches itself) ·
**Type:** `dev-implement`

**Prerequisites:**

```bash
git checkout develop
git pull
git status            # must be clean
```

You do not need to check out the Epic branch. The run opens it beside your code as `.aire-docs/`,
writes the story's state, audit and evidence there, and closes it at the end.

**Procedure:**

1. Type `dev-implement` exactly as shown.
2. When asked `Which story would you like to develop?`, type the story's Azure DevOps work item ID (for
   example `4822`). The story is displayed and the run continues without a confirmation prompt. A story
   already past ToDo (claimed by someone else, or in testing) is refused with its status and assignee,
   and you are asked again.
3. **The run proceeds on its own.** The only other question is, at the end, which branch the pull
   request goes into.

| # | Stage | What happens |
|---|---|---|
| 1 | **Doability check** | Every story this one requires must have its pull request **merged** into the base branch, checked live. If one is not, the run stops and names each one with its pull request state. Get it merged, then type `dev-implement` again. AIRE never merges anything to unblock itself |
| 2 | **Claim** | The story moves to **In Progress** on the board and in the Story Tracker and is assigned to you. The first story of the Epic also moves the Epic to In Progress |
| 3 | **Story branch** | The base branch is refreshed and `story/N.M-<title>` is cut from it, announced, never asked |
| 4 | **Baseline** | The full test suite runs and the static evals take a baseline **before any code is written**, so existing failures and findings are never blamed on this story |
| 5 | **Test plan check** | The story's approved test plan is read from the base branch (or the open `[TEST]` pull request). It is read, never rewritten |
| 6 | **Plan** | The implementation plan is written to `spec/spec-generation/story-N.M-code-generation.md`, each step tagged with the requirements and acceptance criteria it serves |
| 7 | **Code** | Application code into `src/` (or the Code Root), unit tests into `tests/unit/`, API contract tests into `tests/api/`, using only the approved package versions. With mockups or Figma frames, the interface is built from them and checked against them |
| 8 | **Gates** | The checks in the table below, each with up to 3 self-healing attempts |
| 9 | **Code review** | Every acceptance criterion and covered requirement is checked against the code, plus the Security Baseline on the changed code. Blocker and High findings are fixed and re-reviewed automatically (up to 3 rounds). Report: `reports/reviews/story-N.M-code-review-v<X>.md` |
| 10 | **Commit** | Every evidence file must exist, follow its format and agree with the scorecard. The commit carries an `AIRE-Version:` trailer. If the story's real changes overlap a story still in flight, the run stops before the commit and names the pull request to merge first |
| 11 | **Pull request** | You are asked which branch the pull request goes into (the base branch is the recommended option). A `[STORY]` pull request is raised there with the scorecard, test and review results in its description, labelled `ai-generated` and `aire-anx-v<version>`, followed by an automatic review comment |
| 12 | **Handoff** | The story **stays In Progress**. The closing message names the pull request, the next steps and the stitch command to run after the merge, and suggests `code-review` and `remediate` if you want a deeper look |

**The gates** (each one must pass before the next runs):

| Gate | Passes when | Evidence |
|---|---|---|
| Unit tests and coverage | Every test passes and **at least 90 percent of the changed lines** are covered | `reports/unit-test-evidence/<story-key>/` |
| API contract tests | Every endpoint the story adds or changes is tested for success response, status codes, 401 and 403, request validation, response schema and error format. Not applicable when no endpoint changed | `reports/api-contract-test-evidence/<story-key>/` |
| Test placement | Every new test sits in its mirrored folder under `tests/unit/` or `tests/api/` | `test-placement-check.log` |
| Full test suite | The whole suite runs again and is compared with the baseline. Only tests that passed before and fail now count | `full-regression.log` vs `baseline-regression.log` |
| Static evals | Lint, type check, security analysis, dependency vulnerabilities, secrets in the diff, complexity and licences, run with the project's own tools. Only new findings in changed files count. Findings are fixed, never suppressed | `reports/eval-evidence/<story-key>/static/` |
| Judge score checkpoint | J1 (architecture) and J2 (security) both score **at least 0.85**. A low score is fixed at the lines it cites and scored again. J1 is not applicable only when there is no architecture document | `reports/eval-evidence/<story-key>/judge/` |
| Scorecard | `eval.json` and `eval-summary.md` record every gate and agree with the evidence | `reports/eval-evidence/<story-key>/` |

The framework never deletes, skips or weakens a test, never suppresses a finding, and never edits the
rubric or `architecture.md` to make a gate pass. If a gate still fails after 3 attempts, the run stops
with the self-heal limit message (Step 15).

> **Parallel development.** Every developer can run `dev-implement` on a different ready story at the
> same time, following the suggested lanes in the dependency graph. Each run writes its own state and
> audit, and parallel stories never touch the same file, so neither the documents nor the pull
> requests conflict. Use one clone per developer.

### Step 15: Self-Healing Limit and Manual Resolution

If a gate is still failing after 3 attempts (or the attempts stop making progress), the run halts. It
commits nothing, pushes nothing, raises no pull request and moves nothing on the board. It shows one
message:

```
SELF-HEALING LIMIT REACHED — I could not fix this on my own. Please take a look.
   Gate:    11a Unit tests and coverage (SH-LOOP-1 — 3 of 3 attempts used)
   Story:   Story 1.2 — login endpoint
   Branch:  story/1.2-login-endpoint
   ...
WHAT IS FAILING      the failing tests or numbers, with file:line
WHY I STOPPED        the specific blocker
WHAT I TRIED         three attempts, all still in your working tree
HOW TO FIX IT YOURSELF
   1. Reproduce it:     <exact command>
   2. Read the detail:  <evidence files>
   3. Review my tries:  git diff -- <files>
   4. Fix it:           <what usually fixes this gate>
   5. Check your fix:   <command> -> must show <pass criterion>
   6. Hand it back:     type  dev-implement
   Please do NOT: <shortcuts this gate rejects>
```

**Resolution:**

1. Read the message, reproduce the failure with the command it gives, and look at the three attempts
   (`git diff`). Keep, adjust or revert them.
2. Fix the problem yourself on the story branch. Do **not** commit, push or open the pull request.
3. Type the resume keyword the message names (`dev-implement` here). The run detects the halt, checks
   what you changed, re-runs every gate from the first code gate on your code, and, when everything
   passes, reviews, commits and raises the pull request itself. The halted gate gets 3 fresh attempts.

The gate rejects shortcuts: deleting, skipping or `xfail`-ing a test, a new suppression comment, an
ignore entry, a relaxed tool configuration, or an edited approved test plan. If you believe the
requirement itself is wrong, raise it with the story owner. That goes through `epic-change-request`,
never through the gate.

### Step 16: Story Pull Request Review and Merge

**Who:** Developer and reviewers

1. **Read the pull request:** the scorecard, the test and review results in the description, and the
   automatic review comment (Blocker and Issue findings only).
2. **If changes are needed,** leave review comments on the pull request, then the developer types
   `pr-fix <PR-NUMBER>` (Part 7). It fixes the same branch and updates the same pull request.
3. **Approve and merge manually.** The base branch should require two approvals. A story that depends
   on this one can start only after this merge.
4. **After CI/CD deploys the merge to DEV, move the story to Ready for Testing on the board.** AIRE never
   makes this move. The Verification Engineer picks the story up from there (Part 6).

### Step 17: Story Stitch

**Who:** Developer · **Branch:** the base branch, after the merge

```bash
git checkout develop
git pull
```

Then type `/stitch-delta-local` (Way 1) or `/stitch-delta` (Way 2). `dev-implement`'s closing message
names the right one. It refreshes the existing-system documents against the merged code, so another
Epic running in parallel, or the next one, never designs against code the documents are missing.

- `/stitch-delta-local` refreshes `aire-archives/local-re/spec/plans/` and raises a `[STITCH]` pull
  request. Merge it manually.
- `/stitch-delta` refreshes the whole ATLAS deep dive and its "Synced to" line. No pull request.

Skip it for a new project's first cycle (there is no existing-system document yet). The same applies
after the `[STORY]` pull requests of `epic-enhancement` and `epic-bugfix`. Part 9 explains both
commands in full.

### Step 18: Verification Engineer Testing

Runs in parallel with development: as soon as a story is deployed to DEV and moved to Ready for
Testing, the Verification Engineer tests it while the developer builds the next one. The
procedure is described in [Part 6](#part-6-verification-engineer-procedures): move the story to In
Testing, run the test plan on DEV, then use `/ve-list-work` Option B to approve (Closed) or reject
(Bug fixing, with `/raise-defect`).

Bugs raised against Epic stories are fixed with `epic-bugfix` (Part 5.2).

### Step 19: Remaining Stories and Mid-Epic Changes

Steps 14 to 18 are repeated for every story. A behaviour change, a defect or a changed requirement
that arrives while the Epic is open is handled by the mid-epic workflows in
[Part 5](#part-5-mid-epic-changes). Never edit `stories.md` or an approved test plan by
hand.

### Implementation Completion Criteria

Before closing the cycle, confirm:

- every story pull request is **merged** into the base branch and stitched.
- every `[TEST]` pull request of the Epic is merged.
- every story, and every bug raised against the Epic, is **Closed**.

---

## Phase 4: Cycle Closure

### Step 20: Cycle Archive

**Who:** Intent Architect · **Branch:** the Epic branch · **Type:** `/archive-epic`

```bash
git checkout epic/4800-payment-portal
git pull
```

1. Type `/archive-epic`. It first checks that every story is Closed, every story's test plan is on the
   base branch, and no `[TEST]` pull request of the Epic is still open.
2. It then, without further questions:
   - writes the cycle's delta to `spec/plans/delta/<EPIC-ID>-<name>/delta.md`: what shipped, with
     path-level evidence, and the problems it resolved.
   - folds every story's own state and audit back into the shared files.
   - copies `spec/`, `reports/` and `runtime-artifacts/` into `aire-archives/epics/<EPIC-ID>-<name>/` and
     verifies the copy.
   - removes the live `spec/`, `reports/` and `runtime-artifacts/` (the test plans stay on the base
     branch, untouched).
   - commits, pushes, and raises the `[EPIC]` pull request into the base branch. It carries only the
     archive. The code already merged story by story.
3. If you choose to archive while a story's pull request is not merged, that story is recorded as "Not
   on Base Branch" in the delta and the archive manifest, and the stitch names it in its report.

### Step 21: Epic Pull Request Merge

Review and merge the `[EPIC]` pull request manually. The base branch now holds
`aire-archives/epics/<EPIC-ID>-<name>/`, the complete record of the cycle.

### Step 22: Cycle Stitch

**Who:** Intent Architect · **Branch:** the base branch, after the Epic pull request merges

```bash
git checkout develop
git pull
```

Type `/stitch-delta-local` (Way 1) or `/stitch-delta` (Way 2). It finds every archived delta not yet
stitched and every story merged since the last stitch, refreshes the existing-system documents against
the merged code, appends one row per delta to the ledger, and raises a `[STITCH]` pull request. Merge
it manually.

> **Note:** This step is mandatory. Without it, the next cycle starts from an outdated description of
> the system, or (Way 1) runs reverse engineering again from the beginning.

### Cycle Completion Criteria

- The `[EPIC]` and `[STITCH]` pull requests are merged.
- `aire-archives/epics/<EPIC-ID>-<name>/` holds the cycle record. `test-plans/<EPIC-ID>-<title>/`
  stays on the base branch as the regression record.
- The existing-system documents (`aire-archives/local-re/spec/plans/`, or the ATLAS deep dive)
  describe the system as it is after this cycle.
- The Parent Epic is Closed on the board.

---

## Way 2: Differences with Helix MCP and ATLAS

With the Helix MCP connected, Claude Code can fetch the Epic and the deep dive from your Helix ATLAS
solution. Each is fetched only if it exists, and the two are checked independently.

| | **Epic on ATLAS** | **Deep dive on ATLAS** | Intent intake and refinement | Reverse engineering |
|---|---|---|---|---|
| **Situation A** | Yes | Yes | Skipped (the Epic is fetched) | Skipped (the deep dive is fetched) |
| **Situation B** | No | Yes or no | Run Steps 1–2 to create the Epic in Azure DevOps | Skipped if the deep dive is fetched, otherwise runs |
| **Situation C** | Yes | No | Skipped (the Epic is fetched) | Runs and generates the deep dive |

**Start the workflow** with the keyword for your situation:

```
using aire annexus implement the epic from Helix                                          # Situations A and C
using aire annexus implement https://dev.azure.com/myorg/MyProject/_workitems/edit/4800   # Situation B
```

**What changes:**

| Step | Way 2 behaviour |
|---|---|
| 3d Epic capture | In Situations A and C the Epic is copied verbatim from ATLAS into `spec/plans/epic-brief.md`, with a provenance block naming its source |
| 4 Existing-system truth | The deep dive is fetched verbatim from ATLAS. ATLAS content is read-only: a contradiction between ATLAS and a plan is reported, ATLAS is followed, and the AIRE document is amended |
| 4 Connect checkpoint | Answer `A` when Helix is not connected or has no deep dive. Connect it (or create the deep dive on ATLAS) and start again. `B` generates documents locally, as in Way 1 |
| 5 ATLAS artifact question | Answer `yes` to mirror the cycle's artifacts to a team folder on ATLAS |
| 17 and 22 Stitch | `/stitch-delta` instead of `/stitch-delta-local`. A story stitch refreshes the whole ATLAS deep dive with no pull request. The cycle stitch also adds the ledger row in a `[STITCH]` pull request. In Situation C this is how the deep dive first reaches ATLAS |

If the Epic is not on ATLAS and you started with `implement the epic from Helix`, the run stops: create
the Epic with `/intent-intake` and `/intent-refinement`, then start again with its link.

All other stages (requirements, stories, design, `dev-implement`, testing and archive) are identical.

---

# Part 3: Bug-Fix Process

For an existing **bug ticket** in Azure DevOps that is **not** part of an Epic open in this clone. (A
defect in what an open Epic built is fixed with `epic-bugfix`, Part 5.2.) The whole cycle (documents,
test plan and code) runs on one branch, `bug/<TICKET-ID>-<title>`, and ends in one `[BUG]` pull
request.

```mermaid
flowchart TD
    A["ticket-implement 4840<br/>answer A) Bug fix"] --> B["Analysis: bug branch, existing-system truth,<br/>requirements, impact analysis, AI-origin detection,<br/>one story, design, test plan"]
    B --> C{"Continue to bug fix<br/>implementation now?"}
    C -->|"no"| P["Paused; ticket-implement 4840 resumes"]
    C -->|"yes"| D["Fix: baseline, plan, code, every gate,<br/>review, [BUG] pull request"]
    D --> E["Human review; pr-fix if changes are requested"]
    E --> F["/archive-epic on the bug branch<br/>after approval, before merge"]
    F --> G["Merge, deploy to DEV,<br/>developer moves the bug to Resolved"]
    G --> H["Stitch on the base branch"]
    G --> I["Verification Engineer retests:<br/>Closed, or back to Active"]
```

**Responsibilities:**

| Step | Owner |
|---|---|
| Start the flow, analysis, design, test plan | Developer |
| Review the test plan, change it if needed (`/ve-list-work` Option C) | Verification Engineer |
| The fix. `pr-fix` for review comments | Developer |
| Review and merge the `[BUG]` pull request | Developer and Verification Engineer |
| `/archive-epic` and the stitch | Developer |
| Retest and record the decision (`/ve-list-work` Option B) | Verification Engineer |

## Step 1: Initiation

**Branch:** your base branch, clean and pulled · **Type:** `ticket-implement <TICKET-ID>`

```bash
git checkout develop
git pull
```

```
ticket-implement 4840
```

1. **Resume check.** If this clone already records this ticket, the flow resumes where it stopped
   without asking anything.
   - If an **Epic cycle is open** in this clone, you are asked:
     **A)** deliver the ticket inside the Epic (runs `epic-bugfix`), or **B)** keep it separate (run
     `ticket-implement` from a separate clone. Nothing changes here).
   - If the ticket changes a **requirement** rather than fixing behaviour, you are told to run
     `epic-change-request <TICKET-ID>` instead.
2. **Ticket capture.** The work item is fetched (no ID given: you are asked for it).
3. **The routing question,** inline, with a recommendation based on the ticket's type and tags:

   ```
   A)  Bug fix — something existing is broken and must be fixed
   B)  Enhancement — extend or change the existing system's behavior
   Recommended: A — work item type is Bug
   [Answer]:
   ```

   Answer **A**. Only A or B is accepted.
4. **The two context questions** (asked once for the whole ticket): existing-knowledge paths, and
   reference materials for the new work. Answer with exact paths or B) No.

## Step 2: Analysis

Runs on its own, with an approval at each document:

1. **The claim.** The bug moves from New to **Active** and is assigned to you (automatic, verified).
   The ticket is copied into `spec/plans/bug-brief.md`. The state records `Workflow Type: bug`.
2. **Bug branch.** `bug/<TICKET-ID>-<title>` is cut from the base branch, with the test plan folder
   `test-plans/<TICKET-ID>-<title>/`. All analysis, design and code happen on this one branch.
3. **ATLAS artifact question** (chat): `yes` or `no`, as in Part 2, Step 5.
4. **Existing-system truth**, exactly as in Part 2, Step 4: reused locally, restored from
   `aire-archives/local-re/`, fetched from ATLAS, or generated by reverse engineering after the connect
   checkpoint.
5. **Requirements Analysis**, scoped to the bug, with `bug-brief.md` as the main input. Answer the
   questions. Approve `requirements.md`. It is committed on the bug branch.
6. **Impact analysis.** The root cause, the affected files and the defective line ranges, each with
   file and line evidence, in `spec/plans/impact-analysis.md`.
7. **AI-origin detection** (automatic, see Part 10). Each defective line is traced to the commit that
   wrote it. If any was AI-generated, the bug gets the `ai-generated-defect` tag automatically. The bug
   is linked to the story, bug or enhancement that introduced the code, with a comment
   (`Caused by work item #4821 — <reason>`).
8. **Not a bug?** If the evidence shows the bug cannot be reproduced, or the expected result contradicts
   the approved requirements, you are offered **In-Revision**. On yes, the bug moves to In-Revision with
   a comment to the Verification Engineer explaining why, and the run stops. If the Verification
   Engineer confirms it is valid, type `ticket-implement <TICKET-ID>` again (it moves back to Active).
   if they agree it is not a bug, they close it.
9. **One story** is written from the ticket and approved. No board push (the ticket exists) and no
   dependency graph.
10. **Workflow Planning and the design stages** the fix needs, each approved.
11. **Design handoff:** `package-dependencies.md` (approval), `architecture.md` and the judge rubrics,
    UI/UX mockups if you opted in and the fix changes the interface, and **the bug's test plan** in
    `test-plans/<TICKET-ID>-<title>/`, one test case per acceptance criterion plus **one that
    reproduces the defect**. Approve it once.
12. **Commit and push** everything on the bug branch, then the break:

    ```
    Continue to bug fix implementation now? (yes / no)
    ```

    - **yes:** the fix starts in the same session.
    - **no:** everything is saved. Type `ticket-implement 4840` later to continue straight into the fix.

> **Verification Engineer:** while the flow is paused (or before the pull request merges), check out
> the bug branch, pull it and review `test-plans/<TICKET-ID>-<title>/`. To change it, run
> `/ve-list-work` Option C on the bug branch. It edits the files only, so commit and push the change on
> the bug branch yourself. It then travels in the same `[BUG]` pull request.

## Step 3: Fix Implementation

Runs straight after `yes`. Type `bug-fix-implement` only to resume a stopped fix.

1. The bug is confirmed **Active** and tagged `aire-anx-v<version>`.
2. **Baseline:** the full test suite and the static evals, before any change.
3. **Fix plan**, announced (not an approval). If the plan touches lines the impact analysis did not
   list, those lines go through AI-origin detection too.
4. **The fix**, with unit tests that reproduce the defect, at least 90 percent coverage of the changed
   lines, and API contract tests when an endpoint changes.
5. **The same gates as `dev-implement`** (Part 2, Step 14): test placement, full test suite against the
   baseline, static evals, J1 and J2 at 0.85 or more, scorecard. Each self-heals up to 3 attempts. If
   one cannot be fixed, the run halts as in Part 2, Step 15 and you resume with `ticket-implement
   <TICKET-ID>`.
6. **Code review** with automatic remediation until clean.
7. **Commit** (`[BUG][<TICKET-ID>]`, with the `AIRE-Version:` trailer) and the **`[BUG]` pull request**
   into the branch you choose (base recommended), followed by an automatic review. The test plan is
   already on the branch, so it travels in the same pull request.
8. The bug **stays Active**. AIRE never moves it to Resolved.

## Step 4: Closure, Merge and Retest

**The following order is mandatory:**

1. **Review the `[BUG]` pull request.** Changes requested → `pr-fix <PR-NUMBER>` (Part 7).
2. **Test plan edits,** if any, are committed and pushed on the bug branch (`/ve-list-work` Option C).
3. **Once the pull request is approved, and before it merges,** run `/archive-epic` on the bug branch.
   It archives `spec/`, `reports/` and `runtime-artifacts/` into `aire-archives/bugs/<BUG-ID>-<name>/`,
   removes the live folders, and commits into the open pull request.
   *Why after approval:* a rejected pull request is fixed by `pr-fix` on the same branch, which still
   needs those folders. *Why before merge:* the archive must land with the fix.
4. **Merge the `[BUG]` pull request** manually. CI/CD deploys it to DEV.
5. **The developer moves the bug to Resolved on the board.**
6. **Stitch** on the base branch: `git checkout develop`, `git pull`, then `/stitch-delta-local` (or
   `/stitch-delta`). Merge its `[STITCH]` pull request.
7. **The Verification Engineer retests** in DEV and records the result with `/ve-list-work` Option B:
   - `approve` → the bug moves to **Closed**.
   - `reject` → the bug moves back to **Active** with a mandatory comment saying what still fails. The
     developer runs `ticket-implement <TICKET-ID>` again. Because the first branch has merged, the re-fix
     runs on `bug/<TICKET-ID>-<title>-r2` (then `-r3`), under the same bug and the same test plan folder.

---

# Part 4: Enhancement Process

For an existing **story or task** that changes the current system's behaviour, outside an open Epic.
(A change while an Epic is open uses `epic-enhancement`, Part 5.1.) It runs on one branch,
`enhancement/<TICKET-ID>-<title>`, and ends in one `[ENH]` pull request.

**Responsibilities:** the same as the bug-fix process (Part 3), except that the Verification Engineer
tests the enhancement as a story instead of retesting a bug.

## Step 1: Initiation

From the clean, pulled base branch, type `ticket-implement <TICKET-ID>` and answer **B) Enhancement**.
The resume check, the Epic-open question and the two context questions work as in Part 3, Step 1.
Pointing it at a Bug-type work item gives a warning and asks you to confirm or switch to the bug flow.

> **Note:** An Enhancement story created with `/intent-intake` (and refined with `/intent-refinement`)
> is started in the same way.

## Step 2: Analysis

1. **Ticket capture** into `spec/plans/enhancement-brief.md`. The state records
   `Workflow Type: enhancement`.
2. **Enhancement branch first:** `enhancement/<TICKET-ID>-<title>`, cut from the base branch before
   anything is written.
3. **ATLAS artifact question**, then **existing-system truth** (Part 2, Steps 4–5).
4. **Requirements Analysis** scoped to the enhancement. Approve `requirements.md`.
5. **Impact analysis:** the affected files and components and how far the change reaches, with file and
   line evidence. (There is no AI-origin detection for an enhancement.)
6. **One story** covering every requirement of this cycle. Approve it.
7. **Workflow Planning and the design stages** needed, each approved.
8. **Design handoff:** package versions (approval), `architecture.md` and rubrics, UI/UX mockups if
   opted in and the interface changes, and the enhancement's **test plan** in
   `test-plans/<TICKET-ID>-<title>/` (approval).
9. Everything is committed and pushed, and you are asked:

   ```
   Ready to implement now? (yes / no)
   ```

   `no` saves everything. `ticket-implement <TICKET-ID>` resumes later. The Verification Engineer
   reviews the test plan on the enhancement branch, as in Part 3.

## Step 3: Implementation

1. The ticket moves to **In Progress**, is assigned to you and tagged with the version.
2. Baseline, implementation plan (the impact analysis is checked again against the current code), code
   with unit tests (90 percent of changed lines) and API contract tests.
3. The same gates as `dev-implement`, code review with automatic remediation, then the commit
   (`[ENH][<TICKET-ID>]`) and an **`[ENH]` pull request** into the branch you choose (base
   recommended), with an automatic review.
4. The ticket **stays In Progress**.

## Step 4: Closure, Merge and Testing

The same order as the bug journey (Part 3, Step 4):

1. Review. `pr-fix` for requested changes. Test-plan edits committed on the enhancement branch.
2. After approval and before merge: `/archive-epic` on the enhancement branch, archiving into
   `aire-archives/enhancements/<ENH-ID>-<name>/`.
3. Merge manually. CI/CD deploys to DEV.
4. **The developer moves the ticket to Ready for Testing on the board.**
5. Stitch on the base branch and merge the `[STITCH]` pull request.
6. The Verification Engineer moves it to In Testing, tests it on DEV and records the decision with
   `/ve-list-work` Option B: **Closed**, or **Bug fixing** with a defect raised through `/raise-defect`.

---

# Part 5: Mid-Epic Changes

Changes that arrive mid-Epic are delivered **inside** the Epic, never as a separate cycle: documents on
the Epic branch, test plans through the Epic's `[TEST]` pull request, and code as a `[STORY]` pull
request into the base branch.

| Situation | Type | You approve |
|---|---|---|
| "Make it do X", a small behaviour change | `epic-enhancement <TICKET-ID or description>` | One document: `spec/plans/change-story-N.M.md` |
| "X is broken", a defect in what this Epic built | `epic-bugfix <TICKET-ID or description>` | One document: `spec/plans/bugfix-story-N.M.md` |
| "We agreed X, now we agree Y", a requirement changed | `epic-change-request <TICKET-ID>` | One staged change request |

**Rules common to all three workflows:**

- Run them from the clone where the Epic cycle is open, with a clean working tree. Each first checks
  that the Epic is still open (not archived).
- **Stories in flight block the change.** If an affected story is being built now, or its pull request
  is still open, the run stops: finish that story first, or put the change on its pull request review
  and run `pr-fix`.
- **Stories not yet started** are simply amended (acceptance criteria and test plans). `dev-implement`
  builds them later as usual.
- **Merged stories are never reopened.** A new change (or bugfix) story carries the change and its
  retest.
- If the Epic was already Closed, it moves back to In Progress automatically.
- The single approval is **A) Request Changes** (overrule any decision the framework made) or
  **B) Approve**. Every decision the framework made on its own is written in the document with the
  alternative it rejected.

> **Run `epic-change-request` with the whole pod.** A changed requirement amends the requirements,
> stories, design and test plans, so the pod reviews it together, as in planning. `epic-enhancement`
> and `epic-bugfix` are run by the developer.

## 5.1 Enhancement within an Epic

**Who:** Developer · **Type:** `epic-enhancement 4855` or `epic-enhancement make the pay button show the total`

1. **Capture:** the ticket is fetched, or your description is taken word for word.
2. **Impact analysis, from code to stories:** the files and line ranges involved, mapped to the stories
   that own them (story commit history and `git blame`), with every affected story's acceptance
   criteria, tests and test cases.
3. **Routing per affected story:** a story in flight blocks the run, a story not started
   receives a specification-only amendment, and a merged story leads to a new change story.
4. **Test impact analysis** (for merged stories): each acceptance criterion it touches is classified
   as unchanged, changed or replaced. It writes the new change story (acceptance criteria, covered requirements,
   what it requires and enables) and the **test change authorization list**: exactly which existing
   tests may change or be removed, and why. Any other test that breaks is treated as a bug in the new
   code.
5. **The one document**, `spec/plans/change-story-N.M.md`: the change, impact, new story, test impact,
   authorization list, implementation plan, board actions and decisions.
6. **Approve** (A Request Changes / B Approve and Build).
7. **After approval:**
   - only not-started stories affected → their specifications and board items are updated, test plans
     go through the `[TEST]` pull request, and the run ends.
   - otherwise → the change story is created (or the ticket used), linked to the Parent Epic, added to
     the Story Tracker and moved to **In Progress**. Affected stories get a board comment.
8. **Story branch** `story/<tracker-id>-<N.M>-<title>` from the base branch, and baselines.
9. **Specification edits** on the Epic branch: `stories.md` (new story and marked amendments),
   `requirements.md`, the dependency graph, and `architecture.md` only if a design decision changed.
   Amended test plans go through the Epic's `[TEST]` pull request. The Verification Engineer reviews
   them there and changes them with `/ve-list-work` Option C.
10. **Build:** the application change, then the authorised test updates, then new tests.
11. **Gates** as in `dev-implement`, plus **test impact reconciliation**: the changes to tests and
    specifications must match the authorization list exactly, and every new or amended acceptance
    criterion must have a test case.
12. **Code review** of the change story's criteria plus every amended criterion, with automatic
    remediation.
13. **Commit and a `[STORY]` pull request** into the base branch, with the change impact in its
    description, and an automatic review.
14. **Afterwards:** review and merge manually (`pr-fix` if rejected), stitch (Part 2, Step 17), and the
    developer moves the change story to Ready for Testing after the DEV deploy. The Verification
    Engineer tests it like any story.

## 5.2 Bug Fix within an Epic

**Who:** Developer · **Type:** `epic-bugfix 4841` or `epic-bugfix the login page times out after 5 seconds`

Use it for a defect in work this Epic built, typically a bug the Verification Engineer raised with
`/raise-defect` against an Epic story.

1. **Capture the defect:** what was observed, what was expected (with the acceptance criterion or
   requirement it breaks), how to trigger it, the environment and the severity.
2. **Locate it:** the root cause with exact file and line ranges, how far it reaches, and the paths,
   acceptance criteria and tests mapped to the stories that own them.
3. **AI-origin detection and the cause link** (automatic, see Part 10). The bug is tagged
   `ai-generated-defect` when any defective line was AI-generated, and linked to the originating story
   with a comment. The originating story gets a comment too.
4. **Routing:** if the originating story's pull request is still open, or it is being built, the run
   stops (fix it there with `pr-fix`).
5. **Test impact analysis:** why no test caught the bug. The reproduction test is kept in the suite, and
   the missed case is added to the original story's test plan.
6. **The one document**, `spec/plans/bugfix-story-N.M.md`: defect, reproduction, root cause, AI-origin
   verdict table, test impact, fix plan and decisions.
7. **Approve** (A Request Changes / B Approve and Fix).
8. **After approval:** the bug is linked to the Parent Epic (or created, tagged and linked), added to
   the Story Tracker and moved to **Active**. The originating story's status is left as it is.
9. **Story branch** `story/<bug-id>-<N.M>-<title>` from the base branch, and baselines.
10. **Reproduction on the branch:** the reproduction test must **fail** on the baseline. If it passes,
    the bug cannot be reproduced and the run stops.
11. **Specification edits:** the missed case is added to the original story's test plan, through the
    `[TEST]` pull request, for the Verification Engineer to review.
12. **The fix**, with the reproduction and missed-case tests. Lines changed beyond the defective ranges
    get their own provenance check.
13. **Gates** as in `dev-implement`, plus **test impact reconciliation**: only authorised test changes,
    and the reproduction test failed on the baseline, passes now and is committed.
14. **Code review** of the bugfix criteria and the criterion that was broken, then a **`[STORY]` pull
    request** into the base branch with the defect provenance in its description.
15. **Afterwards:** merge manually, stitch, then after the DEV deploy the developer moves **the bug to
    Resolved and the originating story back to Ready for Testing** on the board. The Verification
    Engineer retests with `/ve-list-work` (Part 6).

## 5.3 Requirement Change within an Epic

**Who:** Intent Architect with the whole pod · **Type:** `epic-change-request <TICKET-ID>`

The ticket is a **change request story**, normally created with `/intent-intake` (Change request
story, linked to the Epic). Without an ID, the framework asks which story. This workflow writes no
code.

1. **Prepare:** the Epic branch is refreshed and the working tree must be clean.
2. **Read the change request story** and build the requirement change from it.
3. **Find what changed:** old and new requirements compared one requirement at a time.
4. **Find everything affected:** for each changed requirement, the stories built for it, their
   acceptance criteria and the tests that check them, including requirements no story has built yet.
5. **Decide per affected story,** checking live whether its pull request merged:

   | Story state | What happens |
   |---|---|
   | Being built, or its pull request is open | The run stops. Finish it, or comment the change on its pull request and run `pr-fix`, then run this again |
   | Not started | Its acceptance criteria and test cases are edited |
   | Merged into the base branch | Left as it is. A new story is created to make the change |
   | No story covers the requirement | A new story is created for it |

6. **Version the requirements:** a changed requirement gets a new version (`REQ-F-03@v2`) with the old
   text kept, crossed out. A new requirement is added. A removed one is marked removed, never deleted.
   Stories covering it point to the new version. If another open change request already touches the
   same story, this change is added to it.
7. **The single checkpoint:** a full report covering what changed in the agreement, what it means for each
   story, the tests affected, every file that would be written, and every decision with its rejected
   alternative. **A) Request Changes** (the draft is redone) or **B) Approve and Apply**.
8. **Apply:** the state is checked again, then the change request is written to
   `spec/plans/change-requests/CR-<n>/` with the amended requirements, stories, architecture and graph,
   committed and pushed on the Epic branch. Amended test plans go through the `[TEST]` pull request.
9. **Board updates:** new stories are created at ToDo and linked to the Parent Epic. Affected stories
   and the change request story get comments. The change request story is linked to the new story.
10. **Next:** build each new story with `dev-implement`, as usual.

---

# Part 6: Verification Engineer Procedures

The Verification Engineer owns the manual test plans and every testing decision. Statuses and their owners
are listed in Part 1.2.

## 6.1 Test Plans

| Cycle | Where the plans are | How they reach the base branch |
|---|---|---|
| Epic | `test-plans/<EPIC-ID>-<title>/<TICKET-ID>-<title>/`, one folder per story | The Epic's `[TEST]` pull request. Until it merges, read them on its `test-plans/<cycle>` branch |
| Bug or enhancement | `test-plans/<TICKET-ID>-<title>/` | Inside the `[BUG]` or `[ENH]` pull request. Until then, on the cycle branch |

- All plans are written and approved at the design handoff, **before any code exists**, so you can
  review them before development starts.
- Each plan opens with a "System Under Test" precondition block, and every test case is traced to an
  acceptance criterion. Every acceptance criterion has at least one test case.
- Test plans are never archived. They stay on the base branch as the regression record.
- `/ve-implement` writes or refreshes one story's plan on demand (for example, a story without a plan).
  On an Epic it publishes through the `[TEST]` pull request. On a bug or enhancement, through a
  `ve/<TICKET-ID>-<title>` branch and a pull request into the cycle branch. It never reads application
  source code.

## 6.2 Work Queue and Decisions

**Branch:** start from any branch, usually the base branch. The skill never switches it. It finds the
cycle on origin and records decisions on the cycle's documents branch for you.

Type `/ve-list-work` and choose one of three actions:

**A) List.** Stories and bugs by their live status on the board, with what needs attention (for
example, a story in Bug fixing whose bugs are all Resolved). It then offers to move **Ready for
Testing** stories to **In Testing**. Only the stories named in the reply are moved.

**B) Decide.** One prompt with one decision per item, for example:

```
1.1 approve, 4823 reject, 4840 approve
```

The plan of moves is shown and confirmed before anything moves. Every move is verified on the board
and recorded in the Story Tracker.

| Item | `approve` | `reject` |
|---|---|---|
| Story In Testing | Comment, `ve-approved` tag, **Closed**. Refused while a linked bug is still open (the bugs are named) | Comment, `ve-rejected` tag, **Bug fixing**, and `/raise-defect` opens with the story linked |
| Bug Resolved (retest) | **Closed**. If it was the story's last open bug, the story is Closed too | Back to **Active**, with a mandatory comment saying what still fails |
| Bug In-Revision ("not a bug?") | Agreed, not a bug: **Closed** (and the story too, if it was its last open bug) | It is a bug: a comment. The developer moves it back to Active |

When the approval closes the Epic's last story, you are offered to move the **Parent Epic to Closed**.

**C) Request changes to a test plan.** Edits a story's test plan (add or adjust a test case), without
touching code, branches or status.

- **Epic cycle:** the change is published for you through the Epic's `[TEST]` pull request.
- **Bug or enhancement cycle:** the files are edited in your working tree only. Commit and push them on
  the bug or enhancement branch yourself, so they travel in its pull request.

## 6.3 Story Testing Procedure

1. A developer merges a story, CI/CD deploys it to DEV, and the developer moves it to **Ready for
   Testing**.
2. `/ve-list-work` → **A**. Name the story to move it to **In Testing** (or move it on the board).
3. Execute its test plan on DEV.
4. `/ve-list-work` → **B**:
   - passes → `<story> approve` → **Closed**.
   - fails → `<story> reject` → **Bug fixing**, and `/raise-defect` opens with the story linked.

## 6.4 Defect Reporting

**Type:** `/raise-defect` (or opened for you by a `reject`)

1. Answer the fixed question set: **Project** (proposed from the recorded Azure DevOps project),
   **Title**, **Description**, **Steps to reproduce**, **Expected result**, **Actual result**,
   **Severity** (Low, Medium, High, Critical), **Iteration**, **Attachments** (screenshots, videos,
   files, optional) and the **Linked story** (optional).
2. **Review the drafted defect** and approve it, or ask for edits. Nothing is written to the board
   before you approve.
3. The bug is created in **New**, tagged `bug`, `ai-generated` and `aire-anx-v<version>`, with the
   iteration set, the story linked and the attachments uploaded. When the linked story is In Testing or
   Ready for Testing, it moves to **Bug fixing** automatically.

The developer then fixes it with `epic-bugfix` (while the Epic is open) or `ticket-implement`
(otherwise).

## 6.5 Defect Lifecycle

```mermaid
flowchart TD
    A["Verification Engineer finds a bug<br/>while testing a story In Testing"] --> B["/raise-defect: bug created in New,<br/>story moves to Bug fixing"]
    B --> C["Developer starts the fix<br/>(epic-bugfix or ticket-implement):<br/>bug moves to Active automatically"]
    C --> N{"Not reproducible, or contradicts<br/>the approved requirements?"}
    N -->|"yes, developer agrees"| R["In-Revision, with a comment;<br/>Verification Engineer decides in /ve-list-work B"]
    R -->|"approve: not a bug"| Z["Closed"]
    R -->|"reject: it is a bug"| C
    N -->|"no"| D["Fix, gates, pull request,<br/>human review and merge"]
    D --> E["Deploy to DEV; developer moves the bug<br/>to Resolved and the story to Ready for Testing"]
    E --> F["Verification Engineer retests,<br/>/ve-list-work B"]
    F -->|"approve"| Z
    F -->|"reject, with a comment"| C
```

When the last open bug of a story is Closed, the same decision closes the story.

---

# Part 7: Rejected Pull Request Resolution

**Who:** Developer · **Type:** `pr-fix <PR-NUMBER>` (or `pr-fix` and name the pull request)

Use it when reviewers have left comments on an open `[STORY]`, `[BUG]` or `[ENH]` pull request that
AIRE raised.

1. **Which pull request?** That is normally the only question.
2. It **merges the latest target branch** into the pull request's branch (never a rebase) and reads
   every unresolved human comment.
3. It sorts each comment into a **feedback ledger** (`reports/pr-feedback/<story-key>/round-<R>/`):

   | Class | What happens |
   |---|---|
   | Fix | Applied |
   | Already addressed | A reply with the `file:line` evidence |
   | Amend acceptance criterion | Asked once: amend the contract, keep it, or defer |
   | Conflict (reviewers disagree, or ambiguous) | Asked once |
   | Decline (breaks the Security Baseline or `architecture.md`, or asks to skip a test, suppress a finding or lower the coverage bar) | Not applied. The reply cites the rule |
   | Defer (another story, or new scope) | Not applied. The reply recommends `/raise-defect` or a new story |

4. It fixes the work on the same branch, re-runs **every gate** of the workflow that built it, plus a
   check that each requested fix is really made, then code review with automatic remediation.
5. It commits, pushes to the **same** pull request, refreshes the results in the description, replies
   to each comment, and posts an automatic review.

It never merges, approves, resolves threads or dismisses reviews. It is the wrong tool for a merged
pull request (raise a defect instead), an `[EPIC]`, `[TEST]` or `[STITCH]` pull request (test plans
change through `/ve-list-work` Option C), or a pull request AIRE did not raise.

---

# Part 8: On-Demand Code Review and Remediation

Both run automatically inside every implement workflow. You can also run them yourself. They never
start on their own outside those workflows. After a story's pull request is raised, AIRE suggests them.

**`code-review`** (read-only)

1. Type `code-review` and choose **a)** a specific story (`story 1.2`) or **b)** `all stories`.
2. It checks two things only: whether every acceptance criterion and covered requirement is met by the
   code as written, and whether the changed code meets the Security Baseline. Findings are Blocker (not
   met, or broken) or High (partially met, or a Critical/High security issue on the changed code). Zero
   findings is a normal result.
3. Report: `reports/reviews/story-N.M-code-review-v<X>.md` or `all-stories-code-review-v<X>.md`. Story
   statuses do not change.

**`remediate`** (edits code)

1. Type `remediate`. It lists the newest review reports. Choose one.
2. It shows the backlog and **asks you to confirm the scope** before changing anything. Every Blocker and
   High finding must be fixed unless you explicitly defer it.
3. For each finding: fix, unit test, green. Then the full regression once. The report is annotated in
   place.
4. It recommends a re-review (required if a Blocker was fixed) and offers to raise a pull request of the
   changes through `pr-generator`.

For a full-codebase security audit (not limited to one story's changes), use `/code-security-review`
(Part 11).

---

# Part 9: Existing-System Documentation Maintenance

Every cycle on an existing codebase plans against a description of the existing system. Stitching keeps
that description true to the merged code, so the next cycle (or one running in parallel) never designs
against code the description is missing.

## 9.1 Documentation Sources

| # | Situation at the start of a cycle | What happens |
|---|---|---|
| 1 | `aire-archives/local-re/spec/plans/` holds documents stitched by `/stitch-delta-local` | Copied into `spec/plans/` and reused. Reverse engineering is skipped, ATLAS is not contacted |
| 2 | `spec/plans/atlas-deep-dive.md` is already in the repository | Reused as it is |
| 3 | ATLAS holds a deep dive and the Helix MCP is connected | Copied verbatim into `spec/plans/atlas-deep-dive.md`, with its source recorded |
| 4 | None of these | The Helix connect checkpoint: **A)** connect and start again, or **B)** generate the documents locally with reverse engineering |

When a cycle starts, it also warns about any story merged after the documents were last stitched.

## 9.2 Stitch Timing

| Moment | Branch | Way 1 | Way 2 |
|---|---|---|---|
| After **every** `[STORY]` pull request merges (including those from `epic-enhancement` and `epic-bugfix`) | Base branch, pulled | `/stitch-delta-local` | `/stitch-delta` |
| After the cycle pull request (`[EPIC]`, `[BUG]` or `[ENH]`) merges | Base branch, pulled | `/stitch-delta-local` | `/stitch-delta` |

One run handles everything pending of both kinds. Skip stitching only for the first cycle of a new
project (there is nothing to stitch yet).

## 9.3 Stitch Commands

**`/stitch-delta` (with ATLAS):**

- **Story stitch** (after a story merges): refreshes the **whole** ATLAS deep dive against the merged
  code and moves its "Synced to" line to the commit it now describes. No ledger row and no pull request.
  its audit goes to the story's own folder on the Epic branch.
- **Cycle stitch** (after a cycle merges): reads every unstitched delta from its archive, refreshes the
  whole deep dive again (every section is refreshed, kept only on re-verification, or removed), appends
  one row per delta to `aire-archives/stitch-ledger.md`, and raises a `[STITCH]` pull request into the
  base branch. Merge it manually. It never touches `spec/`, `src/` or `tests/`.
- It checks the ATLAS version before writing and reads the write back to confirm it. The ledger and a
  header marker together guard against publishing the same cycle twice.

**`/stitch-delta-local` (without ATLAS):**

- After every story merge and every cycle merge, it refreshes every local reverse-engineering document
  against the merged code in `aire-archives/local-re/spec/plans/`, appends a row to the local ledger
  beside them, and raises a `[STITCH]` pull request. Merge it manually.
- On its first run it starts from the documents the cycle generated.
- It is the only writer of that folder and runs one at a time through its own pull request, so parallel
  cycles never conflict over it.

---

# Part 10: AI-Origin Defect Detection

When a bug goes through the bug flow (Part 3) or `epic-bugfix` (Part 5.2), the framework works out
whether the code that caused it was AI-generated. It is answered from git history, never by guessing,
and the unit of attribution is the **defective line**, not the file.

1. **Find the broken lines.** The impact analysis pins the defect to exact lines in exact files, for
   example `src/api.ts:88-95`.
2. **Ask git who wrote each line.** `git blame -w -M -C -L` finds the commit that last really changed
   it. If that commit only reformatted, renamed or moved code, `git log -L` goes further back to the
   commit that wrote the faulty logic. For a bug caused by something missing, the enclosing block is
   used.
3. **Check that commit for AIRE's markers:** the pull request's `ai-generated` label (found through the
   host's API, so it survives a squash merge), a Claude co-author line, or an `AIRE-Version:` trailer.
4. **Verdict per line range:**

   | Evidence | Verdict |
   |---|---|
   | At least one marker | **AI-generated**, with the commit, pull request and marker recorded |
   | No marker, and a person wrote it | **Human** |
   | The history cannot be reached | **Undetermined** (never labelled) |

5. **Label:** if at least one defective line is AI-generated, the bug gets the `ai-generated-defect`
   tag automatically, verified, with the evidence logged. Mixed verdicts are kept per line range in
   `impact-analysis.md`, never merged into one.
6. **Link:** whatever the verdict, the bug is linked to the work item that shipped the line (found from
   the pull request title, commit subject or branch name), with a comment recording the direction:
   `Caused by work item #4821 — <one-line reason>`.
7. If the fix later touches lines that were not in the impact analysis, those lines are checked the
   same way, and the tag is added then if needed.

---

# Part 11: Skills and Keywords Reference

Start a skill with `/<name>` or by describing what you want.

| Skill | Who | When | Branch |
|---|---|---|---|
| `/intent-intake` | Intent Architect | An idea needs to become an Epic, Enhancement story or Change request story in Azure DevOps | Any (writes no local files) |
| `/intent-refinement` | Intent Architect, with engineers | A thin Epic or story needs full detail before building | Any |
| `/story-audit` | Anyone | Check whether an Epic or story is ready (Ready, Needs Work or Incomplete) and fill the gaps | Any |
| `/ve-implement` | Verification Engineer | Write or refresh one story's test plan. Also run by the design handoff for every story | Any. Publishes through the `[TEST]` pull request (Epic) or a `ve/...` pull request (bug, enhancement) |
| `/ve-list-work` | Verification Engineer | List work by live status, approve or reject, or change a test plan | Any. Never switches it |
| `/raise-defect` | Verification Engineer | A bug found while testing | Any |
| `/pr-generator` | Developer | Raise a pull request yourself. Workflows run it for you | The branch to raise from |
| `/pr-review` | Reviewer | Review any pull request with tagged inline comments. Workflows run it for you | Any |
| `/code-security-review` | Anyone | Audit the whole codebase against the 16 Security Baseline rules. Report in `reports/code-security-reviews/` | Any |
| `/reverse-engineering-root` | Developer or Architect | Regenerate the cycle's root existing-system documents on demand | An open cycle's Epic, bug or enhancement branch only |
| `/archive-epic` | Intent Architect (Epic), Developer (bug, enhancement) | Close a cycle | The cycle branch |
| `/stitch-delta` | Whoever merged | After a story or cycle merge, with ATLAS | Base branch |
| `/stitch-delta-local` | Whoever merged | After a story or cycle merge, without ATLAS | Base branch |

**Keyword workflows** (typed exactly, no slash):

| Keyword | Use it for |
|---|---|
| `using aire annexus implement <Epic>` | Start an Epic cycle |
| `dev-implement` | Build one Epic story |
| `ticket-implement <TICKET-ID>` | A bug or enhancement ticket outside an open Epic |
| `epic-enhancement <TICKET-ID or description>` | A behaviour change while an Epic is open |
| `epic-bugfix <TICKET-ID or description>` | A defect in what an open Epic built |
| `epic-change-request <TICKET-ID>` | A changed requirement while an Epic is open |
| `pr-fix [PR-NUMBER]` | Review comments on an AIRE pull request |
| `code-review` | A read-only review of one story or all stories |
| `remediate` | Fix the findings of a review report |
| `bug-fix-implement` | Resume a stopped bug fix (normally reached through `ticket-implement`) |

---

# Part 12: Troubleshooting

| Symptom | Cause | Resolution |
|---|---|---|
| `dev-implement` stops: "Cannot start Story N.M yet ... depends on story X.Y, whose PR is NOT yet merged" | A prerequisite story is not merged into the base branch | Get that pull request approved and merged, then type `dev-implement` again. Pick another ready story meanwhile |
| `dev-implement` refuses the story you typed | It is already past ToDo (someone else claimed it, or it is in testing), or it is not a story of this Epic | Pick another story. Check the board |
| The run stops before the commit, naming another story's pull request | This story's real changes overlap a story still in flight | Merge the named pull request first, then type `dev-implement` again |
| "SELF-HEALING LIMIT REACHED" | A gate still fails after 3 attempts | Follow the message: reproduce, fix by hand, do not commit, type the resume keyword (Part 2, Step 15) |
| "These changes would pass the gate by weakening it" | Your manual fix deleted, skipped or weakened a test, or suppressed a finding | Revert those changes, fix the real problem, type the resume keyword again |
| "HELIX MCP REQUIRED, connect Atlas to continue" | Existing codebase, and no deep dive locally or on ATLAS | Way 1: answer `B`. Way 2: answer `A`, connect Helix or create the deep dive, start again |
| `Board "<board>" has no column named "<status>"` | Your Azure DevOps board lacks a column AIRE needs | Add the column in Board settings, Columns, then say continue |
| `az` commands fail, or "run az login first" | Azure CLI not signed in, or the PAT expired | `az login` / `az devops login`, then continue |
| A push fails during a commit step | Network, permissions, or a protected branch | Push the named branch yourself, then continue. The Verification Engineer cannot start until the design and `[TEST]` pushes are on origin |
| "AIRE document check: ..." messages | A document is missing a prerequisite, or is malformed | Usually nothing: AIRE fixes it. If it repeats, run `node aire-workflow/hooks/check-docs.cjs status` |
| A write is blocked by the document check | The document's prerequisites are missing or unfinished | Finish the earlier stage (answer its questions, approve it) first |
| "Removed a leftover .aire-docs/ ..." | A previous story run ended without closing the docs worktree | Nothing. Everything committed was already on origin. Never move or rename `.aire-docs/` |
| The working tree must be clean | A cycle or story branch cannot be cut over uncommitted changes | Commit, stash or discard your changes, then retry |
| `ticket-implement` says an Epic cycle is open here | This clone holds an open Epic | **A)** deliver it inside the Epic, or **B)** run it from a separate clone |
| A keyword did nothing | It was described in your own words | Type the keyword exactly, for example `dev-implement` |
| `code-review` behaves like a different tool | Claude Code's built-in `code-review` skill is still on | Turn it off ([README Prerequisite 5](README.md#5-turn-off-claude-codes-built-in-code-review-skill)) and restart Claude Code |
| Figma steps fail | The Figma MCP is not connected in this session | `/mcp`, select figma, Authenticate. Or switch the cycle to HTML mockups when asked |
| A different Epic is already recorded | The clone holds another cycle's state | Choose which to keep when asked. Never delete `runtime-artifacts/` by hand |
| A merged story fails testing | A merged pull request cannot be updated | Reject it in `/ve-list-work` and raise a defect. Fix it with `epic-bugfix` |

---

# Part 13: Quick Reference

## 13.1 Commands by Role

**Intent Architect**

```
/intent-intake                            capture the idea as an Epic
/intent-refinement                        refine it
using aire annexus implement <Epic link>  start the cycle (base branch, clean tree)
                                          answer requirements and story questions, approve both
/archive-epic                             on the Epic branch, once every story is Closed
/stitch-delta-local                       on the base branch, after the Epic PR merges (Way 2: /stitch-delta)
epic-change-request <ID>                  a changed requirement, with the pod
```

**Architect**

```
answer the design question files, approve each design document
approve package-dependencies.md at the design handoff
```

**Developer**

```
dev-implement                   build one story (from the clean, pulled base branch)
pr-fix <PR-NUMBER>              fix review comments on an AIRE pull request
                                merge after two approvals; after the DEV deploy move the story to Ready for Testing
/stitch-delta-local             after every story merge (Way 2: /stitch-delta)
ticket-implement <ID>           a bug (A) or enhancement (B) outside an open Epic
epic-enhancement <ID|text>      a behaviour change inside an open Epic
epic-bugfix <ID|text>           a defect inside an open Epic; afterwards bug to Resolved, story to Ready for Testing
code-review / remediate         on demand
```

**Verification Engineer**

```
review the test plans at the design handoff; merge the [TEST] pull request
/ve-list-work   A               list by live status; move Ready for Testing stories to In Testing
/ve-list-work   B               1.1 approve, 4823 reject, 4840 approve
/ve-list-work   C               change a test plan
/raise-defect                   log a bug (opens automatically on reject)
```

## 13.2 Approval Checkpoints

| # | Checkpoint | Cycle | Choices |
|---|---|---|---|
| 1 | Reverse-engineering documents (when generated) | All | Request Changes / Approve & Continue |
| 2 | `requirements.md` | All | Request Changes / Approve & Continue |
| 3 | Story set (Epic) or the single story (bug, enhancement) | All | Request Changes / Approve & Continue |
| 4 | Application Design (when it runs) | All | Request Changes / Approve & Continue |
| 5 | Each design stage that runs | All | Request Changes / Continue to Next Stage |
| 6 | `package-dependencies.md` | All | Request Changes / Continue to Next Stage |
| 7 | UI/UX mockups (when opted in) | All | Request Changes / Continue to Next Stage |
| 8 | Test plans | All | Request Changes / Continue to Next Stage |
| 9 | The change document | `epic-enhancement`, `epic-bugfix`, `epic-change-request` | A) Request Changes / B) Approve |
| 10 | Every pull request | All | Human review and merge (never AIRE) |
| 11 | `/ve-list-work` and `/raise-defect` moves | All | Confirm before anything moves |

## 13.3 Stage Outputs

| Stage | Output |
|---|---|
| Intent intake and refinement | The Epic or story in Azure DevOps |
| Workspace Detection | `epic-brief.md`, `## Tracker` and `## Branching` in `aire-state.md`, the cycle branch |
| Reverse engineering | The existing-system documents in `spec/plans/` |
| Requirements Analysis | `requirements.md` |
| User Stories | `stories.md`, `personas.md`, stories on the board |
| Dependency Graph | `dependency-graph.yml` |
| Workflow Planning | `executions.md` |
| Application Design | `application-design.md` |
| Design stages | `functional-design.md`, `nfr.md`, `infrastructure-design.md` |
| Design handoff | `package-dependencies.md`, `architecture.md`, `judge-rubrics.md`, `ui-ux-design.md` and `ui-ux/`, the test plans |
| `dev-implement` (per story) | Code and tests on `story/...`. Evidence in `reports/`. A `[STORY]` pull request |
| `/archive-epic` | `spec/plans/delta/...`, then `aire-archives/<type>/<ID>-<name>/` |
| Stitch | Refreshed existing-system documents. A ledger row |

---

# Frequently Asked Questions

**Q: Do we have to follow this exact order?**
A: Yes, for the parts the framework enforces. Code cannot start before the design handoff, a story
cannot start before its prerequisites merge, and a cycle cannot close before its archive. Within those
limits, stories run in parallel.

**Q: Can the framework merge a pull request, or move a story to Ready for Testing, for us?**
A: No. Every pull request is merged by a person, and Ready for Testing (stories) and Resolved (bugs)
are moved by the developer on the board after the DEV deploy.

**Q: Several developers want to work at once. How?**
A: Each developer uses their own clone and runs `dev-implement` on a different ready story, following
the dependency graph's lanes. Parallel stories never touch the same file, and each run keeps its own
state, so nothing conflicts.

**Q: I closed my session in the middle of a stage. Did I lose anything?**
A: No. Open Claude Code in the same repository and type what you typed to start. The state and audit
files in the repository carry everything.

**Q: Can I edit `stories.md`, `requirements.md` or an approved test plan by hand?**
A: No. `dev-implement` builds against the approved acceptance criteria and test plan. Use
`epic-change-request` when a requirement changed, `epic-enhancement` for a small behaviour change, and
`/ve-list-work` Option C for a test plan.

**Q: Do we have to produce UI mockups?**
A: No. The mockup stage is offered at Requirements Analysis. If you already have wireframes or designs,
place them in `spec/context-project/new-references/` (or give a Figma link) and the framework builds
from them.

**Q: A gate keeps failing. Can I lower the coverage bar or skip a test?**
A: No. Gates are never skipped or weakened. Fix the cause by hand and hand the work back with the
resume keyword (Part 2, Step 15).

**Q: We do not use ATLAS. Is anything missing?**
A: No. Answer `B` at the Helix connect checkpoint and `no` to the ATLAS artifact question, and use
`/stitch-delta-local` wherever this runbook says stitch. The local documents carry forward from cycle
to cycle in `aire-archives/local-re/`.

**Q: Where is the record of what happened in a cycle?**
A: `aire-archives/<epics, bugs or enhancements>/<ID>-<name>/` on the base branch: every document, every
piece of evidence, the state and the complete audit trail. The test plans stay in `test-plans/`.

**Q: How do we get a newer framework version?**
A: Option A repositories receive an `[AIRE] Framework update` pull request. Merge it. Option B
repositories run `aire-annexus update` (see the [README](README.md#updating-to-the-latest-framework)).
