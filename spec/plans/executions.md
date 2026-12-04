# Execution Plan — Epic 737: Welcome Home Page with Info Page Navigation

- **Generated**: 2026-12-04T12:07:36Z
- **Project type**: Greenfield
- **Inputs**: `requirements.md` v1, `requirement-verification-questions.md` (answered), `stories.md`,
  `personas.md`, `dependency-graph.yml`

## Detailed Analysis Summary

### Change Impact Assessment
- **User-facing changes**: Yes — four new static pages (home and three information pages) with
  same-tab navigation between them.
- **Structural changes**: Yes, minimal — a new `src/` tree: a single-file Node.js static server and a
  site folder of HTML pages and one stylesheet.
- **Data model changes**: No — no data, no storage.
- **API changes**: No — the server only serves files; no endpoints with request bodies or contracts.
- **NFR impact**: Yes, small — Security Baseline rules for the static server (localhost binding,
  path-traversal refusal, security headers), WCAG 2.1 AA basics, three browsers. All are already
  specified as testable requirements (REQ-NF-01 to REQ-NF-07).

### Risk Assessment
- **Risk Level**: Low — isolated, new, local-only site; no existing system.
- **Rollback Complexity**: Easy — each story is one small PR.
- **Testing Complexity**: Simple — Node.js unit tests for the server and the HTML structure; browser
  tests produced by Novus.

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request - Epic 737"])

    subgraph PLANNING["PLANNING PHASE"]
        WD["Workspace Detection<br/><b>COMPLETED</b>"]
        RE["Reverse Engineering<br/><b>SKIP</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>COMPLETED</b>"]
        DG["Dependency Graph<br/><b>COMPLETED</b>"]
        WP["Workflow Planning<br/><b>COMPLETED</b>"]
        AD["Application Design<br/><b>SKIP</b>"]
    end

    subgraph IMPLEMENTATION["IMPLEMENTATION PHASE"]
        FD["Functional Design<br/><b>SKIP</b>"]
        NFRA["NFR Requirements<br/><b>SKIP</b>"]
        NFRD["NFR Design<br/><b>SKIP</b>"]
        ID["Infrastructure Design<br/><b>SKIP</b>"]
        SPECS["Test Plans<br/>(every story, before code)<br/><b>ALWAYS</b>"]
        CG["Code Generation<br/>(per story, dev-implement)<br/><b>EXECUTE</b>"]
    end

    subgraph VETRACK["Verification Engineer TRACK - parallel"]
        BT["Test Plan execution per story<br/><b>manual, by the Verification Engineer</b>"]
        QS["Verification Engineer Sign-off<br/><b>ve-list-work</b>"]
    end

    Start --> WD
    WD --> RA
    RA --> US
    US --> DG
    DG --> WP
    WP --> SPECS
    SPECS --> CG
    SPECS -.->|plans already published| BT
    BT --> QS
    CG --> QS
    QS --> End(["Complete"])

    style WD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style US fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style DG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style WP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style SPECS fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BT fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style QS fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RE fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style AD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style FD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRA fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

Text alternative: Planning ran Workspace Detection, Requirements Analysis, User Stories, Dependency
Graph and Workflow Planning; Reverse Engineering and Application Design are skipped. In
Implementation, all four design stages are skipped; Test Plans are written for every story before
any code, then each story is built with `dev-implement`. The Verification Engineer executes the
test plans and signs off with `ve-list-work`.

## Phases to Execute

### PLANNING PHASE
- [x] Workspace Detection (COMPLETED)
- [x] Reverse Engineering (SKIPPED — greenfield)
- [x] Requirements Analysis (COMPLETED)
- [x] User Stories (COMPLETED — 8 stories, ADO 748–755)
- [x] Dependency Graph (COMPLETED)
- [x] Execution Plan (COMPLETED)
- [x] Application Design - SKIP
  - **Rationale**: two trivial components (a single-file static server and a folder of static
    pages) whose boundaries, files and behaviour are already fixed by the stories' `Touches` lines
    and acceptance criteria; no service layer, no business rules, no component methods to define.

### IMPLEMENTATION PHASE
- [ ] Functional Design - SKIP
  - **Rationale**: no data models, no schemas, no business logic — pages are static markup and the
    server maps a request path to a file.
- [ ] NFR Requirements - SKIP
  - **Rationale**: the stack is already decided (plain HTML5 + CSS, Node.js built-ins, Node's test
    runner) and every NFR is already a testable requirement (REQ-NF-01 to REQ-NF-07). Exact package
    versions are pinned at the STOP CHECKPOINT in `package-dependencies.md`.
- [ ] NFR Design - SKIP
  - **Rationale**: depends on NFR Requirements (skipped); the security behaviour is fully expressed
    in stories 1.2 and 1.3, and the Security Baseline is enforced at code generation and review.
- [ ] Infrastructure Design - SKIP
  - **Rationale**: localhost only; no cloud, deployment or infrastructure resources.
- [ ] Test Plans - EXECUTE (ALWAYS, at the STOP CHECKPOINT, published for review)
  - **Rationale**: every story's manual test plan is written and published before any code is
    generated (`implementation/test-plans-checkpoint.md`).
- [ ] Code Generation - EXECUTE (ALWAYS)
  - **Rationale**: implementation planning and code generation, one story at a time through
    `dev-implement`.

### Verification Engineer TRACK (parallel — Verification Engineer-initiated, NOT planned or executed by this workflow)
- Test Plan — authored for every story at the STOP CHECKPOINT; the Verification Engineer reviews it
  and executes it once the story is deployed to DEV and moved to `In Testing` on the board.
- Verification Engineer Sign-off — `ve-list-work`: closes a story or sends it to `Bug fixing`.
- Novus Test Automation is enabled: `/novus-automate` turns approved test plans into automated
  browser tests under `tests/e2e/`.

## Estimated Timeline
- **Total Phases**: 9 executed (6 planning, Test Plans, Code Generation across 8 stories, the
  Verification Engineer track), 6 skipped.
- **Estimated Duration**: planning and the STOP CHECKPOINT in this session; each story is a small,
  single-sitting `dev-implement` run.

## Success Criteria
- **Primary Goal**: all 4 pages load on localhost and navigation works both ways (Epic success signal),
  proving the AIRE Annexus + Novus workflow end to end.
- **Key Deliverables**: `src/server.js`, `src/site/` (four pages and `styles.css`), unit tests under
  `tests/unit/`, manual test plans under `test-plans/737-welcome-home-page-with-info-page-navigation/`,
  Novus browser tests under `tests/e2e/`.
- **Quality Gates**: unit tests covering at least 90% of each story's changed lines; Security Baseline
  review clean; every acceptance criterion traced to a passing test; each story's PR reviewed and
  merged by people, never by AIRE.
