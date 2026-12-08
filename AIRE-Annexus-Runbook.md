# AIRE ANNEXUS RUNBOOK

**Date:** 2026-11-17

---

## Why This Document Exists

> *"A pod is handed an intent and a codebase. What should they actually do with AIRE Annexus?"*

This runbook answers that question for every process AIRE supports. For each one it tells you:

- Who runs each step, and from which branch.
- Exactly what to type.
- Which questions you will be asked, and where you answer them.
- Which documents you approve, and what the framework does on its own.
- What you should have at the end of each step, and what to do when something stops.

The detailed flow diagrams for
every process are in [aire-workflow/aire-workflow-diagram.md](aire-workflow/aire-workflow-diagram.md).
Installation details and prerequisites are in the [README](README.md).

## Contents

- [Part 1: Reference Information](#part-1-reference-information)
- [Part 2: Epic Delivery Process](#part-2-epic-delivery-process)
- [Part 3: Bug-Fix Process](#part-3-bug-fix-process)
- [Part 4: Enhancement Process](#part-4-enhancement-process)
- [Part 5: Mid-Epic Changes](#part-5-mid-epic-changes)
- [Part 6: Verification Engineer Procedures](#part-6-verification-engineer-procedures)
- [Part 7: Rejected Pull Request Resolution](#part-7-rejected-pull-request-resolution)
- [Part 8: Existing-System Documentation Maintenance](#part-8-existing-system-documentation-maintenance)
- [Part 9: AI-Origin Defect Detection](#part-9-ai-origin-defect-detection)
- [Part 10: Skills and Keywords Reference](#part-10-skills-and-keywords-reference)
- [Part 11: Code Review Remediation](#part-11-code-review-remediation)
- [Frequently Asked Questions](#frequently-asked-questions)

---

# Part 1: Reference Information

AIRE Annexus is an Agentic framework. It takes a business intent
through requirements, user stories, design, development and testing, and turns it into a fully
reviewed product. Each stage produces documents that the pod reviews and approves before the next
stage begins, and every decision is recorded in an audit trail kept in the project repository. Work
items are tracked in Azure DevOps Boards.

## 1.1 Roles and Responsibilities

| Role | Responsibilities |
|---|---|
| **Intent Architect** | Shapes the Epic, change request or enhancement, starts the Epic cycle, answers the planning questions along with the whole pod, approves the requirements and the stories, and closes the cycle |
| **Architect** | Answers the technical design questions and approves each design document and the package versions |
| **Developer** | Builds one story at a time with `dev-implement`, addresses review comments with `pr-fix`, and reviews and merges pull requests together with the Verification Engineer |
| **Verification Engineer** | Owns and approves the test plans, checks each story's merged code with `/ve-validate` and `/ve-regression` skills, tests each story in the DEV environment and records the outcome with `/ve-list-work` skill |


## 1.2 Work Item Statuses and Ownership

**Stories:**

| Status | Moved by | How |
|---|---|---|
| **ToDo** | AIRE Annexus, automatically | When the approved story set is pushed to Azure DevOps board by the framework |
| **In Progress** | AIRE Annexus, automatically | When a developer picks a story with `dev-implement`. The story is also assigned to that developer automatically |
| **Ready for Testing** | The Developer | Manually on the board after the pull request is merged manually |
| **In Testing** | The Verification Engineer | Manually On the board, or by naming the story when `/ve-list-work`skill Option A offers to move it |
| **Bug fixing** | The Verification Engineer | By rejecting the story in `/ve-list-work`skill Option B, or by raising a defect linked to the story with `/raise-defect` skill |
| **Closed** | The Verification Engineer | By approving the story in `/ve-list-work` skill Option B |

**Bugs:**

| Status | Moved by | How |
|---|---|---|
| **New** | The Verification Engineer | Using `/raise-defect` skill it creates the bug in this status automatically |
| **Active** | AIRE Annexus, automatically | When a developer starts the bug with `ticket-implement` or `epic-bugfix` |
| **In-Revision** | The Developer or AIRE Annexus (after confirming from developer) | Manually on the board by the developer or by the framework when the bug cannot be reproduced or contradicts the approved requirements. A comment with the evidence is posted for the Verification Engineer. |
| **Resolved** | The Developer | Manually on the board after the bug fix PR is merged |
| **Closed** | The Verification Engineer | When the retest passes and bug is fixed or the bug is agreed not to be a bug, both should be handled using `/ve-list-work` skill Option B |

**Change request story** (created with `/intent-intake`; its stories are the story `epic-change-request` creates for it and every story it amends in place):

| Status | Moved by | How |
|---|---|---|
| **In Progress** | AIRE Annexus, automatically | When `epic-change-request` is approved and applied. It is also assigned to the person who ran it |
| **Closed** | The Verification Engineer | When `/ve-list-work` skill Option B closes the last of its stories, it closes with it automatically. `runtime-artifacts/aire-state.md` records it as Closed |


> **Note:** The board must have a column for every status above, with the same name.


## 1.3 File Structure

| Location | Contents | 
|---|---|
| `src/` | All application code  | 
| `tests/unit/`, `tests/api/` | Unit tests and API contract tests| 
| `spec/plans/` | Every planning and design document, the deep dive, and the cycle's `delta/` when `/archive-epic` skill is used to close the cycle | 
| `spec/spec-generation/` | Question files for pod to answer and generation plans | 
| `spec/context-project/` | Additional Documents or wireframes provided by the pod: `existing-knowledge/` and `new-references/`, and the team's coding standards in `coding-guidelines/` | 
| `test-plans/<cycle>/` | The test plans | 
| `reports/` | Evidence of all testing and activities performed by the framework it includes: `unit-test-evidence/`, `api-contract-test-evidence/`, `eval-evidence/`, `reviews/`, `code-security-reviews/`, `ticket-summary/`, `pr-feedback/`, `hooks-log/` (written only by the hooks) | 
| `runtime-artifacts/` | `aire-state.md` (state), `audit.md` (audit trail) and `stories/<key>/` (one folder per story run) | 
| `aire-archives/` | One folder per closed cycle, the stitch ledger, and `local-re/` (the local existing-system documents) |


## 1.4 Process Selection

| Situation | Command |
|---|---|
| An idea with no Epic yet | `/intent-intake` skill, then `/intent-refinement` skill to create a Epic on Azure Devops Board | 
| An Epic to build (on a new or existing codebase) | `using aire annexus implement <Epic link>` | 
| A bug ticket | `ticket-implement <TICKET-ID>`, then answer **A** to invoke bug flow | 
| An enhancement ticket | `ticket-implement <TICKET-ID>`, then answer **B** to invoke enhancement flow | 
| A small behaviour change while an Epic is open | `epic-enhancement <TICKET-ID or description>` | 
| A bug found in between an open Epic | `epic-bugfix <TICKET-ID or description>` | 
| To incorporate a major change mid-Epic cycle | `epic-change-request <TICKET-ID>` | 
| To fix code based on the comments on a open PR | `pr-fix <PR-NUMBER>` |
| To review the stories built so far, or check existing code against coding guidelines added later | `code-review` (Part 11) |
| To build a remediation story created from a code review | `remediate <TICKET-ID>` (Part 11) |


---

# Part 2: Epic Delivery Process

The full path for a new piece of work, from idea to merged Epic, on a new (greenfield) or existing
(brownfield) codebase. The two differ only in Step 4 (existing-system truth). Everything else is the
same.


**Responsibilities:**

| Step | Owner |
|---|---|
| 1–2 Capture and refine the intent | Intent Architect |
| 3–10 Start the workflow, requirements, stories, planning | Intent Architect, with the pod |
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
   - an **Epic** (the normal case)
   - an **Enhancement story** (labelled `enhancement`, standalone, built later with
     `ticket-implement <TICKET-ID>`) 
   - a **Change request story** (labelled `change-request`, linked to a Epic, applied later
     with `epic-change-request <TICKET-ID>` command)
2. It asks whether you have a **document** to work from (a PRD, research notes, a Confluence page, a
   deck etc) or would rather **explain in plain English**.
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
   using aire annexus implement 4800                                                         # an Epic ID (the project name which the work item belongs to is asked if it cannot be derived automatically by the framework)
   ```

3. **Workspace Detection runs.** It always runs in the order below. Most of it is automatic, and
   each point says when you are asked something.

   - **First, the welcome message appears.** 
   - **Next, the framework checks whether this project was started before.** If
     `runtime-artifacts/aire-state.md` already exists, the work is not started over. You see a
     "Welcome back" summary with the current phase, the current stage, the last completed step and the
     next step, and you choose A) continue where you left off or B) review an earlier stage. If the
     file does not exist, a new cycle starts and every point below runs.
   - **Then your base branch is brought up to date with the remote.** The framework fetches from
     `origin` and fast-forwards your local base branch, so it works against the latest merged code. If
     you have uncommitted changes, or your branch and the remote have diverged, nothing is overwritten:
     the framework shows you the situation and asks whether to stash, commit or continue as you are.
   - **Next, the Epic is captured.** The Epic you gave is recorded as the Parent Epic, and its content
     is copied into `spec/plans/epic-brief.md`. That file is the main input for requirements and
     stories. If a different Epic is already recorded from an earlier run, you are asked which one to
     keep.
   - **Then the framework scans the repository to find out whether the project is greenfield or
     brownfield.** It looks for source code files, build files such as `package.json` or `pom.xml`,
     and a project structure. No existing code means a greenfield (new) project. Existing code means a
     brownfield project. On a brownfield project, the framework also records where the existing code
     lives as the **Code Root** in `runtime-artifacts/aire-state.md`.
   - **Then the base branch is recorded and announced.** The branch you started on is recorded as the
     base branch.
   - **Next, the Epic branch is created.** `epic/<EPIC-ID>-<title>`, for example
     `epic/4800-payment-portal`, is cut from the base branch. It holds the cycle's documents only,
     never code.

### Step 4: Existing-System Documentation (Existing Codebases Only)

**Runs:** automatically during Workspace Detection, on an existing codebase. A greenfield
project with no existing system skips it silently.

It looks in this order:

| # | What the framework finds | What happens |
|---|---|---|
| 1 | `aire-archives/local-re/spec/plans/` holds local documents kept current by `/stitch-delta-local` | Copied into `spec/plans/` and reused. Reverse engineering is skipped |
| 2 | `spec/plans/atlas-deep-dive.md` already in the repository | Reused as it is. ATLAS is not contacted. Reverse engineering is skipped |
| 3 | ATLAS holds a deep dive and the Helix MCP is connected | Copied verbatim into `spec/plans/atlas-deep-dive.md`, with its source recorded. Reverse engineering is skipped |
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
  working without ATLAS, so it closes with `/stitch-delta-local` skill.
- **Way 2: answer `A`**, connect Helix or create the deep dive on ATLAS, then type `using aire annexus implement <epic>` again.

**Reverse engineering** (If you select option `B`):

1. The framework analyses the code base and writes the business overview, architecture, code
   structure, API documentation, component inventory, interaction diagrams, technology stack,
   dependencies and code quality documents into `spec/plans/`. Each one carries a banner stating
   that it was derived locally without ATLAS.
2. **Review the documents and choose:**
   - **Request Changes:** say what to change. The documents are revised and presented again.
   - **Approve & Continue:** the workflow moves on to Requirements Analysis.


### Step 5: ATLAS Artifact Synchronisation

**Who:** Intent Architect, with the pod · **Answer:** `yes` or `no`, in the chat

Asked once per cycle:

```
Push the artifacts this cycle creates (spec/, runtime-artifacts/, reports/ — never code) to Atlas
through the Helix MCP? (yes/no)
```

| Answer | What happens |
|---|---|
| **yes** | A team-visible folder named after the cycle (for example `4800-payment-portal`) is created on ATLAS, and before every commit the framework uploads the documents, plans, state and evidence it wrote into it. Code and tests are never sent. |
| **no** | Everything stays in the repository only |


### Step 6: Context Documents

**Who:** Intent Architect, with the pod · **Answer:** in the chat

Before answering, place any documents you want AIRE to read in the three folders it has just created:

```
spec/context-project/
  existing-knowledge/          notes on how the current system works (existing codebases only)
    Payments.Api/              one subfolder per module, named exactly after it
      interview.md
  new-references/              what to build
    wireframes/checkout-flow.png
    api-spec.yaml
  coding-guidelines/           your team's coding standards, as .md files
    naming-conventions.md
```

```
1) Existing knowledge: notes on how the current system works.
   Place under spec/context-project/existing-knowledge/      (existing codebases only)
2) New references: what to build (wireframes, mockups, API specs, diagrams).
   Place under spec/context-project/new-references/
   A Figma design can be given as its figma.com/design/... link instead.
   The code will then match the Figma frames or the UI screenshots and
   mockups placed here exactly.
3) Coding guidelines: your team's coding standards as .md files (naming,
   file and folder layout, patterns, error handling, testing style).
   Place under spec/context-project/coding-guidelines/
   e.g. spec/context-project/coding-guidelines/naming-conventions.md
   You can add or change these files at any time. All generated code uses
   the files in this folder as its coding guidelines. Leave it empty to skip.
```

- **Coding guidelines** (part 3): all generated code uses every `.md` file in
  `spec/context-project/coding-guidelines/` as its coding guidelines. Add or change the files at any time, and the latest version is always used. An empty
  folder changes nothing. Code review reports any change that does not follow a guideline, and it is
  fixed before the pull request is raised. A standalone `code-review` checks every line of the
  reviewed code, so code written before a guideline was added is caught too (Part 11).
- Every path or design link you give is registered as a design reference. AIRE reads its actual
  content in the stage that needs it.
- **A Figma link** in part 2 means the screens are built exactly as the Figma frames show them (layout,
  spacing, sizes, colours, fonts, text, icons and images), read through the Figma MCP (make sure you connect figma mcp before this stage). After building
  each screen the framework compares it with its frame, element by element, and fixes every difference
  before the commit.
- **UI screenshots, mockups and wireframes** (PNG, JPG or PDF) placed in
  `spec/context-project/new-references/` and given in part 2 are also built exactly as they show.

### Step 7: Requirements Analysis

**Who:** Intent Architect, with the pod · **Checkpoint:** Request Changes / Approve & Continue

The aim of this stage is to agree exactly what the Epic must do before anything is designed or
built, so the requirements can be frozen.

1. **The framework reads the Epic** (`epic-brief.md`), plus the existing-system documents on an
   existing codebase (if brownfield project), and looks for anything that is missing or unclear.
2. **It writes its questions into a file:**
   `spec/spec-generation/requirement-verification-questions.md`. The questions cover what the
   product must do, how well it must do it (speed, security, scale, ease of use), who uses it and how,
   the business goals and limits, the other systems it connects to, and the error and edge cases.
   Each question offers options (A, B, C ...) and always an "Other" option for your own
   answer, followed by an `[Answer]:` line.
3. **The Intent Architect answers the questions with the whole pod.** Open the file, answer each question , save it, and reply `done` in the
   chat.
4. **The framework checks every answer.** If an answer is vague (for example "not sure", "depends" or
   "a mix of"), or two answers contradict each other, it adds follow-up questions to the file and
   waits again. It does not write the requirements until every question has a clear answer.
5. The same file asks which **optional extensions** to turn on. The Security Baseline (16 rules) is
   always on and is never asked.

   | Extension | What it adds when on |
   |---|---|
   | Resiliency | Resilience rules (timeouts, retries, degradation) enforced in design and code |
   | Property-based testing | Property-based tests alongside the unit tests |
   | UI/UX mockups | A mockup stage at the design handoff (Step 13)|

6. **The framework writes `spec/plans/requirements.md`** from the Epic and your answers. Every
   requirement gets a permanent ID (`REQ-F-01` for what the product does, `REQ-NF-01` for how well it
   does it), which the stories refer to later.
7. **Review `spec/plans/requirements.md` with the whole pod** and choose Request Changes or Approve &
   Continue.
8. On your **approval** the planning documents are committed and pushed on the Epic branch.

**Document hooks** check every document AIRE writes, in this and every later stage, so no document is ever
written before the documents it depends on are written, and make sure the document always contains
the required sections. When a check fails, the hook fails and the framework fixes the document before
it moves ahead.

### Step 8: User Stories

**Who:** Intent Architect, with the pod · **Checkpoint:** Story Set Approval (Request Changes /
Approve & Continue)

The aim of this stage is to split the approved requirements into stories that developers can
build in parallel.

1. **The team size question.** The framework writes one question into
   `spec/spec-generation/team-size-question.md`: how many developers will build the stories. It is
   asked once per cycle. Stories are sized so that at least that many stories can be built
   in parallel. Write the number after `[Answer]:` in the question file and reply `done` in the chat.
2. **The story plan questions.** The framework writes a story plan into
   `spec/spec-generation/story-generation.md`, with the questions it needs answered to write good
   stories: who the users are, how big each story should be, how detailed the acceptance criteria
   should be, the main user journeys, the business goals and the technical limits. It always asks two
   questions other then the one's mentioned above:
   - **How many stories to create**, with a recommended number and the reasons for it. Reply `ok` to
     accept it, or give your own number.
   - **Design references to attach to the stories**: paste the links, or answer No.
3. **The Intent Architect answers the questions with the whole pod**, after each `[Answer]:` line, and
   replies `done` in the chat. If an answer is vague, the framework adds follow-up questions.
4. All stories are generated into `spec/plans/stories.md`, with `spec/plans/personas.md`.
   Every story has:
   - a user-story narrative and numbered acceptance criteria.
   - `Covers:` the requirement it implements (every requirement must be covered by at least one story).
   - `Touches:` the files and components it will create or change.
5. **Review the story set with the whole pod and choose:**
   - **Request Changes:** say what to change. The set is revised and presented again.
   - **Approve & Continue:** every story is created in Azure DevOps board as a User Story, set to **ToDo**,
     tagged with `aire-anx-v<version>` and
     linked to the Parent Epic. 

### Step 9: Dependency Graph

**Who:** Automatic, immediately after the push

1. The framework works out, for every story, which other stories must exist first (its `requires`
   list), from the acceptance criteria and from what each story creates or uses. You are never asked.
2. **Independence rule:** two stories that can run in parallel never touch the same file, so their pull
   requests cannot conflict. Where two stories would share a file, one is made to require the other.
3. It writes `spec/plans/dependency-graph.yml`, adds `Requires` to every story, and shows the waves and
   one suggested lane per developer, with the stories that can start now.
4. `stories.md`, `personas.md`, `dependency-graph.yml`, the state and the audit are committed and pushed
   to the Epic branch together.


### Step 10: Workflow Planning

The framework decides which design stages this Epic needs, and at what depth, and records the reasons
in `spec/plans/executions.md` with a diagram of the plan. It shows the plan and continues. 

### Step 11: Application Design (Conditional)

**Who:** Architect · **Checkpoint:** Request Changes / Approve & Continue

Runs only when new components or services are needed, or component methods, business rules or
dependencies need defining. Otherwise it is skipped and the skip is recorded.

1. **The framework writes its questions into**
   `spec/spec-generation/application-design-generation.md`. They ask how the application should be
   split into components, what each component must offer to the others, how the services work
   together, how components depend on each other, and which design patterns to follow.
2. **The Architect answers the questions**, after each `[Answer]:` line, and replies `done` in the chat. If an
   answer is vague, the framework adds follow-up questions.
3. **Review `spec/plans/application-design.md`** (the components, their methods, the services and how
   they depend on each other) **and choose:**
   - **Request Changes:** say what to change. The design is revised and presented again.
   - **Approve & Continue:** the workflow moves into next phase.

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

These four stages run once for the whole Epic, in the order below, and only the ones Workflow
Planning selected. A stage that is not needed is skipped and the skip is recorded. No code is written
here. On an existing codebase the existing architecture is the starting point, and each document
records the change from it.

#### Step 12.1: Functional Design (Conditional)

**Who:** Architect · **Checkpoint:** Request Changes / Continue to Next Stage

Runs when the Epic brings new data models or schemas, or complex business logic or rules.

1. **The framework writes its questions into**
   `spec/spec-generation/functional-design-generation.md`. They ask about the main business objects
   and how they relate, the business rules and checks, how data flows in and out, the other systems it
   talks to, the error cases and edge cases, and the screen components when there is a user
   interface. Only what the requirements, the stories and the application design do not already
   answer is asked.
2. **The Architect answers the questions**, after each `[Answer]:` line, and replies `done` in chat. If an
   answer is vague, the framework adds follow-up questions.
3. **Review `spec/plans/functional-design.md`** (the business logic, the business objects, the rules,
   and the screen components and user interaction flows when there is a user interface) **and
   choose:**
   - **Request Changes:** say what to change. The document is revised and presented again.
   - **Continue to Next Stage:** the functional design is approved and the next selected stage starts.

#### Step 12.2: NFR Requirements (Conditional)

**Who:** Architect · **Checkpoint:** Request Changes / Continue to Next Stage

NFR means non-functional requirements: how well the product must work, rather than what it does. Runs
when there are performance, security or scalability targets, or a technology stack to choose.

1. **The framework writes its questions into**
   `spec/spec-generation/nfr-requirements-generation.md`. They ask about the expected load and growth,
   response times, uptime and recovery, security and compliance, the technology stack, reliability and
   monitoring, maintainability, and ease of use and accessibility.
2. **The Architect answers the questions**, after each `[Answer]:` line, and replies `done` in chat. If an
   answer is vague, the framework adds follow-up questions.
3. **Review `spec/plans/nfr.md`** (its NFR Requirements section: the targets the product must meet and
   the chosen technology stack) **and choose:**
   - **Request Changes:** say what to change. The section is revised and presented again.
   - **Continue to Next Stage:** the NFR requirements are approved and the next selected stage starts.

#### Step 12.3: NFR Design (Conditional)

**Who:** Architect · **Checkpoint:** Request Changes / Continue to Next Stage

Runs when NFR Requirements ran. It decides how the system will meet those targets.

1. **The framework writes its questions into** `spec/spec-generation/nfr-design-generation.md`. They
   ask how failures are handled and retried, how the system scales, how it meets its speed targets,
   how security is built in, and which supporting parts it needs (queues, caches and similar).
2. **The Architect answers the questions**, after each `[Answer]:` line, and replies `done` in chat. If an
   answer is vague, the framework adds follow-up questions.
3. **Review the NFR Design section** that is added to `spec/plans/nfr.md` (the NFR Requirements section
   above it is never changed) **and choose:**
   - **Request Changes:** say what to change. The section is revised and presented again.
   - **Continue to Next Stage:** the NFR design is approved and the next selected stage starts.

#### Step 12.4: Infrastructure Design (Conditional)

**Who:** Architect · **Checkpoint:** Request Changes / Continue to Next Stage

Runs when environments, hosting or cloud resources change.

1. **The framework writes its questions into**
   `spec/spec-generation/infrastructure-design-generation.md`. They ask about the cloud provider and
   environments, compute, databases and storage, messaging, networking, monitoring and logging, and
   what is shared between services.
2. **The Architect answers the questions**, after each `[Answer]:` line, and replies `done` in chat. If an
   answer is vague, the framework adds follow-up questions.
3. **Review `spec/plans/infrastructure-design.md`** (where and how the product runs) **and choose:**
   - **Request Changes:** say what to change. The document is revised and presented again.
   - **Continue to Next Stage:** the infrastructure design is approved and the design handoff
     (Step 13) starts.

### Step 13: Design Handoff Checkpoint

**Who:** Intent Architect, Architect and Verification Engineer · **Checkpoints:** package versions, mockups (when opted
in), test plans

This runs once for the whole Epic, in this order.

1. **Package versions** (`spec/plans/package-dependencies.md`). Every package the
   code will use, at the latest stable version looked up live from its registry. Existing packages keep
   their installed version, with the latest shown beside it. Choose **Request Changes** (change a
   version, add or remove a package, or upgrade an existing one; the list is checked again and
   presented again) or **Continue to Next Stage** (the versions are approved). Code generation
   installs only these versions.
2. **Architecture** (`spec/plans/architecture.md`). Assembled from the approved design
   documents and the existing-system documents. It always contains a System Context diagram and a Component Architecture diagram (plus an
   entity diagram when a data store changes).
3. **Judge rubrics** (`spec/plans/judge-rubrics.md`). The architecture rubric derived
   from `architecture.md`, and the security rubric from the OWASP Top 10 (2025). Every story is
   scored against these.
4. **UI/UX mockups** (only when opted in). The framework writes the design questions that the
   requirements, the design documents and the existing screens do not already answer into
   `spec/spec-generation/ui-ux-design-questions.md`: the visual style to follow, the screen sizes to
   support, the accessibility level, how much to show on each screen, the main navigation, how
   messages and loading are shown, and the brand colour and tone. Answer them after each `[Answer]:`
   line and reply `done`. When everything can be worked out already, no questions are asked.
   Then review the mockups and choose **Request Changes** (describe the changes to any screen, state
   or layout; they are made and presented again) or **Continue to Next Stage** (the mockups are
   approved and the test plans are written).
5. **Test plans for every story**, before any code exists:
   - one folder per story: `test-plans/<EPIC-ID>-<title>/<TICKET-ID>-<title>/`.
   - manual test steps for whichever kinds apply (integration, end to end, API, contract, security,
     performance, accessibility), each test case traced to an acceptance criterion.
   - each plan opens with a "System Under Test" precondition block.
   - a blocking coverage check: every acceptance criterion has at least one test case.
   - when mockups were approved, the steps use the same screen names, labels and messages.

   The plans are pushed on the test plans branch `test-plans/<EPIC-ID>-<title>`, and a `[TEST]` pull
   request into the base branch, carrying only test plans, is raised straight away.

   **Human approval gate: test plan review.** The Verification Engineer reviews the test plans in the
   `[TEST]` pull request. To change a test plan, they run `/ve-list-work` and choose Option C: it
   updates the test plan on the test plans branch and updates the `[TEST]` pull request. The `[TEST]`
   pull request is approved and merged manually. After it merges, the Verification Engineer can read
   the test plans from the base branch. Every later test-plan change in this Epic goes through the
   same `[TEST]` pull request, reused while it is open.
6. **Commit and push** (automatic). The design documents are committed and pushed on the Epic branch.
7. **Development handoff.** The framework shows one message and stops:

   ```
   # Design Done — Ready to Build
    12 user stories created during Planning.
    On Azure DevOps myorg / Payments — stories 4821 … 4832, all linked to Parent Epic 4800.
    Dependency Graph: 4 stories are ready to start now (no unfinished prerequisites).
    Design stages: Functional Design, NFR Requirements, NFR Design ran; Infrastructure Design skipped.
    Manual test plans: 12 of 12 stories — test-plans/4800-payment-portal/ ...
    Test plans PR: <url> — [TEST] PR into <base branch>, carrying only the test plans.
    Epic branch: epic/4800-payment-portal — design artifacts committed and pushed (a1b2c3d).
   ...
   Type `dev-implement` EXACTLY as shown
   ```

   **Code generation never starts on its own.** Nothing happens until a developer types
   `dev-implement`.

---

## Phase 3: Implementation

### Step 14: Story Implementation

**Who:** Developer · **Branch:** epic branch ·
**Type:** `dev-implement`

**Prerequisites:**

```bash
git checkout <epic branch>
git pull
git status            # must be clean
```

**Procedure:**

1. Type `dev-implement` exactly as shown.
2. When asked `Which story would you like to develop?`, type the story's Azure DevOps work item ID (for
   example `4822`). The story is displayed and the run continues. A story
   already past ToDo (claimed by someone else, or in testing) is refused with its status and assignee,
   and you are asked again.
3. **The run proceeds on its own.** The only other question is, at the end, which branch the pull
   request goes into.

| # | Stage | What happens |
|---|---|---|
| 1 | **Doability check** | Every story this one requires must have its pull request **merged** into the base branch, checked live. If one is not, the run stops and names each one with its pull request state. Get it merged, then type `dev-implement` again. AIRE never merges anything to unblock itself |
| 2 | **Status Update** | The story moves to **In Progress** on the board and in the Story Tracker and is assigned to you. The first story of the Epic also moves the Epic to In Progress |
| 3 | **Story branch** | The base branch is refreshed and `story/N.M-<title>` is cut from it, announced, never asked |
| 4 | **Baseline** | The full test suite runs and the static evals take a baseline **before any code is written**, so existing failures and findings are never blamed on this story |
| 5 | **Test plan check** | The story's approved test plan is read from the base branch (or the open `[TEST]` pull request). It is read, never rewritten |
| 6 | **Plan** | The implementation plan is written to `spec/spec-generation/story-N.M-code-generation.md`, each step tagged with the requirements and acceptance criteria it serves |
| 7 | **Code** | Application code into `src/` (or the Code Root), unit tests into `tests/unit/`, API contract tests into `tests/api/`, using only the approved package versions. With mockups, screenshots or Figma frames, the interface is built from them and checked against them. **Security hooks** check every new line of code as it is written against the **AIRE Security Baseline**, which maps to the **OWASP Top 10 (2025)**. When a check fails, the hook fails and the framework fixes the code before it moves ahead |
| 8 | **Evals** | Unit tests with at least 90 percent coverage of the changed lines, API contract tests, test placement, the full test suite against the baseline, static evals, the architecture and security rubric scores (at least 0.85) and the scorecard. The unit tests self-heal until they pass and coverage is at least 90 percent. Every other eval gets up to 3 self-healing attempts (after 3 failed attempts, the framework shows the error in the Claude chat and instructs you to fix it manually) |
| 9 | **Code review** | Every acceptance criterion and covered requirement is checked against the code, plus the Security Baseline on the changed code. Blocker and High findings are fixed and re-reviewed automatically (up to 3 rounds). Report: `reports/reviews/story-N.M-code-review-v<X>.md` |
| 10 | **Commit** | Every evidence file must exist, follow its format and agree with the scorecard. The commit carries an `AIRE-Version:` trailer. If the story's real changes overlap a story still in flight, the run stops before the commit and names the pull request to merge first |
| 11 | **Pull request** | You are asked which branch the pull request goes into (the base branch is the recommended option). A `[STORY]` pull request is raised there with the scorecard, test and review results in its description, labelled `ai-generated` and `aire-anx-v<version>`, followed by an automatic review comment |
| 12 | **Handoff** | The story **stays In Progress**. The closing message names the pull request, the next steps and the stitch command to run after the merge|


### Step 15: Self-Healing Limit and Manual Resolution

If an eval is still failing after 3 attempts (or the attempts stop making progress), the run halts. It
commits nothing, pushes nothing, raises no pull request and moves nothing on the board. It shows one
message:

```
SELF-HEALING LIMIT REACHED — I could not fix this on my own. Please take a look.
   Gate:    11c Full test suite (SH-LOOP-3 — 3 of 3 attempts used)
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
   what you changed, re-runs every eval from the first one on your code, and, when everything
   passes, reviews, commits and raises the pull request itself. The halted eval gets 3 fresh attempts.

### Step 16: Story Pull Request Review and Merge

**Who:** Developer and Verification Engineer

1. **Read the pull request:** the scorecard, the test and review results in the description, and the
   automatic review comment (Blocker and Issue findings only).
2. **If changes are needed,** leave review comments on the pull request, then the developer types
   `pr-fix <PR-NUMBER>` (Part 7). It fixes the same branch and updates the same pull request.
3. **Approve and merge manually.** The base branch should require two approvals. A story that depends
   on this one can start only after this merge.
4. **After the merge, developer manually move's the story to Ready for Testing on the board.** AIRE never
   makes this move. The Verification Engineer picks the story up from there (Part 6).

### Step 17: Story Stitch

**Who:** Developer · **Branch:** the base branch, after the merge

```bash
git checkout <base branch>
git pull
```

Then type `/stitch-delta-local` (Way 1) or `/stitch-delta` (Way 2). `dev-implement`'s closing message
names the right one. It refreshes the existing-system documents against the merged code, so another
Epic running in parallel, or the next one, never designs against code the documents are missing.

- `/stitch-delta-local` refreshes `aire-archives/local-re/spec/plans/` and raises a `[STITCH]` pull
  request. Merge it manually.
- `/stitch-delta` refreshes the whole ATLAS deep dive. No pull request.

Skip this step for a greenfield project, as it has no existing-system documents to refresh. The same applies
after the `[STORY]` pull requests of `epic-enhancement` and `epic-bugfix`. Part 8 explains both
commands in full.

### Step 18: Verification Engineer Testing

Runs in parallel with development: as soon as a story is merged and moved to Ready for Testing, the
Verification Engineer validates it, one story at a time, while the developer builds the next one.

1. The Verification Engineer moves the story to **In Testing** (on the board manually, or with
   `/ve-list-work` Option A, which lists the stories in **Ready for Testing**).
2. On the base branch, they run `/ve-validate` and then `/ve-regression` for that story
   ([Part 6.3](#63-code-checks-validation-and-regression)).
3. **Human approval gate: the Verification Engineer decides: approve or reject the story.** They read
   the validation and regression reports and check on the DEV environment that every acceptance
   criterion of the story is met correctly. Then they record the decision with `/ve-list-work`
   Option B ([Part 6.4](#64-story-testing-procedure)).


### Step 19: Remaining Stories and Mid-Epic Changes

Steps 14 to 18 are repeated for every story. A behaviour change, a defect or a changed requirement
that arrives while the Epic is open is handled by the mid-epic workflows in
[Part 5](#part-5-mid-epic-changes). Never edit any spec by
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
git checkout <base branch>
git pull
```

Type `/stitch-delta-local` (Way 1) or `/stitch-delta` (Way 2). It finds every archived delta not yet
stitched and every story merged since the last stitch, refreshes the existing-system documents against
the merged code, appends one row per delta to the ledger, and raises a `[STITCH]` pull request. Merge
it manually.

> **Note:** This step is mandatory. Without it, the next cycle starts from an outdated description of
> the system, or (Way 1) runs reverse engineering again from the beginning. Skip this step for a
> greenfield project, as it has no existing-system documents to refresh.

### Cycle Completion Criteria

- The `[EPIC]` and `[STITCH]` pull requests are merged. A greenfield project has no `[STITCH]` pull
  request.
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
| 3 Epic capture | In Situations A and C the Epic is copied verbatim from ATLAS into `spec/plans/epic-brief.md`, with a provenance block naming its source |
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

**Responsibilities:**

| Step | Owner |
|---|---|
| Start the flow, analysis, design, test plan | Developer |
| Review the test plan. To change it, run `/ve-list-work` and choose Option C, which updates the test plan on the bug branch and the `[BUG]` pull request | Verification Engineer |
| The fix. `pr-fix` for review comments | Developer |
| Check the fix's code on the bug branch while the `[BUG]` pull request is in review (`/ve-validate`, `/ve-regression`) | Verification Engineer |
| Review and merge the `[BUG]` pull request | Developer and Verification Engineer |
| `/archive-epic` and the stitch | Developer |
| Retest and record the decision (`/ve-list-work` Option B) | Verification Engineer |

## Step 1: Initiation

**Branch:** your base branch, clean and pulled · **Type:** `ticket-implement <TICKET-ID>`

```bash
git checkout <base branch>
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
4. **The context question** (asked once for the whole ticket): the same question, in the same words,
   as in Step 6 of the Epic flow: existing knowledge, new references (including Figma links and UI
   screenshots, built to match exactly), and coding guidelines. For coding guidelines, place your
   team's standards as `.md` files under `spec/context-project/coding-guidelines/` (for example
   `spec/context-project/coding-guidelines/naming-conventions.md`).
   All code generated for the ticket follows these files, and they can be added or changed at any time.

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
5. **Requirements Analysis**, scoped to the bug, with `bug-brief.md` as the main input. The framework
   writes what it needs to know about the bug (the expected behaviour, who is affected, the edge
   cases) into `spec/spec-generation/requirement-verification-questions.md`. You answer after each
   `[Answer]:` line, with the pod where needed, and reply `done`; vague answers get follow-up
   questions. Review `requirements.md` and choose Request Changes or Approve & Continue. It is
   committed on the bug branch. **Document hooks** check
   every document AIRE writes, in this and every later stage, so it is never written before the
   documents it depends on are written, and make sure the document always contains the required
   sections. When a check fails, the hook fails and the framework fixes the document before it moves
   ahead.
6. **Impact analysis.** The root cause, the affected files and the defective line ranges, each with
   file and line evidence, in `spec/plans/impact-analysis.md`.
7. **AI-origin detection** (automatic, see Part 9). Each defective line is traced to the commit that
   wrote it. If any was AI-generated, the bug gets the `ai-generated-defect` tag automatically. The bug
   is linked to the story, bug or enhancement that introduced the code, with a comment
   (`Caused by work item #4821 — <reason>`).
8. **Not a bug?** If the evidence shows the bug cannot be reproduced, or the expected result contradicts
   the approved requirements, you are offered **In-Revision**. On yes, the bug moves to In-Revision with
   a comment to the Verification Engineer explaining why, and the run stops. If the Verification
   Engineer confirms it is valid, type `ticket-implement <TICKET-ID>` again (it moves back to Active).
   if they agree it is not a bug, they close it.
9. **One story** is written from the ticket. Review it and choose Request Changes or Approve &
   Continue. No board push (the ticket exists) and no dependency graph.
10. **Workflow Planning and the design stages** the fix needs. Each design stage writes its questions
    file, waits for your answers, and then for your choice of Request Changes or Continue to Next
    Stage, as in Part 2, Step 12.
11. **Design handoff:** `package-dependencies.md` (Request Changes or Continue to Next Stage),
    `architecture.md` and the judge rubrics,
    UI/UX mockups if you opted in and the fix changes the interface, and **the bug's test plan** in
    `test-plans/<TICKET-ID>-<title>/`, one test case per acceptance criterion plus **one that
    reproduces the defect**. The test plan has no approval here: the Verification Engineer reviews
    it on the bug branch (below).
12. **Commit and push** everything on the bug branch, then the break:

    ```
    Continue to bug fix implementation now? (yes / no)
    ```

    - **yes:** the fix starts in the same session.
    - **no:** everything is saved. Type `ticket-implement 4840` later to continue straight into the fix.

> **Human approval gate: test plan review.** While the flow is paused (or before the pull request
> merges), the Verification Engineer checks out the bug branch, pulls it and reviews the test plan in
> `test-plans/<TICKET-ID>-<title>/`. To change it, they run `/ve-list-work` and choose Option C: it
> updates the test plan on the bug branch, and the change goes into the `[BUG]` pull request.

## Step 3: Fix Implementation

Runs straight after `yes`. Type `bug-fix-implement` only to resume a stopped fix.

1. The bug is confirmed **Active** and tagged `aire-anx-v<version>`.
2. **Baseline:** the full test suite and the static evals, before any change.
3. **Fix plan**, announced (not an approval). If the plan touches lines the impact analysis did not
   list, those lines go through AI-origin detection too.
4. **The fix**, with unit tests that reproduce the defect, at least 90 percent coverage of the changed
   lines, and API contract tests when an endpoint changes. **Security hooks** check every new line of
   code as it is written against the **AIRE Security Baseline**, which maps to the **OWASP Top 10
   (2025)**. When a check fails, the hook fails and the framework fixes the code before it moves ahead.
5. **The same evals as `dev-implement`** (Part 2, Step 14): test placement, full test suite against the
   baseline, static evals, architecture and security rubric scores at 0.85 or more, scorecard. Each self-heals up to 3 attempts (after 3 failed attempts, the framework shows the
   error in the Claude chat and instructs you to fix it manually). If
   one cannot be fixed, the run halts as in Part 2, Step 15 and you resume with `ticket-implement
   <TICKET-ID>`.
6. **Code review** with automatic remediation until clean.
7. **Commit** (`[BUG][<TICKET-ID>]`, with the `AIRE-Version:` trailer) and the **`[BUG]` pull request**
   into the branch you choose (base recommended), followed by an automatic review. The test plan is
   already on the branch, so it travels in the same pull request.
8. The bug **stays Active**. AIRE never moves it to Resolved.

## Step 4: Closure, Merge and Retest

**The following order is mandatory:**

1. **Review the `[BUG]` pull request.** While it is in review, the Verification Engineer validates
   the fix on the bug branch: they run `/ve-validate` and then `/ve-regression` (Part 6.3). Each skill
   writes a dated report into the test plan folder (`test-plans/<TICKET-ID>-<title>/`) and commits it
   on the bug branch, so it goes into the `[BUG]` pull request and reaches the base branch with it.
   The Verification Engineer uses the reports when deciding after the merge (item 7).
   Changes requested in review → `pr-fix <PR-NUMBER>` (Part 7).
2. **Test plan edits:** to change the test plan, the Verification Engineer runs `/ve-list-work` and
   chooses Option C. It updates the test plan on the bug branch and updates the `[BUG]` pull request.
3. **Once the pull request is approved, and before it merges,** run `/archive-epic` on the bug branch.
   It archives `spec/`, `reports/` and `runtime-artifacts/` into `aire-archives/bugs/<BUG-ID>-<name>/`,
   removes the live folders, and commits into the open pull request.
   *Why after approval:* a rejected pull request is fixed by `pr-fix` on the same branch, which still
   needs those folders. *Why before merge:* the archive must land with the fix.
4. **Merge the `[BUG]` pull request** manually.
5. **The developer moves the bug to Resolved on the board.**
6. **Stitch** on the base branch: `git checkout <base branch>`, `git pull`, then `/stitch-delta-local` (or
   `/stitch-delta`). Merge its `[STITCH]` pull request.
7. **Human approval gate: the Verification Engineer decides: approve or reject the bug.** Once the
   bug is **Resolved** on the board, the Verification Engineer takes the latest base branch
   (`git pull`), reads the validation and regression reports and checks on the DEV environment that
   every acceptance criterion of the bug is met correctly. Then they record the decision with
   `/ve-list-work` Option B, for example `4840 approve` or `4840 reject`:
   - Approve: the bug moves to **Closed** on the board automatically.
   - Reject: the bug moves back to **Active** on the board automatically, with a comment saying what
     still fails. The developer runs `ticket-implement <TICKET-ID>` again. Because the first branch
     has merged, the re-fix runs on `bug/<TICKET-ID>-<title>-r2` (then `-r3`), under the same bug and
     the same test plan folder.
   - A separate problem is logged as a new bug with `/raise-defect`.

---

# Part 4: Enhancement Process

For an existing **story or task** that changes the current system's behaviour, outside an open Epic.
(A change while an Epic is open uses `epic-enhancement`, Part 5.1.) It runs on one branch,
`enhancement/<TICKET-ID>-<title>`, and ends in one `[ENH]` pull request.

**Responsibilities:** the same as the bug-fix process (Part 3), except that the Verification Engineer
tests the enhancement as a story instead of retesting a bug.

## Step 1: Initiation

From the clean, pulled base branch, type `ticket-implement <TICKET-ID>` and answer **B) Enhancement**.
The resume check, the Epic-open question and the context question work as in Part 3, Step 1.
Pointing it at a Bug-type work item gives a warning and asks you to confirm or switch to the bug flow.

> **Note:** An Enhancement story created with `/intent-intake` (and refined with `/intent-refinement`)
> is started in the same way.

## Step 2: Analysis

1. **Ticket capture** into `spec/plans/enhancement-brief.md`. The state records
   `Workflow Type: enhancement`.
2. **Enhancement branch first:** `enhancement/<TICKET-ID>-<title>`, cut from the base branch before
   anything is written.
3. **ATLAS artifact question**, then **existing-system truth** (Part 2, Steps 4–5).
4. **Requirements Analysis** scoped to the enhancement. The framework writes what it needs to know
   about the change into `spec/spec-generation/requirement-verification-questions.md`. You answer
   after each `[Answer]:` line, with the pod where needed, and reply `done`; vague answers get
   follow-up questions. Review `requirements.md` and choose Request Changes or Approve & Continue.
   **Document hooks**
   check every document AIRE writes, in this and every later stage, so it is never written before the
   documents it depends on are written, and make sure the document always contains the required
   sections. When a check fails, the hook fails and the framework fixes the document before it moves
   ahead.
5. **Impact analysis:** the affected files and components and how far the change reaches, with file and
   line evidence. (There is no AI-origin detection for an enhancement.)
6. **One story** covering every requirement of this cycle. Review it and choose Request Changes or
   Approve & Continue.
7. **Workflow Planning and the design stages** needed. Each design stage writes its questions file,
   waits for your answers, and then for your choice of Request Changes or Continue to Next Stage, as
   in Part 2, Step 12.
8. **Design handoff:** package versions (Request Changes or Continue to Next Stage), `architecture.md`
   and rubrics, UI/UX mockups if
   opted in and the interface changes, and the enhancement's **test plan** in
   `test-plans/<TICKET-ID>-<title>/`.
9. Everything is committed and pushed, and you are asked:

   ```
   Ready to implement now? (yes / no)
   ```

   `no` saves everything. `ticket-implement <TICKET-ID>` resumes later.

> **Human approval gate: test plan review.** The Verification Engineer reviews the test plan on the
> enhancement branch. To change it, they run `/ve-list-work` and choose Option C: it updates the test
> plan on the enhancement branch, and the change goes into the `[ENH]` pull request.

## Step 3: Implementation

1. The ticket moves to **In Progress**, is assigned to you and tagged with the version.
2. Baseline, implementation plan (the impact analysis is checked again against the current code), code
   with unit tests (90 percent of changed lines) and API contract tests. **Security hooks** check
   every new line of code as it is written against the **AIRE Security Baseline**, which maps to the
   **OWASP Top 10 (2025)**. When a check fails, the hook fails and the framework fixes the code before
   it moves ahead.
3. The same evals as `dev-implement`, code review with automatic remediation, then the commit
   (`[ENH][<TICKET-ID>]`) and an **`[ENH]` pull request** into the branch you choose (base
   recommended), with an automatic review.
4. The ticket **stays In Progress**.

## Step 4: Closure, Merge and Testing

The same order as the bug journey (Part 3, Step 4):

1. **Review the `[ENH]` pull request.** While it is in review, the Verification Engineer validates
   the change on the enhancement branch: they run `/ve-validate` and then `/ve-regression`
   (Part 6.3). Each skill writes a dated report into the test plan folder
   (`test-plans/<TICKET-ID>-<title>/`) and commits it on the enhancement branch, so it goes into the
   `[ENH]` pull request and reaches the base branch with it. The Verification Engineer uses the
   reports when deciding after the merge (item 6).
   `pr-fix` for changes requested in review.
2. After approval and before merge: `/archive-epic` on the enhancement branch, archiving into
   `aire-archives/enhancements/<ENH-ID>-<name>/`.
3. Merge manually.
4. **The developer moves the ticket to Ready for Testing on the board.**
5. Stitch on the base branch and merge the `[STITCH]` pull request.
6. **Human approval gate: the Verification Engineer decides: approve or reject the enhancement.**
   Once the ticket is **Ready for Testing**, the Verification Engineer moves it to **In Testing** (on
   the board manually, or with `/ve-list-work` Option A), takes the latest base branch (`git pull`),
   reads the validation and regression reports and checks on the DEV environment that every
   acceptance criterion of the enhancement is met correctly. Then they record the decision with
   `/ve-list-work` Option B, for example `4850 approve` or `4850 reject`:
   - Approve: the ticket moves to **Closed** on the board automatically.
   - Reject: the ticket moves to **Bug fixing** on the board automatically, and `/ve-list-work` opens
     `/raise-defect` to log each bug, with the status **New** on the board.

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
   them there. To change a test plan, the Verification Engineer runs `/ve-list-work` and chooses
   Option C. It updates the test plan on the test plans branch and updates the `[TEST]` pull request.
10. **Build:** the application change, then the authorised test updates, then new tests. **Security
    hooks** check every new line of code as it is written against the **AIRE Security Baseline**,
    which maps to the **OWASP Top 10 (2025)**. When a check fails, the hook fails and the framework
    fixes the code before it moves ahead.
11. **Evals** as in `dev-implement`, plus **test impact reconciliation**: the changes to tests and
    specifications must match the authorization list exactly, and every new or amended acceptance
    criterion must have a test case.
12. **Code review** of the change story's criteria plus every amended criterion, with automatic
    remediation.
13. **Commit and a `[STORY]` pull request** into the base branch, with the change impact in its
    description, and an automatic review.
14. **Afterwards:** review and merge manually (`pr-fix` if rejected), stitch (Part 2, Step 17), and the
    developer moves the change story to Ready for Testing after the merge. The Verification
    Engineer tests it like any story.

## 5.2 Bug Fix within an Epic

**Who:** Developer · **Type:** `epic-bugfix 4841` or `epic-bugfix the login page times out after 5 seconds`

Use it for a defect in work this Epic built, typically a bug the Verification Engineer raised with
`/raise-defect` against an Epic story.

1. **Capture the defect:** what was observed, what was expected (with the acceptance criterion or
   requirement it breaks), how to trigger it, the environment and the severity.
2. **Locate it:** the root cause with exact file and line ranges, how far it reaches, and the paths,
   acceptance criteria and tests mapped to the stories that own them.
3. **AI-origin detection and the cause link** (automatic, see Part 9). The bug is tagged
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
    get their own provenance check. **Security hooks** check every new line of code as it is written
    against the **AIRE Security Baseline**, which maps to the **OWASP Top 10 (2025)**. When a check
    fails, the hook fails and the framework fixes the code before it moves ahead.
13. **Evals** as in `dev-implement`, plus **test impact reconciliation**: only authorised test changes,
    and the reproduction test failed on the baseline, passes now and is committed.
14. **Code review** of the bugfix criteria and the criterion that was broken, then a **`[STORY]` pull
    request** into the base branch with the defect provenance in its description.
15. **Afterwards:** merge manually, stitch, then the developer moves **the bug to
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
   and the change request story get comments. The change request story is linked to the new stories and
   moved to **In Progress** and assigned to you. Its stories (the new story and every story amended in
   place) and its status are recorded in `runtime-artifacts/aire-state.md`.
10. **Next:** build each new story with `dev-implement`, as usual. When the Verification Engineer
    closes the last of its stories with `/ve-list-work`, the change request story closes too.

---

# Part 6: Verification Engineer Procedures

The Verification Engineer owns the manual test plans and every testing decision. Statuses and their owners
are listed in Part 1.2.

## 6.1 Test Plans

| Cycle | Where the plans are | How they reach the base branch |
|---|---|---|
| Epic | `test-plans/<EPIC-ID>-<title>/<TICKET-ID>-<title>/`, one folder per story | The Epic's `[TEST]` pull request. Until it merges, read them on its `test-plans/<cycle>` branch |
| Bug or enhancement | `test-plans/<TICKET-ID>-<title>/` | Inside the `[BUG]` or `[ENH]` pull request. Until then, on the cycle branch |

- All plans are written at the design handoff, **before any code exists**. The Verification Engineer
  reviews them in the `[TEST]` pull request (an Epic) or on the bug or enhancement branch, and changes
  a plan with `/ve-list-work` Option C.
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

When the approval closes the last story of a change request, its **change request story closes** automatically. When the approval closes the Epic's last story, you are offered to move the
**Parent Epic to Closed**.

**C) Request changes to a test plan.** Edits a story's test plan (add or adjust a test case), without
touching code, branches or status.

- **Epic cycle:** it updates the test plan on the test plans branch and updates the `[TEST]` pull
  request.
- **Bug or enhancement cycle:** it updates the test plan on the bug or enhancement branch, and the
  change goes into the `[BUG]` or `[ENH]` pull request.

## 6.3 Code Checks: Validation and Regression

The Verification Engineer validates one story at a time. First they move the story to **In Testing**
(on the board manually, or with `/ve-list-work` Option A, which lists the stories in **Ready for
Testing**). Then, on the base branch, they run `/ve-validate` and then `/ve-regression` for that
story. The skills never change a status.

**Branch:** with no uncommitted changes, and both skills pull it first:
- **Epic story:** the base branch, once you have moved the story to In Testing.
- **Bug or enhancement:** the bug or enhancement branch, once the fix is committed and before
  `/archive-epic` runs on it, so while its `[BUG]` or `[ENH]` pull request is in review.

| Skill | What it does | Report |
|---|---|---|
| `/ve-validate` | Asks which story, and pulls the base branch first, to get the latest merged code. Checks every test case of the story's test plan against the code, to confirm the code is built the way each test case says. Each test case gets a verdict, with the code file and line that show it: **Matches** (the code does what the test case expects), **Differs** (the code does something else) or **Missing** (no code implements it). It runs the unit and API contract tests with coverage, and the integration (if applicable), end-to-end (if applicable) and accessibility (if applicable) tests. It checks that every acceptance criterion has a passing test, that unit coverage of the changed lines is at least 90%, that the tests all pass, that no Critical or High bug is open against the story and that the security scan is clean. It checks only the story's own code and reports only Critical and High findings | `validation-report-v<n>-<date>.md` |
| `/ve-regression` | Needs a validation report for the story first. Asks which earlier run to compare against: the latest report, the unit and API contract test run captured before the story's code was written, or a report you name. Then runs all these tests again and compares them with that earlier run, to find new failures, fixed tests, flaky tests and coverage changes, with the probable cause of each new failure | `regression-report-v<n>-<date>.md` |

Each skill writes a dated report into the story's folder under `test-plans/`:
- **Epic story:** into `test-plans/<EPIC-ID>-<title>/<TICKET-ID>-<title>/`, and publishes it through
  the `[TEST]` pull request to the base branch.
- **Bug or enhancement:** into `test-plans/<TICKET-ID>-<title>/`, and commits it on the bug or
  enhancement branch, so it goes into the `[BUG]` or `[ENH]` pull request and reaches the base branch
  with it. The Verification Engineer uses the reports when deciding after the merge.

Earlier reports are kept, so a story checked again after a bug fix gets `v2`. Every issue in a report has its severity, steps to reproduce, expected result,
actual result and evidence, the fields `/raise-defect` asks for.

## 6.4 Story Testing Procedure

1. A developer merges a story and moves it to **Ready for
   Testing**.
2. The Verification Engineer moves the story to **In Testing** (on the board manually, or with
   `/ve-list-work` Option A, which lists the stories in **Ready for Testing**).
3. On the base branch, they run `/ve-validate` and then `/ve-regression` for that story (6.3).
4. **Human approval gate: the Verification Engineer decides: approve or reject the story.** They read
   the validation and regression reports and check on the DEV environment that every acceptance
   criterion of the story is met correctly. Then they record the decision with `/ve-list-work`
   Option B, started from the base branch, for example `4822 approve` or `4822 reject`:
   - Approve: a comment and the `ve-approved` label are added, and the story moves to **Closed** on
     the board automatically.
   - Reject: a comment and the `ve-rejected` label are added, the story moves to **Bug fixing** on the
     board automatically, and `/ve-list-work` opens `/raise-defect` to log each bug, with the status
     **New** on the board.

## 6.5 Defect Reporting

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

## 6.5 Novus Test Automation

`/novus-automate` turns a story's **approved** manual test plan into Novus automated tests under
`tests/e2e/`, runs them once against a URL you give it, records the result per test case, and looks
after the story's Automation PR until it merges. It is not sign-off. The only status it moves is
In Testing → Closed, in Option C, when you choose it. Rules: `aire-workflow/extensions/testing/novus-automation/`.

### 6.5.1 Machine setup — done once, by you

`/novus-automate` assumes the machine is ready. It never checks, installs or asks about prerequisites:
every tool runs from your `PATH`, and a missing one shows up as the error of the first command that
needs it — the run names the tool and stops. You need:

| Item | Needed |
|---|---|
| Node.js (with npx) | 18 or later |
| Git | 2.17.0 or later |
| Java | 17–21 (22 or later cannot build the pinned Novus) |
| Maven, running on Java 17–21 | 3.6.3 or later, on `PATH` |
| Pinned Novus in your local Maven repository | `1.0.0-aire-<sha7>` |
| A Novus clone (`NOVUS_HOME`) | only while the pinned Novus is not installed yet |
| Playwright's Chromium | the build for Playwright 1.46.0 |
| Browser MCP | `@playwright/mcp@0.0.86` connected to Claude Code |
| GitHub CLI signed in, or Azure CLI with `azure-devops` | the repo host of `origin` |
| `az login` / `az devops login` | always: the menu reads the board |
| Test credentials `AUT_<ROLE>_*` | checked per story, once the plan's cases are known (6.5.3) |

The install commands for each item and operating system are in `novus-syntax-reference.md` section
1.2 (winget, brew, the checksum-verified Apache Maven archive, a Novus clone, the pinned Novus install,
the Playwright browser install, `claude mcp add`). Put every tool on your `PATH` (Maven unpacked into a
folder: add its `bin` folder) and restart Claude Code.

### 6.5.2 Availability — nothing to enable

`/novus-automate` is part of every AIRE project. Requirements Analysis asks no question about it and
there is nothing to enable. It runs only when someone types `/novus-automate`; no other workflow loads
its rules. A `Novus Test Automation` row left in an older cycle's `## Extension Configuration` is
ignored.

### 6.5.3 Running it — the menu

```text
/novus-automate
```

No arguments. It opens a menu and comes back to it after every action:

```text
Novus Automation — what would you like to do?
 A) Stories that can be automated
 B) Stories with an Automation PR pending (open review comments)
 C) Stories whose Automation PR has merged
 D) Exit
```

Every list is read fresh from origin and the board each time it is shown. Each list takes exactly
**one** choice — one number or one story ID; an answer with two choices, or one not in the list, is
asked once more, and a second one goes back to the menu. Each list ends with `X) Exit`. Bugs are never
listed.

**A — Stories that can be automated**: stories and enhancements that are **In Testing** or **Closed**,
not tagged `automation-verified`, with an approved test plan and no open or merged Automation PR. The
Verification Engineer does not have to verify the story first. Type the number or the story ID and
the URL on one line:

```text
1 http://localhost:3000
4822 https://dev.example.com
```

(no URL → it asks once; `--api-url <url>` may follow when the API is on another host).

- **Local** (`localhost`, `127.0.0.1`, `[::1]`, `*.localhost`): no allow-list needed; never sign-off.
- **Env** (any other host): the host must be in the Base Branch's allow-list (6.5.4).
- **Credentials**: set `AUT_<ROLE>_USERNAME`, `AUT_<ROLE>_PASSWORD` or `AUT_<ROLE>_TOKEN` for each account
  the cases use ("admin user" → `ADMIN`), in the environment Claude Code starts from. The value is the
  test account's for the environment under test (ask your test-data owner), never a production one.
  Once the plan is read, the run lists any that are unset, prints the commands below with the real
  name filled in, and asks: **A) Stop** (set them, restart, run again) or **B) Continue** (those cases
  end `not-automated`). It never asks for, or runs anything with, a value. Run the commands in your own
  terminal, not in the chat — each asks for the value without showing it:

  Windows (PowerShell):

  ```powershell
  $v = Read-Host 'AUT_ADMIN_TOKEN' -AsSecureString
  [Environment]::SetEnvironmentVariable('AUT_ADMIN_TOKEN', [Net.NetworkCredential]::new('', $v).Password, 'User'); Remove-Variable v
  ```

  macOS (`~/.zshrc`; on Linux use `~/.bashrc`):

  ```bash
  printf 'AUT_ADMIN_TOKEN: '; stty -echo; read -r v; stty echo; echo
  printf 'export AUT_ADMIN_TOKEN=%q\n' "$v" >> ~/.zshrc; unset v
  ```

  Then quit Claude Code completely (the desktop app too, not only its window), reopen it and run
  `/novus-automate` again. At sign-in screens the skill hands you the browser — it never types a
  password.
- **The run** walks each case in the browser, generates the tests, compiles and scans them, **reviews
  the code** (6.5.10) and runs them once,
  then shows the counts (pass, fail, did not run, not-automated), commits `tests/e2e/automation/<TICKET-ID>.md`
  and `<TICKET-ID>.runs.md` on `automation/<TICKET-ID>-<title>`, and **raises the Automation PR**
  (`[AUTOMATION][<TICKET-ID>] Novus tests — <title>`) right away.
- **Failed cases** → the defect hand-off (6.5.9), then back to the menu.

**B — Stories with an Automation PR pending**: stories that are In Testing or Closed whose Automation
PR is open and has review comments nobody has answered yet. Pick one; see 6.5.7. When none is left:
"All Automation PRs are updated."

**C — Stories whose Automation PR has merged**: stories that are In Testing or Closed, not yet tagged
`automation-verified`, whose Automation PR has merged. Pick one:

- **Closed** story → it adds the **`automation-verified`** tag on the board (keeping the other tags).
  That's all.
- **In Testing** story → it asks first, before changing anything:

  ```text
  Story 4825 is In Testing and its Automation PR has merged. What should I do?
   A) Tag it automation-verified and close it (move to Closed)
   B) Tag it automation-verified and keep it In Testing
   X) Exit — back to the menu (nothing changes)
  ```

  **A** adds the tag, then moves the story to Closed on the board and in the Story Tracker (verified).
  **B** adds the tag only and leaves the story for the Verification Engineer (`ve-list-work`). **X**
  goes back to the menu with nothing changed; the story stays in this list for next time.
- After A, B or a Closed story, the list is refreshed and shown again; when it is empty, you are back
  at the menu. A story with an open bug is in Bug fixing, so it is never listed.
- The Parent Epic is never checked or closed here: when every story is Closed, close the Epic on the
  board yourself.

Run the generated tests yourself:
`mvn -f tests/e2e/pom.xml test -Dsurefire.suiteXmlFiles=suites/<TICKET-ID>.xml -Daut.baseUrl=<url>`.

### 6.5.4 Adding an allowed host

Edit `aut.allowedHosts` (comma-separated host names) in
`tests/e2e/src/test/resources/application-test.properties` and merge it through a normal reviewed PR.
The skill reads the list only from the Base Branch. Listing a host accepts automated writes there,
including while testing by hand. Never list a production host.

### 6.5.5 Moving the Novus pin (maintainers)

Follow `novus-syntax-reference.md` section 11: update the pin, re-check the catalogue, run
`NOVUS_HOME=<clone> node --test framework-tests/check-novus-reference.test.js` until it passes, and bump
the AIRE version. Each project's next run raises its `pom.xml` pin and re-compiles every story; a story
that no longer compiles is named so you can automate it again.

### 6.5.6 Troubleshooting

| Message | What to do |
|---|---|
| "<tool> is not installed or not on PATH" | Install it with section 1.2 of the reference (6.5.1), put it on `PATH`, restart Claude Code and run `/novus-automate` again |
| No browser MCP connected | Run `claude mcp add playwright -- npx @playwright/mcp@0.0.86`, then restart Claude Code |
| `Azure DevOps refused the board read` (expired or revoked token) | Run `az devops logout`, then `az devops login` with a new Personal Access Token that has **Work Items (Read & Write)** scope (or set `AZURE_DEVOPS_EXT_PAT`), then run again. `az login` alone does not replace a stored token |
| A story is missing from list A | It must be In Testing or Closed, not tagged `automation-verified`, with a merged test plan and no open or merged Automation PR. Bugs are never listed; a story in Bug fixing returns once it is In Testing again |
| Host not allowed | Use a loopback URL, or add the host (6.5.4) |
| `feature likely not deployed at this URL` | The page lacks the story's elements: check the URL and that the right build is deployed |
| `missing credentials: AUT_<ROLE>_*` | Set the named variables with the commands in 6.5.3, restart Claude Code and automate the story again |
| "Code review: … findings are still open after 3 fix rounds" | The tests were not run and no PR was raised. Read the listed findings in `.aire-automation/`; usually the plan needs a change (Verification Engineer, `ve-list-work` Option C) or the page needs a `data-testid`. Then automate the story again |
| Compile gate failed 3 times, or failed outside this story | Read the reported errors; a pin move or base merge can break another story — automate the named stories again |
| Leftover automation worktree | Inspect `.aire-automation/`, then `git worktree remove .aire-automation` (`--force` discards it) |
| Base merge conflict | Resolve it by hand in `.aire-automation/`, commit, and run again |
| Automation PR not raised — the story's code PR has not merged | The branch is pushed; once the code PR merges, pick the story from Option A again and the PR is raised |
| Hand-edit conflict | The case changed and its method was edited by hand: merge the change into the method yourself |
| Audit written in place, uncommitted | Commit `runtime-artifacts/stories/auto-<TICKET-ID>/audit.md` with your next change |
| Docs push failed | Push the docs branch by hand; the automation branch is unaffected |
| `pr-fix` refuses an Automation PR | Expected: run `/novus-automate` and choose **B** instead (6.5.7) |
| Option B: "the Automation PR merged meanwhile" | A merged test is fixed by hand in a normal PR; its method then shows as hand-edited |
| "Defect raised", but "no defect logged" | Raise it with the Linked story field set (it is pre-filled in the draft), or give the bug ID when asked |
| A new `automation/<ID>-…-r2` branch appeared | Expected: the previous Automation PR merged, so this run started a new round from the latest Base Branch (6.5.8) |
| `local <branch> has diverged from origin` | Someone committed to the automation branch on two machines. Inspect `.aire-automation`, push or reset it by hand, then run again |
| Summary says `Base at push … compiled, not rerun` | The Base Branch moved during the run; the tests compiled against it but ran against the run base |
| Option C: the tag landed but the move to Closed was refused | The board lists the states the story can move to; move it by hand, or leave it for the Verification Engineer |

### 6.5.7 When the Automation PR has review comments (Option B)

Reviewers comment on the Automation PR (or request changes) as on any PR. Then run `/novus-automate`
and choose **B**: it lists the stories whose Automation PR has unanswered comments. Pick one.

- It reads every unanswered comment, sorts each one into a class, announces the list, fixes what belongs
  in the story's own test files, re-checks changed locators on the live page (it asks for the URL when a
  locator, check or step changes), compiles, reviews the changed code (6.5.10), runs once, pushes to the
  same branch (the PR updates) and
  replies to every comment. Your own checkout and branch are never changed.
- **Not fixed in the code, by design**: a check or step the test plan does not contain (the reply sends
  it to the Verification Engineer — `ve-list-work` Option C; the next run picks up the merged plan
  change); a sleep, retry or weaker check (declined, citing the rule); a product defect the test exposed
  (`/raise-defect`); a method someone edited by hand (left for that person).
- Failed cases in a fix round are listed in its message and recorded as `not offered — fix round`;
  raise a defect yourself with `/raise-defect` when one is a product defect.
- Then the list shows again. One round per pick. Reviewers resolve threads, approve and merge; AIRE
  never does.

### 6.5.8 Staying on the latest Base Branch

You never need to pull or rebase before `/novus-automate`: it never uses your local Base Branch.

- **Every run starts from origin.** It fetches, cuts or fast-forwards its own `automation/` branch and
  merges `origin/<base>` into it before generating. Your own checkout and branch are never touched.
- **After an Automation PR merges**, the next run for that story starts a new round branch,
  `automation/<ID>-<title>-r2` (then `-r3` …), from the latest Base Branch, so a squash merge or a
  deleted branch can never cause a conflict.
- **If the Base Branch moves during the run**, it is merged again before the push and the tests are
  re-compiled (not re-run); the summary and the PR body say so.
- **Built on**: the summary, the audit entry and the Automation PR body record the Base Branch commit the
  tests were built on.
- **Tests written by hand, outside `/novus-automate`**, are not covered by any of this. Protect the
  Base Branch with a policy: on GitHub, "Require branches to be up to date before merging"; on Azure
  Repos, a build-validation policy that compiles `tests/e2e` (`mvn -f tests/e2e/pom.xml test-compile`)
  and re-runs when the Base Branch changes.

### 6.5.9 Failed tests → defects

When an Option A run has failed cases, it asks:

```text
Do you want to raise a defect for the failed test cases?
 A) Yes
 B) No — back to the menu
```

On **Yes** it lists the failed cases, one letter each, and you pick **one** at a time:

```text
Pick ONE failed test case to raise a defect for:
 A) Failed Test Case — TC-E2E-01 Save an item — Locator expected to contain text: Item stored · Received: Item saved
 B) Failed Test Case — TC-E2E-04 Delete an item — Expected 1 row, found 2
```

- **Offered**: only failures labelled *likely product or environment*. A *likely generated test*
  failure points to Option B; *precondition not met* points to seeding the data. A case that already
  has an open bug shows as *already logged*.
- **For the case you pick** it shows the draft with every `/raise-defect` field — project, title,
  description (its last line is `Novus ref: <ID>/<TC-ID>`), steps to reproduce, expected and actual
  result, suggested severity, attachments (the screenshot and error, copied to
  `.git/aire-novus-evidence/`), linked story. Open a **new Claude Code window**, run `/raise-defect` and
  paste it. Raising it moves the story to **Bug fixing**; the menu lists the story again once it is In
  Testing.
- **Come back** and answer *A) Defect raised* — it finds the bug by its `Novus ref:` line among the
  story's linked work items — or *B) Deferred* — it asks for the reason in one line.
- Each answer is recorded in the summary's `## Defects` (state and reason) and pushed to the Automation
  PR. The list then shows the cases still open; the same letters stay with the same cases. There is no
  "raise later" choice: to put a case off, answer *Deferred* and give the reason. Two invalid answers
  in a row go back to the menu and record the cases still open as `not raised`.
- When every case is handled it says so and returns to the menu. It never creates a work item itself and
  never closes an AIRE cycle.

### 6.5.10 The code review before the tests run

Before the generated tests run, and so before the Automation PR is raised or updated, the run reviews
the code it generated (Option A) or changed (Option B), the way AIRE's own code review checks a
story's code — against the approved manual test plan instead of the acceptance criteria, plus the
Security Baseline limited to these files (rule NA-21):

| Part | What is checked |
|---|---|
| The test matches its manual case | One test per selected case; every step, in order; a real check for every expected result and pass/fail condition; test data as written; preconditions checked read-only; cleanup only of what the test created; the right reason for every not-automated case |
| No false results | No test can pass without checking; waits instead of fixed pauses; locators as found on the live page; tests independent of each other |
| Its own files only | Only the story's own test files changed; Novus names and layout; hand-edited tests left alone |
| Security Baseline | No password, token, user name or URL in the code; nothing logs a secret; no certificate or storage shortcuts; no real personal data |
| The record | The summary lists every case, and each case's check count matches its test |

- **Blocker** and **High** findings are fixed in the story's own files, then compiled, scanned and
  reviewed again — at most **3 fix rounds**. **Advisory** findings (style, Medium or Low security
  points) are only recorded.
- **Still open after 3 rounds** → the run stops: no test run, no commit, no pull request. The message
  lists each open finding.
- **Zero findings is a normal result.** The review never invents a finding.
- **Where to see it**: the run's message (`Code review: clean …`), the summary's `## Code Review`
  section (verdict, rounds and every finding), the Automation PR's description and the audit entry.
- It is not a substitute for people: the Automation PR is still reviewed, approved and merged by people.


---

# Part 7: Rejected Pull Request Resolution

**Who:** Developer · **Type:** `pr-fix <PR-NUMBER>` (or `pr-fix` and name the pull request)

Use it when reviewers have left comments on an open `[STORY]`, `[REMEDIATE]`, `[BUG]` or `[ENH]` pull request that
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

4. It fixes the work on the same branch, re-runs **every eval** of the workflow that built it, plus a
   check that each requested fix is really made, then code review with automatic remediation.
5. It commits, pushes to the **same** pull request, refreshes the results in the description, replies
   to each comment, and posts an automatic review.

It never merges, approves, resolves threads or dismisses reviews. It is the wrong tool for a merged
pull request (raise a defect instead), an `[EPIC]`, `[TEST]` or `[STITCH]` pull request (to change a
test plan, run `/ve-list-work` and choose Option C), or a pull request AIRE did not raise.

---

# Part 8: Existing-System Documentation Maintenance

Every cycle on an existing codebase plans against a description of the existing system. Stitching keeps
that description true to the merged code, so the next cycle (or one running in parallel) never designs
against code the description is missing.

## 8.1 Documentation Sources

| # | Situation at the start of a cycle | What happens |
|---|---|---|
| 1 | `aire-archives/local-re/spec/plans/` holds documents stitched by `/stitch-delta-local` | Copied into `spec/plans/` and reused. Reverse engineering is skipped, ATLAS is not contacted |
| 2 | `spec/plans/atlas-deep-dive.md` is already in the repository | Reused as it is |
| 3 | ATLAS holds a deep dive and the Helix MCP is connected | Copied verbatim into `spec/plans/atlas-deep-dive.md`, with its source recorded |
| 4 | None of these | The Helix connect checkpoint: **A)** connect and start again, or **B)** generate the documents locally with reverse engineering |

When a cycle starts, it also warns about any story merged after the documents were last stitched.

## 8.2 Stitch Timing

| Moment | Branch | Way 1 | Way 2 |
|---|---|---|---|
| After **every** `[STORY]` pull request merges (including those from `epic-enhancement` and `epic-bugfix`) | Base branch, pulled | `/stitch-delta-local` | `/stitch-delta` |
| After the cycle pull request (`[EPIC]`, `[BUG]` or `[ENH]`) merges | Base branch, pulled | `/stitch-delta-local` | `/stitch-delta` |

One run handles everything pending of both kinds. Skip stitching only for a greenfield project, as it
has no existing-system documents to refresh.

## 8.3 Stitch Commands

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

# Part 9: AI-Origin Defect Detection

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

# Part 10: Skills and Keywords Reference

Start a skill with `/<name>` or by describing what you want.

| Skill | Who | When | Branch |
|---|---|---|---|
| `/intent-intake` | Intent Architect | An idea needs to become an Epic, Enhancement story or Change request story in Azure DevOps | Any (writes no local files) |
| `/intent-refinement` | Intent Architect, with engineers | A thin Epic or story needs full detail before building | Any |
| `/story-audit` | Anyone | Check whether an Epic or story is ready (Ready, Needs Work or Incomplete) and fill the gaps | Any |
| `/ve-implement` | Verification Engineer | Write or refresh one story's test plan. Also run by the design handoff for every story | Any. Publishes through the `[TEST]` pull request (Epic) or a `ve/...` pull request (bug, enhancement) |
| `/ve-list-work` | Verification Engineer | List work by live status, approve or reject, or change a test plan | Any. Never switches it |
| `/ve-validate` | Verification Engineer | After moving a story to In Testing: run its tests against the merged code and check the quality gates. A bug or enhancement: while its pull request is in review | Base branch (Epic), or the bug or enhancement branch. The report goes into the `[TEST]` pull request (Epic) or the `[BUG]` or `[ENH]` pull request |
| `/ve-regression` | Verification Engineer | After `/ve-validate`: run all the tests again (unit, API contract, and integration (if applicable), end-to-end (if applicable) and accessibility (if applicable)) and compare them with an earlier run | The same branch as `/ve-validate`, and the report goes to the same place |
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
| `code-review` | Review one story or all stories; run on its own, it also offers remediation stories and a coding-guidelines change request (Part 11) |
| `remediate` | Fix the findings of a review report on the current branch |
| `remediate <TICKET-ID>` | Build one remediation story, ending in a `[REMEDIATE]` pull request (Part 11) |
| `bug-fix-implement` | Resume a stopped bug fix (normally reached through `ticket-implement`) |

---

# Part 11: Code Review Remediation

**Who:** Developer or Architect (review), Developer (build) · **Type:** `code-review`, then
`remediate <TICKET-ID>` · **When:** an Epic cycle is open · **Branch:** the base branch

## 11.1 Standalone Code Review

While the Epic is open, type `code-review` on the base branch and choose one story or all stories.

The code review:

| Check | Scope when run on its own |
|---|---|
| Acceptance criteria and covered requirements | Every in-scope story |
| Security Baseline | The code each story changed |
| Coding guidelines (`spec/context-project/coding-guidelines/`) | **Every line** of each in-scope story's files |

- It reads the merged code on the base branch.
- It writes `reports/reviews/<story-key | all-stories>-code-review-v<X>.md` and commits it to the Epic
  branch.


## 11.2 The Two Questions

When the report has Blocker or High findings, the review shows the result and asks two questions
in one prompt:

```
Code review complete — reports/reviews/<report-filename>.md
   Target: [Story N.M | All Stories]
   ACs verified: [met]/[total] Met | [p] Partially Met | [n] Not Met
   Coding guidelines: [g] findings in [f] files
   Status: [APPROVED WITH COMMENTS | CHANGES REQUESTED]
   Issues: [a] Blocker | [b] High

Answer both questions in one line, for example: 1 A, 2 B

1) Fix the code already developed?
   Every finding (coding-guideline findings included) goes into a remediation story, drafted for
   your approval, then posted to Azure DevOps Boards under the Parent Epic.
   A) Yes, create remediation stories
   B) No (you can fix the findings later by running remediate locally)

2) Make the stories not developed yet follow the coding guidelines?
   A change request (epic-change-request) amends the specs of the stories still in To Do.
   It changes no code just the specs of stories that has not being developed yet.
   A) Yes, run the change request
   B) No
[Answer]:
```

Question 2 is shown only when the report has coding-guideline findings and the Epic still has stories
in **ToDo**. Without it, answer question 1 with just A or B. 

| Answer | What happens |
|---|---|
| `1 A` | Remediation stories are drafted for your approval (Section 11.3 below) |
| `2 A` | The coding-guidelines change request runs in the same session (Section 11.4 below) |
| `1 A, 2 A` | The remediation stories first, then the change request. Its handoff also lists the remediation waves |
| `1 B, 2 B` | Nothing is created. The findings stay in the report for `remediate` |

## 11.3 Creating Remediation Stories

On **1 A**, the review drafts the remediation stories:

- They are named `Remediate-1`, `Remediate-2` and so on.
- Every finding is covered in these stories.
- Each story has an acceptance criterion that existing behaviour is unchanged.
- A **remediation dependency graph** groups the stories into waves. Follow the waves in order, the
  stories of one wave are built in parallel, one developer each.

The drafted stories are shown with **Request Changes** or **Approve and Push**. On approval,
automatically:

1. The stories are created in Azure DevOps in **ToDo**, titled `Remediate-<n>: <title>`, linked to the
   Parent Epic. The description names the review report, the findings and the files the story
   touches.
2. The remediation dependency graph is saved to `spec/plans/remediation-graph.yml` on the Epic branch.
3. Each story's test plan is written into the `[TEST]` pull request for the Verification Engineer.
4. The closing message lists the stories by wave and tells you to **finish every remediation story
   first**, then build the Epic's remaining stories with `dev-implement`.

## 11.4 Coding-Guidelines Change Request

On **2 A**, the review runs `epic-change-request` in the same session, with the review report and the
guideline files as its source. You type no extra keyword for this.

1. A requirement to follow the coding guidelines is added to `requirements.md`, or its version is
   updated when it already exists.
2. The stories still in **ToDo** are amended to cover it, so the code they write follows the
   guidelines. Their acceptance criteria and test plans do not change.
3. It changes no code. The code already developed is fixed by the remediation stories, or by
   `remediate` locally when you declined creation of remeditation story.
4. Its single approval checkpoint is the only question. The change is saved in
   `spec/plans/change-requests/CR-<n>/` and pushed to the Epic branch, and its handoff is the last
   message.

## 11.5 Building a Remediation Story

**Type:** `remediate <TICKET-ID>`, or `remediate` and pick the story from the list. 

1. The stories it depends on in the remediation dependency graph must have their pull requests merged
   first; otherwise it stops and names the stories ready now. The story then moves to
   **In Progress** and is assigned to the developer who typed `remmediate`.
2. The branch `remediate/<n>-<title>` is cut from the base branch, and the test and static-eval
   baselines are captured.
3. The fixes are made in the code, never by suppressing a finding. All the `dev-implement` checks run
   (Phase 3, Step 14), each self-healing up to 3 attempts.
4. A test changes check makes sure only the tests the story lists were changed; any other existing
   test must pass unchanged.
5. Commit, then a **`[REMEDIATE]` pull request** into the branch you choose (the base branch is
   recommended), then an automatic PR review.

From there it is a normal story flow:

1. The pull request is approved and merged manually.
2. Manually move the story to Ready for Testing after the PR is merged.
3. The Verification Engineer tests and closes it.

Every remediation story must be
**Closed** before `/archive-epic` skill is run to close the cycle. When all are done, go back to the Epic's remaining stories with
`dev-implement`.

---

# Frequently Asked Questions

**Q: Can the framework merge a pull request for us?**
A: No. Every pull request is merged by a person.

**Q: Several developers want to work at once. How?**
A: Each developer uses their own clone and runs `dev-implement` on a different story that can be developed parallely, following
the dependency graph. Parallel stories never touch the same file, and each run keeps its own
state, so nothing conflicts.

**Q: I closed my session in the middle of a stage. Did I lose anything?**
A: No. Open Claude Code in the same repository and type continue. The state and audit
files in the repository carry everything.

**Q: Can I edit `stories.md`, `requirements.md` or an approved test plan by hand?**
A: No. `dev-implement` builds against the approved acceptance criteria and test plan. Use
`epic-change-request` when a requirement changed, `epic-enhancement` for a small behaviour change, and
`/ve-list-work` with Option C for a test plan change, which updates the test plan and the pull request
that carries it.

**Q: We do not use ATLAS. Is anything missing?**
A: No. Answer `B` at the Helix connect checkpoint and `no` to the ATLAS artifact question, and use
`/stitch-delta-local` wherever this runbook says to stitch. The frameework also works without ATLAS.

**Q: Where is the record of what happened in a cycle?**
A: `aire-archives/<epics, bugs or enhancements>/<ID>-<name>/` on the base branch: every document, every
piece of evidence, the state and the complete audit trail. The test plans stay in `test-plans/` folder at root.

