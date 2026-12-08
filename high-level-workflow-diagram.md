# AIRE Annexus Lifecycle

```mermaid
flowchart TD
    INTENT["<div style='text-align:left'><b>Intent</b><br/>The <b>Intent Architect</b> creates a clear intent using the framework's<br/><b>/intent-intake</b> and <b>/intent-refinement</b> skills</div>"]

    INTENT --> START["<div style='text-align:left'>Intent Architect starts <b>the AIRE Annexus framework</b> by typing:<br/><b>using aire annexus implement</b> epic X (an Azure DevOps Epic link, or <b>the epic from ATLAS</b> using Helix mcp)</div>"]

    START --> INTAKE["<div style='text-align:left'>- AIRE retrieves epic X through the <b>Helix MCP from ATLAS or from Azure DevOps Boards </b> and records it in <b>epic-brief.md</b><br/>- For a brownfield system, current-system knowledge is gathered from <b>ATLAS</b> and recorded in <b>atlas-deep-dive.md</b></div>"]

    INTAKE --> ATLAS_SYNC{"<div style='text-align:left'><b>ATLAS artifact question</b><br/>After creating the Epic branch, AIRE asks the user once whether to push<br/>the artifacts it creates (spec/, runtime-artifacts/, reports/, never code)<br/>to <b>ATLAS</b> through the <b>Helix MCP</b></div>"}

    ATLAS_SYNC -->|"Yes: all artifacts are pushed to a team folder named after the Epic cycle"| CONTEXT
    ATLAS_SYNC -->|"No: all artifacts are kept in the repository only"| CONTEXT

    CONTEXT["<div style='text-align:left'><b>Context and Clarification</b><br/>- AIRE requests any supporting documents, placed under <b>spec/context-project/</b> (<b>existing-knowledge/</b>, <b>new-references/</b>), or a <b>Figma link</b>; Figma frames and UI screenshots are built to match exactly<br/>- AIRE asks for the team's coding guidelines as .md files to be placed under <b>spec/context-project/coding-guidelines/</b>, which all generated code follows<br/>- When clarification is needed on the epic requirements, AIRE raises questions in <b>requirement-verification-questions.md</b></div>"]

    CONTEXT --> REQUIREMENTS["<div style='text-align:left'><b>Requirements</b><br/>- AIRE produces <b>requirements.md</b><br/>- <b>Document hooks</b> check every document AIRE writes, in this and every later stage, so it is never written before the documents it depends on are written, and make sure the document always contains the required sections. When a check fails, the hook fails and the framework fixes the document before it moves ahead<br/>- <b>Human reviewer approval required</b> for requirements.md before proceeding</div>"]
    REQUIREMENTS --> REQUIREMENTS_OK{"<b>Human approval gate</b><br/>requirements.md approval<br/>Request Changes or Approve and Continue."}
    REQUIREMENTS_OK -->|"Request Changes"| REQUIREMENTS

    REQUIREMENTS_OK --> STORIES["<div style='text-align:left'><b>Stories and Personas</b><br/>- AIRE produces <b>stories.md</b> from the requirements, with acceptance criteria<br/>- AIRE produces <b>personas.md</b> for the people who will use or be affected by the solution<br/>- <b>Human reviewer approval required</b> on stories.md and personas.md</div>"]
    STORIES --> STORIES_OK{"<b>Human approval gate</b><br/>stories.md and personas.md approval<br/>Request Changes or Approve and Continue."}
    STORIES_OK -->|"Request Changes"| STORIES

    STORIES_OK --> DESIGN["<div style='text-align:left'><b>Architecture</b> (Architect)<br/>- AIRE decides which design stages this Epic needs, and only the selected stages run<br/>- AIRE produces <b>application-design.md</b>, <b>functional-design.md</b>, <b>nfr.md</b>, <b>infrastructure-design.md</b><br/>- <b>The Human reviewer approves</b> each design document<br/>- AIRE writes <b>package-dependencies.md</b>: the package dependencies required for the implementation with their version numbers, which <b>the user has to approve</b>; code generation installs only these versions<br/>- AIRE then produces <b>architecture.md</b> and the <b>architecture and security rubrics</b> derived from it and the OWASP Top 10 (2025)</div>"]
    DESIGN --> DESIGN_OK{"<b>Human approval gate</b><br/>Approval of each design document and of package-dependencies.md<br/>Request Changes or Approve and Continue."}
    DESIGN_OK -->|"Request Changes"| DESIGN

    DESIGN_OK --> UIUX{"<div style='text-align:left'><b>Human approval gate</b><br/><b>UI/UX Mockups</b> (optional, chosen during Requirements)<br/>- AIRE builds <b>HTML mockups</b> of every screen (using <b>Claude Design)</b> and opens them in the browser, or, if Figma was chosen, designs every screen on a <b>new page in the project's Figma file using Figma mcp</b><br/>- <b>The Human reviewer requests changes</b> until the mockups are approved<br/>- If designs already exist in <b>spec/context-project/new-references/</b>, or as a <b>Figma</b> link, AIRE reads those instead<br/>- Code generation follows the approved mockups or provided designs</div>"}
    UIUX -->|"Request Changes"| UIUX
    UIUX -->|"Approved or skipped"| SPECS["<div style='text-align:left'><b>Test Plans</b> (before any code)<br/>- For <b>every</b> story, AIRE writes the manual test plan from its acceptance criteria<br/>- The test plans go to the <b>base branch</b> (for example, a development branch) under <b>test-plans/</b> in their own [TEST] pull request, one folder per Epic so parallel Epics never conflict<br/>- Every acceptance criterion must have at least one test case<br/>- The Verification Engineer should review the test plans before merging the [TEST] pull request to the base branch</div>"]
    SPECS --> SPECS_OK{"<b>Human approval gate</b><br/>Test plan review<br/>The Verification Engineer reviews the test plans in the [TEST] pull request.<br/>To change a test plan, they run /ve-list-work Option C: it updates the test plan<br/>on the test plans branch and updates the [TEST] pull request.<br/>The [TEST] pull request is approved and merged manually."}

    SPECS_OK --> HANDOFF["<div style='text-align:left'><b>Stop Checkpoint before code generation</b></div>"]

    HANDOFF --> DELIVERY["<div style='text-align:left'><b>Story Delivery</b><br/>- Developer runs <b>dev-implement on the epic branch </b> and selects a story; it moves to <b>In Progress</b><br/>- The story branch is cut from the <b>base branch</b>; the Epic branch holds only the approved spec documents.<br/>- Framework writes the code and its <b>unit tests</b> (at least 90% coverage on changed lines), plus <b>API contract tests</b> in tests/api/ when an endpoint changes, then runs the full test suite<br/>- <b>Security hooks</b> check every new line of code as it is written against the <b>AIRE Security Baseline</b>, which maps to the <b>OWASP Top 10 (2025)</b>. When a check fails, the hook fails and the framework fixes the code before it moves ahead.<br/>- Framework runs the <b>static evals</b> (lint, type check, security, dependencies, secrets, complexity, licences)<br/>- <b>LLM as a Judge score checkpoint</b>: Code is scored against architecture and security rubric and the scores must be at least 0.85<br/>- <b>Automated code review</b> with a <b>security review</b>, and automatic remediation of findings<br/>- <b>Self-heals up to 3 attempts</b> on every check: unit tests, API contract tests, full test suite, static evals, judge scores and code review<br/></div>"]

    DELIVERY --> STORY_PR["<div style='text-align:left'><b>Story PR</b><br/>- The developer is asked which branch the PR goes into, with the <b>base branch</b> as the recommended option<br/>- Automatic pull request into the <b>chosen branch</b>, with the code, the test results and the review results<br/>- Automatic PR review</div>"]

    STORY_PR --> PR_REVIEW["<div style='text-align:left'><b>Human approval gate</b><br/><b>Merging</b><br/>- The <b>PR is approved and merged manually</b><br/>- The developer manually moves the story to <b>Ready for Testing</b> on the board<br/>- On the branch where story was merged, the user runs <b>stitch-delta</b> (or <b>stitch-delta-local</b> if ATLAS is not being used), so the existing-system reverse engineering documents include this story's code for the next or a parallel Epic. Skip this step for a greenfield project, as it has no existing-system documents to update</div>"]

    PR_REVIEW --> MORE{"All stories implemented?"}
    MORE -->|No| HANDOFF

    PR_REVIEW -.->|"After each deploy to the DEV environment, in parallel while the developer picks the next story"| SIGNOFF

    MORE -->|Yes| SIGNOFF["<div style='text-align:left'><b>Human approval gate</b><br/><b>Story Testing (ve-list-work, ve-validate, ve-regression)</b><br/>- The <b>Verification Engineer</b> runs <b>ve-list-work</b> Option A to see which stories are <b>Ready for Testing</b><br/>- The <b>Verification Engineer</b> moves the story to <b>In Testing</b> (on the board manually, or with <b>ve-list-work</b> Option A)<br/>- Then, for that story, the <b>Verification Engineer</b> runs <b>/ve-validate</b> and then <b>/ve-regression</b>, one story at a time: the skills read the story's test plan and go through the merged code on the base branch to check it is built the way each test case says, run the unit and API contract tests, and the integration (if applicable), end-to-end (if applicable) and accessibility (if applicable) tests, check coverage and the quality gates, compare the results with an earlier run to find anything else that broke, and write a <b>validation report</b> and a <b>regression report</b> into the story's folder under <b>test-plans/</b><br/>- The <b>Verification Engineer</b> reads the reports, checks on the DEV environment that every acceptance criterion of the story is met correctly, and decides whether the story is approved or rejected, and records it with <b>ve-list-work</b> Option B: approved, the story moves to <b>Closed on the board automatically</b><br/>- If they find a bug, the story is rejected by the <b>Verification Engineer</b> (<b>Story moves to Bug fixing status on the board automatically </b>) and they log the bug via <b>/raise-defect skill</b>"]

    SPECS -.->|"on demand, once a story can be reached locally or on an allowed environment"| NOVUS["<div style='text-align:left'><b>Novus test automation (on demand)</b><br/>- A developer or the <b>Verification Engineer</b> runs <b>/novus-automate</b> and picks from its menu<br/>- A) For a story In Testing or Closed, AIRE walks the approved manual test plan in a browser, generates <b>Novus</b> tests under <b>tests/e2e/</b>, compiles them, <b>reviews the code</b> against the plan and the Security Baseline (Blocker and High fixed, at most 3 rounds), runs them once, and records every case's result<br/>- The tests go to the <b>base branch</b> in their own [AUTOMATION] pull request, raised right after the run<br/>- B) Applies review comments on that pull request; C) tags the story automation-verified once it merges<br/>- Never Verification Engineer sign-off</div>"]

    SIGNOFF --> EPIC_PR["<div style='text-align:left'><b>Epic Release (after every story is Closed)</b><br/>- Intent architect runs <b>/archive-epic on the epic branch</b><br/>- AIRE creates a <b>release archive</b>; the test plans stay on the base branch<br/>- AIRE raises the final Epic pull request, which carries only the archive</div>"]

    EPIC_PR --> COMPLETE["<div style='text-align:left'><b>Human approval gate</b><br/>Epic PR is merged manually<br/>- On the base branch, the user runs <b>stitch-delta</b> (or <b>stitch-delta-local</b>) once more to update the reverse engineering documents from the cycle's delta. Skip this step for a greenfield project</div>"]

    classDef intent fill:#FADCD9,stroke:#8A3C34,stroke-width:2px,color:#1F1F1F
    classDef source fill:#F4E7B2,stroke:#75620C,stroke-width:2px,color:#1F1F1F
    classDef planning fill:#DCEAF7,stroke:#315D7A,stroke-width:2px,color:#1F1F1F
    classDef design fill:#E8E0F0,stroke:#65527A,stroke-width:2px,color:#1F1F1F
    classDef delivery fill:#DDEEDB,stroke:#3F6B3A,stroke-width:2px,color:#1F1F1F
    classDef assurance fill:#D8ECEA,stroke:#356C68,stroke-width:2px,color:#1F1F1F
    classDef approval fill:#FFF3CD,stroke:#8A6D1D,stroke-width:2px,color:#1F1F1F
    classDef release fill:#E8E8E8,stroke:#4F4F4F,stroke-width:2px,color:#1F1F1F

    class REQUIREMENTS_OK,STORIES_OK,DESIGN_OK,SPECS_OK approval
    class INTENT intent
    class START,INTAKE,CONTEXT source
    class REQUIREMENTS,STORIES planning
    class DESIGN,UIUX,SPECS design
    class HANDOFF approval
    class DELIVERY,STORY_PR delivery
    class PR_REVIEW,NOVUS assurance
    class MORE,ATLAS_SYNC approval
    class EPIC_PR,COMPLETE release
```
