755 2026-12-04T12:05:46Z |754 2026-12-04T12:05:46Z |753 2026-12-04T12:05:46Z |752 2026-12-04T12:05:46Z |751 2026-12-04T12:05:46Z |750 2026-12-04T12:05:46Z |749 2026-12-04T12:05:46Z |748 2026-12-04T12:05:46Z |# aire State Tracking

## Project Information
- **Project Type**: Greenfield
- **Start Date**: 2026-12-04T11:29:32Z
- **Current Stage**: IMPLEMENTATION - STOP CHECKPOINT

## Workspace State
- **Existing Code**: Yes (framework tooling only — not application code; see note)
- **Programming Languages**: JavaScript (framework tooling: packages/aire-annexus, framework-tests, aire-workflow/hooks)
- **Build System**: npm (packages/aire-annexus only)
- **Project Structure**: Empty (for the application) — new plain-HTML app to be built under src/
- **Reverse Engineering Needed**: No
- **Workspace Root**: c:\Users\sayyed.akram\Documents\Projects\AIRE-Annexus\Repo\NovusTestSampleApp
- **Note**: The repository is a copy of the AIRE Annexus framework. The user classified the project as Greenfield (2026-12-04): the framework files are tooling, not the system under change. No Code Root recorded; application code goes to src/. Helix MCP gate skipped (greenfield, no existing system, no migration/integration in the Epic).

## Code Location Rules
- **Application Code**: src/ (NEVER in spec/)
- **Documentation**: spec/ only
- **Structure patterns**: See code-generation.md Critical Rules

## Repo Host
- Type: GITHUB
- Remote: https://github.com/SayyedAkram/NovusTestSampleApp.git
- Repository: SayyedAkram/NovusTestSampleApp

## Tracker
- Parent Epic: 737
- Epic URL: https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/737
- Organization: https://dev.azure.com/aire-build-test
- Project: aire-anx-novus

### Status Map
- Story: ToDo=New/To Do · In Progress=Active/In Progress · Ready for Testing=Active/Ready for Testing · In Testing=Active/In Testing · Bug fixing=Active/Bug fixing · Closed=Closed/Closed
- Bug: New=New · Active=Active · In-Revision=(unmapped — user chose to leave it; a move to In-Revision stops and asks) · Resolved=Resolved · Closed=Closed
- ADO Board: team "aire-anx-novus Team" · board "Stories" · types User Story · column field WEF_C76C468F20F34866A1D72FE253D8F34F_Kanban.Column
- Bugs: on no board (team setting bugsBehavior = asTasks) — states only
- Verified: 2026-12-04T11:29:32Z

### Field Map
- User Story: Description=System.Description · Acceptance Criteria=Microsoft.VSTS.Common.AcceptanceCriteria — verified 2026-12-04T11:29:32Z

## Branching
- Base Branch: feat/NovusTestSampleApp   (the development branch — story PRs merge here)
- Epic Branch: epic/737-welcome-home-page-with-info-page-navigation   (docs only)
- Docs Worktree: .aire-docs
- Test Plan Folder: test-plans/737-welcome-home-page-with-info-page-navigation/   (on the Base Branch — Section 7)
- Epic PR: (not raised — raised by archive-epic at cycle end)
- Approval policy: feat/NovusTestSampleApp has no required approvals (branch not protected) — warned 2026-12-04T11:29:32Z

## Atlas Artifact Sync
- Enabled: No
- Source: user opt-out
- Decided At: 2026-12-04T11:35:05Z

## Context Project
- **Existing Knowledge**: No
- **Existing Knowledge Path(s)**: —
- **New References**: No
- **New Reference Path(s)**: —
- **Figma Design(s)**: —
- **Coding Guidelines**: No

## Design References
| # | Reference | Type | Named At | Read |
|---|-----------|------|----------|------|
| — | none | — | — | — |

## Extension Configuration
| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | Yes (always mandatory) | Workflow start |
| UI/UX Mockups | No | Requirements Analysis |
| Resiliency Baseline | No | Requirements Analysis |
| Novus Test Automation | Yes | Requirements Analysis |
| Property-Based Testing | No | Requirements Analysis |

## UI/UX Design
- **Mode**: skip
- **Provided design path(s)**: —
- **Figma File**: —
- **Decided At**: Requirements Analysis

## User Stories Settings
- team_size: 2
- story_creation_mode: all-at-once
- target_story_count: 8
- story_design_references: none

## Story Tracker

| Story | Title | Requires | Tracker ID | Status | PR | Merged | Start | End | Recorded |
|-------|-------|----------|------------|--------|----|--------|-------|-----|----------|
| 1.1 | Serve the site on localhost | none | 748 | ToDo | — | — | | | 2026-12-04T12:05:54Z |
| 1.2 | Refuse unknown and unsafe paths | 1.1 | 749 | Closed | [#3](https://github.com/SayyedAkram/NovusTestSampleApp/pull/3) | yes | 2026-12-07 | 2026-12-09 | 2026-12-09T14:49:22Z |
| 1.3 | Send security headers on every response | 1.2 | 750 | ToDo | — | — | | | 2026-12-04T12:05:54Z |
| 2.1 | Welcome User home page heading | 1.1 | 751 | ToDo | — | — | | | 2026-12-04T12:05:54Z |
| 2.2 | Home page link list | 2.1 | 752 | Closed | [#6](https://github.com/SayyedAkram/NovusTestSampleApp/pull/6) | yes | 2026-12-07 | 2026-12-15 | 2026-12-15T16:10:59Z |
| 3.1 | Personal Information page | 2.1 | 753 | ToDo | — | — | | | 2026-12-04T12:05:54Z |
| 3.2 | Contact Information page | 2.1 | 754 | Closed | [#8](https://github.com/SayyedAkram/NovusTestSampleApp/pull/8) | yes | 2026-12-07 | 2026-12-08 | 2026-12-08T10:34:26Z |
| 3.3 | Hobby page | 2.1 | 755 | Closed | [#9](https://github.com/SayyedAkram/NovusTestSampleApp/pull/9) | yes | 2026-12-07 | 2026-12-07 | 2026-12-07T16:20:01Z |

## Dependency Graph

Generated 2026-12-04T12:06:17Z — `spec/plans/dependency-graph.yml`. Auto-approved (no gate).

```mermaid
graph TD
    S11["1.1 Serve the site on localhost"]
    S12["1.2 Refuse unknown and unsafe paths"]
    S13["1.3 Send security headers"]
    S21["2.1 Welcome User home page heading"]
    S22["2.2 Home page link list"]
    S31["3.1 Personal Information page"]
    S32["3.2 Contact Information page"]
    S33["3.3 Hobby page"]
    S11 --> S12
    S12 --> S13
    S11 --> S21
    S21 --> S22
    S21 --> S31
    S21 --> S32
    S21 --> S33
```

Text alternative: 1.1 has no prerequisites. 1.2 and 2.1 need 1.1. 1.3 needs 1.2. 2.2, 3.1, 3.2 and
3.3 each need 2.1.

### Inferred Edges

| Story | Requires | Justification |
|---|---|---|
| 1.2 | 1.1 | Extends the server 1.1 creates; R6 — both touch `src/server.js` |
| 1.3 | 1.2 | R6 — 1.2 and 1.3 both touch `src/server.js`; neither consumes the other, so the higher ID requires the lower |
| 2.1 | 1.1 | R2 — its unit tests need the `test` script and the HTML parser development dependency that 1.1 adds to `package.json` |
| 2.2 | 2.1 | Extends the home page; R6 — both touch `src/site/index.html` |
| 3.1 | 2.1 | R1/R2 — links the shared `styles.css` that 2.1 creates |
| 3.2 | 2.1 | R1/R2 — links the shared `styles.css` that 2.1 creates |
| 3.3 | 2.1 | R1/R2 — links the shared `styles.css` that 2.1 creates |

### Ready Stories

- **Startable now**: 1.1
- **Blocked**: 1.2 and 2.1 (by 1.1); 1.3 (by 1.2); 2.2, 3.1, 3.2, 3.3 (by 2.1)

### Waves and Lanes (team_size 2)

| Wave | Stories |
|---|---|
| 1 | 1.1 |
| 2 | 1.2, 2.1 |
| 3 | 1.3, 2.2, 3.1, 3.2, 3.3 |

| Lane | Stories (top to bottom) |
|---|---|
| dev-1 | 1.1, 1.2, 1.3, 3.2 |
| dev-2 | 2.1, 2.2, 3.1, 3.3 |

- **Max parallel width**: 5 (wave 3). Wave 1 has width 1: every story's unit tests depend on the
  shared `package.json` that only 1.1 may create (R1 foundation).
- **R6**: 2 shared paths, each ordered — `src/server.js` (1.1 → 1.2 → 1.3), `src/site/index.html`
  (2.1 → 2.2). No two independent stories share a path.

## Execution Plan Summary
- **Total Stages**: 15 (planning, implementation design, test plans, code generation)
- **Stages to Execute**: Workspace Detection, Requirements Analysis, User Stories, Dependency Graph, Workflow Planning, Test Plans, Code Generation
- **Stages to Skip**: Reverse Engineering (greenfield), Application Design (two trivial components fixed by the stories), Functional Design (no data or business logic), NFR Requirements (stack decided, NFRs already testable requirements), NFR Design (NFR Requirements skipped), Infrastructure Design (localhost only)

## Requirements Coverage
- Requirements coverage verified post-design: 17/17 REQ-IDs — 2026-12-04T12:12:36Z
- Basis: all design stages skipped (no design artifacts to refine or contradict the stories); coverage matrix in spec/plans/stories.md re-checked — no reconciliations

## Stage Progress
### PLANNING PHASE
- [x] Workspace Detection
- [x] Requirements Analysis
- [x] User Stories
- [x] Dependency Graph
- [x] Workflow Planning
- [x] Application Design - SKIP

### IMPLEMENTATION PHASE
- [x] Functional Design - SKIP
- [x] NFR Requirements - SKIP
- [x] NFR Design - SKIP
- [x] Infrastructure Design - SKIP
- [x] Test Plans - EXECUTE (ALWAYS) — 8/8 stories, 40/40 ACs, [TEST] PR #1
- [ ] Code Generation - EXECUTE

### Verification Engineer TRACK (parallel, Verification Engineer-initiated — not scheduled here)
- Test Plan per story — `/ve-implement`
- Verification Engineer Sign-off — `ve-list-work`

## Test Plans
- **Folder**: test-plans/737-welcome-home-page-with-info-page-navigation/ (on the base branch via the [TEST] PR)
- **Branch**: test-plans/737-welcome-home-page-with-info-page-navigation (commit 288a9b8)
- **[TEST] PR**: https://github.com/SayyedAkram/NovusTestSampleApp/pull/1 — MERGED 2026-12-04T12:33:14Z — into feat/NovusTestSampleApp, labels ai-generated, aire-anx-v1.1 (verified)
- **Coverage**: 40/40 acceptance criteria covered, 87 test cases, 8/8 story folders

| Story | Tracker ID | Folder | Plans | Cases |
|---|---|---|---|---|
| 1.1 | 748 | 748-serve-the-site-on-localhost | API, Security | 11 |
| 1.2 | 749 | 749-refuse-unknown-and-unsafe-paths | API, Security | 12 |
| 1.3 | 750 | 750-send-security-headers-on-every-response | API, Security | 8 |
| 2.1 | 751 | 751-welcome-user-home-page-heading | E2E, Accessibility | 10 |
| 2.2 | 752 | 752-home-page-link-list | E2E, Accessibility | 10 |
| 3.1 | 753 | 753-personal-information-page | E2E, Accessibility | 12 |
| 3.2 | 754 | 754-contact-information-page | E2E, Accessibility | 12 |
| 3.3 | 755 | 755-hobby-page | E2E, Accessibility | 12 |

## Current Status
- **Lifecycle Phase**: IMPLEMENTATION
- **Current Stage**: STOP CHECKPOINT complete
- **Next Stage**: Development Handoff — dev-implement
- **Status**: Design complete — awaiting dev-implement
