# Evidence Manifest — Unit tests, coverage and regression — story-2.2

| Field | Value |
|---|---|
| Story | Story 2.2 — Home page link list (ADO 752) |
| Branch / head | story/2.2-home-page-link-list @ 97b26ba (uncommitted working tree) · base 97b26ba |
| Generated | 2026-12-07T07:34:19Z |
| AIRE version | 1.1 |
| Status | PASS (unit tests) · line-coverage gate N/A — changed source is HTML (no executable lines) |

## Commands run
| # | Command | Working directory | Exit code |
|---|---|---|---|
| 1 | `npm test` (baseline on the fresh branch) | repo root | 0 |
| 2 | `node --test tests/unit/site/home-links.test.js` | repo root | 0 |
| 3 | `node --test --experimental-test-coverage --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.js"` | repo root | 0 |
| 4 | `npm test` (full regression) | repo root | 0 |

## Tools
| Tool | Version |
|---|---|
| Node.js (runner `node:test`, built-in V8 coverage) | v24.22.2 |
| node-html-parser (dev dependency, page parsing) | 9.0.10 |

## Result
- Tests passed: **116/116** (17 new in `tests/unit/site/home-links.test.js`, 99 existing)
- Changed-line coverage: **N/A**. The only changed source file is `src/site/index.html`. It holds no executable lines, and the stack's coverage tool (V8 via `--experimental-test-coverage`) instruments JavaScript only. No line-coverage tool exists for HTML in this stack (checked: node built-in coverage; c8 or nyc not installed and JavaScript-only too). **Exception surfaced to the user.**
- Structural coverage instead: the tests assert all 5 added lines — the `<ol>` directly after the `<h1>`, its default numbering, exactly 3 `<li>` each holding one link, the exact texts and `href`s in order, no `target`, `<base>` or `tabindex`, and the existing `a:focus-visible` outline in `styles.css`. The link targets are served through `createServer()` from a temporary site folder (200), while a non-allow-listed page is refused (404).
- Baseline: 99 passed, 0 failed · Post-change: 116 passed, 0 failed · New failures: 0
- Test placement: PASS — 0 violations (`test-placement-check.log`)
- API contract tests: N/A — `reports/api-contract-test-evidence/story-2.2/evidence-manifest.md`
- Static evals, judge scores and scorecard: `reports/eval-evidence/story-2.2/`

## Artifacts
| File | What it is |
|---|---|
| `baseline-regression.log` | baseline on the freshly cut branch (99/99) |
| `unit-test-run.log` | raw output of the final passing run, with the coverage table |
| `coverage/lcov.info` | lcov report from the same run (JavaScript files only) |
| `coverage/changed-lines-coverage.json` | gate metric (N/A, with reason and structural coverage) |
| `full-regression.log` | whole suite after the change |
| `test-placement-check.log` | placement check |

## Exceptions and notes
- Self-healing: all loops 0 attempts used.
- The three link targets (Stories 3.1–3.3) do not exist yet on the base branch, so on the live site they answer 404 until those stories merge. Expected; not a defect of this story.
