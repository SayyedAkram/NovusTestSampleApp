# `architecture.md` — The System Architecture Document

**Purpose**: one document that states how **this** system is built. It is written once, at the end of
the Implementation-phase design stages, and it is the source of truth for every downstream
code-generation and code-review decision about structure.

🔴 **Written ONCE per cycle — never per story.** A story gets no architecture document of its own; it
reads the relevant section of this one. One source, no copies, nothing to drift.

**Location**: `spec/plans/architecture.md`

**When**: STOP CHECKPOINT Step 1.1 — after Infrastructure Design completes (or after the design
stages are skipped), before the test plans and the design commit.

**Load this file when**: writing or updating `architecture.md`.

---

## 1. 🔴 It is ASSEMBLED from the design stages, not authored fresh

`architecture.md` consolidates decisions that have already been made and approved. It introduces no
new architecture. Its inputs, in precedence order:

1. **Atlas existing-system truth** (brownfield) — `common/helix-atlas-integration.md`. The existing
   architecture is the **starting state**; this document records the target state and the delta.
2. `spec/plans/functional-design.md`
3. `spec/plans/nfr.md` (its `## NFR Requirements` and `## NFR Design` sections)
4. `spec/plans/infrastructure-design.md`
5. `spec/plans/application-design.md`
6. `## Design References` registered in `runtime-artifacts/aire-state.md`, and the `### Reconciliations` table (a point
   already decided there is settled — never reopen it)

**If a design stage was skipped**, the corresponding section says so explicitly and states what the
system does by default instead. 🔴 Never leave a section silently empty, and never invent a decision
to fill it — every later story is built and reviewed against what this document says.

---

## 2. Required structure

````markdown
# Architecture — <system name>

> **Version**: <semver> · **Generated**: <ISO 8601> · **AIRE**: v<N>
> **Derived from**: <list every source artifact path>
> **Existing-system baseline**: Atlas via Helix MCP <estate id> | none (greenfield)

## 1. System Context
<What the system does, who/what calls it, what it calls. One C4 context diagram + prose.
 Brownfield: annotate every element as existing / new / modified.>

```mermaid
C4Context
  title System Context — <system name>
  Person(user, "User", "End user / actor")
  System(system, "Our System", "What we are building")
  System_Ext(ext1, "External API", "Third-party dependency")
  Rel(user, system, "Uses")
  Rel(system, ext1, "Calls")
```

## 2. Component Inventory
| Component | Responsibility | Status | Source |
|---|---|---|---|
| BillingService | Plan changes and proration | existing (modified) | Atlas atlas-deep-dive.md |
| ProrationEngine | Prorated amount calculation | new | functional-design/billing.md |

<One component diagram. Group components by layer with subgraphs.
 Brownfield: label each node existing / new / modified, matching the Status column above.>

```mermaid
flowchart TB
  subgraph Presentation
    Web[Web App]
    API[REST API]
  end
  subgraph Business
    Service[Service Layer]
  end
  subgraph Data
    Repo[Repository]
    DB[(Database)]
  end
  Web --> API
  API --> Service
  Service --> Repo
  Repo --> DB
```

## 3. Layering and Boundaries
<The layers, what may call what, and what is forbidden. State the rule, not the aspiration.>

## 4. Data Architecture
<Stores, ownership per component, schemas/models introduced or changed, migration approach,
 transaction boundaries. Include one ER diagram of the entities this system owns or changes.
 Brownfield: annotate entities/fields new vs existing.>

```mermaid
erDiagram
  ENTITY1 ||--o{ ENTITY2 : "relationship"
  ENTITY1 {
    uuid id PK
    string name
  }
```

## 5. API and Integration Contracts
<Every externally reachable contract this system exposes or consumes: protocol, shape,
 error model, versioning, auth model.>

## 6. Cross-Cutting Decisions
<AuthN/AuthZ · error handling and error taxonomy · logging and redaction · configuration and
 secrets · observability · resilience patterns · concurrency and idempotency.>

## 7. Non-Functional Targets
| Concern | Target | Source | How it is verified |
|---|---|---|---|
| p95 latency, /upgrade | < 800 ms excl. provider call | spec/plans/nfr.md | load test |

## 8. Infrastructure and Deployment
<Runtime topology, environments, deployment unit, scaling model, external dependencies.>

## 9. Delta from the Existing System   ← brownfield only
| Area | Before (Atlas) | After | Reason |
|---|---|---|---|

## 10. Explicitly Out of Scope
<Architecture the system deliberately does NOT have, so nobody adds it speculatively.>
````

---

## 2.1 Diagrams — authored inline in architecture.md

Every `architecture.md` carries its **Mermaid** diagrams **inline, in the sections above — there is no
separate diagram file.** Use the scaffolds in Section 2 verbatim as the starting point and fill them
from the design artifacts; never invent a diagram a design stage did not establish.

**Diagram types and where each lives:**

| # | Type | Mermaid dialect | Section | When |
|---|---|---|---|---|
| 1 | System Context | `C4Context` | Section 1 | ALWAYS |
| 2 | Component Architecture | `flowchart TB` with layer `subgraph`s | Section 2 | ALWAYS |
| 3 | Data Model | `erDiagram` | Section 4 | when the work introduces or changes any store/schema |
| 4 | Key Flow(s) | `sequenceDiagram` | Section 5 or 6 | when a cross-component request path or integration needs to be made explicit |

🔴 **Brownfield annotation rule** — on any brownfield/migration cycle, EVERY diagram must mark each
element as **existing / new / modified** (e.g. `ModB[ModuleB — modified]`,
`System_Ext(newExt, "New Integration", "added for <feature>")`), and the labels must agree with the
Component Inventory `Status` column (Section 2) and the Delta table (Section 9). Greenfield diagrams
carry no such annotation.

🔴 Validate every diagram per `common/content-validation.md` (Mermaid syntax) BEFORE writing the file.

---

## 3. Keeping it true over the cycle

`architecture.md` is living. When a story legitimately changes an architectural decision:

1. Update the relevant section.
2. Bump the version (patch for clarification, minor for a changed decision).
3. Record the change in `runtime-artifacts/audit.md` under `## Architecture Amended (<story-key>)`, with
   what changed and why.
4. Announce it — every subsequent story is built and reviewed against the amended decision.

🔴 Amend it only when the *design decision itself* was wrong or has genuinely moved — never to make a
review finding go away — and say so plainly in the audit entry, with the reason.

---

## 4. Completion announcement

```
 Architecture document written — spec/plans/architecture.md v<version>
   Components: <n> (<x> new, <y> modified)   Sources: <n> design artifacts
   Diagrams: System Context · Component Architecture[ · Data Model][ · Key Flows]
```

Log the same in `runtime-artifacts/audit.md`. The file is committed with the design artifacts at the
STOP CHECKPOINT.

## 5. R6 re-check against the component layout (MANDATORY — right after the announcement)

With the component layout now concrete, run the **STOP CHECKPOINT re-check** in
`planning/dependency-graph-generation.md` (R6 — Conflict-Free Independence): refine every story's
`touches` to real paths, re-run the plan-time check, add any new R6 edges, and update
`dependency-graph.yml`, the `Requires` column and `stories.md`. Announce the result
(`R6 re-check: clean` or the edges added). It is automatic, asks nothing, and its changes ride the
design commit.
