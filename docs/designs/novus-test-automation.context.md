# Discussion Summary — Novus Test Automation for AIRE

*   **Status:** Context check before drafting (EGM Step 1)
*   **Date:** 2026-11-23
*   **Source:** The user's request, plus a read of both repositories in this folder
    (`AIRE-Annexus/` and `Novus/`). No `concepts_brief.md` or brainstorm summary
    exists, so this file stands in for one.

--------------------------------------------------------------------------------

## 1. What was asked

AIRE writes manual test cases for every story. The request is to turn those
manual cases into automated tests written in the Novus framework, using Novus's
exact syntax. Generation starts when someone signals one of these:

*   the feature is deployed to a lower environment (DEV, QA, staging), or
*   the developer's local environment is up and running.

The target URL must be a variable so that the same tests run against a local
URL or a lower environment. The capability goes into the AIRE repo. Three ways
to package it are on the table: direct code in AIRE, a reference to Novus, or an
MCP server. The choice should suit a large team.

--------------------------------------------------------------------------------

## 2. What the repositories show (facts that shape the design)

### 2.1 AIRE today

*   **Manual tests come from one place.** The `ve-implement` skill
    (`aire-workflow/agents/ve-implement-agent.md`) follows the content rules in
    `aire-workflow/implementation/test-plan.md`. It writes
    `test-plans/<cycle>/<TICKET-ID>-<title>/*-test-steps.md` plus
    `test-plan-summary.md`. The cases use a fixed format (`TC-[PLAN]-[nn]`,
    traced to `AC-n`) with Preconditions, Test data, Steps and Expected result
    headings.
*   **The plans are written before any code exists**, at the STOP CHECKPOINT.
    They are black-box: the rules forbid reading application source.
*   **Three current rules conflict with this request.** `test-plan.md` and the
    `ve-implement` skill say:
    1.  "Manual test steps only … does NOT generate, run, or reference
        automated test scripts."
    2.  "Never write a step that depends on a locally built instance, a
        developer's machine, or a staging/production deployment."
    3.  The DEV environment is the only system under test.

    The new capability therefore cannot be added to `ve-implement`. It has to
    be a separate stage that *consumes* the manual plan. Decided by the
    author at finalization (2026-11-23): rule 2 stays as it is, because it
    governs manual steps. Local mode is defined only in the new extension's
    rules, as authoring, never sign-off, and `test-plan.md` gets a
    cross-reference.
*   **AIRE has no "deployed" state.** A DEV deploy shows up only when a
    developer moves the story to `Ready for Testing` (a bug: `Resolved`) by
    hand on the Azure DevOps board. AIRE reads that status live and never
    sets it. AIRE also never polls, and it has no webhook or CI listener.
    "As soon as an indication is provided" must therefore become one of two
    things: a person types a command, or a board status is read when some AIRE
    command runs.
*   **Consumer repos allow only `tests/unit/` and `tests/api/`.**
    `common/directory-structure.md` limits `tests/` to those two folders, and a
    Test Placement gate enforces it. Novus UI tests have no home in the app
    repo today.
*   **Distribution limits what can ship.** The `aire-annexus` CLI and the
    `distribute-framework.yml` workflow ship only `CLAUDE.md`, `.gitattributes`,
    `aire-workflow/**`, `.claude/skills/**`, and the hooks section of
    `.claude/settings.json`. Settings with any other key are rejected, and
    `.mcp.json` is never shipped. AIRE's existing MCP use (Helix/Atlas, Figma)
    is prose only: the rules tell the agent to find a connected server at run
    time, and each developer connects it themselves.
*   **There is an opt-in extension mechanism.** An `*.opt-in.md` file under
    `aire-workflow/extensions/` adds a question during Requirements Analysis.
    The answer is stored under `## Extension Configuration` in `aire-state.md`.
    This fits a capability that only some teams want.
*   **Some existing pieces help.** `code-generation.md` already requires stable
    `data-testid` attributes (`{component}-{element-role}`). Feedback class V5
    in `pr-fix.md` already names "a test-plan case has no automated
    counterpart". A retired `playwright-implement` skill once existed; its
    content is not in this history.

### 2.2 Novus today

*   **Stack:** a multi-module Maven project (`com.3pillarglobal:novus:1.0.0`)
    on Java 17, Spring Boot 3.2.2, TestNG 7.10.1 and Playwright 1.46.0. Core
    modules are `novus-core`, `novus-core-ui` and `novus-core-api`. Team tests
    live in a sibling module, here `novus-teamone-tests`.
*   **Test shape:**
    *   A test class extends `NovusGuiTestBase` or `NovusApiTestBase` and is
        annotated `@ActiveProfiles({"web","test"})`.
    *   Every `@Test` needs `@MetaData`, `@Description` and `@Outcome`.
        Without them, reporting fails with a NullPointerException.
    *   Each test is made of `step("…")` calls followed by
        `actor.attemptsTo(...)` and `actor.wantsTo(Verify...)`.
    *   Locators are `public static final String` constants in page classes,
        built with `LocateBy.id/css/name/text/xpath/dataIdentifier`.
    *   Reusable actions are `public static Performable` methods in `impls/`.
        Each wraps `Perform.actions(...).log(name, description)`, and the
        `.log(...)` call is mandatory.
    *   Multi-step flows go in `macros/`.
*   **The URL is two properties joined:** `aut.protocol` + `aut.domain`,
    defined in `application-test.properties` and returned by
    `UrlService.baseUrl()`. No code reads a system property or environment
    variable for the URL. Spring Boot's normal precedence means
    `-Daut.domain=…` or `AUT_DOMAIN=…` would probably override it, but nothing
    configures or tests that. A base URL like `http://localhost:3000` must be
    split across two keys.
*   **The README describes a different API from the code.**
    *   It shows `Launch.app(on(urlService.getAppUrl()))`; the real calls are
        `Launch.website(urlService.baseUrl())` and `Open.browser()`.
    *   It names the module `novus-example-tests`, which does not exist.
    *   It gives the run flag as `-DsuiteXmlFile`; the flag that works is
        `-Dsurefire.suiteXmlFiles`.
    *   A HowTo snippet calls `Type.text(..).ifDisplayed()`, which does not
        compile.

    A generator that learns "Novus syntax" from the README will produce code
    that does not compile.
*   **There are framework defects and gaps.**
    *   Defects:
        *   `Verify.uiElement(x).isVisible()` actually asserts *enabled*.
        *   A failed page-title check only logs and does not fail the test.
        *   The failure-screenshot code uses `new Actor()` with no page, so
            it throws a NullPointerException.
        *   Soft asserts are never asserted automatically.
    *   Missing features:
        *   No hover, file upload, download, scroll, tab or window switching,
            or back/forward navigation.
        *   No role, label or test-id locators.
        *   No checks for count, attribute, value, checked or enabled state.
        *   No helper that joins the base URL with a path.
        *   API tests exist only as builder signatures, with no example test.

    Manual cases that need any of these cannot be expressed in "exact Novus
    syntax" without adding new code somewhere.
*   **No API test example exists.** `Get/Post/Put/Delete.atUrl(url)…execute()
    .isOk()` is what the signatures allow, but nothing in the repo exercises it.

--------------------------------------------------------------------------------

## 3. Weak points in the request (stress test)

1.  **Locators do not exist in the manual plan.** Manual cases say "click
    Submit". Novus needs `LocateBy.id("...")`. The plan is written before the
    code exists, and the plan rules forbid reading source. Locators must come
    from somewhere new: the application source (for example the `data-testid`
    values), the live DOM at the target URL (for example through a Playwright
    browser MCP), or a human. This is the hardest part of the feature and the
    request does not mention it.
2.  **"Automatically, as soon as deployed" collides with how AIRE works.**
    AIRE runs only when a person invokes it. A real automatic trigger needs
    something outside AIRE: an ADO service hook, a pipeline step after deploy,
    or a scheduled agent. That is a different and larger system. The cheaper
    reading is a command such as `/automate-tests <story> --url <url>`. A
    person runs it after deploy or after starting the app locally, and AIRE
    checks the board status or the URL before starting.
3.  **Local runs reopen a closed rule.** AIRE deliberately bans "locally built
    instance" steps for the Verification Engineer. Allowing local URLs for
    *authoring* automation is defensible, because the developer is building
    and debugging the tests, not signing them off. The design must keep that
    line. Otherwise a test that passes on localhost could be read as
    Verification Engineer sign-off.
4.  **Where the generated Java lives is undecided.** There are three options:
    the app repo (needs a new `tests/e2e/` root and a Maven build next to a
    possibly non-Java app), the shared Novus repo (cross-repo PRs from an AIRE
    cycle), or a per-team `novus-<team>-tests` repo. This choice drives the
    branching, PR, and review rules.
5.  **"Exact Novus syntax" needs one source of truth that is versioned.** The
    README is wrong, and the code has defects. In a large team, Novus will
    change under AIRE. If AIRE carries a copy of the syntax rules, that copy
    goes stale. If AIRE reads the Novus source at run time, every developer
    needs the Novus repo checked out at a known version.
6.  **MCP is not free to distribute.** AIRE cannot ship MCP configuration
    today. An MCP route means each developer installs and connects a server,
    as with Helix/Atlas and Figma, or the CLI is extended to manage
    `.mcp.json`. An MCP server is also a running service someone must own,
    version and secure.
7.  **Not every manual plan can be automated.** Performance, accessibility and
    parts of security plans do not map to Novus UI/API steps. Cases with
    ` TO CONFIRM` markers have undefined behaviour and cannot become reliable
    assertions. The scope needs a rule for which plan types and cases are in.
8.  **Framework defects will show up as test failures.** For example, a
    generated `isVisible()` check passes on a hidden but enabled element. The
    design has to decide whether to avoid known-broken calls, fix Novus, or
    accept the risk.

--------------------------------------------------------------------------------

## 4. Working assumptions (to confirm or correct)

*   The capability is a **new, separate stage or skill** that reads an existing
    `test-plans/.../*-test-steps.md` folder. `ve-implement` and its manual-only
    rules stay unchanged.
*   The trigger is a **person running a command** that names the story and the
    target URL. Automatic triggering from ADO or CI is out of scope for the
    first version.
*   The URL is supplied at run time and flows into Novus through a property
    override. No URL is hardcoded in generated code.
*   In scope for v1 (revised by author at finalization, 2026-11-23): **E2E,
    API and Integration plans, plus Security cases whose every step is a
    browser action or an HTTP call.** Out of scope: Performance,
    Accessibility, Contract, and Security cases that need other tools.
*   Azure DevOps stays the tracker. Each generated test's `@MetaData` carries
    the ADO story ID and the `TC-…` ID for traceability.

## 5. Open decisions for the design (to be settled in drafting)

*   Packaging: direct AIRE rules/skill, a reference to Novus, an MCP server, or
    a mix.
*   Locator source: application source, the live DOM through a browser MCP, or
    a human.
*   Where the generated tests live, and how they are branched and reviewed.
*   How to handle missing Novus actions and known Novus defects.
*   How the URL is variablized in Novus (override the existing keys, or add an
    `aut.baseUrl` key, which means a Novus change).
*   Who the document's author is. `git config user.name` is not set in the
    AIRE repo.
