# Coding Guidelines Template for AIRE Annexus Projects

This file has two parts:

- **Part 1 - Read me first.** How AIRE Annexus uses your coding guidelines, what you can and cannot
  control with them, and how to write rules the framework can apply and check.
- **Part 2 - The template.** Scroll to the heading **"Part 2 - The template: COPY FROM HERE"** near
  the middle of this file. Copy everything from the `# Coding Guidelines - <Project Name>` heading
  below it to the end of the file into your project as
  `spec/context-project/coding-guidelines/coding-guidelines.md`, fill it in, and delete every
  `> Guidance:` block and every section that does not apply.

Do not copy Part 1 into your project. AIRE treats every `.md` file in the guidelines folder as rules
for generated code, so instructions left in the file become rules too.

---

## Part 1 - Read me first

### 1.1 How the framework uses this file

| What | How it works |
|---|---|
| **Location** | `spec/context-project/coding-guidelines/` at the workspace root. Every `.md` file in that folder, subfolders included, is read. |
| **When it is read** | Before every code-writing pass: the story plan, code generation, each remediation round and each `pr-fix` round. It is never cached, so an edit takes effect on the next pass. |
| **Which flows use it** | `dev-implement`, `epic-enhancement`, `epic-bugfix`, `ticket-implement` (bug and enhancement), `pr-fix` and `remediate`. User Stories also reads it. |
| **What it applies to** | Only the lines a change **adds or modifies**. AIRE never reformats lines it did not touch, so the guidelines do not cause a repo-wide cleanup. |
| **What it covers** | File, folder, class, function and variable names; file layout; patterns; error handling; logging; test style. |
| **How it is enforced** | Code Review (Phase 2.6) checks every changed line. Each violation becomes a **High** finding `CG-ISS-XXX` that names the guideline file and the rule it breaks, and the auto-remediate loop fixes it. |
| **What the plan shows** | Each story plan starts with `Coding guidelines: applied - <n> files (<names>)` and lists any conflicts with framework rules. |
| **Empty folder** | Skipped silently. AIRE generates code without team guidelines. |

Source of truth: `aire-workflow/implementation/code-generation.md` Step 1.8 and
`aire-workflow/implementation/code-review.md` Phase 2.6.

### 1.2 Precedence: what your guidelines can and cannot override

If two rules conflict, the higher one wins. AIRE names the conflict in the story plan and never drops
a rule silently.

```text
1. Framework rules (highest)    Security Baseline SECURITY-01..16, Generation Phase Rules,
                                Code Location Rules, approved package versions, the story's ACs
2. spec/plans/architecture.md   the approved system design for this cycle
3. Your coding guidelines       this file
4. Existing code conventions    what the codebase already does (lowest)
```

Do not write rules that contradict level 1. They will be overruled every time and only add noise to
the plan. In particular:

| Fixed by the framework | So do NOT write a guideline that... |
|---|---|
| All application code lives under `src/` (or the recorded `## Code Root` on brownfield) | puts code in another top-level folder |
| Unit tests go in `tests/unit/<mirror-of-src>/`, API contract tests in `tests/api/<mirror-of-src>/` | co-locates tests next to source files, or uses a different test root |
| Changed-line unit test coverage of at least 90% | sets a lower coverage target (a higher one is fine) |
| No emoji anywhere in code, tests, comments, logs or strings | allows emoji |
| Packages are installed only at the exact versions approved in `spec/plans/package-dependencies.md` | pins or names library versions (put those in the package dependencies doc instead) |
| SQL reserved words are never used as unquoted identifiers or aliases | allows them |
| JS/TS async callbacks inside classes are arrow functions; Angular subscriptions are released in `ngOnDestroy` | allows plain `function` callbacks there |
| UI elements carry `data-testid="{component}-{element-role}"` | uses a different test-id attribute or format |
| Logging is structured with timestamp, correlation ID, level and message; no secrets or PII; untrusted input is CR/LF-sanitized (SECURITY-03) | relaxes any of these |
| Errors fail safe and never leak stack traces or internals to clients (SECURITY-15) | returns raw exceptions to callers |
| All API input is validated (SECURITY-05) | skips validation for "internal" endpoints |

You **can** add rules that make these stricter or more specific. For example, "the correlation ID
field is named `traceId`" or "coverage target is 95%" are both valid.

### 1.3 Lifecycle: where the file lives across cycles

1. **Keep a master copy outside `spec/`.** At the end of each cycle, `archive-epic` snapshots `spec/`
   into `aire-archives/` and **deletes the live `spec/` tree, `context-project/` included**. Keep the
   authoritative copy in a team-owned place (a wiki, a shared standards repo, or a team folder) and
   copy it in at the start of each cycle.
2. **At the start of a cycle**, during Workspace Detection, AIRE asks the Context Opt-In question.
   Put your files in `spec/context-project/coding-guidelines/` and answer `3) yes`. If you answer
   `yes` and the folder has no `.md` file, AIRE asks again.
3. **Changing guidelines mid-cycle** is allowed. Commit and push the change to the cycle's docs branch
   (the Epic branch, or the Bug or Enhancement branch). AIRE fetches it before every pass, so
   teammates' next runs use the new version.
4. **Never put anything except guidelines in that folder.** No READMEs, drafts, meeting notes or
   templates. AIRE reads every `.md` file there as a rule source.

### 1.4 One file or several

Both work. Choose one approach:

- **One file**: `coding-guidelines/coding-guidelines.md`. Best for small teams and single-stack
  projects.
- **Split by topic**: `naming-conventions.md`, `error-handling.md`, `logging.md`, `testing.md`, and so
  on. Best when different people own different areas. Review findings name the file, so smaller files
  make findings easier to trace.
- **Split by stack** in subfolders: `coding-guidelines/backend/`, `coding-guidelines/frontend/`. State
  at the top of each file which paths it governs (for example `Applies to: src/api/**`).

### 1.5 How to write a rule AIRE can apply and check

The reviewer checks rules one changed line at a time and cites a single rule per finding. A good rule
can be judged from the code alone, as pass or fail.

| Do | Don't |
|---|---|
| Give each rule a stable ID (`NAM-03`) so findings can cite it | Write unnumbered prose paragraphs |
| Use only **MUST** / **MUST NOT** | Use SHOULD, "prefer", "try to" or "where possible"; the reader cannot tell if it is enforced |
| Write any exception into the rule: "MUST NOT exceed 40 lines, except generated mappers" | Leave the exception to judgement |
| Make it checkable: "Functions MUST NOT exceed 40 lines" | Make it subjective: "Keep functions small" |
| Include a short Good / Bad example when the rule is not obvious | Rely on the reader inferring the pattern |
| State the scope: language, layer or path glob | Apply a Java rule to every language by accident |
| Say what to do instead: "use `AppError` from `src/core/errors`" | Only say what is forbidden |
| Keep one idea per rule | Bundle five requirements into one bullet |
| Name the exact file, class or tool | Write "the usual logger" or "the standard approach" |
| Write in plain ASCII. Never use the section-sign character; write "Section 3" | Paste in emoji or decorative symbols |

**Banned vague words.** If a rule uses any of these, rewrite it: should, prefer, ideally, try to,
where possible, if needed, as appropriate, reasonable, generally, usually, avoid (without saying what
to do instead), consider, etc., and so on, best practice, clean, simple.

### 1.6 Content rules: what goes in a guideline file and what does not

These rules are mandatory. A file that breaks any of them is not ready to commit.

**CR-1 - Coding standards only. No process instructions.**
A guideline file states how code is written. Anything about how the team *works* is out of scope,
because AIRE applies these rules to code lines and cannot apply a process rule to a line of code.
Remove all of the following, even if your existing standards documents include them:

| Out of scope (remove) | Why |
|---|---|
| Git usage: branching, branch names, commit messages, rebasing, merging | Process. AIRE's branching and commits are fixed by `common/branching-strategy.md`. |
| Pull requests: PR size, titles, descriptions, reviewers, approvals | Process. AIRE's PRs are fixed by the `pr-generator` and `pr-review` skills. |
| Code review process, definition of done, sign-off steps | Process. AIRE's review is fixed by `implementation/code-review.md`. |
| CI/CD pipelines, deployment, release and environment steps | Process. Not a property of a code line. |
| Tracker or ticket workflow, statuses, meetings, estimation | Process. Fixed by `common/status-model.md`. |
| Tool installation, IDE setup, onboarding steps | Not a coding rule. |
| Library versions | Belong in `spec/plans/package-dependencies.md`. |

If you are converting existing standards documents (for example, a frontend file whose sections
cover Git and pull requests, or a backend file with a pull request section), delete those sections
entirely. Do not summarize them.

**CR-2 - Keep the context small.**
AIRE reads the whole folder before every code-writing pass, so every line is paid for again on every
pass, in every story. Long files cost context and dilute the rules that matter.

- Write each rule once, in one file. No repetition across files or sections.
- No introductions, background, rationale essays, history or "why we do this" paragraphs. A rule is
  one line plus an example only where the rule is not obvious.
- Do not restate framework rules (Section 1.2) or what a linter config already enforces; point to the
  config file once.
- Delete every section and table row that does not apply to your project.
- Target: each file under 200 lines, the whole folder under 400 lines. If you exceed this, cut before
  you split.

**CR-3 - No hyperlinks.**
Do not put URLs or Markdown links in guideline files: no links to wikis, style guides, articles,
library docs or tickets. They add tokens, AIRE cannot rely on fetching them, and an external page can
change without review. If an external rule matters, write the rule itself in the file. Refer to
in-repo files by plain path in backticks, for example `src/shared/errors/app-error.ts`.

**CR-4 - Rules only, not descriptions of the existing code.**
Standards are often derived from the existing codebase. That is fine: turn each observed convention
into a MUST / MUST NOT rule. Do not include descriptive information about the existing system, such
as module inventories, how components interact, architecture overviews, or "the code currently
does X" notes. That belongs in `spec/context-project/existing-knowledge/` (brownfield) or
`spec/plans/architecture.md`, not here. When a rule is derived from existing code, base its Good
example on a real pattern from the codebase and check that the code actually follows it.

**CR-5 - No ambiguity.**
Every instruction has exactly one reading. Apply Section 1.5, including the banned vague words. If
two rules can conflict, state which one wins in the rule itself.

**CR-6 - Human-authored. AI-generated content requires a thorough review.**
Write the guidelines yourself. If AI was used to draft or derive any part (including deriving rules
from the existing code), a named person MUST review every rule line by line before the file is
committed, and check:

- each rule is true for this project and matches the actual codebase it claims to describe
- no rule was invented, generalized from one example, or copied from a generic style guide
- no CR-1 process content, no CR-3 links and no CR-5 vague words slipped in
- every example compiles in your language and follows every other rule in the file

Record the AI usage and the reviewer in the file header (`AI assistance` field).

**CR-7 - Architect approved.**
The file MUST be approved by the project's architect before it is placed in
`spec/context-project/coding-guidelines/`, and again after every change. Record the approver and
date in the file header (`Approved by` field). An unapproved file MUST NOT be committed to the
folder, because AIRE enforces whatever it finds there.

### 1.7 Checklist before you commit your guidelines

- [ ] Only the content after the "COPY FROM HERE" heading was copied; Part 1 and that heading are not in the file
- [ ] Every `> Guidance:` block, every `<placeholder>` and every unused section or row is deleted
- [ ] Every rule has an ID and uses only MUST or MUST NOT, with any exception written into the rule
- [ ] No banned vague words (Section 1.5)
- [ ] No process content: no Git, branching, commits, pull requests, review process, CI/CD or tracker workflow (CR-1)
- [ ] Each file is under 200 lines and the folder under 400; no repeated rules, no background paragraphs (CR-2)
- [ ] No URLs or Markdown links (CR-3)
- [ ] No descriptions of the existing system; only rules (CR-4)
- [ ] No rule contradicts the table in Section 1.2
- [ ] No library versions are pinned here (they belong in `package-dependencies.md`)
- [ ] If AI was used, every rule was reviewed line by line and the reviewer is recorded (CR-6)
- [ ] The architect has approved this version and the approval is recorded (CR-7)
- [ ] The file is in `spec/context-project/coding-guidelines/` and is the only kind of file there
- [ ] The master copy is saved outside `spec/` for future cycles

---

## Part 2 - The template: COPY FROM HERE

**COPY FROM HERE.** Copy everything below the line under this paragraph, starting at the
`# Coding Guidelines - <Project Name>` heading and ending at the end of this file. Do not copy this
heading or this paragraph.

---

# Coding Guidelines - <Project Name>

| Field | Value |
|---|---|
| **Project** | <project or repository name> |
| **Applies to** | <all code under `src/` - or a path glob, e.g. `src/api/**`> |
| **Languages / frameworks** | <e.g. TypeScript 5, Node.js, NestJS, Angular, PostgreSQL> |
| **Version** | <1.0> - <YYYY-MM-DD> |
| **Approved by** | <Architect name>, <YYYY-MM-DD> |
| **AI assistance** | <None> or <Used for: drafting / deriving from code - reviewed line by line by <name>, <YYYY-MM-DD>> |

**Keywords**: **MUST** / **MUST NOT** are the only keywords. Every rule is enforced. Exceptions are
written into the rule.

---

## 1. Naming Conventions

> Guidance: Naming is the area teams most often need. Cover every kind of identifier your stack
> has. Give the casing style and a concrete example for each. Delete rows that do not apply.

| ID | Element | Rule | Good | Bad |
|---|---|---|---|---|
| NAM-01 | Source files | MUST use <kebab-case / PascalCase / snake_case> | `<order-service.ts>` | `<OrderService.ts>` |
| NAM-02 | Folders | MUST use <kebab-case> | `<order-history/>` | `<OrderHistory/>` |
| NAM-03 | Classes / types / interfaces | MUST use PascalCase; interfaces MUST NOT use an `I` prefix | `<OrderService>` | `<orderService>`, `<IOrder>` |
| NAM-04 | Functions / methods | MUST use camelCase and start with a verb | `<calculateTotal()>` | `<total()>` |
| NAM-05 | Variables | MUST use camelCase; MUST NOT be single letters except loop indices | `<orderCount>` | `<n>`, `<oc>` |
| NAM-06 | Constants | MUST use UPPER_SNAKE_CASE | `<MAX_RETRY_COUNT>` | `<maxRetryCount>` |
| NAM-07 | Booleans | MUST start with `is`, `has`, `can` or `should` | `<isActive>` | `<active>` |
| NAM-08 | Enums | <type PascalCase, members UPPER_SNAKE_CASE> | `<OrderStatus.PENDING>` | |
| NAM-09 | Database tables | MUST use <snake_case, plural> | `<order_items>` | `<OrderItem>` |
| NAM-10 | Database columns | MUST use <snake_case>; foreign keys MUST be `<table_singular>_id` | `<customer_id>` | `<CustomerID>` |
| NAM-11 | REST routes | MUST use <kebab-case, plural nouns> | `</api/v1/order-items>` | `</api/getOrderItems>` |
| NAM-12 | Environment variables | MUST use UPPER_SNAKE_CASE with prefix `<APP_>` | `<APP_DB_HOST>` | `<dbHost>` |
| NAM-13 | Test files | MUST be named `<source-file-name>.<spec / test>.<ext>` | `<order-service.spec.ts>` | `<test-orders.ts>` |
| NAM-14 | Abbreviations | MUST NOT abbreviate except: <id, url, api, dto, ...> | `<customerAddress>` | `<custAddr>` |

## 2. File and Folder Layout

> Guidance: This governs structure *inside* `src/` (or the recorded code root). The framework already
> fixes `src/` as the code root and `tests/unit/` and `tests/api/` as test roots mirroring `src/`, so
> do not restate or change those. Describe your layering and where each kind of file goes. A tree is
> clearer than prose.

```text
src/
  <module-name>/
    controllers/     <HTTP entry points only - no business logic>
    services/        <business logic>
    repositories/    <data access only>
    dto/             <request / response shapes>
    models/          <domain entities>
  shared/            <cross-module utilities, errors, logger>
config/              <configuration>
```

- **LAY-01**: <Each module MUST be a folder under `src/` named after its business capability.>
- **LAY-02**: <A file MUST contain one exported class or component.>
- **LAY-03**: <Modules MUST NOT import from another module's internal folders; use its public `index` export.>
- **LAY-04**: <Shared code MUST go in `src/shared/`, never be copied between modules.>
- **LAY-05**: <Import order: standard library, third-party, internal absolute, relative - separated by a blank line.>

## 3. Code Structure and Design Patterns

> Guidance: Patterns your team uses on purpose. Be specific about which layer may call which, and
> give measurable limits where you have them.

- **PAT-01**: <Controllers MUST only parse input, call one service method and map the result. No business logic.>
- **PAT-02**: <Dependencies MUST be injected through the constructor; MUST NOT be created with `new` inside a class.>
- **PAT-03**: <Functions MUST NOT exceed <40> lines; files MUST NOT exceed <300> lines, except generated code in `<path>`.>
- **PAT-04**: <Functions MUST NOT take more than <4> parameters; use an options object instead.>
- **PAT-05**: <Magic numbers and strings MUST be named constants.>
- **PAT-06**: <Variables MUST be declared `const` / `readonly` / `final`, except a variable that is reassigned later in the same scope.>
- **PAT-07**: <Async code MUST use `async`/`await`; MUST NOT mix it with `.then()` chains in the same function.>
- **PAT-08**: <Nesting depth MUST NOT exceed <3> levels; use early returns.>

## 4. Error Handling

> Guidance: SECURITY-15 already requires fail-safe defaults and no stack traces or internal details in
> client responses. Add your project's specific mechanics: which error types to use, where errors are
> caught, and what the error response looks like.

- **ERR-01**: <Domain errors MUST extend `<AppError>` from `<src/shared/errors>`.>
- **ERR-02**: <Errors MUST be caught at <the controller boundary / global error handler>, not in every function.>
- **ERR-03**: <Catch blocks MUST NOT be empty and MUST NOT swallow errors; rethrow or log with context.>
- **ERR-04**: <API error responses MUST use this shape:>

```json
{ "error": { "code": "<ORDER_NOT_FOUND>", "message": "<Human-readable message>", "traceId": "<id>" } }
```

- **ERR-05**: <Error codes MUST be UPPER_SNAKE_CASE and defined in `<src/shared/errors/codes>`.>

## 5. Logging

> Guidance: SECURITY-03 already requires a structured logger, a timestamp, a correlation ID, a level,
> no secrets or PII, and CR/LF sanitization of untrusted input. Add your logger, field names and level
> policy.

- **LOG-01**: <Logging MUST use `<logger>` from `<src/shared/logger>`; MUST NOT use `console.log` / `print` / `System.out`.>
- **LOG-02**: <The correlation ID field MUST be named `<traceId>`.>
- **LOG-03**: <Levels: ERROR = needs action; WARN = recoverable problem; INFO = business event; DEBUG = diagnostics only.>
- **LOG-04**: <Messages MUST be static strings, with variable data in structured fields, e.g. `logger.info("Order created", { orderId })`.>
- **LOG-05**: <MUST NOT log full request or response bodies.>

## 6. API Conventions

> Guidance: Delete this section if the project has no API. SECURITY-05 (input validation) and
> SECURITY-08 (access control) already apply. The API contract tests in `tests/api/` follow from
> these rules.

- **API-01**: <Routes MUST be versioned: `/api/v<n>/...`.>
- **API-02**: <Status codes: 200 read, 201 create, 204 delete, 400 validation, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict.>
- **API-03**: <Request bodies MUST be validated with `<validation library or schema>` at the controller.>
- **API-04**: <JSON fields MUST use <camelCase>.>
- **API-05**: <List endpoints MUST paginate with `<page / pageSize>` and return `<total>`.>
- **API-06**: <Dates MUST be ISO 8601 UTC strings.>

## 7. Data Access

> Guidance: The framework already enforces quoting of SQL reserved words. Add your ORM or query
> conventions and migration rules.

- **DAT-01**: <Database access MUST go through repositories; services MUST NOT run queries directly.>
- **DAT-02**: <Queries MUST be parameterized; MUST NOT build SQL with string concatenation.>
- **DAT-03**: <Every schema change MUST be a migration in `<path>` named `<YYYYMMDDHHMM>_<description>`.>
- **DAT-04**: <Multi-write operations MUST run in a transaction.>

## 8. Frontend / UI

> Guidance: Delete this section if the project has no UI. The framework already sets the
> `data-testid="{component}-{element-role}"` convention, WCAG standards (when UI/UX mockups ran) and
> exact Figma matching (when a Figma design is given). Add component, state and styling conventions.

- **UI-01**: <Components MUST be <functional components / standalone Angular components>.>
- **UI-02**: <Styles MUST use theme tokens from `<path>`; MUST NOT hard-code colors or spacing.>
- **UI-03**: <Shared state MUST live in `<store / service>`; components MUST NOT call APIs directly.>
- **UI-04**: <User-facing text MUST come from `<i18n files>`; MUST NOT be hard-coded.>

## 9. Testing Style

> Guidance: Location (`tests/unit/` and `tests/api/` mirroring `src/`) and the minimum 90%
> changed-line coverage are fixed by the framework. Here you control *how* tests are written.

- **TST-01**: <Test framework: `<Jest / JUnit 5 / pytest / xUnit>`.>
- **TST-02**: <Test names MUST describe behavior: `<should return 404 when order does not exist>`.>
- **TST-03**: <Tests MUST follow Arrange / Act / Assert, separated by blank lines.>
- **TST-04**: <One behavior per test; multiple asserts are fine if they check that one behavior.>
- **TST-05**: <External dependencies (DB, HTTP, clock) MUST be mocked in unit tests with `<mocking library>`.>
- **TST-06**: <Test data MUST come from builders or factories in `<tests/unit/fixtures/>`; no copy-pasted literals.>
- **TST-07**: <Tests MUST NOT depend on execution order or shared mutable state.>

## 10. Comments and Documentation

- **DOC-01**: <Public functions and classes MUST have a <JSDoc / Javadoc / docstring> summary.>
- **DOC-02**: <A comment MUST NOT repeat what the line below it does; comments are only for intent, constraints or workarounds.>
- **DOC-03**: <MUST NOT leave commented-out code.>
- **DOC-04**: <`TODO` comments MUST reference a tracker ID: `// TODO(<ADO-1234>): ...`.>

## 11. Formatting and Linting

> Guidance: If you have a formatter or linter config, point to it instead of restating its rules. AIRE
> formats only the lines it changes.

- **FMT-01**: <Code MUST pass `<eslint / checkstyle / ruff>` using `<config file path>`.>
- **FMT-02**: <Formatting follows `<.prettierrc / .editorconfig>`: <2-space indent, max line length 120, single quotes>.>
- **FMT-03**: <Files MUST end with a newline and use LF line endings.>

## 12. Project-Specific Security Rules

> Guidance: The Security Baseline (SECURITY-01 to SECURITY-16) is always enforced. Use this section
> only for *additional*, project-specific rules, such as how your auth middleware is applied or which
> secrets manager to use.

- **SEC-01**: <Every new route MUST use `<authGuard>`, except routes listed in `<public-routes file>`.>
- **SEC-02**: <Secrets MUST be read from `<Azure Key Vault via config service>`; MUST NOT be read from env files in code.>

## 13. Forbidden Patterns

> Guidance: A quick-reference list of things that must never appear in changed code, each with the
> alternative to use.

| ID | Forbidden | Use instead |
|---|---|---|
| BAN-01 | <`any` type> | <a specific type or `unknown`> |
| BAN-02 | <`var`> | <`const` / `let`> |
| BAN-03 | <Direct `fetch` / `axios` calls in components> | <`<ApiClient>` service> |
| BAN-04 | <`setTimeout` for retry logic> | <`<retry utility>`> |

## 14. Language- or Module-Specific Rules

> Guidance: Optional. Add a subsection per language or module whose rules differ from the above, and
> state the paths it governs. For larger sets, move each into its own file in the guidelines folder.

### 14.1 <Language or module name> - applies to `<path glob>`

- **<PFX>-01**: <rule>
