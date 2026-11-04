# Story Artifacts — the Evidence Every Implement Run Must Leave Behind

**Purpose**: every `dev-implement`, `bug-fix-implement` and `enhancement-implement` run (and, through them,
`epic-enhance`, `epic-bugfix` and `pr-fix`) leaves the **same complete set of evidence files, in the same
layout and format**, so reviewers and the Verification Engineer can rely on them. This file is the single
checklist; Section 4 is the check each workflow runs before it commits.

`<story-key>` = `story-<N.M>` (epic stories, including change and bugfix stories), `bug-<TICKET-ID>`, or
`enhancement-<TICKET-ID>` (a bug or enhancement cycle's ticket is its single story).

---

## 1. The evidence set

### E1 — Unit tests, coverage and regression — `reports/unit-test-evidence/<story-key>/` — **always**

| File | Content |
|---|---|
| `baseline-regression.log` | the whole test suite (`tests/unit/` and `tests/api/`) on the freshly cut branch, before any change |
| `unit-test-run.log` | raw output of the final passing unit-test run |
| `coverage/` | the coverage tool's own output: the **machine-readable report** (`lcov.info`, `coverage.xml`, `jacoco.xml`, `coverage.out` …), its summary, and the HTML report when the tool emits one |
| `coverage/changed-lines-coverage.json` | 🔴 **the gate metric**: coverage of the lines this story added or changed (Section 2.1) |
| `api-contract/` | when the story adds or changes an endpoint: `api-contract-test-run.log` and the runner's machine-readable report (`implementation/code-generation.md` Step 11a.5) |
| `full-regression.log` | the whole test suite after the change, diffed against the baseline |
| `static-evals/` | always: `baseline/`, one log per check, and `static-evals-summary.md` (`implementation/code-generation.md` Step 11c.5) |
| `judge/` | always: `architecture-score.json` (J1) and `security-score.json` (J2), plus `rubric-used.md` when the rubric was derived in the run (`implementation/code-generation.md` Step 11c.6) |
| `test-placement-check.log` | whenever the story changed any test file (Section 2.2) |
| `test-impact-reconciliation.md` | change and bugfix stories (`epic-enhance` / `epic-bugfix` / `epic-change-request`) |
| `evidence-manifest.md` | Section 2 format |

The rules for each gate live in `implementation/code-generation.md`: coverage in Step 11a, API contract
tests in Step 11a.5, static evals in Step 11c.5, judge scores in Step 11c.6.

### E2 — Code review — `reports/reviews/<story-key>-code-review-v<X>.md` — **always**, every version kept

### E3 — Security review — `reports/code-security-reviews/<story-key>-security-review-v<X>.md` — **always**

`<X>` = the code-review version this pass belongs to. 🔴 Never the dated `security-review-YYYY-MM-DD.md`
from a workflow run — two stories reviewed on the same day would both create it (an add/add merge
conflict, and a report nobody can trace to its story). The dated name belongs only to the standalone
full-repository `code-security-review` skill.

### E4 — State and audit — `runtime-artifacts/stories/<story-key>/audit.md` + `state.md` — **always** (`common/parallel-work-state.md`)

### E5 — Ticket summary — `reports/ticket-summary/<story-key>-summary.md` — bug and enhancement stories

### 1.1 Where the test code goes

Unit tests live in `tests/unit/<mirror-of-src>/` and API contract tests in `tests/api/<mirror-of-src>/` (`common/directory-structure.md`). The manual test plan
lives in the story's folder under `test-plans/` on the Base Branch (`common/branching-strategy.md` Section 7.1).

---

## 2. `evidence-manifest.md`

```markdown
# Evidence Manifest — Unit tests, coverage and regression — <story-key>

| Field | Value |
|---|---|
| Story | <Story N.M — title | BUG-ID — title | ENH-ID — title> |
| Branch / head | <branch> @ <short sha> · base <short sha> |
| Generated | <ISO 8601 timestamp, one real clock command> |
| AIRE version | <N, read live from CLAUDE.md> |
| Status | PASS | FAIL | ERROR | N/A — <reason> |

## Commands run
| # | Command | Working directory | Exit code |
|---|---|---|---|

## Tools
| Tool | Version |
|---|---|

## Result
Tests passed (X/X) · Changed lines covered (x/y, %) · Threshold (90%) · Whole-file coverage (for
transparency, not the gate metric) · API contract tests (X/X, per-endpoint checklist C1–C6, or `N/A` with
the reason) · Baseline pass/fail · Post-change pass/fail · New failures (each with what broke and how it
was fixed) · Test placement verdict · Static evals (verdict per check SE-1 to SE-7, NEW findings fixed) ·
Judge scores (J1 and J2 with minimum 0.85, rubric version, scoring model)

## Artifacts
| File | What it is |
|---|---|

## Exceptions and notes
<repo configuration used as-is, self-healing attempts that changed this result, or "None">
```

### 2.1 `coverage/changed-lines-coverage.json`

```json
{
  "key": "story-1.2", "base": "<sha>", "threshold": 90.0,
  "files": [
    { "path": "src/frontend/screens/BoardScreen.tsx",
      "changedExecutableLines": 2, "coveredLines": 2 }
  ],
  "lineCoverage": 100.0, "status": "PASS"
}
```

Computed from `git diff --unified=0 <base>` intersected with the coverage report's line records (or the
stack's equivalent). This is the number the coverage gate, the review report and the PR body quote.

### 2.2 `test-placement-check.log`

The run applies the placement rules (`common/directory-structure.md`, `implementation/code-generation.md`
Step 11b) to `git diff --name-only --diff-filter=ACMR <base>...HEAD` and writes every changed test path, its
classification (`unit-test` / `api-test` / `other`), the rule it was checked against, and the verdict.

---

## 3. Formats and consistency

| Artifact | Format source |
|---|---|
| Code review report | `implementation/code-review.md` "Code Review Report Template" |
| Security review report | `agents/code-security-review-agent.md` "Report Structure" — scoped to the diff |
| State / audit fragments | `common/parallel-work-state.md` Section 3 |

The files must agree:
1. The manifest's figures (tests passed, changed-line coverage, API contract tests, new regression
   failures, NEW static-eval findings, J1 and J2 scores) equal
   `changed-lines-coverage.json` and every figure later quoted in the review report, the PR body and the
   tracker comment.
2. The latest code-review report names the security report of the **same version**
   (`<story-key>-security-review-v<X>.md`).

---

## 4. Before the commit

Part of each workflow's commit step (`dev-implement` Section D Step 2, and the matching commit step of
`bug-fix-implement`, `enhancement-implement` and `pr-fix`) — a checklist, not a separate gate:

1. Every E1–E5 file that applies to this story exists, is non-empty, and has its format.
2. The Section 3 consistency rules hold.
3. The fragment's `## Claim` block records the verified tracker claim (`common/parallel-work-state.md`
   Section 3.2).

A file whose underlying output exists is written or corrected from that real output. A missing underlying
output means its gate never ran: go back and run that gate's step (its own loop, counter continuing).
🔴 Never hand-write a result, a log or a figure. The evidence is committed with the story (`reports/**`
travels on the story branch).
