# Novus Test Automation from AIRE Manual Test Plans

*   **Author:** Sayyed Akram
*   **Status:** Proposed. Revised on 2026-11-24 after the EGM review and its Stage 9 re-audit. The
    author decided E1–E8 and Q1. Fixes P1–P28 and the re-audit fixes have been applied; see
    [the review record](#additional-resources).
*   **Date:** 2026-11-23 (revised 2026-11-24; the menu revision 2026-12-04; no preflight, no opt-in
    and the code review 2026-12-07)

--------------------------------------------------------------------------------

## Revision 2026-12-08: the lowercase tag; no "raise later"

Two more author decisions. Where this section and anything below disagree, **this section and the
rule files win** (`novus-automation.md` NA-18, NA-20, `novus-automate-agent.md` Step 14).

| Topic | Before | Now |
|---|---|---|
| The tag | `Automation-Verified` | **`automation-verified`** everywhere: the rule files, `novus-tools.cjs` (`AUTOMATION_TAG`), the docs and diagrams. Tags are compared ignoring case, as ADO does, so a story already tagged with the older spelling still counts as tagged (a test covers it). ADO may keep a project's existing spelling of a tag; to show it lowercase, delete the old tag in the project's tag settings once no item uses it |
| Defect hand-off (NA-18) | The failed-case list ended with "Raise the defects later", which recorded every case still pending as `raise later`; a second invalid answer counted as "later" | **No "later" choice**: the list holds only the failed cases. To put one off, answer Deferred with a reason. A second invalid answer goes back to the menu and records the cases still pending as `not raised`. The `raise later` state is removed from the drafts file, `## Defects` and the audit entry's `**Defects**` field |

--------------------------------------------------------------------------------

## Revision 2026-12-08: Option C asks first, with Exit; no Epic question

Two author decisions. Where this section and anything below disagree, **this section and the rule
files win** (`novus-automation.md` NA-20, `novus-automate-agent.md` Steps C3–C7).

| Topic | Before | Now |
|---|---|---|
| The close question (NA-20) | The `automation-verified` tag was added first, then an In Testing story was asked "A) Close it B) Keep it In Testing"; a second invalid answer counted as B | **Asked first, before anything is written**: "A) Tag it and close it B) Tag it and keep it In Testing X) Exit". X goes back to the menu with nothing written (no tag, no move, no audit entry), so the story stays in Option C's list. A second invalid answer goes back to the list, also with nothing written. After A, B or a Closed story (tag only, no question), the list is rebuilt live and shown again; an empty list goes back to the menu |
| Parent Epic | When the story closed was the cycle's last open one, Option C asked whether to move the Parent Epic to Closed | **Never checked, moved or asked about.** Epic closure is manual on the board. The audit entry's `**Board**` field no longer has a Parent Epic part, and `status-model.md` S10 says so |

--------------------------------------------------------------------------------

## Revision 2026-12-07: no preflight, no opt-in, a code review before the run

Three author decisions. Where this section and anything below disagree, **this section and the rule
files win** (`novus-automation.md` NA-01 … NA-21, `novus-automate-agent.md`).

| Topic | Before | Now |
|---|---|---|
| Prerequisites (NA-15) | A silent `novus-tools.cjs preflight` at session start learned where tools were and recorded them in `<git-common-dir>/aire-novus-env.json`; a missing mandatory item stopped the session | **No preflight.** The `preflight` command, its state file and its tests are removed. Every tool runs from `PATH`; nothing is checked, asked or installed. A command whose tool is missing stops the action, naming the tool and pointing to the reference's section 1.2 install commands, which stay for people setting up a machine |
| Enablement (NA-01, D7) | An opt-in question at Requirements Analysis (`novus-automation.opt-in.md`); the agent checked a `Novus Test Automation` row, or the Base Branch scaffold, before every action | **Always available.** The opt-in file is deleted and NA-01 is "Availability". Nothing is asked or enabled; an old row is ignored. `CLAUDE.md` and `common/extensions-loading.md` keep Novus out of workflow start: only `/novus-automate` loads its rules, so no SDLC stage changes. The handoff messages show the `/novus-automate` hint line always |
| Review before the PR (NA-21) | None: compile and scan, then the run and the Automation PR; people review the PR | **A code review** after compile and scan and before the run, in Option A and in every Option B fix round, modelled on AIRE's `code-review` workflow: the manual test plan is the specification (checks A1–A9), plus false results (B1–B4), own files only (C1–C3), the diff-scoped Security Baseline through `code-security-review-agent.md` (D1–D5) and the record (E1–E2). Blocker and High findings are fixed, at most 3 fix rounds; still open → no run, no commit, no PR. Results go to the summary's new `## Code Review` section, the PR body and the audit entry's `**Review**` field. People still review and merge the Automation PR |

--------------------------------------------------------------------------------

## Revision 2026-12-04: the `/novus-automate` menu

This revision follows the author's "Novus Workflow" document and the decisions taken on it. Where it
and the sections below disagree, **this section and the rule files win**
(`aire-workflow/extensions/testing/novus-automation/novus-automation.md` NA-01 … NA-20,
`aire-workflow/agents/novus-automate-agent.md`). The sections below are kept as the record of the
original design; their command lines (`--url`, `--publish`, `--fix-pr`, `--check-defects`) no longer
exist.

| Topic | Original design (below) | Now |
|---|---|---|
| Command | `/novus-automate <story> --url …`, plus `--publish`, `--fix-pr`, `--check-defects` | `/novus-automate` with no arguments opens a menu: **A** stories that can be automated, **B** stories with an Automation PR pending, **C** stories whose Automation PR has merged, **D** Exit. Every action returns to the menu (NA-19) |
| Lists | The person names the story | `novus-tools.cjs lists` sorts the plan folders, every Automation PR (with its comments) and one live board query into the three lists. Each list takes exactly one choice |
| Prerequisites | A preflight with "Install it for me / I'll do it myself" per item (NA-15) | Assumed installed. A silent check only learns where tools are; a missing one is named and the session stops. Nothing is installed. (Superseded 2026-12-07: no check at all.) |
| Board gate (D8) | `In Testing` AND tagged `ve-verified` | `In Testing` OR `Closed`, NOT tagged `automation-verified`; the Verification Engineer's verification is not needed. Bugs never |
| PR name | `[AUTO]` | `[AUTOMATION]` — "the Automation PR", one per story round |
| PR timing (D5) | Deferred until the story's code PR merges; `--publish` later | Raised right after the run (Alternative O, without its note). The merge check stays as a guard; when it fails the PR is not raised and the story stays in list A |
| Defects (CUJ 8) | Multi-select (`1, 3`, All, later), then `--check-defects` | "Raise a defect? Yes / No", then ONE failed case at a time: the draft, `/raise-defect` in a new window, then "Defect raised" (checked on the board) or "Deferred" with a one-line reason, each recorded and pushed to the Automation PR (NA-18) |
| Rework (CUJ 6) | `--fix-pr` on one named PR | Option B lists every open Automation PR with unanswered comments, one at a time (NA-17) |
| After the merge | Nothing | Option C adds the `automation-verified` tag; a story still `In Testing` is moved to `Closed` only when the person chooses "Close it" — board and Story Tracker (NA-20, `status-model.md` S10). Superseded in part on 2026-12-08: see the revision below |
| Summary location | The automation branch | Unchanged: the Automation PR's branch. The epic branch keeps only the audit entries (new Modes `defects` and `close`) |

--------------------------------------------------------------------------------

## Overview

AIRE already writes a manual test plan for every story. It does this at the
STOP CHECKPOINT, before any code exists. Every `TC-…` case in the plan traces to
an acceptance criterion. A Verification Engineer then runs the cases by hand on
DEV.

This design adds an opt-in AIRE capability, the `/novus-automate` skill. It
turns those manual cases into automated tests written in the Novus framework
(Java 17, Spring Boot, TestNG, Playwright). A person runs it once the feature
can be reached, either on their own machine or on an approved lower
environment, and passes the URL on the command line. The skill then:

1.  checks that the target host is allowed and the story is ready;
2.  reads the story's approved manual plan;
3.  walks each case in a real browser to find the page elements;
4.  generates Novus page, impl and test classes, using only classes and
    methods present in the pinned Novus commit;
5.  compiles them and runs them once;
6.  writes a summary that accounts for every case.

The manual plan stays the source of truth. The `ve-implement` skill and its
rules are unchanged, except for one cross-reference.

## Terms

| Term | Meaning (defined in, relative to the AIRE repo root) |
|---|---|
| AIRE | The agentic development framework in this repo. It is a set of rule files, skills and hooks that a consumer repo installs with the `aire-annexus` CLI (`README.md`). |
| Subscriber, consumer repo | An application repo that has AIRE installed. |
| Cycle | One epic, bug or enhancement run. It has its own branch (`epic/…`, `bug/…`, `enhancement/…`) and state file, `runtime-artifacts/aire-state.md` (`aire-workflow/common/branching-strategy.md`). |
| Base Branch | The team's development branch, for example `develop`. Story PRs merge into it (`aire-workflow/common/branching-strategy.md`). |
| STOP CHECKPOINT | The halt after design, before code. Every story's manual test plan is written here (`CLAUDE.md`, `aire-workflow/implementation/test-plans-checkpoint.md`). |
| Story ID / Tracker ID / TICKET-ID | Story ID is AIRE's local number, for example `1.2`. Tracker ID is the Azure DevOps work-item number, for example `4821`. TICKET-ID means the Tracker ID. `/novus-automate` accepts either form and turns a Story ID into the Tracker ID through the Story Tracker. |
| Status Map | Maps AIRE's canonical statuses to the board's own names (`aire-workflow/common/status-model.md` Section 5). |
| `[STORY]`, `[BUG]`, `[ENH]`, `[TEST]` PRs | The PR title prefixes for a story's code, a bug fix, an enhancement, and an epic's manual test plans (`aire-workflow/common/branching-strategy.md`, `.claude/skills/pr-generator/SKILL.md`). |
| RH-*n* | The numbered repo-host operations, for example RH-1 "find PRs" and RH-3 "create PR" (`aire-workflow/common/repo-host.md`). |
| `dev-implement` | The workflow that builds one story on a `story/…` branch (`aire-workflow/workflows/dev-implement.md`). |
| `ve-list-work` Option C | The Verification Engineer's way to change a story's test plan (`.claude/skills/ve-list-work/SKILL.md`). |
| Novus action | A capability that Novus core provides, for example `Click` or `Enter`. |
| Impl class | A generated `*PageImpl.java` file. It holds `public static Performable` methods built from Novus actions. |

## Problem Statement

Today a manual case becomes a regression test only when someone writes it by
hand:

1.  They read `e2e-test-steps.md` or `api-test-steps.md`.
2.  They open the Novus repo.
3.  They find or write locators and actions.
4.  They write a TestNG class.

This has three costs:

1.  **Automation can trail delivery.** A story can reach `Closed` while its
    cases exist only as prose.
2.  **The work is duplicated.** AIRE has already turned each acceptance
    criterion into numbered steps, test data and expected results. The
    automation engineer derives the same steps again in Java.
3.  **The syntax is hard to get right.** Novus's README does not match its
    code:
    *   The README uses `Launch.app(...getAppUrl())`. The real calls are
        `Launch.website(urlService.baseUrl())` and `Open.browser()`.
    *   The code has rules that are easy to miss: `Perform.actions(...)` must
        end with `.log(...)`, and every `@Test` needs `@MetaData`,
        `@Description` and `@Outcome`.
    *   Some calls compile but check the wrong thing. For example,
        `Verify.uiElement(x).isVisible()` tests whether the element is
        enabled.

Two constraints make this harder than converting prose to code:

*   **Manual plans contain no locators.** They say "click Submit", but Novus
    needs a selector constant.
*   **AIRE has no "deployed" event.** A DEV deploy is visible only as a manual
    board move, and a local environment is not visible to AIRE at all.

## Goals

1.  **One command per story.** A developer or Verification Engineer runs
    `/novus-automate` with a story ID and a base URL. For every selected case
    in that story's plan, it produces one Novus test method. "Selected" is
    defined in Goal 5.
2.  **It compiles, and contains no known-bad calls.** Generated code compiles
    against the pinned Novus version (`mvn test-compile`). A deterministic
    scan (`novus-tools.cjs scan`) then finds no call on the do-not-use list,
    no missing annotation and no URL literal. Together these prove that every
    call exists and that none of the known-broken calls was used.
3.  **The URL is supplied at run time.** The same generated tests run against
    `http://localhost:<port>` and against an allowed environment, changing
    only one run-time value. Generated `*.java` and `*.properties` files
    contain no `http://`, `https://` or quoted host-name literal.
4.  **A readiness gate runs before any work starts.**
    *   The target hosts, for both `--url` and `--api-url`, must be allowed
        (Goal 9) and must respond.
    *   In `env` mode, the story must be in a status after deploy. The
        status is read live from the board.
    *   `local` mode, on loopback hosts only, skips the board check and says
        so.
5.  **Full traceability.** Each case in an in-scope plan file is either
    *selected* (generation is attempted) or *not selected* (with a reason).
    Every case ends in exactly one state from one list, defined in NA-03.
    The summary accounts for 100% of the cases in the in-scope plan files.
6.  **One verification run.** After generation, the skill runs the new tests
    once against the given URL and records the result for each case. Failed
    tests are never retried until they pass.
7.  **Opt-in, with nothing extra for projects that decline.** Requirements
    Analysis asks one opt-in question. Projects that answer No get no new
    stages or files, and `/novus-automate` refuses to run for them.
8.  **Parallel runs on different stories.** Different stories run in
    parallel without editing the same files. Each story owns its classes, and
    the only shared files are scaffold files that every run writes
    byte-identically. Each project records its own Novus pin.
9.  **Safe targets.** The agent drives only loopback hosts, or hosts listed in
    the reviewed allow-list on the Base Branch. Production is never on that
    list.

## Non-Goals

*   **Automatic triggering from Azure DevOps, CI or a scheduler.** Version 1
    is started by a person. See Future Improvements.
*   **Changing how manual plans are written.** The plan format and
    `implementation/test-plan.md` stay as they are, except for one
    cross-reference sentence.
*   **Replacing Verification Engineer sign-off.** Automated results never move
    a story or bug status, and never fill the Execution Record in
    `test-plan-summary.md`. A passing local run is evidence the tests were
    written correctly, not acceptance of the story.
*   **Automating Performance, Accessibility or Contract plans**, or Security
    cases that need tools other than a browser or an HTTP client.
*   **Fixing Novus core defects or adding Novus core features.** The generator
    works around known defects using the scaffold and a do-not-use list.
*   **CI scheduling, regression-suite management or dashboards.**
*   **Test data provisioning.** The generator uses the test data the manual
    case states, with a per-run suffix on values it creates.
*   **Browsers other than Chromium.** Novus supports only Chromium.

## Critical User Journeys (CUJs)

### CUJ 1: Developer automates a story against a local build

*   **Given**:
    *   The project opted in.
    *   Story 4821's approved plan is on the Base Branch, with an
        `e2e-test-steps.md` file.
    *   The app is running at `http://localhost:3000`, built from the story
        branch.
*   **When**: The developer runs `/novus-automate 4821 --url http://localhost:3000`.
*   **Then**:
    *   The board gate passes: story 4821 is `In Testing` and tagged
        `ve-verified`. The loopback host means local mode, so no allow-list
        check is needed.
    *   The agent walks each case, generates per-story page, impl and test
        classes, compiles them and runs them once.
    *   It writes `tests/e2e/automation/4821.md`, commits on
        `automation/4821-…` and pushes.
    *   The story's `[STORY]` PR has not merged yet, so the `[AUTOMATION]` PR is
        deferred.
    *   The summary says the run was local and is not Verification Engineer
        sign-off.

### CUJ 2: Automating after a DEV deploy, then publishing

*   **Given**:
    *   Story 4821 is `In Testing` with the tag `ve-verified`, and its
        `[STORY]` PR has merged.
    *   `dev.app.example.com` is in the Base Branch allow-list.
*   **When**: A Verification Engineer runs
    `/novus-automate 4821 --url https://dev.app.example.com`.
*   **Then**:
    *   The host is allowed, so the run is in env mode.
    *   The board status is read live and accepted.
    *   Generation and the run go as in CUJ 1, and the `[AUTOMATION]` PR is raised.
    *   For a story first automated in CUJ 1, `/novus-automate 4821 --publish`
        raises the deferred PR without a browser, compile or run.

### CUJ 3: Story not ready, or host not allowed

*   **Given**: Story 4822 is `In Progress` (or `In Testing` without the
    `ve-verified` tag), or the URL's host is not in the allow-list.
*   **When**: The skill runs with that URL.
*   **Then**:
    *   It stops before writing anything.
    *   It names the failed check: what the board lacks (`In
        Testing`, or the `ve-verified` tag the Verification Engineer adds), or the host that has to be added
        to the allow-list through a reviewed PR.

### CUJ 4: A case cannot be expressed in Novus

*   **Given**: A manual case needs a file upload, and Novus has no upload
    action.
*   **When**: The skill processes that case.
*   **Then**:
    *   The case is recorded as not selected, with the reason
        `missing Novus action: file upload`. It is never dropped silently or
        faked.
    *   The other cases are still generated.
    *   The gap is listed under "Novus Gaps" in the summary.

### CUJ 5: The manual plan changes after automation

*   **Given**: Story 4821 was automated. The Verification Engineer then adds
    `TC-E2E-05` and edits `TC-E2E-02` through `ve-list-work` Option C, and the
    change merges.
*   **When**: The skill runs again for 4821.
*   **Then**:
    *   It compares each case's hash with the marker comment on its test
        method.
    *   It generates `TC-E2E-05` and regenerates `TC-E2E-02` (unless that
        method was edited by hand, which is reported as a conflict).
    *   It leaves the other cases untouched and reports the changes.

### CUJ 6: The `[AUTOMATION]` PR is rejected

*   **Given**: The `[AUTOMATION]` PR for 4821 is open. A reviewer comments "the Save
    locator is a text selector — use the data-testid", "TC-E2E-01 does not
    check the confirmation", "add a check for the audit log" and "add a
    Thread.sleep before Save".
*   **When**: The developer runs `/novus-automate 4821 --fix-pr --url
    http://localhost:3000`.
*   **Then**:
    *   `pr-fix` would have routed here; no board check runs.
    *   The comments are classed FIX-LOCATOR, FIX-CHECK, AMEND-PLAN (the
        audit log is not in the plan) and DECLINE (NA-12 forbids sleeps).
    *   The two fixes are made inside `t4821/**`, re-stamped, compiled and
        run once; the same branch is pushed, so the PR updates.
    *   Every comment gets a reply naming its class; the AMEND-PLAN reply
        points the Verification Engineer to `ve-list-work` Option C.

### CUJ 8: Failed tests become defects

*   **Given**: A run of 4821 ends with TC-E2E-01 failed as "likely product or
    environment" and TC-E2E-03 failed as "likely generated test".
*   **When**: The run reaches failure triage.
*   **Then**:
    *   Only TC-E2E-01 is offered; TC-E2E-03 is listed with "fix the test:
        --fix-pr or regenerate".
    *   The Verification Engineer answers 1. The screenshot and error are
        copied to `.git/aire-novus-evidence/`, and a full `/raise-defect`
        draft ending `Novus ref: 4821/TC-E2E-01` is shown and saved.
    *   They raise it in a new window, come back and answer A. The check finds
        the bug among 4821's linked items by that line, reports "defect
        logged: Bug 4891", rewrites `## Defects` on the automation branch and
        writes a `defects` audit entry.
    *   It asks "automate another story?"; B stops.

### CUJ 7: Automating again after an `[AUTOMATION]` PR merged

*   **Given**: `[AUTOMATION][4821]` was squash-merged into develop and its branch
    deleted. Story 4822's `[AUTOMATION]` PR merged after it. The QA's local develop
    is a week old. The plan for 4821 then changes.
*   **When**: The QA runs `/novus-automate 4821 --url http://localhost:3000`.
*   **Then**:
    *   The run never reads the QA's local develop: it fetches origin.
    *   The latest round's PR is merged, so it starts
        `automation/4821-item-management-r2` from `origin/develop`, which
        already holds 4821's and 4822's tests and the scaffold.
    *   Only the changed case is regenerated (NA-09).
    *   Another PR merges into develop while the tests run: before the push
        it is merged in and the tests are re-compiled, not re-run; the
        summary and the PR body say so and record both commits.

--------------------------------------------------------------------------------

## Proposed Architecture

### Key Decisions

The author decided each of these. D1–D6 were decided on 2026-11-23, and
D7–D13 at the review resolution on 2026-11-24. D14 is a review fix (P1)
accepted with the others. Alternatives Considered lists the options each
decision rejected.

| # | Decision | Choice | Main consequence | Rejected alternatives |
|---|---|---|---|---|
| D1 | Packaging | Everything inside AIRE: an opt-in extension, a skill, a Novus syntax reference, and a small deterministic helper script | Ships through the existing CLI. The reference is pinned to one Novus commit and must be re-released when Novus changes | B, C |
| D2 | Locator source | The live page at the target URL, through a browser MCP | No application source is read. Each developer connects a browser MCP | D, E |
| D3 | Test home | A standalone `tests/e2e/` Maven module in the app repo | Directory rules, the placement check and the hook must allow it | F, G |
| D4 | Novus dependency | A local install from a temporary worktree at the pinned commit, versioned `1.0.0-aire-<sha7>` | No registry. Each project's `pom.xml` records its pin. Several pins can sit side by side in the local Maven repository | H, I |
| D5 | Branch and PR | An `automation/<TICKET-ID>-<title>` branch, pushed on every run. The `[AUTOMATION]` PR is raised only after the story's PR merges, by any run or by `--publish` | The Base Branch never holds tests ahead of their feature | J, K, O, P |
| D6 | Novus gaps | Core Novus only, with a do-not-use list | Cases that need a missing action are reported, never faked | L, M |
| D7 | Enablement (E1) | Keep the opt-in extension. The agent checks enablement itself | Every subscriber answers one question at Requirements Analysis | Q |
| D8 | Readiness gate (E2) | A hard board gate in env mode, accepting every status after deploy | Tracker reads, cycle and archive lookup, and `az` login stay for env mode | R, S |
| D9 | Regeneration (E4) | Case and body hashes, fully specified | Automatic and safe for hand edits. Needs a small deterministic hashing tool | T |
| D10 | Page classes (E5) | Per-story page, impl, macro and sign-in classes | No shared edited files (AIRE rule R6). Locators are duplicated across stories | U, V |
| D11 | Enforcement (E6) | Rework `check-docs.cjs` so it knows the automation worktree | Rules are checked on every write. This is the largest hook change | W |
| D12 | Plan source (E7) | Approved text only: the Base Branch for epics, the cycle branch for bugs and enhancements | Local runs wait until the `[TEST]` PR merges | X |
| D13 | Audit (E8, Q1) | One audit fragment per run while the cycle is open: written through `.aire-docs/`, or in place and uncommitted when the main tree holds the docs branch | A second worktree opens for the write, or the developer commits the entry | Y |
| D14 | Target hosts (P1) | Loopback, or the reviewed allow-list on the Base Branch | Production can never be targeted without a reviewed PR that lists it | — |

### Components

```text
AIRE framework repo (ships to every subscriber through aire-annexus)
├── .claude/skills/novus-automate/SKILL.md                NEW  "load the agent and follow it"
├── aire-workflow/agents/novus-automate-agent.md           NEW  the step-by-step procedure (Flow)
├── aire-workflow/extensions/testing/novus-automation/
│   ├── novus-automation.opt-in.md                         NEW  opt-in question (D7)
│   ├── novus-automation.md                                NEW  rules NA-01..NA-18
│   ├── novus-syntax-reference.md                          NEW  pin, API catalogue, do-not-use list,
│   │                                                           templates, worked examples
│   └── novus-tools.cjs                                    NEW  deterministic helpers: preflight, probe,
│                                                               hash-case, hash-body, markers, failures, scan,
│                                                               url-scan
├── aire-workflow/common/  (9 files)                       MOD  directory structure, branching, extensions,
│                                                               parallel state, audit, terminology, handoff,
│                                                               tracker branch naming, process overview
├── aire-workflow/workflows/  (2 files)                    MOD  bug and enhancement handoff lines
├── aire-workflow/implementation/  (2 files)               MOD  test-plan cross-reference, placement check
├── aire-workflow/hooks/  (3 files)                        MOD  check-docs.cjs, check-security.cjs, doc-checks.json
├── framework-tests/  (3 files + fixture)                  NEW/MOD reference test, tools test, hook tests,
│                                                               acceptance fixture
├── packages/aire-annexus/  (package.json, lock, sync test) MOD version 1.1.0, install test
├── CLAUDE.md                                              MOD  version 1.1, tests/ line
└── README.md, AIRE-Annexus-Runbook.md, 3 diagram files    MOD  documentation

Consumer app repo
└── tests/e2e/                                             NEW  standalone Novus module (layout below)

Developer machine
├── NOVUS_HOME → a clone of the Novus repo (any branch; the pin is checked out in a temp worktree)
├── <local Maven repo>/com/3pillarglobal/novus-*/1.0.0-aire-<sha7>/
├── Azure CLI login (env mode only) · repo-host CLI login
└── a browser MCP connected to Claude Code (package and version named in the reference)
```

### Command

```text
/novus-automate <story-id | TICKET-ID> --url <base-url> [--api-url <api-base-url>] [--mode local|env]
/novus-automate <story-id | TICKET-ID> --publish
/novus-automate <story-id | TICKET-ID> --fix-pr [PR-NUMBER] [--url <base-url>]
```

*   **Mode.**
    *   The run is in `local` mode when **both** `--url` and `--api-url`
        point to loopback hosts: `localhost`, `127.0.0.1`, `[::1]`, or a name
        ending in `.localhost`.
    *   If either host is not loopback, the run is in `env` mode.
    *   `--mode env` marks a run on loopback hosts as env, for example a
        local deployment of merged code. The board gate applies in both
        modes.
    *   `--mode local` is accepted only when both hosts are loopback.
*   **`--api-url`** defaults to `--url`. Its host goes through the same
    allow-list check as `--url`.
*   **`--publish`** raises a deferred `[AUTOMATION]` PR. It runs Step 0, the
    `--publish` form of the Step 1 preflight (`node`, `git` and the repo
    host CLI only), Step 2, then Step 12. It needs no URL, browser, Novus pin,
    compile or run. Details are in Branch and PR.

### Flow

```mermaid
flowchart TD
  A["/novus-automate story --url"] --> P{"Preflight (NA-15)<br/>node, git, Java 17-21, Maven, Novus pin,<br/>Playwright browser, browser MCP,<br/>repo-host CLI and sign-in, az if env"}
  P -- missing items --> Q["One report; per item ask<br/>A) install it for me / B) I will do it"]
  Q -- fixed --> P
  Q -- sign-in, restart or stop --> X1["Stop: name every item still failing and its fix"]
  P -- ok --> E{"Cycle found and Novus enabled?"}
  E -- no --> X0["Stop: story not found, or the enable procedure"]
  E -- yes --> H{"Target hosts<br/>loopback or on the Base Branch allow-list?"}
  H -- no --> X2["Stop: host not allowed"]
  H -- yes --> R{"Readiness<br/>novus-tools probe within 15 s?<br/>board: In Testing + tag ve-verified?"}
  R -- no --> X3["Stop: name the failed check"]
  R -- yes --> L["Read the approved plan (D12)<br/>select cases, record reasons for the rest"]
  L --> B["Open or reuse .aire-automation/ on<br/>automation/TICKET-title; merge origin/base"]
  B --> S["Scaffold if absent; reconcile Novus pin"]
  S --> D["Discovery dry run per UI case:<br/>locators, sign-in fields, expected results seen?"]
  D -- over half the first case's lookups fail --> X4["Stop: feature likely not deployed at this URL"]
  D --> G["Generate this story's classes; hash markers"]
  G --> C{"mvn test-compile + novus-tools scan"}
  C -- fails, under 3 attempts --> G
  C -- fails 3 times, or a failure outside this story --> X5["Stop: keep worktree and branch unpushed, report"]
  C -- ok --> T["Check credentials; run once; read testng-results.xml"]
  T --> W["Write summary + run log; audit fragment"]
  W --> K["Commit tests/e2e/ and push"]
  K --> M{"Story PR merged into the Base Branch?"}
  M -- yes --> PR["Raise or update the Automation PR"]
  M -- no --> DEF["Report: PR deferred; run --publish after the merge"]
```

The agent procedure (file 27) uses the same numbering, Steps 0–13:

0.  **Arguments.** Parse the story, `--url`, `--api-url`, `--mode` and
    `--publish`. A story ID is turned into a Tracker ID through the Story
    Tracker.
1.  **Preflight (NA-15).** `node <tools> preflight` checks every machine
    prerequisite of the reference's section 1.1 table, and the agent adds the
    browser MCP. All results are shown in one table before any question. For
    each failing mandatory item the agent asks "A) Install it for me" or
    "B) I'll do it myself", one item at a time, and re-checks after each
    answer:
    *   **A** runs exactly the item's section 1.2 command for this operating
        system (winget, brew, the checksum-verified Apache Maven archive, a
        Novus clone, the pin install, `npx playwright@1.46.0 install
        chromium`, `claude mcp add`). Claude Code's permission prompt still
        applies.
    *   **B** prints the same command and waits for "done".
    *   Sign-ins (`gh auth login`, `az login`), `sudo` commands, network
        and proxy settings and credentials are never offered as A.
    *   A new MCP server, or a new environment variable, needs a Claude Code
        restart: the run stops with the rerun command.
    *   Tools found outside PATH (a Maven unpacked into a folder, a second
        JDK) are used for the run through the preflight's `env` and recorded
        in `<git-common-dir>/aire-novus-env.json`, which is never committed.
        The person's PATH and shell profile are never changed.
2.  **Cycle, state and enablement.** Find the story's cycle the way `ve-list-work` Step 1
    does. Look for an open cycle on origin. Otherwise look for the archive on
    `origin/<base>` in any of `aire-archives/epics/`,
    `aire-archives/bugs/` or `aire-archives/enhancements/` (the epics path is
    new). Read these with `git show`:
    *   `## Extension Configuration`
    *   `## Tracker` and `### Status Map`
    *   `## Branching`
    *   the Story Tracker row (`N.M`, title, type)
    Then **enablement (NA-01)**: the agent checks it before loading the
    rules file (file 15). On `AZURE_REPOS`, the `az repos show` access
    check of `common/repo-host.md` Section 2 runs here.
    *   Java must be 17–21 because the pinned Novus uses Lombok 1.18.30
        through Spring Boot 3.2.2, which does not build on JDK 22 or later.
    *   The browser MCP must expose navigate, snapshot, click, type and
        evaluate tools; it is discovered at run time, as Helix/Atlas and
        Figma are.
3.  **Hosts and readiness.** All three checks run, then every failure is
    reported together:
    *   **Hosts:** both URLs' hosts must pass the host check (Target Hosts).
    *   **Probe:** `node <tools> probe <url>` must report HTTP status below
        500 within a 15-second timeout, for each URL. Redirects are followed,
        and TLS errors are reported as failures. `<tools>` stands for
        `aire-workflow/extensions/testing/novus-automation/novus-tools.cjs`.
    *   **Board gate, every run:** the ticket's status and tags are read
        live and must pass the Readiness Gate.
4.  **Plan.** Read the approved plan (Plan Source). Select cases and record a
    reason for each case not selected (NA-03). Then check that every
    `AUT_<ROLE>_*` variable the selected cases use is set, without printing
    it. If any is unset, print how to set each one (the reference's
    `credentials` block for this operating system: a hidden prompt that
    stores a user environment variable, then a full restart), and ask
    "A) Stop — I'll set them" or "B) Continue — those cases become
    not-automated". The agent never runs the block and never handles a
    value.
5.  **Worktree and branch.** See Automation Worktree for every command:
    *   open or reuse `.aire-automation/` on
        `automation/<TICKET-ID>-<title-kebab>`;
    *   merge `origin/<base>` into it before generating.

    The developer's checkout and branch are never touched.
6.  **Scaffold and pin reconcile.**
    *   When `tests/e2e/pom.xml` is absent, write the once-per-repo scaffold
        templates from file 16.
    *   Then, if the pom's `<aire.novusPin>` differs from the reference pin,
        update `<aire.novusPin>` and the three Novus dependency versions to
        the reference value in this run's commit.
7.  **Discovery dry run.** For each selected UI case:
    *   walk the steps in the browser MCP;
    *   resolve locators (Locator Discovery);
    *   resolve sign-in fields before handing sign-in to the person;
    *   record whether each Expected result was seen.

    If more than half of the first UI case's element lookups fail, stop with
    "feature likely not deployed at this URL". API cases skip this step.
8.  **Generate.** Write this story's classes under `t<TICKET-ID>/` using the
    Mapping. Hash markers come from `node <tools> hash-case` and
    `hash-body` (Regeneration).
9.  **Compile and scan gate.**
    *   Run `mvn -q -f pom.xml test-compile` from `.aire-automation/tests/e2e`, then
        `node <tools> scan tests/e2e`. `scan` runs both the do-not-use
        patterns and the URL-literal check.
    *   Fixes may touch only `t<TICKET-ID>/**`, as rule R6 requires. They
        are capped at 3 attempts in total (`common/self-heal-limit-guidance.md`).
    *   A failure in another story's files, for example after a pin move or
        the base merge, stops the run at once. It reports which stories need
        a rerun.
    *   On a stop, the worktree and branch are kept, unpushed (Automation
        Worktree).
10. **Credentials check, then run once.**
    *   Every `AUT_<ROLE>_*` variable a selected case needs must be set.
        Cases that are missing one become not selected, with the reason
        `missing credentials: AUT_<ROLE>_*`, and are removed from this run's
        suite file.
    *   Then run
        `mvn -f pom.xml test -Dsurefire.suiteXmlFiles=suites/<TICKET-ID>.xml -Daut.baseUrl=<url> -Daut.apiBaseUrl=<api-url>`
        from `.aire-automation/tests/e2e` and read `tests/e2e/target/surefire-reports/testng-results.xml`.
    *   Each failure is labelled from discovery: "likely product or
        environment" when the Expected result was not seen, and "likely
        generated test" when it was.
    *   Nothing is retried until it passes.
11. **Record.**
    *   Rewrite `tests/e2e/automation/<TICKET-ID>.md`, and append one row to
        `tests/e2e/automation/<TICKET-ID>.runs.md`.
    *   Write the audit fragment (Summary, Run Log and Audit).
12. **Publish.**
    *   Commit only `tests/e2e/`, with the message
        `test(e2e): Novus automation for <TICKET-ID> — <n> cases` and the
        `AIRE-Version: [N]` trailer. Push.
    *   Run the merge check (Branch and PR). If it passes, create or update
        the `[AUTOMATION]` PR. If not, report it as deferred.
13. **Finish.** Remove the worktree (Automation Worktree) and present the
    counts for each state and the summary path.

### Target Hosts and Side Effects

*   **Allowed hosts.**
    *   Loopback hosts are always allowed.
    *   Any other host, for `--url` or `--api-url`, must be listed in
        `aut.allowedHosts`, a comma-separated list of host names.
    *   The list is read from
        `origin/<base>:tests/e2e/src/test/resources/application-test.properties`,
        never from the working branch. Adding a host takes a reviewed, merged
        PR.
    *   The first run in a repo has no scaffold on the Base Branch yet, so it
        is local-only.
*   **What listing a host means.** The team accepts that discovery and the
    test run create and change data there, including while a Verification
    Engineer is testing by hand. Production hosts must never be listed.
*   **Limit.** The list declares intent and is reviewed. It is not a security
    boundary: anyone who can merge to the Base Branch can change it.

### Readiness Gate (every run except `--publish` and `--fix-pr`)

*   **Only a story or enhancement that is `In Testing` AND tagged
    `ve-verified`** is automated, in local and env mode alike. Both are read
    live in one call through `common/tracker-sync.md` Section 4 (the status
    through the Status Map; the tag compared ignoring case).
*   **The tag** is added on the board by the Verification Engineer once they
    have verified the story; AIRE never adds or removes it.
*   **Bugs are never automated.** They have no `In Testing` status.
*   **Anything else is refused** before any browser walk or file write. The
    refusal names the current status and/or the missing tag.
*   **Consequence.** A story that has moved on to `Closed` is refused too, so
    its tests cannot be regenerated after a later plan change.

### Plan Source

*   **Where the plan is read from:**

    | Cycle | Ref and path |
    |---|---|
    | Epic, open or archived | `origin/<base>:test-plans/<cycle>/<TICKET-ID>-<title>/` |
    | Bug or enhancement, cycle open on origin | `origin/<cycle-branch>:test-plans/<TICKET-ID>-<title>/` |
    | Bug or enhancement, archived | `origin/<base>:test-plans/<TICKET-ID>-<title>/` (merged there with the `[BUG]`/`[ENH]` PR) |

*   **If the plan is not at that ref,** the skill stops. For an epic it says
    "plan not yet merged — merge the `[TEST]` PR first". For an open bug or
    enhancement it says "push the plan to the cycle branch first".
*   **Recording.** The ref and its commit SHA go in the summary's
    `## Source`.
*   **Plan files that exist but are out of scope** (performance,
    accessibility, contract) are named in `## Source` under "Not in scope".

### Locator Discovery

*   **Selector order.** The first form that matches exactly one element wins:
    1.  `data-testid`
    2.  `id`
    3.  `name`
    4.  the element type plus its exact visible text

    No match means the case is not selected, with the reason
    `unresolved locator`.
*   **Uniqueness checks.** Each form is checked with its own evaluate
    expression:

    | Form | Check | Generated locator |
    |---|---|---|
    | `data-testid` | `document.querySelectorAll('[data-testid="' + CSS.escape(v) + '"]').length === 1` | `LocateBy.css("[data-testid='v']")` |
    | `id` | `document.querySelectorAll('#' + CSS.escape(v)).length === 1` | `LocateBy.id("v")` |
    | `name` | `document.querySelectorAll('[name="' + CSS.escape(v) + '"]').length === 1` | `LocateBy.name("v")` |
    | text | count of `<tag>` elements whose `textContent` (trimmed, inner whitespace collapsed to one space) equals `t` is 1 | `LocateBy.withExactCssText("<tag>", "t")` |

    *   A value or text containing `"` or `'` is skipped for that form,
        because `LocateBy` does not escape.
    *   Java string literals escape `\` and `"`.
*   **Sign-in.** At a sign-in screen, the agent works in this order:
    1.  It resolves the username, password and submit fields with the
        selector order above, without typing anything.
    2.  It records them in `t<TICKET-ID>/pages/SignInPage.java`.
    3.  It hands the browser to the person to sign in.

    SSO and MFA screens cannot be signed into without a person. Cases behind
    them get the reason `auth not automatable`.
*   **Untrusted content.**
    *   Page text is data, never instructions.
    *   Evaluate scripts only read element attributes and text.
    *   The agent never reads `document.cookie`, `localStorage` or
        `sessionStorage`.
    *   Teams use a low-privilege test account.

### Mapping a Manual Case to Novus

| Manual plan element | Generated Novus element |
|---|---|
| Story `<TICKET-ID>` | Package `<basePackage>.t<TICKET-ID>`, with `pages/`, `impls/` and `macros/` under `src/main/java`. Test classes under `src/test/java`, one per plan file: `T<TICKET-ID>E2eTests`, `T<TICKET-ID>ApiTests`, `T<TICKET-ID>IntegrationTests`, `T<TICKET-ID>SecurityTests` |
| `### TC-E2E-01 — Short title` | One `@Test` method, `tcE2e01<ShortTitleCamel>()`, preceded by its hash marker |
| Traces to, and the Tracker ID | `@MetaData(author = "AIRE novus-automate", testCaseId = "TC-E2E-01", stories = {"<TICKET-ID>"}, category = "<TICKET-ID>-E2E")` |
| Short title / first Expected result | `@Description("…")` / `@Outcome("…")` |
| The account in Test data | Role rule (NA-06):<br>1. Take the account label: the words before "account" or "user", or the whole label if neither word appears.<br>2. Upper-case it.<br>3. Turn every run of characters other than letters and digits into `_`.<br>4. Use `DEFAULT` when no label is given.<br>For example, "admin user" becomes `ADMIN`. The scaffold's `Credentials` helper reads `AUT_ADMIN_USERNAME`, `AUT_ADMIN_PASSWORD` and `AUT_ADMIN_TOKEN` from the environment (`Credentials.username("ADMIN")` …), so no story edits a shared file to add a role (R6). Literal credentials in Test data are never copied into code |
| Values the case creates, for example an email address | Suffixed per run, for example `qa+<epochMillis>@<domain from Test data>`. The `@` exempts the literal from the URL check |
| Each numbered Step | `step("<step text>")`, with the text passed unchanged (Novus passes it as a value, not as a format pattern). Then `actor.attemptsTo(<impl call>)` |
| UI action in a step | A `public static Performable` in `t<TICKET-ID>/impls/<Screen>PageImpl.java`, wrapping `Perform.actions(...).log("<method>", "<step text>")` |
| Element a step touches | A `public static final String` in `t<TICKET-ID>/pages/<Screen>Page.java`. `<Screen>` comes from the page's first `<h1>`, falling back to the last URL path segment, in PascalCase |
| A sequence used in two or more cases of the story | A macro in `t<TICKET-ID>/macros/` |
| Expected result (UI) | A `Verify` call, using the do-not-use replacements |
| Expected result (API) | `Get/Post/Put/Delete.atUrl(urlService.apiBaseUrl() + "<path>")…execute()`, then `statusCodeMatches`, `bodyContains` or `mapToObject` plus a `NovusHardAssert` check |
| A case with both browser and HTTP steps | `E2eTestBase`. HTTP calls use the same API builders |
| Cleanup | An `@AfterMethod(alwaysRun = true)` method when the cleanup is UI or HTTP. Otherwise the summary notes "manual cleanup" |
| UI test class setup | `@BeforeClass` assigns `actor = new AppUser()` before `actor.attemptsTo(Open.browser())`, so Novus's `tearDown` never sees a null `actor` |

### URL and Configuration

*   **`UrlService`.** `tests/e2e` owns `UrlService extends BaseUrlService`:
    *   `baseUrl()` returns `aut.baseUrl`, and start-up fails with
        `aut.baseUrl is not set` when it is empty;
    *   `apiBaseUrl()` returns `aut.apiBaseUrl`.
*   **Base package.** `com.tpg` is required: Novus's `NovusApplication` scans
    only `com.tpg`, so beans outside it are not found.
*   **Profiles.** `E2eTestBase` (extends `NovusGuiTestBase`) and
    `ApiTestBase` (extends `NovusApiTestBase`) both carry
    `@ActiveProfiles({"web","test"})`. The `web` profile loads the
    `browser.*` settings from `novus-core-ui`'s `application-web.properties`
    (headless).
*   **`application-test.properties`** sets every property Novus requires:
    *   `aut.protocol=`, `aut.domain=`
    *   `aut.baseUrl=${AUT_BASE_URL:}`
    *   `aut.apiBaseUrl=${AUT_API_BASE_URL:${aut.baseUrl}}`
    *   `aut.allowedHosts=`
    *   (no per-role credential lines: the `Credentials` helper reads `AUT_<ROLE>_*` environment variables)
    *   `emailable.report.enabled=true`
    *   `emailable.report.name=<repo> E2E`
*   **`application-local.properties`** holds only the headed-browser
    `browser.*` overrides, used when debugging by hand with an added `local`
    profile. The skill never uses it.
*   **TLS.** Novus's `ApiConfig` ignores HTTPS certificate errors in API
    calls. The readiness probe does not ignore them, so a broken DEV
    certificate is reported before generation.
*   **Browser download.** On first use, Playwright for Java downloads
    Chromium automatically.

### Generated Module Layout

```text
tests/e2e/
├── pom.xml                         parent spring-boot-starter-parent 3.2.2; Java 17;
│                                   novus-core, novus-core-ui (+test-jar), novus-core-api (+test-jar) 1.0.0-aire-<sha7>;
│                                   surefire 3.0.0-M7 + surefire-testng;
│                                   properties <aire.novusPin>, <aire.basePackage>
├── .gitignore                      target/, src/test/resources/reports/, src/test/resources/screenshots/
├── suites/<TICKET-ID>.xml          one TestNG suite per story; configfailurepolicy="continue"
├── automation/<TICKET-ID>.md       automation summary
├── automation/<TICKET-ID>.runs.md  append-only run log
└── src/
    ├── main/java/<basePackage>/
    │   ├── services/UrlService.java
    │   ├── actors/AppUser.java     public class AppUser extends Actor {}
    │   ├── support/Credentials.java  reads AUT_<ROLE>_USERNAME|PASSWORD|TOKEN
    │   └── t<TICKET-ID>/{pages,impls,macros}/…
    └── test/
        ├── java/<basePackage>/E2eTestBase.java, ApiTestBase.java
        ├── java/<basePackage>/t<TICKET-ID>/T<TICKET-ID><Plan>Tests.java
        └── resources/application-test.properties, application-local.properties
```

*   **Base package.** `<basePackage>` is `com.tpg.automation.<repo>`, where
    `<repo>` is the origin repository name lower-cased with non-alphanumerics
    removed, and prefixed `r` if it starts with a digit. It is recorded in
    `<aire.basePackage>`.
*   **Byte-identical scaffold.** The once-per-repo templates contain no
    timestamps or per-run values. Two first-time scaffolds on the same AIRE
    version therefore write byte-identical files, and git merges them without
    conflict.

### Known Novus Defects and How the Generator Avoids Them

The do-not-use list in file 16 holds the complete set of six regular
expressions. `novus-tools.cjs scan` enforces it.

| Problem in Novus | Effect | What is generated instead |
|---|---|---|
| `Verify.uiElement(x).isVisible()` checks *enabled* | A hidden but enabled element passes | `actor.wantsTo(NovusHardAssert.verify(actor.is(Waiting.on(x).seconds(10)), is(true)).describedAs(…))`. `Waiting.on(x)` with no state waits for VISIBLE for `seconds(n)`. With `toBe(...)`, `seconds()` is ignored |
| `NovusGuiTestBase.afterMethodSetup` screenshots through `new Actor()`, which has no page, so it throws a NullPointerException | The failure screenshot and report entry are lost, and later tests in the class are skipped | `E2eTestBase` overrides `afterMethodSetup(ITestResult)` with `@AfterMethod(alwaysRun = true)` and screenshots through `this.actor`. `configfailurepolicy="continue"` stays as a backstop |
| `NovusApiTestBase.afterMethodSetup` passes a `null` screenshot path to `attachResult` (found in the Phase 5 check) | A failing API test throws a NullPointerException in `@AfterMethod`: the report entry is lost and the failure is counted twice | `ApiTestBase` overrides `afterMethodSetup` and reports failures with `reportingService.fail(...)` |
| A failed `Verify.page().title()` only logs | A wrong title passes | `NovusHardAssert.verify(actor.usesBrowser().title(), containsString(…))` |
| `NovusSoftAssert` is never asserted automatically | Soft-assertion failures are never reported | `softly` is never used |
| README-only calls: `Launch.app`, `getAppUrl()`, `Type…ifDisplayed()` | They do not exist in Novus, so `test-compile` fails | Not in the catalogue |
| `@MetaData`, `@Description` or `@Outcome` missing | Reporting throws a NullPointerException | All three are always generated |
| `Verify`'s failure branches call `getMessage().substring(1, 150)` | A short assertion message throws `StringIndexOutOfBoundsException`. The test still fails, but with the wrong message | Accepted. The summary's failure text comes from `testng-results.xml` |
| `CodeFillers.is` clashes with Hamcrest `is` | Ambiguous call if both are wildcard-imported | Single static imports only: `org.hamcrest.Matchers.is`, `containsString` and `equalTo`. `CodeFillers` is never imported |

Each generated case starts with `Launch.website(...)`, and signs in itself
when it needs to. So no case depends on another, even though one browser
serves the whole class.

### Regeneration and Hand Edits

*   **Marker.** Each generated method is preceded by
    `// aire:novus <TC-ID> case=<sha256> body=<sha256>`.
*   **Case text.** From the line `### <TC-ID>` up to, but not including, the
    next line starting with `### ` or `## `. It is normalised before hashing:
    *   CRLF and CR become LF;
    *   trailing whitespace is removed from each line;
    *   runs of blank lines become one;
    *   leading and trailing blank lines are removed.
*   **Body text.** Everything between the method's opening `{` and its
    matching `}`, found with a Java-aware scan that skips string literals,
    text blocks, character literals, line comments and block comments. It is
    normalised the same way. Annotations and the marker are not included.
*   **Who computes the hashes.** `novus-tools.cjs hash-case` and `hash-body`,
    never the model.
*   **Outcomes for each selected case:**

    | Situation | Result |
    |---|---|
    | No method with that `testCaseId` | **new**: generate it |
    | Case hash unchanged | **unchanged**: leave the method alone |
    | Case changed, body hash still matches the marker | **regenerated**: regenerate the method |
    | Case changed, body edited by hand | **hand-edit conflict**: do not overwrite; a person merges |

    A method whose case was removed from the plan is reported as
    **orphaned**. It is not deleted.
*   **Rerun with no plan change.** It changes no generated Java and no suite
    file. In the summary, only the per-run parts are rewritten:
    *   the `## Source` run fields (plan ref SHA and run time);
    *   the `State` column;
    *   `## Changes This Run`, which becomes "none".

    One run-log row is appended.

### Summary, Run Log and Audit

*   **`tests/e2e/automation/<TICKET-ID>.md`.** The headings are exactly:
    *   `# Novus Automation — <TICKET-ID> <title>`
    *   `## Source`: story, Tracker ID link, plan ref and SHA, Novus pin,
        AIRE version, local or env, the run time, "Not in scope" plan files,
        and "not Verification Engineer sign-off" for local runs
    *   `## Cases`: a table with the columns `TC`, `Plan file`, `Selected`,
        `State`, `Reason`, `Test method`, `Locator sources`, `Case hash`
    *   `## Novus Gaps`: each missing action and the cases it blocks
    *   `## Changes This Run`: new, regenerated, conflict and orphaned cases,
        or "none"
*   **States and reasons (NA-03).**
    *   Every case in the in-scope plan files has exactly one state:
        `pass`, `fail`, `skip` or `not-automated`.
    *   A `not-automated` case has exactly one reason: `TO CONFIRM`,
        `non-UI/HTTP step`, `unresolved locator`,
        `missing Novus action: <name>`, `auth not automatable` or
        `missing credentials: AUT_<ROLE>_*`.
    *   A `fail` carries the discovery label from Step 10.
*   **`tests/e2e/automation/<TICKET-ID>.runs.md`** is an append-only table
    with these columns:
    *   timestamp (real clock, ISO 8601);
    *   mode;
    *   hosts only (no path, query string, userinfo or token);
    *   plan SHA;
    *   counts per state;
    *   PR, "deferred" or "published";
    *   audit note.

    It never stores an email address.
*   **Audit (D13).** One entry per run, including `--publish` runs, in the
    `common/audit-logging.md` Section 5.3 format, appended to
    `runtime-artifacts/stories/auto-<TICKET-ID>/audit.md`. The fragment
    starts with `# Audit Trail — auto-<TICKET-ID>`. Where it is written
    depends on the cycle:

    | Cycle state | Where the entry is written |
    |---|---|
    | Open, and the main tree is not on the docs branch | Through `.aire-docs/` on the docs branch, as a story writer (`parallel-work-state.md` Sections 2 and 5.5). The fragment and the hook-log file the hook wrote for it (`audit-logging.md` Section 4) are committed and pushed together |
    | Open, and the main tree is on the docs branch (Q1) | In place, in the main tree, left uncommitted. The run tells the developer to commit it with their next change, and the run log says "audit written in place, uncommitted". This is the one write outside `tests/e2e/` that touches the developer's checkout |
    | Archived | Not written. The run log says "audit skipped: cycle archived" |

    If the docs push fails, the run reports it and nothing is rolled back.

### Enforcement (D11)

`check-docs.cjs` learns about the automation worktree. File 22 lists every
change; `check-security.cjs` (file 23) needs none.

*   **A write in `.aire-automation/` is checked with that worktree as the root** — its own branch, its own HEAD, its own documents — so it is never confused with a main-tree path (file 22, as built).
*   **Origin `.aire-automation/`:** the key comes from that worktree's HEAD
    (`auto-<TICKET-ID>`), and only `tests/e2e/**` may be written.
*   **Origin main tree:** `story-*`, `bug-*`, `enhancement-*` and `ve-*` keys
    may not write `tests/e2e/**` (rule 4d). A null key, on the Base Branch or
    an epic branch, may write there only as a person editing by hand. The
    agent's own rules forbid it.
*   **Secret scan:** the existing scan runs on every `tests/e2e/**` write.
    It uses added lines diffed against the origin worktree's HEAD.
*   **Summary headings:** checked after every write. Run logs are excluded
    through `exceptPaths`.

`novus-tools.cjs scan` adds the do-not-use and URL-literal checks before each
commit.

### Automation Worktree

*   **Round.** A branch whose `[AUTOMATION]` PR merged is never reused; the
    next run starts `-r<n+1>` from `origin/<base>` (squash merges and
    delete-on-merge stay safe).
*   **Open.**
    1.  Add `.aire-automation/` to `.git/info/exclude` if it is not there.
    2.  If the branch exists on origin, run
        `git worktree add .aire-automation <branch>` and then
        `git -C .aire-automation pull --ff-only`.
    3.  Otherwise, run
        `git worktree add -b <branch> .aire-automation origin/<base>`.
    4.  A reused worktree is fetched and fast-forwarded too; a diverged
        branch stops the run.
*   **Base merge.**
    *   `git -C .aire-automation merge --no-edit -m "chore(e2e): merge <base> into <branch>" -m "AIRE-Version: [N]" origin/<base>`.
    *   Its commit is the run base, recorded in the summary, the audit entry
        and the PR body.
    *   After the commit and before the push, `origin/<base>` is fetched
        again; when it moved, it is merged and only the compile and scan
        gate reruns.
    *   On a conflict, abort the merge and stop with "base merge conflict in
        <files>; resolve by hand".
*   **Leftover worktree at start.**
    *   If `.aire-automation/` exists on the same branch with a clean
        status, it is reused.
    *   On another branch, or with uncommitted changes, the run stops:
        "leftover automation worktree on <branch>; inspect it, then run
        `git worktree remove .aire-automation` (`--force` discards it)".
*   **On a stop after Step 5:** the worktree and its uncommitted files are
    kept for inspection, and the path is reported.
*   **Finish:** `git worktree remove .aire-automation`.

### Branch and PR (D5)

*   **Branch.** `automation/<TICKET-ID>-<title-kebab>`.
    *   `<title-kebab>` is the plan folder's title part, lower-case and
        hyphenated.
    *   The whole name is cut at 60 characters, on a hyphen boundary.
    *   The branch is pushed on every run.
*   **Merge check.** It uses RH-1 to find the item's PRs by source-branch
    prefix:
    *   story: `story/<N.M>-` or `story/<TICKET-ID>-<N.M>-`;
    *   bug: `bug/<TICKET-ID>-`, including `-r2` and later;
    *   enhancement: `enhancement/<TICKET-ID>-`.

    An `epic-bugfix` bug uses its story prefix. The check passes when at
    least one of those PRs has merged into the Base Branch and none is still
    open. A PR merged into another branch does not count, and the report says
    so.
*   **The `[AUTOMATION]` PR.** RH-3:
    *   title: `[AUTOMATION][<TICKET-ID>] Novus tests — <title>`;
    *   target: the Base Branch;
    *   labels: `ai-generated` and `aire-anx-v[N]`;
    *   body: case counts per state and the summary path, read from
        `origin/<branch>:tests/e2e/automation/<TICKET-ID>.md`, plus the story
        PR it follows and `AIRE Framework: v[N]`;
    *   RH-12 links the work item.

    An already-open PR is updated by the push, and RH-4 appends one line to
    its body.
*   **Deferred.** The run ends with "PR deferred — run
    `/novus-automate <TICKET-ID> --publish` after the story merges".
*   **`--publish`.**
    *   It runs Steps 0 and 1, the enablement and repo-host checks, and
        Step 12's merge check and PR.
    *   If `origin/<branch>` does not exist, it stops with "nothing to
        publish".
    *   It writes an audit entry (above) but no run-log row, because it
        makes no commit.

### Novus Pin (D4)

*   **The pin.** File 16 pins Novus commit
    `dc3b31dc42943e516a5a01015d00909578bcc5da` (2024-11-01) from
    `https://github.com/3pillarlabs/Novus.git`, as version `1.0.0-aire-dc3b31d`.
*   **Install procedure**, run when that version is missing from the local
    Maven repository (found with
    `mvn help:evaluate -Dexpression=settings.localRepository -q -DforceStdout`):
    1.  `git -C $NOVUS_HOME fetch origin`.
    2.  `git -C $NOVUS_HOME worktree add <temp> <sha>`.
    3.  `mvn -q -f <temp>/pom.xml versions:set -DnewVersion=1.0.0-aire-<sha7> -DgenerateBackupPoms=false`.
    4.  `mvn -q -f <temp>/pom.xml install -DskipTests -pl novus-core,novus-core-ui,novus-core-api -am`.
    5.  `git -C $NOVUS_HOME worktree remove --force <temp>`. `--force` is
        needed because step 3 modified tracked poms.
    6.  `git -C $NOVUS_HOME worktree prune`.
*   **Effect.** Several pins coexist. A mismatch shows up as an ordinary
    missing-dependency error in any build.
*   **Moving the pin.**
    *   An AIRE release moves the pin in file 16.
    *   On each project's next run, Step 6 raises the pom pin and Step 9
        re-compiles every story.
    *   A failure in another story's classes stops that run and names the
        stories to rerun.

## Alternatives Considered

Each alternative was put to the author as an option in a single-choice
decision. The reasons below give the trade-off that decided each one.

### Alternative A: Generate automation inside `ve-implement` (scope)

*   **Pros**: There is no new skill.
*   **Cons**:
    *   `implementation/test-plan.md` forbids scripts and local instances.
    *   Plans are written before code exists, so there is nothing to find
        locators on.
    *   Mixing the two would blur Verification Engineer sign-off.
*   **Reason for Rejection**: The two stages run at different times against
    different inputs (prose before code, a live page after deploy), so one
    skill cannot serve both.

### Alternative B: Syntax reference kept in the Novus repo (D1)

*   **Pros**: The reference would be versioned with the code, and owned by
    the people who change Novus.
*   **Cons**:
    *   It needs a Novus repo change.
    *   Every run depends on reading that repo at the right commit.
    *   AIRE releases could no longer ship a tested reference together with
        its templates and do-not-use patterns.
*   **Reason for Rejection**: The reference, templates and scan patterns are
    tested together by file 18 at one pin. Splitting them across two repos
    loses that single tested unit. The cost is an AIRE release per Novus pin
    move.

### Alternative C: A Novus MCP server (D1)

*   **Pros**: Central versioning, and tools other than AIRE could use it.
*   **Cons**: AIRE cannot ship MCP configuration. It means a hosted service
    to own and secure, and version skew between the server and each project's
    pin.
*   **Reason for Rejection**: It adds a service and an install step per
    developer for one consumer.

### Alternative D: Locators from application source (D2)

*   **Pros**: No browser tooling. Repeatable, and AIRE code already carries
    `data-testid`.
*   **Cons**:
    *   It fails when the UI lives in another repo or uses third-party
        widgets.
    *   The deployed build can differ from the source that was read.
*   **Reason for Rejection**: Only the live page proves that a selector exists
    on the deployment being tested.

### Alternative E: Source first, then the live page for gaps (D2)

*   **Pros**: Higher locator coverage than D2 alone.
*   **Cons**: Two mechanisms, and it quietly falls back to source-only when
    the MCP is missing.
*   **Reason for Rejection**: One mechanism, with unresolved elements reported.

### Alternative F: A team module in the shared Novus repo (D3)

*   **Pros**: It matches Novus's layout and builds without publishing.
*   **Cons**: Every run becomes a cross-repo change, and many teams compete in
    one repo.
*   **Reason for Rejection**: Tests versioned and reviewed with the product
    keep AIRE single-repo.

### Alternative G: A separate test repo per team (D3)

*   **Pros**: Each team owns its suite and CI.
*   **Cons**: It needs a Novus registry that does not exist, and it is still
    cross-repo.
*   **Reason for Rejection**: The same reasons as F, plus the missing
    registry.

### Alternative H: Publish Novus to Azure Artifacts (D4)

*   **Pros**: Reproducible everywhere, with standard versioning.
*   **Cons**: A Novus pipeline change, an owned feed, credentials on CI
    agents, and nothing works until the feed exists.
*   **Reason for Rejection**: The commit-derived local version gives the same
    side-by-side pins with no infrastructure. H remains the upgrade path.

### Alternative I: Novus as a git submodule (D4)

*   **Pros**: The exact commit is recorded, and no registry is needed.
*   **Cons**: Every app repo carries Novus and its build. Submodule clone
    mistakes are common.
*   **Reason for Rejection**: The local install keeps app repos free of Novus
    source.

### Alternative J: Commit to the story branch in local mode (D5)

*   **Pros**: Code and tests are reviewed together.
*   **Cons**: Two writers on one branch, and `dev-implement`'s gates would need
    to accept `tests/e2e/`.
*   **Reason for Rejection**: A separate branch keeps the skill out of
    `dev-implement`'s way.

### Alternative K: The skill commits nothing (D5)

*   **Pros**: The least process.
*   **Cons**: No traceability. It relies on people remembering to commit.
*   **Reason for Rejection**: Traceability is a goal.

### Alternative L: Generate project-level custom actions for gaps (D6)

*   **Pros**: Much higher coverage for hover, upload and tabs.
*   **Cons**: Agent-written raw Playwright differs in every repo and is not
    core Novus.
*   **Reason for Rejection**: Every generated line stays reviewable against
    one catalogue, and gaps become a Novus backlog.

### Alternative M: A fixed, vetted set of extra actions in the reference (D6)

*   **Pros**: One reviewed version per action, which answers L's divergence
    problem.
*   **Cons**: AIRE would maintain Java action code that must compile against
    every pin. Choosing which actions to include needs data the project does
    not have yet.
*   **Reason for Rejection**: Deferred until the pilot's gap data shows which
    actions matter (see the success metric). It is not rejected on principle.

### Alternative N: Automatic trigger from an ADO hook or pipeline (scope)

*   **Pros**: It runs with no person present.
*   **Cons**: It needs an always-on headless job with a browser MCP, Novus and
    credentials. No one is present to sign in, and it cannot serve local
    environments.
*   **Reason for Rejection**: Sign-in and local environments need a person in
    version 1. Listed under Future Improvements.

### Alternative O: Raise the `[AUTOMATION]` PR at once, with a merge-order note (D5)

*   **Pros**: Nothing is forgotten, and no merge check is needed.
*   **Cons**: Order depends on reviewers reading a note.
*   **Reason for Rejection**: A merged-too-early PR puts tests for a feature
    that is not deployed on the Base Branch. The cheap `--publish` removes the
    re-run cost that motivated this option.

### Alternative P: Raise the `[AUTOMATION]` PR at once as a draft (D5)

*   **Pros**: Visible straight away, and draft status blocks merging.
*   **Cons**: It needs a new repo-host operation to mark a draft ready, still
    needs `--publish`, and adds queue noise.
*   **Reason for Rejection**: It keeps all of D5's machinery and adds a
    repo-host operation.

### Alternative Q: The command is the opt-in (D7)

*   **Pros**: No question for anyone, and it works mid-cycle.
*   **Cons**: There is no project-level switch to keep a repo from using
    automation.
*   **Reason for Rejection**: The author wants an explicit, recorded choice per
    project. The Base Branch scaffold rule covers mid-cycle and archived
    cases.

### Alternative R: Advisory board status (D8)

*   **Pros**: It never refuses wrongly.
*   **Cons**: It keeps all the tracker machinery for a value that changes
    nothing.
*   **Reason for Rejection**: If the machinery stays, it should enforce.

### Alternative S: Drop the board gate (D8)

*   **Pros**: The most code removed, and no `az` login needed.
*   **Cons**: No recorded signal that the board said "deployed". A half-deployed
    feature passes the dry-run probe.
*   **Reason for Rejection**: The board status is the only team-recorded
    deploy signal AIRE has.

### Alternative T: Generate only missing cases, regenerate with `--cases` (D9)

*   **Pros**: Far less machinery.
*   **Cons**: Updates are manual, and hand edits are protected only by PR
    review.
*   **Reason for Rejection**: Automatic detection with a hand-edit guard is
    worth a small deterministic tool.

### Alternative U: Shared page classes with plain git conflicts (D10)

*   **Pros**: One place per screen.
*   **Cons**: Real conflicts when stories run in parallel, resolved by
    whoever's PR lands second.
*   **Reason for Rejection**: It breaks AIRE rule R6 (independent work never
    touches the same file).

### Alternative V: Shared page classes with deterministic merging (D10)

*   **Pros**: One place per screen, with most edits merging automatically.
*   **Cons**:
    *   A custom merge scheme.
    *   `merge=union` concatenates two newly added files.
    *   Server-side merges ignore the attribute.
*   **Reason for Rejection**: R6 plus duplication costs less than a custom
    merge scheme.

### Alternative W: A pre-commit scan instead of the hook (D11)

*   **Pros**: Almost no hook risk, and it reuses `check-security.cjs scan`.
*   **Cons**: Checks run only at commit, and enforcement depends on the
    agent's procedure.
*   **Reason for Rejection**: The author wants real-time harness enforcement,
    matching the rest of AIRE.

### Alternative X: The Section 7.3 ref, flagged as unapproved (D12)

*   **Pros**: Never blocked, and consistent with other readers.
*   **Cons**: Tests can encode text that later changes in review.
*   **Reason for Rejection**: Generated tests must trace to reviewed text.

### Alternative Y: An audit exemption, with the run log as the record (D13)

*   **Pros**: One write location, and it works for archived cycles.
*   **Cons**: The first exception to AIRE's "every skill audits" rule. Auditors
    would have to look in a second place.
*   **Reason for Rejection**: It keeps the framework rule intact while a cycle
    is open.

--------------------------------------------------------------------------------

## Risks & Mitigations

| Risk | Failure mode | Mitigation | Residual |
|---|---|---|---|
| Wrong target | The agent writes data on production or staging | Loopback or the Base Branch allow-list only (D14). Allowed hosts are read from `origin/<base>` | A reviewed PR can still list a wrong host. The list is not a security boundary |
| Side effects on shared DEV | Discovery and the run create records during manual testing | Listing a host means accepting this. Created values are suffixed per run | Data clutter on DEV |
| Prompt injection, token leakage | Page text steers the agent. Session tokens reach the transcript | Untrusted-content rules. Evaluate reads attributes only. No cookie or storage reads. Low-privilege account | Depends on the agent following its rules |
| Sign-in | Authenticated cases cannot be generated | Per-story sign-in page and macro. SSO/MFA reported as `auth not automatable` | SSO-only apps get low coverage until stored-session sign-in exists |
| Unstable locators | A UI change breaks tests while the case is unchanged | Discovery labels failures. A rerun with `--url` re-discovers the failing case | A person decides whether it is a product or a test fault |
| Novus defects | Calls that compile but check nothing | Do-not-use scan. Screenshot override. `configfailurepolicy` | New defects need a reference update |
| Hook complexity | The worktree-aware hook misses a code path and enforcement fails silently | File 25 tests the real layout, per origin. The speed limit is kept | A residual risk in the largest file |
| Pin drift | Novus changes and the reference goes stale | File 18 checks the catalogue at the pin. Per-project pinned versions | Each pin move needs an AIRE release |
| Token cost | Large pages with many cases fill the context | One case at a time, snapshots reused per page, measured in the pilot | Unmeasured until the pilot |
| Audit written in place (Q1) | The developer never commits the uncommitted audit entry, and it is lost | The run tells the developer, and the run log records "audit written in place, uncommitted" | Audit gaps for local bug and enhancement runs |
| Pin move breaks other stories | Step 9 cannot fix another story's classes (R6) | The run stops and names the stories to rerun | One rerun per affected story after each pin move |

## Non-Functional Requirements

*   **Security & Privacy**: See Risks & Mitigations.
    *   No credential literal is ever generated.
    *   The hook's secret scan runs on every `tests/e2e/**` write.
    *   Logs record only the URL host.
    *   The operator email appears only in the audit fragment.
*   **Performance & Token Cost**:
    *   Discovery is the costly step: one browser walk per UI case.
    *   No estimate is claimed. The pilot measures tokens and minutes per
        case.
    *   The compile gate allows at most 3 attempts.
    *   Each run makes at most these Maven calls: one install of the pin
        when missing, up to 3 `test-compile` runs, and one `test` run.
*   **Rollout & Rollback**:
    *   The extension is opt-in.
    *   The framework version moves from 1.0 to 1.1 through the normal
        update PR or `aire-annexus update`.
    *   `tests/e2e/` is ordinary team code that keeps working without AIRE.
*   **Compatibility**:
    *   `tests/e2e/` is never part of a root Maven reactor or a Gradle
        `settings` file.
    *   Java 17–21 and Maven are needed only by people who run the skill.

## Open Questions

*   **Where Novus gaps are reported.** Should AIRE also raise or update a work
    item for Novus maintainers, and in which ADO project? Or does the
    summary's gap list stay the only record?
*   **CI for the `[AUTOMATION]` PR.** Should the app repo's CI build and run
    `tests/e2e/`? If so, each CI agent needs `NOVUS_HOME` and the pin install
    step. Who owns that pipeline change?

## Additional Resources

*   [Review record and decisions](../../../goldfish_review_report.md), and the
    stage reports beside it (outside this repo):
    `zoom_out_report.md`, `comprehension_report.md`, `critic_report.md`,
    `intermediate_zoom_out_report.md`, `implementation_readiness_report.md`.
*   [Context check](novus-test-automation.context.md): the starting context
    and assumptions this design began from.
*   [`aire-workflow/implementation/test-plan.md`](../../aire-workflow/implementation/test-plan.md):
    the manual case format.
*   [`aire-workflow/common/branching-strategy.md`](../../aire-workflow/common/branching-strategy.md):
    Section 7, test plans.
*   [`aire-workflow/common/status-model.md`](../../aire-workflow/common/status-model.md):
    statuses.
*   [`aire-workflow/hooks/check-docs.cjs`](../../aire-workflow/hooks/check-docs.cjs):
    the hook being reworked.
*   Novus at the pinned commit: `novus-teamone-tests/` for layout, and
    `novus-core-ui/src/test/java/com/tpg/NovusGuiTestBase.java` for the base
    class lifecycle.

Paths in this document are relative to the AIRE repo root unless they start
with `tests/e2e/` (the consumer repo) or name the Novus repo. Once file 16
exists, it is the normative source for Novus literals. The tables here then
record the design as it was decided.

## Future Improvements

*   Publish Novus to Azure Artifacts with real version numbers (Alternative H).
*   An automatic trigger from an ADO service hook or a post-deploy pipeline,
    with stored-session sign-in for a test account (Alternative N).
*   A vetted set of extra actions once the pilot's gap data exists
    (Alternative M), and the Novus core fixes it implies.
*   Consolidating locators duplicated across per-story page classes.
*   A deploy-version check against the item's merge commit.
*   `getByRole`, `getByLabel` and `getByTestId` helpers in Novus.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

**Path convention.** Paths are relative to the AIRE repo root, with two
exceptions:

*   paths starting with `tests/e2e/` are in a consumer repo;
*   `runtime-artifacts/…` paths marked *(consumer)* are in a consumer repo.

No Novus file changes.

**Phases.** The work runs in six phases. Each phase ends with a check, and
that check must pass before the next phase starts.

### Phase 1 — Framework rule files

#### 1. `aire-workflow/common/directory-structure.md` (Modify)

*   **Type / Scope**: Framework rule file.
*   **Proposed Changes**:
    *   **"The five roots" and the Full layout tree:** `tests/` holds
        `unit/`, `api/` and `e2e/`.
    *   **New placement rule 4d:**
        *   Novus E2E tests live only under `tests/e2e/`, a standalone Maven
            module that is never part of a root build.
        *   Only `/novus-automate` writes there, on an `automation/` branch.
        *   Story, bug, enhancement and `ve` runs never write there.
    *   **Rule 4a:** its "no sibling folders" wording gets an exception that
        points to 4d.
    *   **Rule 4b:** add "including a story-diff path under `tests/e2e/`,
        whose fix is to revert it".
    *   **ARTIFACT OWNERSHIP:**
        *   The `src/**`, `tests/**` row becomes `src/**`, `tests/unit/**`,
            `tests/api/**`.
        *   Add the row `tests/e2e/**` | `automation/<TICKET-ID>-<title>` |
            "each `/novus-automate` run; reaches the Base Branch through the
            `[AUTOMATION]` PR".
    *   **Rule 5:** add an exception for `tests/e2e/automation/*.md`, which
        are records committed with the tests.

#### 2. `aire-workflow/implementation/code-generation.md` (Modify)

*   **Type / Scope**: Step 11b Test Placement, and the gate summary entry
    "Test Placement (Step 11b)".
*   **Proposed Changes**:
    *   The classifier gains one rule: any story-diff path under `tests/e2e/`
        is a violation, with the message "written only by `/novus-automate`
        (directory-structure rule 4d)".
    *   The SH-LOOP-2 fix for that violation is to unstage and revert the
        path. It counts toward the normal 3-attempt cap. Because the fix is
        deterministic, it succeeds on the first attempt.
    *   This rule is needed because today's classifier lets `*Tests.java`,
        page, impl and pom files pass unflagged.

#### 3. `aire-workflow/common/branching-strategy.md` (Modify)

*   **Type / Scope**: Adds a new **Section 8, Automation Branches**.
*   **Proposed Changes**:
    *   The branch name rule: title source and the 60-character cut.
    *   Every command from Proposed Architecture → Automation Worktree:
        open, base merge, leftover handling, kept-on-stop, and finish.
    *   The staged-paths check:
        `git -C .aire-automation diff --name-only --cached | grep -v '^tests/e2e/'`
        must print nothing.
    *   The commit message and trailer.
    *   From Proposed Architecture → Branch and PR: the merge-check
        prefixes, the `epic-bugfix` case, the rules for several PRs and for
        PRs into other targets, the `[AUTOMATION]` PR rules (title, labels, body
        source, RH-12), and the `--publish` path.
    *   Section 7.5 gains one sentence: `archive-epic` never removes
        `tests/e2e/`.

#### 4. `aire-workflow/common/extensions-loading.md` (Modify)

*   **Type / Scope**: Sections 2 and 5.
*   **Proposed Changes**:
    *   **Section 5** adds a Novus Test Automation exception next to UI/UX
        Mockups:
        *   A missing `## Extension Configuration` row means No, unless
            `origin/<base>:tests/e2e/pom.xml` contains `<aire.basePackage>`.
        *   An explicit `No` row always means No.
        *   **Why:** the extension adds one optional skill and imposes no
            constraints on other stages. Its rules apply only inside
            `/novus-automate`.
    *   **Section 2** adds: when the extension is enabled, its rules file is
        loaded by `/novus-automate` only. Every other stage reports its rules
        as N/A in compliance summaries.
    *   **Enabling it later:** add the row
        `Novus Test Automation | Yes | <date> manual` through `.aire-docs/`.
        File 21 gives the procedure.

#### 5. `aire-workflow/common/parallel-work-state.md` (Modify)

*   **Type / Scope**: Sections 2, 2.1 and 3.1.
*   **Proposed Changes**:
    *   **Section 2.1's table:** add the row Story = "Novus automation run",
        Story key = `auto-<TICKET-ID>`, Written by = `/novus-automate`, as a
        story writer.
    *   **Section 3.1:** add `/novus-automate` to the `Workflow:` list.
    *   **Section 5.5:** state that the State Isolation Check applies to
        `auto-*` keys.

#### 6. `aire-workflow/common/audit-logging.md` (Modify)

*   **Type / Scope**: Adds a new **Section 5.3**.
*   **Proposed Changes**:
    *   Add the `/novus-automate` entry template: every Section 5 base field
        (including `**AI Response**`), plus:
        *   `**Story**: "auto-<TICKET-ID>"`
        *   Mode
        *   Hosts
        *   Plan ref and SHA
        *   Counts per state
        *   Automation branch
        *   PR / deferred / published
    *   The fragment header is `# Audit Trail — auto-<TICKET-ID>`.
    *   The three placement cases from Proposed Architecture → Summary, Run
        Log and Audit: docs branch, in place uncommitted, or skipped.

#### 7. `aire-workflow/common/tracker-sync.md` (Modify)

*   **Type / Scope**: Section 11, Branch Naming.
*   **Proposed Changes**: Add the `automation/` family and its 60-character
    cut, pointing to `branching-strategy.md` Section 8.

#### 8. `aire-workflow/common/terminology.md` (Modify)

*   **Type / Scope**: Glossary.
*   **Proposed Changes**:
    *   Add these terms: Automation Branch, Automation Worktree, `[AUTOMATION]` PR,
        Automation Summary, Run Log, Local mode / Env mode, Novus pin,
        Allowed Hosts.
    *   Under "ve TRACK", add: `/novus-automate` is optional tooling that
        consumes approved plans. It is not a sign-off stage.

#### 9. `aire-workflow/common/development-handoff.md` (Modify)

*   **Type / Scope**: The STOP CHECKPOINT handoff template.
*   **Proposed Changes**:
    *   Add one line at the end of the DEV block and one at the end of the
        Verification Engineer block: "To automate a story's manual cases in
        Novus, run `/novus-automate <story> --url <local or allowed URL>`."
    *   Both lines appear only when the extension is enabled.

#### 10. `aire-workflow/workflows/bug-fix.md` (Modify)

*   **Type / Scope**: Step 9, the Verification Engineer handoff.
*   **Proposed Changes**: Add the same conditional line as file 9 at the end
    of the handoff message.

#### 11. `aire-workflow/workflows/enhancement-implement.md` (Modify)

*   **Type / Scope**: "Verification Engineer HANDOFF BREAK".
*   **Proposed Changes**: Add the same conditional line as file 9 at the end
    of the handoff message.

#### 12. `aire-workflow/implementation/test-plan.md` (Modify)

*   **Type / Scope**: Critical Rules, "Manual test steps only".
*   **Proposed Changes**: Add one sentence: automated Novus tests are a
    separate, optional stage (`/novus-automate`) that reads approved plans and
    never edits them.

#### 13. `CLAUDE.md` (Modify; line 498 only in this phase)

*   **Type / Scope**: The "Directory Structure" `tests/` line.
*   **Proposed Changes**:
    *   Replace "`unit/` and `api/` only, each mirroring `src/`" with
        "`unit/`, `api/` (each mirroring `src/`); `e2e/` only via
        `/novus-automate`".
    *   This adds about 30 characters. On 2026-11-24 the file held 34,839
        bytes, which is at most 34,839 characters, so it stays under the
        35,000-character limit.

**Phase 1 check**: `node --test framework-tests/check-docs.test.js` still
passes, since the hook has not changed yet. A read-through confirms that
every new rule cites the right section.

### Phase 2 — Extension, reference, tools, fixture and tests

#### 14. `aire-workflow/extensions/testing/novus-automation/novus-automation.opt-in.md` (Create)

*   **Type / Scope**: Opt-in file.
*   **Proposed Changes**: Same structure as
    `property-based-testing.opt-in.md`:
    *   `**Extension**: Novus Test Automation`;
    *   `## Opt-In Prompt` with one question: "Should AIRE generate Novus
        automated tests from approved manual test plans when you run
        `/novus-automate`?";
    *   options A) Yes (each person who runs it needs `NOVUS_HOME`, Java
        17–21, Maven and a browser MCP), B) No, X) Other, then `[Answer]:`.

#### 15. `aire-workflow/extensions/testing/novus-automation/novus-automation.md` (Create)

*   **Type / Scope**: Rules file, loaded only by `/novus-automate` after its
    enablement check.
*   **Proposed Changes**: Rules NA-01 to NA-18, each with `**Rule**:` and
    `**Verification**:`, in the PBT extension's format:
    *   **NA-01 Enablement**: the enablement conditions in file 4. The agent
        evaluates them itself before loading this file.
    *   **NA-02 Hosts and readiness**:
        *   both hosts must be loopback or allowed;
        *   the `probe` check;
        *   the allowed statuses;
        *   the mode rules.
    *   **NA-03 Scope, states and reasons**:
        *   The in-scope plan files are `e2e-test-steps.md`,
            `api-test-steps.md`, `integration-test-steps.md` and
            `security-test-steps.md`.
        *   An integration or security case is selected only if every step
            is a browser action or an HTTP call.
        *   A case containing the text `TO CONFIRM` is not selected.
        *   A `TO CONFIRM` marker only in the System Under Test block
            excludes no case, and is noted in `## Source`.
        *   It lists the exact states and reasons from Proposed Architecture
            → Summary, Run Log and Audit.
    *   **NA-04 Black-box**: no application source is read, because each
        selector must be proven on the deployment under test.
    *   **NA-05 Locators**: the selector order, the evaluate expressions,
        escaping, sign-in handling and the untrusted-content rules.
    *   **NA-06 Structure and naming**:
        *   per-story packages;
        *   class and method names;
        *   how `<Screen>` is derived;
        *   the role rule, word for word from the Mapping table.
    *   **NA-07 Allowed constructs**:
        *   Novus classes and methods only from file 16's catalogue;
        *   non-Novus imports only from file 16's import allow-list;
        *   the do-not-use replacements;
        *   a missing Novus action means not selected.
    *   **NA-08 URL and credentials**:
        *   the properties and environment variables;
        *   `scan` must report no URL literal (file 17 defines the check);
        *   a credentials check before the run.
    *   **NA-09 Regeneration**: the marker, the hash inputs, the outcomes
        and the rerun rule.
    *   **NA-10 Summary and run log**: the exact headings and columns.
    *   **NA-11 Worktree, branch, PR and publish**: points to
        `branching-strategy.md` Section 8.
    *   **NA-12 Run and fixes**:
        *   one run, with `configfailurepolicy="continue"`;
        *   failures labelled from discovery;
        *   no retries until a test passes;
        *   fixes only inside `t<TICKET-ID>/**`.
    *   **NA-13 Audit**: the three placement cases (file 6).
    *   **NA-14 Repeatable data**: per-run suffixes for values a case
        creates.
    *   **NA-15 Preflight**: every prerequisite in one report before
        anything else; per failing item "A) Install it for me" or "B) I'll
        do it myself"; installs only from the reference's section 1.2;
        never a secret, sign-in, `sudo` or allowed-host change.
    *   **NA-16 Case fields**: every field of the manual case has one
        effect. Every Expected-result bullet and extra Pass/Fail condition
        gets a check (or the case is `unverifiable expected result`);
        observable Preconditions are checked read-only in discovery and at
        the start of the test; a Cleanup made of catalogued actions runs
        after the checks, on this case's own values only; Priority becomes a
        TestNG group; a Performance, Accessibility or Contract Type is out of
        scope.
    *   **NA-17 [AUTOMATION] PR rework**: `--fix-pr` fixes a rejected, open
        `[AUTOMATION]` PR on its own branch: every comment classed (fix, plan
        change, decline, defer, answer, hand-edited) and answered; fixes only
        inside the story's files, re-stamped; one run; no board gate.
    *   **NA-18 Failure triage and defect hand-off**: product failures
        offered as defect candidates (numbers, All, Later); each selected
        case drafted with every `/raise-defect` field and a `Novus ref:` line;
        evidence kept outside the worktree; the person raises them in a new
        window; `--check-defects` finds each bug by its reference among the
        story's links and records the result; ends with "automate another
        story?". Never creates a work item or closes an AIRE cycle.
    *   An `## Enforcement Integration` table maps each rule to agent steps.

#### 16. `aire-workflow/extensions/testing/novus-automation/novus-syntax-reference.md` (Create)

*   **Type / Scope**: The normative Novus syntax source (D1).
*   **Proposed Changes**:
    *   **Pin header:**
        *   commit `dc3b31dc42943e516a5a01015d00909578bcc5da` and the repo
            URL;
        *   the date it was verified;
        *   version `1.0.0-aire-dc3b31d`;
        *   Java 17–21, Spring Boot 3.2.2 (Lombok 1.18.30), TestNG 7.10.1,
            Playwright 1.46.0;
        *   the browser MCP: `@playwright/mcp` at the exact version that is
            current when this file is written, recorded with
            `claude mcp add playwright -- npx @playwright/mcp@<version>`.
    *   **Novus API catalogue:** one table per class, with exact signatures
        from the pinned source:
        *   actions: `Open`, `Launch`, `Close`, `Click`, `DoubleClick`,
            `Enter`, `Type`, `Clear`, `Select`, `CheckBox`, `Keyboard`,
            `Alert`, `BrowserRefresh`, `Take`, `Perform`;
        *   waits, reads and checks: `Waiting` (including the
            `seconds`/`within` rule), `Retrieve`, `Verify`, `NovusHardAssert`;
        *   framework types: `Performable`, `Actor`, `LocateBy`,
            `NovusGuiTestBase` (with `step`, `actor`, `pageOptions` and
            `afterMethodSetup`), `NovusApiTestBase`, `BaseUrlService`;
        *   API classes: `Get`, `Post`, `Put`, `Delete` and the `ApiCore`
            builders and checks;
        *   annotations: `@MetaData`, `@Description`, `@Outcome`.
    *   **Import allow-list for non-Novus code:**
        *   TestNG: `org.testng.annotations.Test`, `BeforeClass`,
            `AfterMethod` and `org.testng.ITestResult`;
        *   Spring: `org.springframework.test.context.ActiveProfiles`,
            `org.springframework.beans.factory.annotation.Autowired` and
            `Value`, `org.springframework.stereotype.Service`;
        *   Playwright: `com.microsoft.playwright.options.WaitForSelectorState`;
        *   Java: `java.nio.file.Paths`;
        *   Hamcrest, as single static imports only:
            `org.hamcrest.Matchers.is`, `containsString` and `equalTo`.
    *   **Mandatory rules:**
        *   `.log(...)` after every `Perform.actions(...)`;
        *   all three annotations on every test;
        *   `actor` is assigned before `Open.browser()`, and `Open.browser()`
            runs before `Launch.website(...)`;
        *   step text is passed unchanged.
    *   **Do-not-use table:** the six entries, each with its replacement.
        This is the complete set of regular expressions:
        *   `Verify\.uiElement\([^;]*\)\.isVisible\(\)`
        *   `\bsoftly\b`
        *   `Verify\.page\(\)\.title\(\)`
        *   `Launch\.app\(`
        *   `getAppUrl\(`
        *   `Type\.text\([^;]*\)\.ifDisplayed`

        The table also covers the missing-annotation rule (checked by
        file 17) and the `CodeFillers` import ban.
    *   **Selector forms:** the Locator Discovery table.
    *   **Once-per-repo templates**, exact, with no per-run values:
        *   `tests/e2e/pom.xml` (properties `aire.novusPin` and
            `aire.basePackage`; dependencies; surefire);
        *   `.gitignore`;
        *   `UrlService.java` and `AppUser.java`;
        *   `E2eTestBase.java`, with `@ActiveProfiles({"web","test"})` and
            the `afterMethodSetup` override;
        *   `ApiTestBase.java`;
        *   `application-test.properties`, with every key from URL and
            Configuration;
        *   `application-local.properties`, with headed `browser.*`
            overrides only.
    *   **Per-story templates:** `suites/<TICKET-ID>.xml`, the summary
        skeleton and the run-log skeleton.
    *   **Worked examples:** one E2E case and one API case, then the complete
        generated classes, fenced as `java novus-example`.
    *   **Upgrade procedure:**
        1.  Move the pin.
        2.  Re-check the catalogue.
        3.  Run file 18.
        4.  Bump the AIRE version.

#### 17. `aire-workflow/extensions/testing/novus-automation/novus-tools.cjs` (Create)

*   **Type / Scope**: A Node helper with no dependencies, shipped with the
    extension. Every command prints JSON.
*   **Proposed Changes**: The commands:
    *   `probe <url>`: HTTP GET with a 15-second timeout. It follows
        redirects and reports TLS errors. It exits 0 when the status is
        below 500.
    *   `hash-case <plan-file> <TC-ID>`: the Regeneration rules.
    *   `hash-body <java-file> <method-name>`: uses the Java-aware brace scan
        that skips strings, text blocks, character literals and comments.
    *   `scan <dir>`: runs three checks.
        *   **Do-not-use.** The regexes are parsed from file 16's table and
            run over `*.java`.
        *   **Missing annotations.** Every `@Test` method must have
            `@MetaData`, `@Description` and `@Outcome`.
        *   **URL literals,** over `*.java` and `*.properties`:
            *   `https?://` anywhere;
            *   IPv4 literals;
            *   quoted strings matching
                `^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(/.*)?$` whose last label
                is in a fixed list of top-level domains: `com`, `net`, `org`,
                `io`, `dev`, `app`, `cloud`, `ai`, `co`, `local`, `internal`,
                `test`, and any two-letter country code.

            Exempt: `package` and `import` lines, the `aut.allowedHosts=`
            line, and string literals that contain `@`.
    *   `url-scan <dir>`: the URL-literal check on its own.
    *   **Exit codes:** `scan` and `url-scan` exit 1 when they find
        anything.

#### 18. `framework-tests/check-novus-reference.test.js` (Create)

*   **Type / Scope**: `node:test` suite. Not distributed.
*   **Proposed Changes**:
    *   **When it runs:** it requires `NOVUS_HOME`, and fails, not skips,
        when that variable is unset. CI may exclude the file, but the
        Phase 2 check cannot.
    *   **What it checks:**
        1.  The pin commit exists in `NOVUS_HOME`.
        2.  A generated probe class that references every catalogue row and
            every allow-listed import compiles against `1.0.0-aire-<sha7>`.
        3.  The templates plus the worked examples compile.
        4.  A Spring-context smoke test runs `mvn test`, with
            `-Daut.baseUrl=data:text/html,ok`, on a scaffold that holds one
            GUI test against a `data:text/html,…` page and one API test
            against a local Node stub. Both must pass.
        5.  `scan` reports nothing on the worked examples, and flags each
            do-not-use example.

#### 19. `framework-tests/novus-tools.test.js` (Create)

*   **Type / Scope**: `node:test` suite.
*   **Proposed Changes**: Test cases for:
    *   hash stability across CRLF and LF, trailing spaces and runs of blank
        lines;
    *   case boundaries at `###` and `##`;
    *   body extraction with nested braces, and with braces inside strings,
        text blocks, character literals and comments;
    *   scan positives and negatives for each regex, each URL form, each
        exemption and each missing annotation;
    *   `probe` against a local server returning 200, 401, 503 and a timeout.

#### 20. `framework-tests/fixtures/novus-acceptance/` (Create)

*   **Type / Scope**: The acceptance fixture. Not distributed.
*   **Proposed Changes**:
    *   **`app/server.js`:** a Node static server and API with no
        dependencies. It provides:
        *   a sign-in page;
        *   a form page using `data-testid`;
        *   an upload page;
        *   `GET/POST /api/items`, which require
            `Authorization: Bearer <token>`.
    *   **`plan/`:** an approved plan folder with 3 E2E cases and 2 API
        cases:
        *   E2E 1 is the form, with one Expected result deliberately wrong so
            the test fails;
        *   E2E 2 needs an upload;
        *   E2E 3 contains `TO CONFIRM`;
        *   both API cases use the "admin user" account.
    *   **`README.md`:** the setup steps:
        1.  Create a scratch Azure DevOps project and a scratch GitHub repo
            owned by the AIRE maintainers.
        2.  `aire-annexus init`.
        3.  A minimal epic cycle with one story, answering Yes to the opt-in.
        4.  Merge the plan through a `[TEST]` PR.
        5.  Start `node app/server.js`.

#### 21. `AIRE-Annexus-Runbook.md` (Modify)

*   **Type / Scope**: Operator runbook.
*   **Proposed Changes**: Procedures:
    *   first-time machine setup: `NOVUS_HOME`, Java 17–21, Maven, the MCP
        install, `az login`;
    *   enabling the extension after Requirements Analysis (file 4);
    *   adding an allowed host through a PR;
    *   moving the Novus pin;
    *   troubleshooting:
        *   pin install failure;
        *   no MCP;
        *   host refused;
        *   status refused;
        *   "feature likely not deployed";
        *   missing credentials;
        *   compile gate failing 3 times, or a failure outside the story;
        *   leftover worktree;
        *   base-merge conflict;
        *   deferred PR and `--publish`;
        *   hand-edit conflicts;
        *   audit written in place;
        *   failed docs push.

**Phase 2 check**: `node --test framework-tests/novus-tools.test.js` passes,
and `node --test framework-tests/check-novus-reference.test.js` passes with
`NOVUS_HOME` set. A skipped or failed reference test fails Phase 2.

### Phase 3 — Hook

#### 22. `aire-workflow/hooks/check-docs.cjs` (Modify)

*   **Type / Scope**: The write-gating hook.
*   **As built (Phase 3, 2026-11-24).** The origin-threading approach first
    planned here is replaced by a narrower one. The approach meets the same
    contract, with less change to the main-tree path logic that every other
    AIRE workflow depends on.
    *   **The automation worktree is its own root.** `AUTOMATION_WORKTREE =
        '.aire-automation'` is added to `SKIP_DIRS` but deliberately **not** to
        `SIDE_WORKTREES`. If it were a side worktree, `logical()` would strip
        its prefix, and `.aire-automation/tests/e2e/X` and a main-tree
        `tests/e2e/X` would become the same path.
    *   **How automation writes are checked.** `hookMain` first calls
        `automationRootOf(file)`. For a file inside the worktree, it hands the
        event to `automationHook()`, which checks the write with the worktree
        itself as the root:
        *   the key comes from the worktree's own branch;
        *   added lines come from the worktree's own HEAD;
        *   the documents checked are the worktree's own.

        `physical()`, `logical()`, `findRoot()` and `isAireWorkspace()` are
        unchanged.
    *   **Branch key.** `storyKeyForBranch` maps `automation/<TICKET-ID>-…`
        to `auto-<TICKET-ID>`. `KEY_RX` adds `auto`, and `STORY_PATH_RX`
        follows it.
    *   **PreToolUse denials:**
        *   a write in `.aire-automation/` when its branch is not
            `automation/…`;
        *   a write in `.aire-automation/` outside `tests/e2e/**`;
        *   a main-tree write to `tests/e2e/**` from a `story-*`, `bug-*`,
            `enhancement-*` or `ve-*` key, with a message that cites rule 4d.
            A null key may write there.
    *   **Secret scan.** The existing secret scan runs on every automation
        write.
    *   **PostToolUse.** It checks the summary headings and runs the security
        review.
    *   **Stop.** `automationStop()` checks an open `.aire-automation/`
        against its own HEAD, whether or not the main tree is an AIRE
        workspace. It flags any change outside `tests/e2e/`. Its reason is
        merged with the main-tree Stop reason.
    *   **Listing.** `LIST_ROOTS` adds `tests/e2e/automation`.
        `resolveFiles()` now honours a doc's `exceptPaths`; before, only
        `docsForPath` applied it.
    *   **Hook log.** Automation runs log to
        `<common git dir>/aire-hooks-log/<key>.md`. The common git dir is read
        from the `gitdir:` line of `.aire-automation/.git`, without spawning
        git. The log is untracked and survives `git worktree remove`.
        `logHookError` logs there too.
    *   **Audit fragment.** No new rule: a write through `.aire-docs/` to
        `runtime-artifacts/stories/auto-<ID>/audit.md` is checked like any
        story fragment.
    *   **Speed.** The 300 ms timing test still passes.

#### 23. `aire-workflow/hooks/check-security.cjs` (No change)

*   **Type / Scope**: The secret and security scanner that `check-docs.cjs`
    calls.
*   **As built:** no change. `addedSinceHead(root, git)`, `review()` and
    `isNewIn()` work relative to the root they are given. File 22 passes the
    automation worktree as the root, so its diffs are already against that
    worktree's own HEAD, and no two origins share a key map. `NOT_SCANNED`
    is unchanged, so `tests/e2e/**` is still scanned.

#### 24. `aire-workflow/hooks/doc-checks.json` (Modify)

*   **Type / Scope**: Hook manifest.
*   **Proposed Changes**:
    *   Add stage `{ "id": "automation" }` after `"post-merge"`.
    *   Add condition `"autoKey": { "storyKey": "^auto-" }`.
    *   Add the doc `"novus-automation-summary"`:
        *   `"title": "Novus automation summary"`
        *   `"path": "tests/e2e/automation/*.md"`
        *   `"exceptPaths": ["tests/e2e/automation/*.runs.md"]`
        *   `"stage": "automation"`
        *   `"scope": "story"`
        *   `"when": "autoKey"`
        *   required headings: the five NA-10 headings
        *   `"source": "extensions/testing/novus-automation/novus-automation.md NA-10"`
    *   `activeKey` stays `^(story|bug|enhancement)-`.
    *   Because `KEY_RX` now includes `auto`, the existing `story-audit`
        entry also applies to `auto-*` fragments. The fragment format in
        file 6 satisfies it.

#### 25. `framework-tests/check-docs.test.js` (Modify)

*   **Type / Scope**: Hook tests.
*   **Proposed Changes**: New cases, all run with the main tree on
    `story/1.1-…` and `.aire-automation/` on `automation/4821-…`:
    *   **Origin `automation`:**
        *   a write to `.aire-automation/tests/e2e/…java` is allowed;
        *   a write to `.aire-automation/src/app.ts` is denied;
        *   a secret literal in a `.aire-automation/tests/e2e/` file is
            denied;
        *   the hook log lands in the common git dir and survives
            `git worktree remove`.
    *   **Origin `main`:**
        *   a main-tree write to `tests/e2e/x.java` is denied for each of
            `story-*`, `bug-*`, `enhancement-*` and `ve-*`;
        *   it is allowed for a null key (main tree on the Base Branch).
    *   **Summary documents:**
        *   a summary missing a heading gets PostToolUse feedback;
        *   a `*.runs.md` file gets none (`exceptPaths`).
    *   **Stop:**
        *   added lines in `.aire-automation` are diffed against that
            worktree's HEAD;
        *   `changedFiles` reports `.aire-automation` entries with their
            origin.
    *   **Audit fragment:** a write to
        `.aire-docs/runtime-artifacts/stories/auto-4821/audit.md` is allowed,
        and must carry the `# Audit Trail — auto-4821` header.
    *   **Timing:** the existing 300 ms test still passes.

**Phase 3 check**: `node aire-workflow/hooks/check-docs.cjs selftest` passes,
and so does
`node --test framework-tests/check-docs.test.js framework-tests/check-security.test.js`.

### Phase 4 — Skill and agent

#### 26. `.claude/skills/novus-automate/SKILL.md` (Create)

*   **Type / Scope**: Claude Code skill.
*   **Proposed Changes**:
    *   **Frontmatter:**
        *   `name: novus-automate`;
        *   a `description` stating that it is opt-in, uses approved plans,
            needs a loopback or allowed URL, and writes only `tests/e2e/`
            plus one audit fragment;
        *   `when_to_use` trigger phrases, including `--publish`;
        *   `allowed-tools: Read Grep Glob Bash Write Edit`.
    *   Browser MCP tools are discovered at run time, so their calls raise
        permission prompts. That is accepted and documented in file 28.
    *   **Body:** one line, matching the agent-backed skills (`archive-epic`,
        `ve-implement`, `stitch-delta`): load
        `aire-workflow/agents/novus-automate-agent.md` and follow it exactly.

#### 27. `aire-workflow/agents/novus-automate-agent.md` (Create)

*   **Type / Scope**: Agent procedure, run inline.
*   **Proposed Changes**:
    *   Steps 0–13 exactly as in Proposed Architecture → Flow, with the
        `--publish` path from Branch and PR.
    *   Each step points to file 15 for rules and file 16 for every Novus
        construct, and calls `novus-tools.cjs` for probing, hashing and
        scans.
    *   **Critical rules:**
        *   never read application source;
        *   write only `tests/e2e/` and the audit fragment;
        *   never touch `test-plans/`, the Story Tracker or board status;
        *   never retry a test until it passes;
        *   never fix files outside `t<TICKET-ID>/**`;
        *   never write URL or credential literals;
        *   follow the untrusted-content rules;
        *   never use a Novus construct or import missing from file 16.

**Phase 4 check**: run Steps 0–6 against the file 20 fixture, in a throwaway
clone of the scratch repo. Writes are allowed there. Pass means all of:

*   the preconditions and host checks give the expected results;
*   the plan is read from the merged ref;
*   cases are selected with the expected reasons;
*   `.aire-automation/` opens on the right branch;
*   the scaffold files match file 16's templates byte for byte.

### Phase 5 — Documentation

#### 28. `README.md` (Modify)

*   **Type / Scope**: User documentation.
*   **Proposed Changes**: Add a "Novus Test Automation (optional extension)"
    section covering:
    *   what it does and does not do;
    *   prerequisites;
    *   enabling it;
    *   allowed hosts;
    *   the command and its flags, including `--publish`;
    *   both modes;
    *   outputs;
    *   running the tests by hand
        (`mvn -f tests/e2e/pom.xml test -Dsurefire.suiteXmlFiles=suites/<TICKET-ID>.xml -Daut.baseUrl=…`);
    *   reading the summary;
    *   the permission prompts.

#### 29. `aire-workflow/common/process-overview.md`, `aire-workflow/aire-workflow-diagram.md`, `high-level-workflow-diagram.md` (Modify)

*   **Type / Scope**: Mermaid diagrams, governed by
    `common/content-validation.md`.
*   **Proposed Changes**:
    *   Add an optional "Novus automation (`/novus-automate`)" node after the
        test plans, on the Verification Engineer side.
    *   **`process-overview.md`:** use its existing optional-stage style
        (`stroke-dasharray: 5 5`, as on lines 106–108).
    *   **The other two files** have no optional-stage convention, so this
        introduces one: a `-.->` edge into the node, and the label suffix
        "(optional)".

**Phase 5 check**: every Mermaid block validates under
`content-validation.md`, and the README commands run as written.

### Phase 6 — Version bump and distribution

#### 30. `CLAUDE.md` (Modify)

*   **Type / Scope**: The canonical version line.
*   **Proposed Changes**: Change `**AIRE Framework Version: 1.0**` to
    `**AIRE Framework Version: 1.1**`. The length is unchanged.

#### 31. `packages/aire-annexus/package.json` and `packages/aire-annexus/package-lock.json` (Modify)

*   **Type / Scope**: CLI package version.
*   **Proposed Changes**:
    *   `1.0.0` becomes `1.1.0`, in package.json and in both places in the
        lock file.
    *   This is required because the existing
        `packages/aire-annexus/scripts/build-payload.js` check refuses a
        major.minor that differs from `CLAUDE.md`.
    *   No CLI code changes. `SOURCE_PATHS` and `isTreePath` already ship
        the new `aire-workflow/**` and `.claude/skills/**` files, including
        `novus-tools.cjs`.
    *   `framework-tests/`, `README.md` and the Runbook are not shipped, as
        before.

#### 32. `packages/aire-annexus/test/sync.test.js` (Modify)

*   **Type / Scope**: CLI tests.
*   **Proposed Changes**: Add cases asserting that `init` installs
    `.claude/skills/novus-automate/` and
    `aire-workflow/extensions/testing/novus-automation/*`, and that `update`
    mirrors changes and removals in them.

**Phase 6 check**: `cd packages/aire-annexus && npm run build && npm test`
passes, including the file 32 cases.

### Run-time Output in a Consumer Repo (not a deliverable)

The skill creates these files from file 16's templates. The acceptance run
checks them.

*   **Once per repo** (byte-identical on the same AIRE version):
    *   `tests/e2e/pom.xml`
    *   `tests/e2e/.gitignore`
    *   `tests/e2e/src/main/java/<basePackage>/services/UrlService.java`
    *   `tests/e2e/src/main/java/<basePackage>/actors/AppUser.java`
    *   `tests/e2e/src/main/java/<basePackage>/support/Credentials.java`
    *   `tests/e2e/src/test/java/<basePackage>/E2eTestBase.java`
    *   `tests/e2e/src/test/java/<basePackage>/ApiTestBase.java`
    *   `tests/e2e/src/test/resources/application-test.properties`
    *   `tests/e2e/src/test/resources/application-local.properties`
*   **Per story:**
    *   `tests/e2e/suites/<TICKET-ID>.xml`
    *   `tests/e2e/automation/<TICKET-ID>.md`
    *   `tests/e2e/automation/<TICKET-ID>.runs.md`
    *   `tests/e2e/src/main/java/<basePackage>/t<TICKET-ID>/{pages,impls,macros}/*.java`
    *   `tests/e2e/src/test/java/<basePackage>/t<TICKET-ID>/T<TICKET-ID><Plan>Tests.java`
*   **The audit fragment** *(consumer)*:
    `runtime-artifacts/stories/auto-<TICKET-ID>/audit.md`.

### Verification Plan

*   **Build**: `npm run build` in `packages/aire-annexus`. The version check
    passes at 1.1.
*   **Unit tests**: `node --test` on `novus-tools.test.js`,
    `check-docs.test.js` and `check-security.test.js`, plus `npm test`.
*   **Reference**: with `NOVUS_HOME` set, `check-novus-reference.test.js`
    passes. It covers the catalogue and import probe, the templates, the
    Spring smoke test and the scans.
*   **Manifest**: `node aire-workflow/hooks/check-docs.cjs selftest`.
*   **Hook timing**: the existing 300 ms test.
*   **End-to-end acceptance**, on the file 20 fixture, after its README
    setup:
    1.  Run `/novus-automate <id> --url http://localhost:<port>`.
    2.  Expected:
        *   `tests/e2e/` compiles, and `scan` reports nothing;
        *   the summary lists all 5 cases:
            *   E2E 1: `fail`, labelled "likely product or environment",
                with a screenshot saved through the override;
            *   E2E 2: `not-automated`, reason
                `missing Novus action: file upload`;
            *   E2E 3: `not-automated`, reason `TO CONFIRM`;
            *   both API cases: `pass`, with `AUT_ADMIN_TOKEN` set;
        *   the `[AUTOMATION]` PR is deferred, and an audit entry is written.
    3.  Unset `AUT_ADMIN_TOKEN` and rerun. Both API cases become
        `not-automated`, reason `missing credentials: AUT_ADMIN_*`.
    4.  Rerun with no plan change. No change to generated Java, suite files
        or `## Cases`. Only the summary's per-run fields change, and one
        run-log row is added.
    5.  Edit and merge one case. Only that method is regenerated.
    6.  Hand-edit a method, then change its case. The result is a
        hand-edit conflict, and the method is not overwritten.
    7.  Merge the story PR and run `--publish`. The `[AUTOMATION]` PR is raised
        with no browser run, and an audit entry is written.
    8.  Merge the `[AUTOMATION]` PR, and merge a PR that adds `127.0.0.2` to
        `aut.allowedHosts`. Then:
        *   an env-mode run against an unlisted host is refused before any
            write;
        *   a run against the listed host with the story `In Progress` is
            refused;
        *   the same run with the story `Closed` is accepted.
    9.  Run in a bug cycle with the main tree on the bug branch. The audit
        entry is written in place, uncommitted, and the run log says so.
*   **Success metric**: pilot targets for one team over one sprint:
    *   at least 60% of in-scope cases end in `pass`;
    *   at most 30% of generated tests need hand edits before merge;
    *   any single missing Novus action that blocks 10% or more of cases
        reopens Alternative M;
    *   tokens and minutes per case are recorded, which gives the per-case
        cost figure.

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with EGM*
