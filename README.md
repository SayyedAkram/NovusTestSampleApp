# AIRE Annexus

AIRE Annexus is an adaptive, Agentic driven software development workflow framework. It takes you from a product idea → a refined Epic → requirements → a finished, reviewed product. 

---

## Contents

1. [How It Works](#how-it-works)
2. [Prerequisites Before Installing the Framework](#prerequisites-before-installing-the-framework)
3. [Getting the Framework into Your Repository](#getting-the-framework-into-your-repository)
4. [Moving a Project from AIRE v0.5 to AIRE Annexus](#moving-a-project-from-aire-v05-to-aire-annexus)
5. [Usage](#usage)
6. [Where Files Go](#where-files-go)
7. [Context Project](#context-project)
8. [Resumable Sessions](#resumable-sessions)
9. [One Story per Session (Recommended)](#one-story-per-session-recommended)
10. [Parallel Development Without Conflicts](#parallel-development-without-conflicts)
11. [Branching Strategy](#branching-strategy)
12. [Hooks](#hooks)
13. [Ticket Transitions](#ticket-transitions)
14. [The Epic Journey](#the-epic-journey)
15. [The Bug-Fix Journey](#the-bug-fix-journey)
16. [The Enhancement Journey](#the-enhancement-journey)
17. [Changes While an Epic Is Still Open](#changes-while-an-epic-is-still-open)
18. [Fixing a Rejected Pull Request](#fixing-a-rejected-pull-request)
19. [Code Review Remediation](#code-review-remediation)
20. [Dependency Graph](#dependency-graph)
21. [Keyword Workflows](#keyword-workflows)
22. [Claude Code Skills](#claude-code-skills)
23. [Agents](#agents)
24. [Novus Test Automation](#novus-test-automation)

---

## How It Works

```
                       Your product idea
                               |
                               v
  +-------------------------------------------------------+
  | intent-intake (skill, optional)                       |
  | Captures the idea as a short baseline intent and      |
  | creates an Epic in Azure DevOps Boards.               |
  +-------------------------------------------------------+
                               |
                               v
  +-------------------------------------------------------+
  | intent-refinement (skill, optional)                   |
  | Works through the Epic until it is                    |
  | detailed and verifiable, then updates the baseline.   |
  +-------------------------------------------------------+
                               |
                               v
  +-------------------------------------------------------+
  | In Claude Code, inside your project, type:            |
  |                                                       |
  |     using aire annexus implement <epic reference>     |
  |                                                       |
  | An Azure DevOps Epic link, a plain description of     |
  | what to build, or a request to implement an Epic      |
  | held in Atlas through the Helix MCP.                  |
  +-------------------------------------------------------+
                               |
                               v
  +-------------------------------------------------------+
  | AIRE lifecycle                                        |
  | Planning, system design, story-by-story build,        |
  | Verification Engineer testing and cycle close.        |
  +-------------------------------------------------------+
                               |
                               v
              Reviewed, merged and documented product
```

If your Epic already exists, either in your tracker or in Atlas, skip the two intent skills and start
at "using aire annexus implement".

For the detailed, step-by-step flow of every workflow, see
[aire-workflow/aire-workflow-diagram.md](aire-workflow/aire-workflow-diagram.md).

The framework has four parts:

| Part | Location | Purpose |
|------|----------|---------|
| `CLAUDE.md` | Repository root | The master workflow. Claude Code reads it automatically. It routes every phase, checkpoint and keyword, and stays short on purpose. |
| `aire-workflow/` | Repository root | The rulebook: planning and implementation stages, keyword workflows, shared rules, agent procedures and extensions. It also holds [`aire-workflow-diagram.md`](aire-workflow/aire-workflow-diagram.md), the end-to-end flow diagrams. Rule files are loaded only when a stage needs them. |
| `.claude/skills/` | Repository root | Thirteen skills, such as intent intake, test planning, defect raising, pull request creation and review, and cycle archiving. |
| Generated project files | `spec/`, `tests/`, `reports/`, `runtime-artifacts/` | What the framework builds against, the evidence it leaves behind, and the state that lets a session resume. |

Stories, bugs and Epics live in Azure DevOps Boards, reached through the `az boards` command line tool
([Prerequisite 6](#6-azure-cli)).

---

## Prerequisites Before Installing the Framework

Set these up **before** you install the framework. Every user does this once, on their own computer.

### 1. Git

1. Install Git from the official page: <https://git-scm.com/install/>. It covers Windows, macOS and
   Linux.
2. Close the terminal, open a new one, and type `git --version`. If it prints a version, such as
   `git version 2.45.1`, Git is installed.
3. Tell Git who you are, once per machine, so your commits carry your name:

   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "you@example.com"
   ```

### 2. Node.js and npm

Needed only if you install the framework with the [`aire-annexus` package](#option-b-the-aire-annexus-package)
(Option B). npm, the Node.js package manager, is installed together with Node.js, so one installer gives
you both.

1. Open the official download page, <https://nodejs.org/en/download>, and download the **LTS** version
   (Long Term Support, the stable release). AIRE needs Node.js **18 or later**.
2. Run the installer and keep the default options. On Windows, leave "Add to PATH" selected.
3. Close your terminal and open a new one.
4. Check both commands:

   ```bash
   node --version   # v18.0.0 or later, for example v20.11.1
   npm --version    # any version, for example 10.2.4
   ```

   - "command not found" or "is not recognized": open a new terminal; if it still fails, run the
     installer again.
   - A version older than v18: install the current LTS from the link above.

- npm's official install guide: <https://docs.npmjs.com/downloading-and-installing-node-js-and-npm>


### 3. Claude Code

The framework runs entirely inside Claude Code: the command line tool, the desktop app, or an IDE
extension.

- Install it from the official guide: <https://docs.anthropic.com/en/docs/claude-code/setup>
- Check it worked: `claude --version` prints a version.

### 4. GitHub CLI (`gh`)

Needed only if your `origin` remote is on GitHub. AIRE uses it to raise pull requests, review them and
check whether they have merged. Which CLI handles pull requests depends on where your `origin` remote
lives: a GitHub remote uses `gh`, an Azure Repos remote uses the Azure CLI (see [Azure CLI](#6-azure-cli)).

You can also install it by running the below commands for your system. If you run into any problem, follow
the [official installation guide](https://github.com/cli/cli#installation) instead.

```bash
# macOS
brew install gh

# Windows
winget install --id GitHub.cli

# Linux (Debian/Ubuntu)
sudo apt install gh
```

- Sign in after installing: `gh auth login` (choose GitHub.com, HTTPS, and log in through the browser).
- Check it worked: `gh auth status` should show you signed in with `repo` access.

### 5. Turn off Claude Code's built-in `code-review` skill

AIRE has its own `code-review` workflow, and the built-in skill of the same name would intercept it.

1. Open your user settings file, `~/.claude/settings.json` (on Windows,
   `C:\Users\<you>\.claude\settings.json`).
2. Add this top-level key, merged into the existing JSON:

   ```json
   "skillOverrides": {
       "code-review": "off"
   }
   ```

3. Save the file and restart Claude Code.

### 6. Azure CLI

Always needed. AIRE uses it, through `az boards`, to create, update and read the Epics, stories and
bugs in Azure DevOps Boards. For an Azure Repos remote, it also raises pull requests, labels and
reviews them, and checks whether they have merged.

1. Install it from the official guide: <https://learn.microsoft.com/en-us/cli/azure/install-azure-cli>.
2. Create a Personal Access Token (PAT) in Azure DevOps with these scopes:
   - **Work Items: Read & write** — always needed, for Epics, stories and bugs.
   - **Code: Read & write** — needed when your repository is on Azure Repos, for pull requests.

   Microsoft's guide: <https://learn.microsoft.com/en-us/azure/devops/organizations/accounts/use-personal-access-tokens-to-authenticate>
3. Add the DevOps extension. **Run this command in your terminal:**

   ```bash
   az extension add --name azure-devops
   ```
4. Sign in to Azure DevOps. **Run this command in your terminal**, and paste the PAT when prompted:

   ```bash
   az devops login --organization https://annexus.visualstudio.com/
   ```
5. Check it worked by running this command in your terminal: `az boards work-item show --id <work-item-id> --org https://annexus.visualstudio.com/`
   prints the work item. When the repository is on Azure Repos,
   `az repos show --repository <repo> --org https://annexus.visualstudio.com/ --project <project>`
   prints the repository.

### 7. Helix MCP connection (recommended)

Connect the Helix MCP server to Claude Code once per repository. AIRE uses it to read Atlas, which
holds the reviewed description of the existing system (the deep dive document and knowledge graph) and
can also hold the Epic itself.

For existing codebases, migrations and integrations with an existing system, Atlas is required. If no
Helix connection can be found, the framework stops and offers two choices:

- A) Connect Helix then run AIRE again.
- B) Continue without Atlas. The framework then generates the existing-system documentation locally
  and marks every document it produces with a note saying Atlas was not consulted. After every story
  pull request merges, and again after the cycle merges, run `/stitch-delta-local` to keep those
  documents current (see "Working without Atlas").

New projects with no existing system skip this check entirely.

Right after the cycle branch is created, for Epic, bug and enhancement cycles alike, AIRE asks once:
push this cycle's artifacts to Atlas? If you answer yes, it creates a team-visible folder in Atlas named
after the cycle (for example `4800-checkout-revamp`). The folder has the same `spec/`,
`runtime-artifacts/` and `reports/` structure as the repository. Before every commit, AIRE mirrors the
documents, plans, state and evidence it wrote there. Code and tests are never sent. If you answer no, or
Helix is not connected, everything stays local as before. A failed upload is retried at the next commit
and never blocks the work.

### 8. Figma MCP connection

1. In your terminal, run:

   ```bash
   claude mcp add --transport http figma https://mcp.figma.com/mcp
   ```

   By default, Claude Code adds the server to the current project only. To make it available in all
   your projects, add `--scope user`:

   ```bash
   claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp
   ```

2. Start a new Claude Code session.
3. Type `/mcp` and select **figma**.
4. Select **Authenticate**. A browser page opens.
5. Click **Allow access**.
6. Go back to Claude Code. You should see `Authentication successful. Connected to figma.`
7. To confirm the connection, type `/mcp` again.

If you chose Figma and it is not connected when the design stage runs, AIRE stops, shows these same
steps, and lets you connect it or switch the cycle to HTML mockups.

### 9. Novus test automation tools

Only for people who will run `/novus-automate`
([Novus Test Automation](#novus-test-automation)):

1. **Java 17 to 21** — `java -version`. Java 22 or later cannot build the pinned Novus.
2. **Maven** — `mvn -v`. Restart Claude Code after adding it to `PATH`.
3. **A Novus clone**, with `NOVUS_HOME` pointing at it:

   ```bash
   git clone https://github.com/3pillarlabs/Novus.git
   ```

   Then set `NOVUS_HOME` to that folder (Windows: `setx NOVUS_HOME "C:\path\to\Novus"`) and install
   the pinned Novus version with the `novus-pin` command in
   `aire-workflow/extensions/testing/novus-automation/novus-syntax-reference.md` section 1.2. The skill
   assumes these are in place: it never checks or installs them, and runs every tool from your `PATH`.
4. **The Playwright browser MCP**, once per machine:

   ```bash
   claude mcp add playwright -- npx @playwright/mcp@0.0.86
   ```

   Start a new Claude Code session and type `/mcp` to confirm `playwright` is connected. Its browser
   tools are discovered at run time, so Claude Code asks your permission the first time each one runs.

---

## Getting the Framework into Your Repository

There are two ways to get the framework. Pick **one** per project repository, do not mix them. Set up
the [prerequisites](#prerequisites-before-installing-the-framework) first.

| | Option A: distribution pull requests | Option B: the `aire-annexus` CLI |
|---|---|---|
| Who sets it up | An AIRE Annexus maintainer registers your repository once | You (User), from your own machine |
| How updates arrive | A pull request opens in your repository after every AIRE Annexus framework change | You run `aire-annexus update` on terminal |


### Option A: distribution pull requests

(Your repository must have CI/CD enabled for this method. If it does not, use
[Option B](#option-b-the-aire-annexus-package) instead.)

The framework is distributed from this repository to every team repository that subscribes to it, as
pull requests.

#### Step 1: one-time setup

1. The team creates a GitHub personal access token that can push branches and open pull requests on
   their own repository: a fine-grained token with "Contents" and "Pull requests" set to read and write, or a
   classic token with the `repo` scope.
2. An AIRE Annexus maintainer stores that token as an Actions secret in this repository (Settings, then
   Secrets and variables, then Actions), named `AIRE_PAT_<TEAM_OR_REPO>`.
3. The maintainer adds the repository to the subscriber registry, `.github/aire-subscribers.yml`: the
   `repo`, the `token_secret` (the secret's name, never the token itself) and, optionally, the
   `target_branch`. The default is the repository's default branch.
4. When that change merges to `main`, an installation pull request,
   `[AIRE] First-time framework installation (v<N>)`, arrives in the newly added repository only. It
   carries `CLAUDE.md`, `aire-workflow/`, `.claude/skills/`, `.gitattributes`, `.claude/settings.json`
   and `.aire-version`. In `.claude/settings.json` only the AIRE document-check hook entries are
   merged in; your own settings and hooks are kept. Review and merge it.

#### Step 2: updates

Every later framework change merged to `main` here raises `[AIRE] Framework update → v<N>` PR in every
subscriber repo. Review and merge it the same way.
Changes to the README or other documentation never trigger an update. Your own custom skills in
`.claude/skills/` and your own `.gitattributes` entries are left untouched.

Once the installation pull request is merged, check that the [prerequisites](#prerequisites-before-installing-the-framework) are set
up, then type `using aire annexus implement <epic>` in Claude Code.

### Option B: the `aire-annexus` Package

Use this option when you want to install and update the framework yourself, from your own machine.

**Before you start**, install these two (both are free):

| Tool | Official download | Why |
|------|-------------------|-----|
| Git | <https://git-scm.com/downloads> | Downloads this repository ([Prerequisite 1](#1-git)) |
| Node.js 18 or later, which includes npm | <https://nodejs.org/en/download> (choose **LTS**) | Runs the `aire-annexus` command ([Prerequisite 2](#2-nodejs-and-npm)) |

Then open a new terminal and check all three commands print a version:

```bash
git --version
node --version   # must be v18 or later
npm --version
```

If one prints "not found" or "is not recognized", install it from the link above and open a new
terminal.

#### First-time installation

1. Clone this repository:

   ```bash
   git clone https://github.com/3PillarGlobal/AIRE-Annexus.git
   ```

2. Go to the CLI folder inside the cloned repo:

   ```bash
   cd AIRE-Annexus/packages/aire-annexus
   ```

3. Install it. npm downloads the packages the CLI needs into this folder:

   ```bash
   npm install
   ```

4. Link the CLI globally, so the `aire-annexus` command works from any folder. On macOS or Linux, a
   "permission denied" (`EACCES`) error here is covered in [Prerequisite 2](#2-nodejs-and-npm):

   ```bash
   npm link
   ```

5. Verify:

   ```bash
   aire-annexus --version
   ```

   It prints the CLI version, the framework version, and the clone it reads the framework from.

6. Install the framework into your project. Run this at the root of the project repository:

   ```bash
   cd /path/to/your/project
   aire-annexus init
   ```

7. Commit what it added: `CLAUDE.md`, `.gitattributes`, `aire-workflow/`, `.claude/skills/`,
   `.claude/settings.json` and `.aire-version`

What `init` changes in your project:

- `CLAUDE.md`: the AIRE instructions are added **at the top**. Your existing instructions are kept
  below them, unchanged.
- `.claude/skills/`: only the AIRE skills are added. Your own skills are not touched.
- `.gitattributes`: only the AIRE block is added. Your own entries are kept.
- `.claude/settings.json`: the AIRE document-check hook entries are merged in. Your own settings and
  hooks are kept.

#### Updating to the latest framework

1. Pull the latest framework into your clone:

   ```bash
   cd /path/to/AIRE-Annexus
   git pull
   ```

2. Reinstall and relink the CLI, so it picks up new dependencies and changes:

   ```bash
   cd packages/aire-annexus
   npm install
   npm link
   ```

3. Update each project that uses it:

   ```bash
   cd /path/to/your/project
   aire-annexus update
   ```

   It changes only what the framework changed. Your content in `CLAUDE.md`, your own skills and your
   own `.gitattributes` entries are kept. If nothing changed, it prints `Already up to date` and
   modifies no file.

4. Commit the changes.

**Mac and Linux:** if `aire-annexus` reports "permission denied", run
`chmod +x packages/aire-annexus/bin/aire-annexus.js` in the clone, then try again.

Once installed, check that the rest of the [prerequisites](#prerequisites-before-installing-the-framework) are set up, then type
`using aire annexus implement <epic>` in Claude Code.

---

## Moving a Project from AIRE v0.5 to AIRE Annexus

AIRE v0.5 (the AIRE SDLC Agentic Framework) is a different framework. It was installed 
with the `aire` CLI commands (`aire init` / `aire update`), and it kept its agents, workflows and rulebooks
in `SPEC/` and the IDE folders. The current AIRE shares none of those files. Do not run the two frameworks side by side:
clean out v0.5 first, then get your repository added to the subscriber list and get the current AIRE through the pull request that follows.

1. **Finish the ongoing development first:** If a development is in progress in the middle
   of a cycle on v0.5, complete it on v0.5 and close it, then switch, as the current AIRE cannot pick up a
   v0.5 cycle in the middle.
2. **Remove the v0.5 framework files:** from the project repository:

   | Remove | What it is |
   |--------|------------|
   | `SPEC/agents/`, `SPEC/rulebooks/`, `SPEC/templates/`, `SPEC/workflows/` | v0.5 agents, rulebooks, templates and workflows |
   | The AIRE IDE specific files `aire init` added to your IDE folder (for example `.claude/`, `.github/`, `.cursor/`) | v0.5 instructions, agents, skills and rules for your IDE. Remove only the AIRE files, keep your own files in those folders |

   Most of these were git-ignored by v0.5, so delete them from each user's local folder as well
   as from the repository if they were pushed.
3. **Keep the project's own files, as required:**
   - your application code and tests;
   - `SPEC/references/` (team-written PRDs and designs). Move anything still useful to
     `spec/context-project/new-references/` so AIRE can read it (see [Context Project](#context-project));
   - `docs/` (the documents v0.5 generated). AIRE does not read them, keep them as history if needed.
   - `.mcp.json` 
4. **Get the repository subscribed:** Ask an AIRE Annexus maintainer to add the project repository to
   the subscriber registry, as in [Step 1: one-time setup](#step-1-one-time-setup). Or skip steps 4
   and 5 and install AIRE yourself with the [`aire-annexus` CLI](#option-b-the-aire-annexus-package):
   `aire-annexus init`.
5. **Merge the installation pull request:** `[AIRE] First-time framework installation (v<N>)` arrives with
   `CLAUDE.md`, `aire-workflow/`, `.claude/skills/`, `.gitattributes`, `.claude/settings.json` (the
   AIRE document-check hook entries are merged in; your own settings and hooks are kept) and
   `.aire-version`. Review and merge it, check that the [prerequisites](#prerequisites-before-installing-the-framework) are set up, and you are ready to use AIRE.

---

## Usage

Start any piece of work by typing "using aire annexus implement" followed by the Epic:

```
using aire annexus implement https://dev.azure.com/myorg/MyProject/_workitems/edit/4800   # Azure DevOps
using aire annexus implement the epic from Helix                                          # Atlas through the Helix MCP
using aire annexus implement <a plain description of what to build>
```

From there:

1. The workflow starts on its own. It shows a welcome message, detects whether the repository is new or
   existing, fetches the Epic, and creates the Epic branch.
2. User answer the questions it asks. Most questions are written to a file under `spec/spec-generation/` as
   lettered options with an "Other" choice; you answer under each `[Answer]:` tag and reply "done".
   Two questions are asked in the chat instead: whether to mirror the cycle's artifacts to Atlas, and
   which context documents to read.
3. Review every document the framework produces. The requirements, the story set, each design document and the UI/UX mockups (when you opt in) all require Human approval. The test plans are pushed for the Verification Engineer to review in their PR (epic) or on the cycle branch (bug, enhancement). To change a test plan, the Verification Engineer runs `/ve-list-work` and chooses Option C. It updates the test plan on the branch it lives on and updates the `[TEST]` pull request for an Epic, or the `[BUG]` or `[ENH]` pull request for a bug or enhancement.
4. Once the design is approved, the framework stops and hands over. From then on, `dev-implement`, typed on the
   Epic branch, builds one story at a time, asking only which story to build and, at the end, which branch its PR goes into.

---

## Where Files Go

The framework writes only into these locations:

- `src/` holds all application code. In an existing repository whose code lives elsewhere, that
  location is recorded once in `runtime-artifacts/aire-state.md` under `## Code Root` and treated as
  `src/`. Existing code is never moved automatically.
- `tests/` holds `unit/`, the unit tests, and `api/`, the API contract tests, each mirroring the
  layout of `src/`.
- `spec/` holds specifications and documentation, never source code:
  - `plans/`, every planning and design document: `epic-brief.md`, `requirements.md`,
    `stories.md`, `personas.md`, `dependency-graph.yml`, `executions.md`, `application-design.md`,
    `functional-design.md`, `nfr.md`, `infrastructure-design.md`, `package-dependencies.md`,
    `architecture.md`, `judge-rubrics.md`, `ui-ux-design.md` and the `ui-ux/` HTML mockups (when you opt in; in Figma mode, links to the Figma page),
    `atlas-deep-dive.md` and the other existing-system documents, plus `delta/<CYCLE-ID>-<slug>/`,
    written when the cycle closes.
  - `spec-generation/`, the question files and generation plans.
  - `context-project/`, documents you provide (see the next section).
- `test-plans/` holds the manual test plans, one folder per cycle: an epic's folder,
  `test-plans/<EPIC-ID>-<title>/`, holds one sub-folder per story, which also keeps the story's
  `/ve-validate` and `/ve-regression` reports; a bug or enhancement's folder,
  `test-plans/<TICKET-ID>-<title>/`, holds its own plan. It lives on the base branch (for example, a development branch), so it is
  the only folder here that outlives a cycle. Each cycle writes only inside its own folder, so epics
  running in parallel never touch each other's test plans.
- `reports/` holds generated output only: `unit-test-evidence/`, `api-contract-test-evidence/`,
  `eval-evidence/` (each story's `eval.json` and `eval-summary.md` scorecard, the static-eval output in
  `static/` and the J1 and J2 scores in `judge/`), `reviews/`, `code-security-reviews/`,
  `ticket-summary/`, `pr-feedback/` and `hooks-log/`. The hook log records every check the AIRE
  hooks run, its result and, when it fails, the reason: `hooks-log.md` for planning and design, and
  `<story-key>/hooks-log.md` for each story. Only the hooks write it.
- `runtime-artifacts/` holds `audit.md`, `aire-state.md` and one folder per story under `stories/`.
- `aire-archives/` holds one archived folder per completed cycle and the stitch ledger.

The whole of `spec/` belongs to one cycle. When the cycle closes, `archive-epic` copies it into the
archive. `test-plans/` is never archived or removed.

---

## Context Project

`spec/context-project/` is where you place documents for the framework to read. It has three
subfolders, all created empty at the start of a cycle:

- `spec/context-project/existing-knowledge/` holds notes written by people about how the current system
  works: what each module does, where things live, interview notes. Use one subfolder per module, named
  exactly after the module. This applies to existing codebases only.
- `spec/context-project/new-references/` holds material describing what to build: wireframes, design
  mockups, UI specifications, API specifications, architecture diagrams and research.
- `spec/context-project/coding-guidelines/` holds your team's coding standards as `.md` files: naming,
  file and folder layout, patterns, error handling, testing style. All generated code uses the files in
  this folder as its coding guidelines. You can add or change
  the files at any time, and the latest version is always used.

```
spec/context-project/
  existing-knowledge/
    Abc.corp/              named exactly after the module
      interview.md
  new-references/
    wireframes/
      checkout-flow.png
    api-spec.yaml
  coding-guidelines/
    naming-conventions.md
    api-conventions.md
```

During workspace detection, the framework asks two separate questions in the chat, one after the
other: first the Atlas push question, then the context question.

### Atlas push question

Asked once per cycle, right after the Epic branch is created:

```
Push the artifacts this cycle creates (spec/, runtime-artifacts/, reports/ — never code) to Atlas
through the Helix MCP? (yes/no)
```

- Yes: the framework checks that the Helix MCP is connected and can write documents (see
  [Prerequisite 7](#7-helix-mcp-connection-recommended)). It creates a folder in Atlas named after the
  cycle and mirrors the artifacts into it before every commit. It never pushes `spec/context-project/`
  or code. If Helix is not connected, the artifacts stay in the repository and the cycle carries on.
- No: the artifacts stay in the repository only.

### Context question

Asked right after the Atlas push question:

```
1) Existing knowledge: notes on how the current system works.
   Place under spec/context-project/existing-knowledge/
2) New references: what to build (wireframes, mockups, API specs, diagrams).
   Place under spec/context-project/new-references/
3) Coding guidelines: your team's coding standards as .md files (naming,
   file and folder layout, patterns, error handling, testing style).
   Place under spec/context-project/coding-guidelines/
   e.g. spec/context-project/coding-guidelines/naming-conventions.md
   You can add or change these files at any time. All generated code uses
   the files in this folder as its coding guidelines. Leave it empty to skip.
```

Part 2 also accepts a Figma link (`figma.com/design/...`). The code is then built to match the Figma
frames exactly, read through the [Figma MCP connection](#8-figma-mcp-connection), and every screen is
checked against its frame before it is committed.

UI screenshots, mockups and wireframes (PNG, JPG or PDF) placed in `spec/context-project/new-references/`
and given in part 2 are also built to match exactly: every element, text, icon, colour and state they
show. This applies in `dev-implement`, and in bug and enhancement fixes when the screenshots are
given at `ticket-implement`'s context question, which is this same question.

---

## Resumable Sessions

No session state is held inside a chat. Two files in the repository are the record:

- `runtime-artifacts/aire-state.md` holds the tracker settings, branches, story tracker, stage progress
  and every recorded answer.
- `runtime-artifacts/audit.md` holds every input, prompt, response and decision, with a timestamp and
  the operator's email address.

Close the session, change machines or hand over to a colleague, and the next session picks up exactly
where the last one stopped.

---

## One Story per Session (Recommended)

Build each story in its own Claude Code session. When a story is done, open a new terminal, start a new
Claude Code session there and type `dev-implement` on the Epic branch for the next story.

Why:

- **Less context, fewer tokens:** A story run loads the framework rules it needs, plus the review and
  remediation rules for every review round. Building several stories in one session piles all of that
  up, uses more tokens. 
- **No mix-up between stories:** A new session starts with only the next story in view. The code,
  decisions and fixes of one story never leak into another, and nothing is forgotten halfway through a
  later story because an earlier story filled the context.



---

## Parallel Development Without Conflicts

Developers can build different stories of the same Epic at the same time by following the dependency graph. Their pull requests do not
conflict on the framework's own files, because every run that works on a single story keeps its own
audit trail and state.

---

## Branching Strategy

The base branch is your own existing branch. AIRE cuts every other branch from it, names it and
announces it.

```
develop  (the base branch)
 |-- epic/4800-payment-portal          spec documents only
 |-- test-plans/4800-payment-portal    test plans only, [TEST] PR into base branch
 |-- story/1.1-user-registration       code only, [STORY] PR
 |-- story/1.2-login-endpoint          code only, [STORY] PR
 |-- remediate/1-payments-naming       code only, [REMEDIATE] PR
```

- **Base branch:** The branch you start the workflow on, usually your development branch, for example
  `develop`. AIRE records it at the start and every other branch is cut from it.
- **Epic branch** (`epic/<EPIC-ID>-<title>`): Created automatically at the start of the workflow. It
  holds only the cycle's documents: `spec/`, `runtime-artifacts/` and `reports/`. It never holds code,
  tests or test plans. At the end of the cycle, `archive-epic` moves these documents into
  `aire-archives/` and raises the `[EPIC]` pull request to the base branch.
- **Test plans branch** (`test-plans/<cycle>`): Holds only the manual test plans and the stories'
  validation and regression reports, in `test-plans/<cycle>/` folder. They reach the base branch
  through the `[TEST]` pull request. 
- **Story branch** (`story/<N.M>-<title>`): One per story, cut from the base branch by `dev-implement`.
  It holds only code and tests (`src/` and `tests/`).
- **Remediation story branch** (`remediate/<n>-<title>`): One per remediation story, cut from the
  base branch by `remediate <TICKET-ID>`. Like a story branch, it holds only code and tests, and raises
  a `[REMEDIATE]` pull request.
- **Bug and enhancement branches** (`bug/<TICKET-ID>-<title>`, `enhancement/<TICKET-ID>-<title>`): A
  bug or enhancement cycle uses one branch for its documents, code and test plan, and raises one
  `[BUG]` or `[ENH]` pull request into the branch the developer chooses.

### Where a pull request goes

When `dev-implement`, `bug-fix-implement` or `enhancement-implement` raises a `[STORY]`, `[BUG]` or
`[ENH]` pull request, it asks which branch the pull request goes into. It asks because teams have different branching strategies.

- **Scenario 1: the base branch, for example `development`:** Once the pull request is approved and
  merged, your pipeline deploys it to the DEV environment and the developer moves the epic story or
  enhancement story to **Ready for Testing**, or the bug to **Resolved**, on the board manually. Stories that
  depend on this one can now start, and the stitch skill refreshes the existing-system documents from the
  base branch.
- **Scenario 2: another branch, for example `uat`:** Choose this when your team merges a pull request
  straight into a UAT branch skipping the base branch (eg: development). Type the branch name, which must already exist on origin.

### The `.aire-docs/` folder

When you run `dev-implement`, it reads the cycle's documents (stories, architecture, the dependency
graph) from `.aire-docs/`, and writes the story's state, audit and evidence there too. This keeps every
document on the epic branch, so none of them ever enters the story branch.

- **What it is:** A second folder at the root of your repository that holds the epic branch, beside
  your code on the story branch. Code is committed to the story branch from the main folder, and
  documents are committed to the epic branch from `.aire-docs/`.
- **When it is created:** Automatically at the start of every story run, and when a Verification
  Engineer skill such as `ve-list-work` records a decision.
- **When it is removed:** Automatically when the run ends, after everything in it is committed and
  pushed. If a closed session leaves one behind, the next run removes it.
- It is never committed, and you never need to edit, move or delete it yourself.

---

## Hooks

Hooks are automatic checks built into AIRE. They run at fixed moments while AIRE works.

Hooks make no LLM calls and use no tokens. Each check follows fixed rules.

Every Hook check, its result and its reason if it fails are recorded in the hook log in `reports/hooks-log/`.
When a file fails a check, the hooks check it again after every later save, shell command and
hand-back, and log a PASS that names the failure once it is fixed, however it was fixed. Running
`node aire-workflow/hooks/check-docs.cjs check <file>` by hand is logged too.

### When the hooks run

| Moment | What is checked | If something is wrong |
|---|---|---|
| Before a file is saved | The documents this file depends on already exist and are finished. For example, the requirements cannot be written while any of your answers to the requirement questions is still blank, and stories cannot be written before the requirements exist. A stage cannot be marked complete until every document it must produce is in place. The file must not contain a password, key or token. | The file is not saved. AIRE is told what is missing and completes it first. |
| After a file is saved | The document has every section later stages rely on, and any new code avoids the mistakes listed in the security baseline. | The file is kept, and AIRE fixes the issue straight away. |
| Before AIRE hands back to you | Every file changed since the last commit is checked again. | AIRE fixes the problems found before handing back to you. |
| When a session starts or resumes | The whole project is checked for documents whose earlier steps are missing. | AIRE is told about them, so the session starts from an accurate picture of where things stand. |

### The document hook

The document hook looks after every document AIRE produces in a cycle: requirements, stories,
design documents, plans, test plans, state and evidence. For each one it knows which documents must
come before it and which sections it must contain.

### The security hook

The security hook checks code as it is written, against 65 rules. Each rule is tied to a rule in the
AIRE security baseline and to a category of the OWASP Top 10 (2025).

- **What it looks for:**
  - passwords, keys and tokens written into code or configuration
  - weak encryption or hashing, and certificate checks that have been switched off
  - injection risks: database queries built from text, operating-system commands, running text as
    code, and unsafe HTML
  - unsafe access settings, such as allowing any website, unverified login tokens, disabled
    cross-site protection and open redirects
  - insecure cookies and weak password storage
  - sensitive data written to logs, and error details shown to users
  - cloud and infrastructure settings, such as public storage, missing encryption, open network rules
    and permissions that allow everything
  - containers that run as the administrator, run with full privileges or use unpinned images
  - unpinned packages, unverified downloads and unsafe pipeline steps
- **Only new lines are checked**, so existing code never blocks new work.
- It works alongside the deeper security scanning and code review that run for every story.

---

## Ticket Transitions

AIRE Annexus moves work items on Azure DevOps Boards as part of each workflow. Your board needs one
column for every status below, with the same name. A column with a different name is never used in its place.

Two kinds of transition:

- **Framework:** AIRE Annexus makes the move itself, as part of a workflow or skill, verifies it on
  the board and records it in the audit trail.
- **Manual:** a person moves the work item on the board. The framework never makes these moves, it reads
  them from the board when it needs them.

Note: AIRE Annexus never approves or merges a pull request. Those steps are always manual.

### Story statuses

`ToDo` → `In Progress` → `Ready for Testing` → `In Testing` → `Bug fixing` (only if a bug is found) → `Closed`

| Transition | Owner | Type | When and how |
|---|---|---|---|
| (new) → **ToDo** | Intent Architect, by approving the story set | Framework | The approved story set is pushed to the board, linked to the Parent Epic. |
| ToDo → **In Progress** | Developer | Framework | The developer picks the story with `dev-implement` (or a remediation story with `remediate <TICKET-ID>`). The story is moved and assigned to that developer automatically |
| In Progress → **Ready for Testing** | Developer | Manual | On the board, once the pull request is approved, merged into the development branch |
| Ready for Testing → **In Testing** | Verification Engineer | Manual or Framework | On the board when testing starts, or by naming the story when `/ve-list-work` Option A offers to move it |
| In Testing → **Closed** | Verification Engineer | Framework | Approving the story in `/ve-list-work` Option B.|
| In Testing → **Bug fixing** | Verification Engineer | Framework | Rejecting the story in `/ve-list-work` Option B, or raising a defect linked to it with `/raise-defect` |
| Bug fixing → **Ready for Testing** | Developer | Manual | On the board, once every linked bug is fixed, merged and deployed to DEV (`Resolved`) |
| Bug fixing → **Closed** | Verification Engineer | Framework | Closing the story's last open linked bug in `/ve-list-work` Option B closes the story with it |

### Bug statuses

`New` → `Active` → `In-Revision` → `Resolved` → `Closed`

| Transition | Owner | Type | When and how |
|---|---|---|---|
| (new) → **New** | Verification Engineer | Framework | `/raise-defect` skill creates the bug in this status |
| New → **Active** | Developer | Framework | The developer starts the bug with `ticket-implement` or `epic-bugfix` |
| Active → **In-Revision** | Developer | Developer or Framework| Manually on the board by the developer or Offered by the framework to move when the bug cannot be reproduced or contradicts the approved requirements. A comment with the evidence is posted for the Verification Engineer and the run stops |
| In-Revision → **Active** | Developer | Framework | The Verification Engineer confirms on the bug that it is valid, and the developer runs the bug workflow again |
| In-Revision → **Closed** | Verification Engineer | Framework | Agreeing it is not a bug in `/ve-list-work` Option B |
| Active → **Resolved** | Developer | Manual | On the board, once the fix pull request is merged and deployed to DEV |
| Resolved → **Closed** | Verification Engineer | Framework | The retest passes, recorded in `/ve-list-work` Option B |
| Resolved → **Active** | Verification Engineer | Framework | The retest fails, recorded in `/ve-list-work` Option B with a comment on what still fails. The fix continues under the same bug |

### Parent Epic

| Transition | Type | When |
|---|---|---|
| → **In Progress** | Framework | The first story of the Epic is claimed |
| → **Closed** | Framework, confirm-first | Every story is `Closed`. `/ve-list-work` asks after the approval that closes the last story |
| Closed → **In Progress** | Framework | New work is added to a closed Epic: `epic-enhancement`, `epic-bugfix`, `epic-change-request` or approved remediation stories |

### Change request story

The change request story (created with `/intent-intake`, labelled `change-request`) is tracked too.
Its stories are the story `epic-change-request` creates for it and every story it amends in place.

| Transition | Owner | Type | When and how |
|---|---|---|---|
| ToDo → **In Progress** | The person who runs `epic-change-request` | Framework | On Approve & Apply of change request plan, the change request story is moved and assigned to that person automatically |
| In Progress → **Closed** | Verification Engineer | Framework | When `/ve-list-work` Option B closes the last of its stories, the change request story closes with it, automatically|


---

## The Epic Journey

This is the full path for a new piece of work, from idea to merged Epic.

> **Note:** in the Epic journey the whole pod (Intent Architect, Architect, Verification Engineer and
> Developers) sits together from the start of the framework until the development handoff. The pod
> starts the framework as a group and freezes the requirements, stories, design and test plans
> together.

> **Note:** `intent-intake` and `intent-refinement` can be run by the Intent Architect alone, without
> the pod, before the framework starts.

**Role mapping**

| Step | Owner |
|---|---|
| Capture and refine the intent (`intent-intake`, `intent-refinement`) | Intent Architect | 
| Start the framework (`using aire annexus implement <epic reference>`) | Intent Architect | 
| Requirements Analysis: answer the questions, approve `requirements.md` | Intent Architect |
| User Stories: pod size and Story Approval | Intent Architect | 
| Application Design and the system-level design stages | Architect | 
| Design handoff: package versions and `architecture.md` | Architect |
| UI/UX mockups (when opted in) | Intent Architect | 
| Test plans for every story | Verification Engineer | 
| Build each story (`dev-implement`), fix rejected pull requests (`pr-fix`) | Developer | 
| Review and merge story pull requests | Developer and Verification Engineer | 
| Check each story's merged code (`ve-validate`, `ve-regression`) | Verification Engineer |
| Test each story and record decisions (`ve-list-work`, `raise-defect`) | Verification Engineer |
| Close the cycle (`archive-epic`) and refresh Atlas (`stitch-delta` or `stitch-delta-local`) | Intent Architect |

### Step 1 (optional): capture the idea with `intent-intake`

Run `/intent-intake` when you have an idea but no Epic yet. The skill asks whether you have a document
to work from (a PRD, research notes, a Confluence page) or would rather explain in plain English. It
then collects six baseline fields: the outcome, how success is measured, the success signal, what is
out of scope, known constraints, and your confidence with the open unknowns. After you confirm, it
creates an Epic in Azure DevOps, labelled `intent-intake`.

It first asks what to create. Pick **Enhancement story**
(labelled `intent-intake` and `enhancement`) or **Change request story** (labelled `intent-intake` and
`change-request`): either is created as a story, never as an Epic. A change request story is linked to
the Epic you name; an enhancement story stands alone. Build an enhancement story with
`ticket-implement <TICKET-ID>`, and apply a change request story with `epic-change-request <TICKET-ID>`.

### Step 2 (optional): deepen it with `intent-refinement`

Run `/intent-refinement` and give the reference epic created using `intent-intake`. The skill fetches the Epic, shows what is present
and what is missing, and works through focused question batches: measurable success criteria with
thresholds, scope and exclusions, constraints, the domain model, quality expectations and risks. After
you confirm, it updates the same Epic with the refined content and adds the label `intake-refined`. It
ends by telling you how to start AIRE. It refines an Enhancement or Change request story the same way and
ends with the keyword that builds or applies it.

### Step 3: start the workflow

Open Claude Code in your project and type "using aire annexus implement" followed by the Epic link
or tell it to fetch epic using Helix MCP.

The workflow then:

1. Takes the Azure DevOps organization and project from the Epic link, unless the project already has
   them recorded. It asks for them only if they cannot be derived.
2. Records the Parent Epic in `runtime-artifacts/aire-state.md` and copies the Epic content into
   `spec/plans/epic-brief.md`, the brief that defines what to build.
3. Checks for existing code. For existing code, the framework needs the
   existing-system truth (reverse engineering documentation). It looks for it in this order:
   - The deep dive document is already in the repository: it is reused as it is.
   - Otherwise it is fetched from Atlas through the Helix MCP. This needs the connection set up in
     [Prerequisite 7](#7-helix-mcp-connection-recommended).
   - If Helix is not connected, or Atlas has no deep dive document for this system, the framework
     stops and gives you two choices: connect Helix (or create deep dive documents in Atlas) and run AIRE
     again, or let it generate the reverse engineering documents locally from the code.

   For a new project with no existing system, this step is skipped.
4. Takes the branch you are on as your base branch (for example, a development branch). It then cuts the Epic branch, `epic/<EPIC-ID>-<title>`, from the
   base branch and records both. The Epic branch holds only the cycle's documents (`spec/`,
   `runtime-artifacts/`, `reports/`); code is built on story branches cut from the base branch.
5. Asks once whether to push the artifacts it creates to Atlas through the Helix MCP. Yes: they are
   pushed to a team folder named after the cycle. No: they stay in the repository only. This is about
   what the framework sends to Atlas, while step 3 is about what it reads from Atlas. See
   [Atlas push question](#atlas-push-question).
6. Asks the context question. It is one question with three parts: existing knowledge (notes on how
   the current system works), new references (wireframes, mockups, API specs and diagrams for what to
   build) and coding guidelines (your team's coding standards). You reply with a path or "no" for the
   first two and "yes" or "no" for the third. See [Context Project](#context-project) for where to
   place the files.

It then runs the planning stages:

- Requirements analysis: The framework asks clarifying questions in a file, including whether to turn
  on the optional extensions (resiliency, property-based testing and UI/UX mockups). The Security
  Baseline is always on. It then writes `spec/plans/requirements.md`, where every requirement has a permanent identifier
  such as `REQ-F-03`. Once you approve, the planning documents are committed and pushed on the Epic
  branch. No pull request is raised at this point.
- User stories: The framework first asks how many developers are in your pod, then writes all the
  stories at once, sized so that many can be built in parallel. Each story lists the files it will
  touch, and stories that can run in parallel never share a file, so their pull requests cannot
  conflict. Every
  story names the requirements it covers, and every requirement must be covered. You then review the
  whole set at the story set approval checkpoint and choose Request Changes or Approve & Continue. On
  approval, the stories are created in Azure DevOps Boards, set to ToDo and linked to the
  Parent Epic.
- Dependency graph. The framework works out which stories need which others to exist first and writes
  `spec/plans/dependency-graph.yml`. The stories, personas and graph are
  then committed and pushed together.
- Workflow planning. The framework decides which design stages are needed, records the reasons in
  `spec/plans/executions.md`, and continues.
- Application design, when new components or services are needed. You approve it.

### Step 4: system design, then the handoff

The implementation phase opens with the design stages that the Workflow plan selected: functional design,
non-functional requirements, non-functional design and infrastructure design. Each asks focused
questions, writes its document and requires Human approval.

When design is done, the framework runs the design handoff checkpoint:

1. It writes `spec/plans/package-dependencies.md`: every package and runtime the code will use, at
   the latest stable version looked up live from its registry (existing packages keep their installed
   version, with the latest shown beside it). You approve the versions or ask for changes. Code
   generation, in every flow, installs only these versions; a package it needs that was missed is
   added at its latest stable version and named in the pull request.
2. It writes `spec/plans/architecture.md` from the approved design documents and the Atlas
   description of the existing system. It then derives the rubrics in `spec/plans/judge-rubrics.md`:
   the architecture rubric from `architecture.md` and a security rubric based on the OWASP Top 10
   (2025). These are what the J1 and J2 judge score checkpoint scores every story against.
3. If you opted in to UI/UX mockups, it builds an HTML mockup of every screen the stories touch,
   using Claude Design's design guidance when available (or, if you chose Figma, designs them on a new
   page for this cycle in your project's Figma file),
   following its accessibility (WCAG 2.2 AA minimum), responsive and design standards, opens them in
   your browser, and revises them until you approve. It first asks a few design questions (screen
   sizes, accessibility level, navigation and similar) when the requirements and design leave them
   open. Code generation follows them.
4. For every story, before any code exists, it writes the manual test plan in
   `test-plans/<EPIC-ID>-<title>/<TICKET-ID>-<title>/`. Every acceptance criterion must have at least
   one test case. The plans are pushed on the test plans branch, and a `[TEST]` pull request into the
   base branch, carrying nothing else, is raised straight away.
   **Human approval gate: test plan review.** The Verification Engineer reviews the test plans in the
   `[TEST]` pull request. To change a test plan, they run `/ve-list-work` and choose Option C: it
   updates the test plan on the test plans branch and updates the `[TEST]` pull request. The `[TEST]`
   pull request is approved and merged manually.
5. It commits and pushes the design documents on the Epic branch.
6. It shows the Development Handoff message and stops. Code generation never starts on its own.

From here, the developer types `dev-implement` on the Epic branch, once per story. Each run commits the story's state,
audit and evidence to the Epic branch while its code goes on the story branch.

### Step 5: build story using `dev-implement`

Switch to the Epic branch and type `dev-implement`, then give the story to build: its work item ID, or its story number.
That is the only thing the run asks:

1. Doability checkpoint: Every prerequisite story must have its pull request merged into the
   base branch. The framework never merges a pull request itself, not
   even an approved one. If a prerequisite is not merged, the run stops and names it.
2. The selected story moves to In Progress in the story tracker and in your tracker, and the tracker
   item is assigned to you. The first story to start also moves
   the Epic to In Progress.
3. The base branch is refreshed, prerequisites are confirmed,
   and the story branch `story/N.M-<title>` is cut from the base branch.
4. Before any code is written, the full test suite runs and the static evals take their baseline, so
   that failures and findings already present are never blamed on this story.
5. The implementation plan is written to `spec/spec-generation/story-N.M-code-generation.md`,
   with every step tagged to the requirements and acceptance criteria it serves.
6. Application code goes into `src/`, unit tests into `tests/unit/` and API contract tests into
   `tests/api/`.
7. Unit tests and coverage: Coverage of the changed lines must reach 90 percent. The framework self-heals until
   the unit tests pass and coverage is at least 90 percent. The raw output and a machine-readable
   coverage report are saved as evidence.
8. API contract tests: When the story adds or changes an endpoint, every such endpoint is tested for
   its success response, status codes, authorization (401 and 403), request validation, response
   schema and error format. A story that touches no endpoint records this check as not applicable.
9. Test placement: Every new test must sit in its mirrored folder under `tests/unit/` or `tests/api/`.
10. Full test suite: The whole suite, unit and API tests, runs again and is compared with the
    baseline. Any new failure was caused by this story and is fixed in the same run.
11. Static evals: Lint, type check, security analysis, dependency vulnerabilities, secrets in the
    diff, complexity and licences, each run as a terminal command with the tools the project already
    has. Any new finding in a file this story changed is fixed in the same run, never suppressed.
12. Judge score checkpoint: The story's changed code is scored on two judge checks: J1 (architecture,
    against the rubric from `architecture.md`) and J2 (security, against the OWASP rubric). Both must
    reach 0.85. A score below the minimum is fixed at the lines it cites and scored again, for up to
    three attempts (after 3 failed attempts, the framework shows the error in the Claude chat and
    instructs you to fix it manually). J1 is not applicable, and passes, only when there is no architecture document.
13. Automated code review: It checks each acceptance criterion and covered requirement and runs a
    Security Baseline review on the changed code. Any blocker or high finding is fixed and re-reviewed
    automatically.
14. Commit and pull request: Every required evidence file must exist, follow its format and agree with
    the scorecard (`eval.json` and `eval-summary.md` in `reports/eval-evidence/`), and the commit
    carries an `AIRE-Version` trailer. `pr-generator` then asks which branch the pull request goes into, with the
    base branch as the recommended option, and opens the story pull request there, titled with a `[STORY]` prefix, labelled `ai-generated` and
    `aire-anx-v<version>`, with the scorecard and the review results in its description. `pr-review` then posts an automatic review comment.

The story stays In Progress after its pull request is raised. The framework never moves it further.

The story pull request is approved and merged manually, and the team's CI/CD deploys it to the DEV
environment. The developer then moves the story to Ready for Testing on the board.

After each story pull request merges, run `/stitch-delta` on the base branch
(`/stitch-delta-local` when the team works without Atlas). It updates the existing-system documents
with that story's code, so the next Epic, or one running in parallel, never designs against code the
documents are missing. The run's closing message shows this step, with the right command. The same
applies to the `[STORY]` pull requests raised by `epic-enhancement` and `epic-bugfix`. Skip this
step for a greenfield project, as it has no existing-system documents to update.

### Step 6: verify each story

Statuses and who moves each one are defined in `aire-workflow/common/status-model.md`:

| Story status | Moved by |
|---|---|
| ToDo | AIRE, when the story is pushed to your tracker |
| In Progress | AIRE, automatically, when a developer picks the story with `dev-implement` |
| Ready for Testing | The developer, on the board, after the merge and the deploy to the DEV environment |
| In Testing | The Verification Engineer, when picking the story up: on the board, or by naming it when `/ve-list-work` Option A offers to move it |
| Bug fixing | The Verification Engineer, through `/ve-list-work` (reject) or `/raise-defect` |
| Closed | The Verification Engineer, through `/ve-list-work` (approve) |

The Verification Engineer validates one story at a time:

1. The Verification Engineer moves the story to **In Testing** (on the board manually, or with
   `/ve-list-work` Option A, which lists the stories in **Ready for Testing**).
2. On the base branch, they run `/ve-validate` and then `/ve-regression` for that story.
   `/ve-validate` pulls the base branch first, to get the latest merged code. It checks every test
   case of the story's test plan against the code, to confirm the code is built the way each test case
   says. Each test case gets a verdict, with the code file and line that show it: **Matches** (the
   code does what the test case expects), **Differs** (the code does something else) or **Missing**
   (no code implements it). It runs the unit and API contract tests with coverage, and the
   integration (if applicable), end-to-end (if applicable) and accessibility (if applicable) tests. It
   checks that every acceptance criterion has a passing test, that unit coverage of the changed lines
   is at least 90%, that the tests all pass, that no Critical or High bug is open against the story
   and that the security scan is clean. `/ve-regression` then runs all these tests again and compares
   them with an earlier run to find new failures, fixed tests, flaky tests and coverage changes. Each
   skill writes a dated report into the story's folder under `test-plans/` and publishes it through
   the `[TEST]` pull request to the base branch.
3. **Human approval gate: the Verification Engineer decides: approve or reject the story.** They read
   the validation and regression reports and check on the DEV environment that every acceptance
   criterion of the story is met correctly. Then they record the decision with `/ve-list-work`
   Option B: approve moves the story to **Closed**; reject moves it to **Bug fixing**, and
   `/ve-list-work` opens `/raise-defect` to log each bug.

Once its bugs are Resolved, the developer moves the story back to Ready for Testing on the board and
it is tested again.

Bugs have their own statuses: New (raised by the Verification Engineer), Active (claimed automatically
when the developer starts the fix), In-Revision (the developer believes it is not a bug and asks the
Verification Engineer to double-check — approve agrees it is not a bug and closes it, reject sends it
back to Active), Resolved (the developer, on the board, after the fix is merged and deployed to the DEV environment)
and Closed (the Verification Engineer approves the retest; reject sends it back to Active). When the
Verification Engineer approves a story's last open bug, `/ve-list-work` closes the story too.

With [Novus Test Automation](#novus-test-automation), either
role can turn the story's manual cases into automated Novus tests with `/novus-automate` once the story
is In Testing or Closed — against a local build, or against DEV. It is never sign-off.

### Step 7: close the cycle with `archive-epic`

When every story is Closed, run `/archive-epic` on the Epic branch. The code has already merged story
by story, so the cycle close carries only the documents. That skill:

1. Writes the cycle's delta to `spec/plans/delta/<EPIC-ID>-<name>/delta.md`: what shipped, with
   path-level evidence.
2. Folds every per-story state folder back into the shared state files.
3. Copies `spec/`, `reports/` and `runtime-artifacts/` into
   `aire-archives/epics/<EPIC-ID>-<name>/` and verifies the copy is complete.
4. Removes the archived `spec/`, `reports/` and `runtime-artifacts/`. The test plans are not
   archived: they are already on the base branch and stay there. Before archiving, the skill
   checks that every story's test plan has reached the base branch and that no `[TEST]` pull
   request of the cycle is still open.
5. Commits and pushes, then raises the Epic pull request into the base branch. It carries
   only the archive.

If you choose to archive while a story's pull request is not merged into the base branch,
that story is recorded as "Not on Base Branch" in the delta and the archive manifest. Its code is not
on the base branch, so no stitch can describe it, and the stitch names it in its report.

Merge the Epic pull request manually.

### Step 8: update Atlas with `stitch-delta`

A greenfield project has no existing-system documents to update, so skip this step and the
`stitch-delta-local` section below it.

`/stitch-delta` runs on the base branch at two moments:

- **After every story pull request merges** (a story stitch). It refreshes the whole Atlas deep dive
  against the merged code and records, in the deep dive's "Synced to" line, the commit it now
  describes. It writes no ledger row and raises no pull request; its audit entry goes to the story's
  own folder on the Epic branch.
- **After the Epic pull request merges** (a cycle stitch). It finds every cycle delta in the archives
  that has not been stitched yet, refreshes the whole deep dive again, appends one ledger row per delta
  and raises a `[STITCH]` pull request.

One run handles whatever is pending of both kinds. When a new cycle starts, it warns about any story
merged after the deep dive's "Synced to" commit, so missing code never goes unnoticed. The next cycle
reads its existing-system truth from Atlas, which by then already includes this one.

### Working without Atlas: `stitch-delta-local`

Use `/stitch-delta-local` instead of `/stitch-delta` when the ATLAS is not being used by your team.

On the base branch, after every story pull request merges and again after the cycle pull request has
merged, run `/stitch-delta-local`. It:

1. Reads every unstitched delta from the archives, and every story merged since the documents were
   last refreshed.
2. Refreshes the local reverse-engineering documents against the merged code.
3. Keeps them in `aire-archives/local-re/spec/plans/`, with a ledger beside them (one row per delta
   or story).
4. Raises a `[STITCH]` pull request.

On its first run it starts from the documents the cycle generated. The next cycle copies them into
`spec/plans/` at the start and skips reverse engineering.

Parallel cycles never conflict over these documents:
- Only `stitch-delta-local` writes that folder, one run at a time, through its own pull request.
- Every cycle only copies from it into its own `spec/`, which the cycle removes when it is archived.

---

## The Bug-Fix Journey

Every existing ticket starts with `ticket-implement <TICKET-ID>`. The router fetches the ticket and asks
what it is about, with exactly two choices: A) Bug fix or B) Enhancement. It shows a recommendation
based on the issue type and labels, but your answer decides. If the state file already records this
ticket, the router skips the question and resumes where you stopped.


> **Note:** the developer runs the bug flow. Once the analysis and design documents and the test plan
> are committed and pushed on `bug/<TICKET-ID>-<title>`, the Verification Engineer checks out that
> branch, takes a pull and reviews the test plan in `test-plans/<TICKET-ID>-<title>/`. Any change is
> made before the fix starts: the Verification Engineer runs `/ve-list-work` and chooses Option C. It
> updates the test plan on the bug branch, and the change goes into the `[BUG]` pull request.

**Role mapping**

| Step | Owner |
|---|---|
| Start the flow (`ticket-implement <TICKET-ID>`, A) Bug fix) | Developer |
| Requirements analysis, impact analysis, the story and the design stages | Developer |
| Design handoff: package versions, `architecture.md` and the test plan | Developer |
| Review the test plan. To change it, run `/ve-list-work` and choose Option C, which updates the test plan on the bug branch and the `[BUG]` pull request | Verification Engineer |
| The bug fix, fix a rejected pull request (`pr-fix`) | Developer |
| Check the fix's code on the bug branch while the `[BUG]` pull request is in review (`ve-validate`, `ve-regression`) | Verification Engineer |
| Review and merge the `[BUG]` pull request | Developer and Verification Engineer |
| Archive the Bug cycle via (`archive-epic`) skill and refresh Reverse engineering Documents (`stitch-delta` or `stitch-delta-local`) | Developer |
| Retest the bug and record the decision (`ve-list-work` skill Option B) | Verification Engineer |

### Part 1: analysis (`bug-fix`)

All work happens on one branch, `bug/<TICKET-ID>-<title>`, cut from the base branch (for example, a development branch).

1. Ticket capture: The ticket is copied into `spec/plans/bug-brief.md`, and the state records
   `Workflow Type: bug`. The bug is claimed automatically: it moves from New to Active and is
   assigned to you.
2. Workspace detection and the bug branch, then the one-time question whether to push the artifacts
   to Atlas (yes: pushed to a team folder named after the cycle; no: they stay in the repository).
3. Existing-system documentation is read from Atlas, reverse engineering runs only if
   Deep dive from Atlas is not available.
4. Requirements analysis, scoped to the reported bug. User approves it, and it
   is committed on the bug branch.
5. Impact analysis and AI-origin detection: The affected files and defective lines are identified in
   `spec/plans/impact-analysis.md`. The Defect Provenance Analyst then traces each defective line back
   to the commit that introduced it, skipping commits that only moved or reformatted code. If that
   commit was AI-generated (its pull request carries the `ai-generated` label, or the commit has a
   Claude co-author trailer or an `AIRE-Version:` trailer), the label `ai-generated-defect` is added to
   the ticket automatically, with the evidence logged. The bug is also linked automatically to the
   story, bug or enhancement ticket that introduced it. If the evidence shows it is not a bug (it
   cannot be reproduced, or the expected result contradicts the approved requirements), you are
   offered In-Revision: on yes, the bug moves to In-Revision with a comment to the Verification
   Engineer and the run stops. If they confirm it is valid, run `ticket-implement <TICKET-ID>` again
   and it moves back to Active; if not, they close it.
6. One story is written from the bug ticket, and user approves it. There is no tracker
   push (the ticket already exists) and no dependency graph.
7. Workflow planning and any design stages the bug fix needs are executed.
8. The design handoff checkpoint, as in the Epic journey: the architecture document if it is
   missing, the UI/UX mockups if you opted in and the fix changes the interface, and the bug's test
   plan, which includes a test case that reproduces the defect. You approve the plan once.
9. The analysis and design documents are committed and pushed on the bug branch. You are then asked:
   "Continue to bug fix implementation now? (yes / no)". Yes continues in the same session. No stops
   with everything saved; type `ticket-implement <TICKET-ID>` later to resume.

#### How the bug is linked to its cause

AIRE links the bug to the work item that introduced the defect with a Related link, and adds a
comment to the bug that records the direction, for example:

```
Caused by work item #4821 — <one-line reason>
```

The comment is the authoritative record that the bug is caused by that work item; the Related link
connects the two on the board.

### Part 2: the fix (`bug-fix-implement`)

This runs straight after the yes answer, on the same bug branch. Type `bug-fix-implement` only to
resume a run that was stopped.

1. The ticket is confirmed Active (moved there if it is not), receives the `aire-anx-v<version>` label, and the implementation plan is written.
2. The baselines run before any change: the full test suite and the static evals.
3. The fix plan is written and announced. It is not an approval step.
4. The fix is written, with unit tests that reproduce the defect and coverage of the changed lines of
   at least 90 percent, and API contract tests when the fix changes an endpoint.
5. Test placement, the full test suite compared with the baseline, the static evals and the J1 and J2
   judge score checkpoint follow, as in `dev-implement`. Only new failures, new findings and scores
   below 0.85 block.
6. Automated code review, with automatic fixes and re-review until the result is clean.
7. The fix is committed on the bug branch, and `pr-generator` asks which branch the pull request goes into,
   with the base branch as the recommended option, and opens a `[BUG]` pull request there, followed by an automatic review. The test plan was already committed on the
   bug branch in `test-plans/<TICKET-ID>-<title>/`, so it travels in the same pull request and stays
   on the base branch after the archive.
8. The ticket stays Active. The framework never moves it to Resolved.

### Part 3: close, merge and retest

The order matters:

1. To change the test plan, the Verification Engineer runs `/ve-list-work` and chooses Option C. It
   updates the test plan on the bug branch and updates the `[BUG]` pull request.
2. You run `/archive-epic` on the bug branch, while the `[BUG]` pull request is still open. It archives
   into `aire-archives/bugs/<BUG-ID>-<name>/` and removes the live cycle folders, and its commit lands
   in the open pull request.
3. The `[BUG]` pull request is approved and merged manually into the base branch; CI/CD
   deploys it to the DEV environment.
4. The developer moves the bug to Resolved on the board.
5. On the base branch, you run `/stitch-delta` (or `/stitch-delta-local` if ATLAS is not being used). The cycle is not closed until it lands.
6. The Verification Engineer retests in the DEV environment and records the result with `/ve-list-work` Option B:
   `approve` moves the bug to Closed; `reject` moves it back to Active with a comment, and the developer
   fixes it under the same bug.

---

## The Enhancement Journey

For an existing story or task that changes the current system, as opposed to fixing a defect.

Type `ticket-implement <TICKET-ID>` and answer B) Enhancement. If you point it at a Bug-type ticket, it
warns you and suggests the bug flow.

> **Note:** the developer runs the enhancement flow. Once the analysis and design documents and the
> test plan are committed and pushed on `enhancement/<TICKET-ID>-<title>`, the Verification Engineer
> checks out that branch, takes a pull and reviews the test plan in `test-plans/<TICKET-ID>-<title>/`.
> Any change is made before the implementation starts: the Verification Engineer runs `/ve-list-work`
> and chooses Option C. It updates the test plan on the enhancement branch, and the change goes into
> the `[ENH]` pull request.

**Role mapping**

| Step | Owner |
|---|---|
| Start the flow (`ticket-implement <TICKET-ID>`, B) Enhancement) | Developer |
| Requirements analysis, impact analysis, the story and the design stages | Developer |
| Design handoff: package versions, `architecture.md` and the test plan | Developer |
| Review the test plan. To change it, run `/ve-list-work` and choose Option C, which updates the test plan on the enhancement branch and the `[ENH]` pull request | Verification Engineer |
| The Enhancement implementation, fix a rejected pull request (`pr-fix`) | Developer |
| Check the change's code on the enhancement branch while the `[ENH]` pull request is in review (`ve-validate`, `ve-regression`) | Verification Engineer |
| Review and merge the `[ENH]` pull request | Developer and Verification Engineer |
| Archive the cycle via (`archive-epic`) skill and refresh Reverse engineering Documents (`stitch-delta` or `stitch-delta-local`) | Developer |
| Test the enhancement and record the decision (`ve-list-work`) | Verification Engineer |

### Phase A: analysis

All work happens on one branch, `enhancement/<TICKET-ID>-<title>`, cut from the base branch (for example, a development branch).

1. Ticket capture into `spec/plans/enhancement-brief.md`; the state records `Workflow Type:
   enhancement`.
2. Workspace detection, and the enhancement branch is created before anything else is written,
   followed by the same one-time question whether to push the artifacts to Atlas.
3. Existing-system documentation from Atlas, or reverse engineering if none is available.
4. Requirements analysis scoped to the enhancement. You approve it.
5. Impact analysis: the affected files and components and how far the change reaches, with file and
   line evidence. There is no AI-origin detection.
6. One story, covering every requirement in this cycle's requirements document. You approve it.
7. Workflow planning and any design stages needed.
8. The design handoff checkpoint: the UI/UX mockups if you opted in and the change touches the
   interface, then the enhancement's test plan, pushed for the Verification Engineer to review.
9. The documents are committed and pushed, and you are asked
   "Ready to implement now? (yes / no)". No stops with everything saved; `ticket-implement
   <TICKET-ID>` resumes it later.

### Phase B: implementation

1. The ticket moves to In Progress, is assigned to the developer, and receives the version label.
2. The baselines run before any change: the full test suite and the static evals.
3. The implementation plan is written.
4. The code is written with unit tests that reach 90 percent coverage of the changed lines, and API
   contract tests when the enhancement changes an endpoint.
5. The same checks as `dev-implement` follow, including the J1 and J2 judge score checkpoint. Only
   new failures, new findings and scores below 0.85 block.
6. Automated code review, with automatic fixes until clean.
7. An `[ENH]` pull request into the branch the developer chooses (the base branch is the recommended
   option), followed by an automatic review. The ticket
   stays In Progress.

Close, merge and testing follow the same order as the bug journey, with the archive written to
`aire-archives/enhancements/<ENH-ID>-<name>/`. After the deploy to the DEV environment the developer moves the ticket to
Ready for Testing on the board, and the Verification Engineer tests it like a story (In Testing, then
Closed or Bug fixing).

---

## Changes While an Epic Is Still Open

Three workflows handle a change that arrives while an Epic cycle is still running. Each reuses the
Epic's state and specifications from the Epic branch, and starts by checking that the Epic is still open and not archived, and that the working tree is clean.
Any code change is delivered as a `[STORY]` pull request into the base branch (for example, a development branch), like any story.

To start, open Claude Code in the repository and type the keyword that matches your requirement:

| Situation | Workflow |
|-----------|----------|
| "Make it do X": Small enhancement | `epic-enhancement <TICKET-ID or description>` |
| "X is broken": a defect in work the Epic already built | `epic-bugfix <TICKET-ID or description>` |
| "We agreed X, now we agree Y": the requirement itself has changed | `epic-change-request <TICKET-ID>` |

Just type the correct keyword according to your requirement and give it a ticket ID or describe the change in plain words. A change request
takes only the ID of its change request story. 

> **Note:** run `epic-change-request` with the whole pod (Intent Architect, Architect, Verification
> Engineer and Developers) sitting together, as in the Epic journey. A changed requirement amends the
> requirements, stories, design and test plans, so the pod reviews and approves the change together.

> **Note:** `epic-enhancement` and `epic-bugfix` follow the same role mapping as the
> [Bug-Fix Journey](#the-bug-fix-journey) and the [Enhancement Journey](#the-enhancement-journey): the
> developer runs them. Once the amended test plans are committed and pushed on the test-plan branch
> `test-plans/<EPIC-ID>-<epic-title>`, the Verification Engineer checks out
> that branch, takes a pull and reviews them. To change a test plan, the Verification Engineer runs
> `/ve-list-work` and chooses Option C. It updates the test plan on the test plans branch and updates
> the `[TEST]` pull request.

---

## Fixing a Rejected Pull Request

When the developer or the Verification Engineer rejects an open `[STORY]`, `[REMEDIATE]`, `[BUG]` or
`[ENH]` pull request, through comments, type `pr-fix`.

- It asks which pull request. That is normally the only question.
- It reads every unresolved human comment and sorts each into fix, answer, decline or defer, citing the
  acceptance criterion, requirement, architecture constraint or security rule behind each decision.
- It fixes the work on the pull request's own branch and re-runs the complete set of checks of the
  workflow that built it.
- It pushes to the same pull request, refreshes the test and review results in the PR description,
  and replies to each comment.
- It asks one more question only when a comment would change an approved acceptance criterion or when
  two reviewers disagree.

It never merges, approves, resolves threads or dismisses reviews.

---

## Code Review Remediation

While an Epic is open, type `code-review` on its own on the base branch, and choose one story or all
stories.

- It reads the merged code on the base branch.
- It checks each story's acceptance criteria and covered requirements, and the Security Baseline on
  the code each story changed.
- It checks **every line** of each developed story's files against the coding guidelines in
  `spec/context-project/coding-guidelines/`. Each guideline rule broken in a file is one finding, listing every
  line. 
- It commits the report to the Epic branch under `reports/reviews/`.

When the report has Blocker or High findings, it shows the result and asks two questions in one
prompt:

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
in ToDo. Without it, you answer question 1 with just A or B.

**1 A: remediation stories.** It drafts stories named `Remediate-1`, `Remediate-2` and so on. Every
finding is covered; none is dropped. Each story has an acceptance criterion that existing behaviour is
unchanged. A **remediation dependency graph** groups the stories into waves: follow the waves in order
and build the stories of each wave in parallel.

It shows the drafted stories and asks you to request changes or approve. On approval it:

1. Creates the stories in Azure DevOps in **ToDo**, titled `Remediate-<n>: <title>`, linked to the
   Parent Epic. The description names the review report, the findings and the files the story
   touches.
2. Saves the remediation dependency graph to `spec/plans/remediation-graph.yml`.
3. Writes each story's test plan into the `[TEST]` pull request for the Verification Engineer.
4. Tells you to finish every remediation story first, wave by wave, then build the Epic's remaining
   stories with `dev-implement`.

**2 A: coding-guidelines change request.** It runs `epic-change-request` in the same session, with
the review report and the guideline files as its source.
A requirement to follow the coding guidelines is added to `requirements.md` (or its version is
updated), and the stories still in ToDo are amended to cover it, so they are built to the guidelines.
It changes no
code: the remediation stories fix the code already developed. Its single approval checkpoint is the
only question, and its handoff is the last message. With User selecting `1 A, 2 A`, the remediation stories are
created first and then change requeest is run and change request's handoff also lists their waves.

**1 B, 2 B**: nothing is created. The findings stay in the code review report.

Build each remediation story with `remediate <TICKET-ID>`, or type `remediate` and pick it from the
list. It runs the existing
remediate steps with the story's findings as the backlog:

- The stories it depends on must have their pull requests merged first; otherwise it stops and names
  the stories ready now.
- The story moves to In Progress and is assigned to the developer running the remediate.
- It cuts `remediate/<n>-<title>` from the base branch and fixes each finding the story lists.
- It runs every check `dev-implement` runs: unit tests with 90% coverage on changed lines, API contract
  tests, regression, static evals, judge scores, and code review with security and coding guidelines.
  Each self-heals up to 3 attempts.
- Only the existing tests the story lists may change. Any other existing test must pass unchanged.
- It ask's user which branch should the PR be raised to and then it raises a `[REMEDIATE]` pull request and reviews it automatically.

From there a remediation story follows the normal story lifecycle

---

## Dependency Graph

The dependency graph keeps story development in the right order. Every story has a `requires` list:
the stories whose code must exist before it can start. The framework works these out from the
acceptance criteria and from which files and components each story creates or uses.

---

## Keyword Workflows

Type these in the chat. Each one loads its own rules and can resume from the state file.

| Keyword | Use it for |
|---------|------------|
| `dev-implement` | Building one story of an Epic. Type it on the Epic branch. It asks which story; everything after that is automatic. |
| `ticket-implement <TICKET-ID>` | Any existing ticket, bug or enhancement. Without an ID, it asks for the work item ID. |
| `epic-enhancement <TICKET-ID or description>` | New or changed behaviour while an Epic is open |
| `epic-bugfix <TICKET-ID or description>` | A defect in work an open Epic already built |
| `epic-change-request <TICKET-ID>` | A changed requirement while an Epic is open |
| `pr-fix [PR-NUMBER]` | Fixing a rejected `[STORY]`, `[REMEDIATE]`, `[BUG]` or `[ENH]` pull request |
| `code-review` | A read-only review of one story or all stories. Run on its own, it also checks every line against the coding guidelines and offers to create remediation stories and to run a coding-guidelines change request for the stories not developed yet. |
| `remediate` | Fixing the findings in a review report. When run on its own, it asks you to confirm the scope first. |
| `remediate <TICKET-ID>` | Building one remediation story on its own `remediate/` branch, through every `dev-implement` check, ending in a `[REMEDIATE]` pull request |

`code-review` and `remediate` also run automatically inside every implementation workflow. When run on
their own, they never start automatically; you type them.

---

## Claude Code Skills

Skills live in `.claude/skills/`. Start one with `/<skill-name>` or by describing what you want.

| Skill | What it does |
|-------|--------------|
| `intent-intake` | Asks whether to create an Epic, an Enhancement story or a Change request story, turns an idea or a document into a six-field baseline intent, and creates it in Azure DevOps, labelled `intent-intake` (stories also `enhancement` or `change-request`). It writes no local files. |
| `intent-refinement` | Fetches an Epic, Enhancement story or Change request story, runs focused question batches until it is verifiable (measurable criteria with thresholds, scope, constraints, domain model, risks), then updates the same item and adds the `intake-refined` label. |
| `story-audit` | Scores an existing story or Epic against the AIRE quality checklist as Ready, Needs Work or Incomplete, offers to fill the gaps through questions, and updates the item after you confirm. |
| `ve-implement` | Writes the manual test plan for each story from its acceptance criteria and the design documents, never from source code. The framework runs it at the design handoff to write every story's plan. |
| `ve-list-work` | The Verification Engineer's queue: list stories and bugs by live status and move the ones you pick up to In Testing, approve or reject a story In Testing (Closed or Bug fixing), approve or reject a retested bug (Closed or Active) or an In-Revision bug (approve: not a bug, Closed), or edit a test plan. |
| `ve-validate` | For an Epic story, run it on the base branch after moving the story to In Testing; it asks which story; for a bug or enhancement, runs on its branch while its pull request is in review. Pulls the branch and runs the unit and API contract tests with coverage, and the integration (if applicable), end-to-end (if applicable) and accessibility (if applicable) tests. Checks that every acceptance criterion and requirement of the story has a passing test, reads every test case of the story's test plan and goes through the code to check it is built the way the case says (matches, differs or missing, with the file and line that show it), and checks the quality gates: unit coverage of the story's changed lines at least 90%, API contract tests all passing, no open Critical or High bug linked to the story, no Critical or High security finding. It checks only the story's own code and reports only Critical and High findings. Writes `validation-report-v<n>-<date>.md` into the story's test-plan folder, through the `[TEST]` pull request (Epic) or committed on the bug or enhancement branch. Changes no status. |
| `ve-regression` | Run after `ve-validate`. Asks which earlier run to compare against (the latest report, the unit and API contract test run captured before the story's code was written, or a named report), runs all the tests again (unit, API contract, and integration (if applicable), end-to-end (if applicable) and accessibility (if applicable)) and lists new failures, fixed tests, flaky tests and coverage changes, with the probable cause of each new failure. Writes `regression-report-v<n>-<date>.md` into the story's test-plan folder, then lists the next steps: test on DEV, log bugs with `raise-defect`, approve or reject with `ve-list-work` Option B. |
| `raise-defect` | Asks for the project (proposed from the recorded Azure DevOps project, which you confirm or change), title, description, steps to reproduce, expected result, actual result, severity, iteration, attachments (screenshots, videos, files — optional) and the linked story (optional). Shows the drafted defect, and after approval creates it in that Azure DevOps project, sets the iteration, links the story and uploads the attachments, labelled `bug`, `ai-generated` and `aire-anx-v<version>`, in the New status. When the linked story is In Testing, it moves that story to Bug fixing automatically once you approve the defect. The developer picks it up with `ticket-implement` (or `epic-bugfix` while the Epic is open). |
| `pr-generator` | Raises a pull request from the current branch, titled with `[EPIC]`, `[STORY]`, `[REMEDIATE]`, `[BUG]` or `[ENH]`, labelled `ai-generated` and `aire-anx-v<version>`, with an `AIRE Framework` line in the description. Inside a workflow it does not ask before pushing. In `dev-implement`, `bug-fix-implement` and `enhancement-implement` it asks only which branch the pull request goes into, with the base branch as the recommended option; the mid-epic workflows and `archive-epic` use the target they pass, and `pr-fix` updates the open pull request, which keeps its target. Run on its own from an Epic, bug or enhancement branch, it targets the recorded base branch (for example, a development branch); from any other branch it asks for the target and confirms before pushing. An Epic pull request into the base branch starts `archive-epic` automatically; bug and enhancement pull requests only print a reminder to archive. |
| `pr-review` | Reviews a pull request with inline comments tagged Blocker, Issue, Nit, Question or Praise, a verdict and a "Suggested for human review" section. Inside a workflow it posts a plain comment review automatically, with Blocker and Issue comments only; on its own it confirms first and lets you choose the review type. |
| `code-security-review` | Audits the whole codebase against the 16 Security Baseline rules (SECURITY-01 to SECURITY-16) and writes a dated report in `reports/code-security-reviews/`. |
| `reverse-engineering-root` | Generates one set of existing-system documents for the whole repository, covering every module of a monorepo, flat in `spec/plans/`. Useful when Atlas has no deep dive for the system. Runs only on an open cycle's Epic, bug or enhancement branch, and stops on the base branch or a story branch. Between cycles, `stitch-delta` or `stitch-delta-local` keeps the documents current. |
| `archive-epic` | Closes an Epic, bug or enhancement cycle: writes the change record, archives `spec/`, `reports/` and `runtime-artifacts/` into `aire-archives/epics/`, `bugs/` or `enhancements/`, then removes the live folders. For an Epic, run it once every story is Closed; it then raises the `[EPIC]` pull request, which carries only the archive. For bug and enhancement cycles, run it before their pull request merges. It never publishes to Atlas and never writes the stitch ledger. |
| `stitch-delta` | Runs on the base branch after every story pull request merges and after a cycle's pull request has merged, and refreshes the whole Atlas deep dive against the merged code. After a story it only updates Atlas. After a cycle it also reads each unpublished change record from the archives and raises a `[STITCH]` pull request containing the ledger row. |
| `novus-automate` | Runs only when you type it ([Novus Test Automation](#novus-test-automation)). Turns one story's approved manual test plan into Novus automated tests under `tests/e2e/`, runs them once against a local or allowed URL, and records every case's state and reason. A menu: **A** automates a story that is In Testing or Closed and raises its `[AUTOMATION]` pull request, then helps you raise defects for failed cases one at a time; **B** applies review comments on an open Automation pull request; **C** tags a story whose Automation pull request merged `automation-verified` and, if you choose, closes it. Works on its own `automation/<TICKET-ID>-<title>` branch. Never sign-off. |
| `stitch-delta-local` | The local counterpart of `stitch-delta`, for cycles that works without Atlas. Runs on the base branch after every story pull request merges and after the cycle pull (Epic/Bug/Enhancement) request has merged, and refreshes the local reverse-engineering documents in `aire-archives/local-re/spec/plans/` against the merged code, in a `[STITCH]` pull request. The next cycle restores them from there. |

---

## Agents

Agents are detailed procedures that a skill or workflow follows. They always run inside the current
session, never as separate background agents.

| Agent | Used by | What it does |
|-------|---------|--------------|
| `code-security-review-agent` | `/code-security-review`, and the security pass inside every code review | Maps the attack surface, checks every file in scope against the 16 Security Baseline rules, grades findings Critical, High, Medium or Low, and writes a report with evidence, fixes and an OWASP mapping. |
| `ve-implement-agent` | `ve-implement`, at the design handoff | Writes manual test plans for one story from its acceptance criteria and design documents, never from source code, with every acceptance criterion covered. |
| `archive-epic-agent` | `/archive-epic` | Writes the change record, archives the cycle, folds the per-story state, removes the live cycle folders and commits — into the open `[BUG]`/`[ENH]` pull request, or into the `[EPIC]` pull request it raises. It defines the change record format for the whole framework. |
| `stitch-delta-agent` | `/stitch-delta` | Refreshes the whole Atlas deep dive against the merged code, checks the Atlas version before writing, confirms the write by reading it back and moves its "Synced to" line. After a cycle merge it also appends the ledger row and raises the stitch pull request, naming any story recorded as "Not on Base Branch". |
| `stitch-delta-local-agent` | `/stitch-delta-local` | Refreshes every local reverse-engineering document against the merged code, after every story merge and every cycle merge, seeds the local folder on its first run, appends the local ledger row in the same commit and raises the stitch pull request. It is the only writer of `aire-archives/local-re/`. |
| `defect-provenance-analyst` | `bug-fix`, `bug-fix-implement` and `epic-bugfix` | Traces each defective line to the commit that introduced it and decides, on positive evidence only, whether that commit was AI-generated. It also finds the ticket that shipped the line, so the bug can be linked to it. |
| `change-request-analyst` | `epic-change-request` | Reads the requirement change, compares requirements by identifier, and lists the affected stories, acceptance criteria, code and tests with evidence. It decides nothing; the workflow does. |
| `novus-automate-agent` | `/novus-automate` | Reads one story's approved manual test plan, finds locators on the live page through a browser MCP, generates Novus page, impl and test classes from the pinned syntax reference, compiles them, reviews them against the plan and the Security Baseline, runs them once, and writes the automation summary on its automation branch. |

---

## Novus Test Automation

`/novus-automate` turns a story's **approved** manual test plan into automated tests written in the
[Novus](https://github.com/3pillarlabs/Novus) framework (Java 17, Spring Boot, TestNG, Playwright). You
start it once the feature can be reached — on your own machine or on an approved lower environment —
and give it the URL then.

**What it does**, for one story:

1. Checks the story and the target: the story (or enhancement — never a bug) is In Testing or Closed
   on the board and not yet tagged `automation-verified`; the URL is loopback (`localhost`,
   `127.0.0.1`, `[::1]`, `*.localhost`) or a host the team has listed in `aut.allowedHosts` on the Base
   Branch.
2. Reads the story's merged manual plan (E2E, API, integration and security steps).
3. Walks each case in a real browser to find the page elements. It never reads application source.
   At a sign-in screen it hands the browser to you; it never types a password.
4. Generates Novus classes using only what the pinned syntax reference lists and compiles them.
5. **Reviews the generated code** before anything runs: does each test do and check what its manual
   case says, can it give a false result, does it stay in the story's own files, and does it pass the
   Security Baseline (limited to these files). Blocker and High findings are fixed and reviewed again,
   at most 3 rounds; still open after that → the run stops, with no run and no pull request. Then it
   runs the tests once.
6. Writes `tests/e2e/automation/<TICKET-ID>.md`, which gives every case a state (pass, fail, skip,
   not-automated) and, for not-automated, a reason (`TO CONFIRM`, unresolved locator, missing Novus
   action, missing credentials …) and the code review's verdict and findings.
7. Raises the story's Automation PR right away and, for failed cases, drafts each defect for you to
   raise with `/raise-defect`, one case at a time, recording "defect raised" or "deferred" with your
   reason.

**What it does not do**: it is not Verification Engineer sign-off, it never edits a manual plan, it
never raises a defect itself, and it never retries a failing test until it passes. The only status it
moves is Option C's In Testing → Closed, and only when you choose Close.

**Always available**: there is nothing to enable and Requirements Analysis asks nothing about it. No
other workflow loads its rules; it runs only when someone types `/novus-automate`. Each person who
runs it needs [Prerequisite 9](#9-novus-test-automation-tools).

**Run it**:

```text
/novus-automate
```

It opens a menu: **A** stories that can be automated (pick one and give its URL on the same line, for
example `1 http://localhost:3000`), **B** stories with an Automation PR pending, **C** stories whose
Automation PR has merged, **D** exit. Each list takes exactly one choice.

Set credentials as environment variables named after the account in the test data ("admin user" →
`AUT_ADMIN_USERNAME`, `AUT_ADMIN_PASSWORD`, or `AUT_ADMIN_TOKEN` for API tokens).

**Where the output goes**: everything is committed on `automation/<TICKET-ID>-<title>`, under
`tests/e2e/` — a standalone Maven module that is never part of your project's own build. The `[AUTOMATION]`
pull request is raised right after the run (a merge check makes sure the story's own pull request
has merged).

**Allowed hosts**: edit `aut.allowedHosts` in `tests/e2e/src/test/resources/application-test.properties`
and merge it through a normal reviewed pull request. Listing a host accepts automated writes there.
Never list a production host.

**Run the generated tests yourself**:

```bash
mvn -f tests/e2e/pom.xml test -Dsurefire.suiteXmlFiles=suites/<TICKET-ID>.xml -Daut.baseUrl=<url>
```

Rules: `aire-workflow/extensions/testing/novus-automation/novus-automation.md`. Novus syntax, the pinned
Novus version and the templates: `novus-syntax-reference.md` in the same folder. Troubleshooting:
`AIRE-Annexus-Runbook.md` section 6.5.6.

---
