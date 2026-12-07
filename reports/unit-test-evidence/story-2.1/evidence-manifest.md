# Evidence Manifest — Unit tests, coverage and regression — story-2.1

| Field | Value |
|---|---|
| Story | Story 2.1 — Welcome User home page heading (ADO 751) |
| Branch / head | story/2.1-welcome-user-home-page-heading @ 7d0b744 (uncommitted working tree) · base 7d0b744 |
| Generated | 2026-12-07T07:01:00Z |
| AIRE version | 1.1 |
| Status | PASS (unit tests) · line-coverage gate N/A — changed source is HTML and CSS (no executable lines) |

## Commands run
| # | Command | Working directory | Exit code |
|---|---|---|---|
| 1 | `npm test` (baseline on the fresh branch) | repo root | 0 |
| 2 | `node --test tests/unit/site/home-heading.test.js` | repo root | 0 |
| 3 | `node --test --experimental-test-coverage --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.js"` | repo root | 0 |
| 4 | `npm test` (full regression) | repo root | 0 |

## Tools
| Tool | Version |
|---|---|
| Node.js (runner `node:test`, built-in V8 coverage) | v24.22.2 |
| node-html-parser (dev dependency, page parsing) | 9.0.10 |

## Result
- Tests passed: **85/85** (23 new in `tests/unit/site/home-heading.test.js`, 62 existing)
- Changed-line coverage: **N/A**. The changed source files are `src/site/index.html` and `src/site/styles.css`. They hold no executable lines, and the stack's coverage tool (V8 via `--experimental-test-coverage`) instruments JavaScript only. No line-coverage tool exists for HTML or CSS in this stack (checked: node built-in coverage, c8 or nyc not installed and JavaScript-only too). **Exception surfaced to the user.**
- Structural coverage instead: the tests assert every element of `index.html` (doctype, `lang`, charset, viewport, title, stylesheet link, `body > main > h1`) and every rule of `styles.css` (9/9 selectors, enforced by a test that fails if a new rule is added without a check), including the WCAG contrast of every colour: text 17.40:1, link 6.39:1, visited 9.39:1, focus outline 17.40:1.
- Baseline: 62 passed, 0 failed · Post-change: 85 passed, 0 failed · New failures: 0
- Test placement: PASS — 0 violations (`test-placement-check.log`)
- API contract tests: N/A — `reports/api-contract-test-evidence/story-2.1/evidence-manifest.md`
- Static evals, judge scores and scorecard: `reports/eval-evidence/story-2.1/`

## Artifacts
| File | What it is |
|---|---|
| `baseline-regression.log` | baseline on the freshly cut branch (62/62) |
| `unit-test-run.log` | raw output of the final passing run, with the coverage table |
| `coverage/lcov.info` | lcov report from the same run (JavaScript files only) |
| `coverage/changed-lines-coverage.json` | gate metric (N/A, with reason and structural coverage) |
| `full-regression.log` | whole suite after the change |
| `test-placement-check.log` | placement check |

## Exceptions and notes
- Self-healing: all loops 0 attempts used.
