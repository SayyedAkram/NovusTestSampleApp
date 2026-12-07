# Evidence Manifest — Unit tests, coverage and regression — story-3.1

| Field | Value |
|---|---|
| Story | Story 3.1 — Personal Information page (ADO 753) |
| Branch / head | story/3.1-personal-information-page @ cbccfac (uncommitted working tree) · base cbccfac |
| Generated | 2026-12-07T07:43:00Z |
| AIRE version | 1.1 |
| Status | PASS (unit tests) · line-coverage gate N/A — changed source is HTML (no executable lines) |

## Commands run
| # | Command | Working directory | Exit code |
|---|---|---|---|
| 1 | `npm test` (baseline on the fresh branch) | repo root | 0 |
| 2 | `node --test tests/unit/site/personal-information.test.js` | repo root | 0 |
| 3 | `node --test --experimental-test-coverage --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.js"` | repo root | 0 |
| 4 | `npm test` (full regression) | repo root | 0 |

## Tools
| Tool | Version |
|---|---|
| Node.js (runner `node:test`, built-in V8 coverage) | v24.22.2 |
| node-html-parser (dev dependency, page parsing) | 9.0.10 |

## Result
- Tests passed: **137/137** (21 new in `tests/unit/site/personal-information.test.js`, 116 existing)
- Changed-line coverage: **N/A**. The only changed source file is `src/site/personal-information.html`. It holds no executable lines, and the stack's coverage tool (V8 via `--experimental-test-coverage`) instruments JavaScript only. No line-coverage tool exists for HTML in this stack (checked: node built-in coverage; c8 or nyc not installed and JavaScript-only too). **Exception surfaced to the user.**
- Structural coverage instead: the tests assert every element of personal-information.html asserted (doctype, lang, charset, viewport, title, stylesheet link, a.back-home, main > h1) plus the body's exact contents; the "Back to Home" link (text, `href="/"`, `class="back-home"`, no `target` or `tabindex`); the shared `styles.css` rules it relies on (centred `h1`, top-right `.back-home`, `a:focus-visible` outline); and the page served through `createServer()` with `/` returning the home page that links back to it.
- Baseline: 116 passed, 0 failed · Post-change: 137 passed, 0 failed · New failures: 0
- Test placement: PASS — 0 violations (`test-placement-check.log`)
- API contract tests: N/A — `reports/api-contract-test-evidence/story-3.1/evidence-manifest.md`
- Static evals, judge scores and scorecard: `reports/eval-evidence/story-3.1/`

## Artifacts
| File | What it is |
|---|---|
| `baseline-regression.log` | baseline on the freshly cut branch (116/116) |
| `unit-test-run.log` | raw output of the final passing run, with the coverage table |
| `coverage/lcov.info` | lcov report from the same run (JavaScript files only) |
| `coverage/changed-lines-coverage.json` | gate metric (N/A, with reason and structural coverage) |
| `full-regression.log` | whole suite after the change |
| `test-placement-check.log` | placement check |

## Exceptions and notes
- Self-healing: all loops 0 attempts used.
- Test plan: `test-plans/737-welcome-home-page-with-info-page-navigation/753-personal-information-page/` (12 cases) on the base branch.
