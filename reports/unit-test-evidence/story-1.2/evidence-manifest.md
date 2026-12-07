# Evidence Manifest — Unit tests, coverage and regression — story-1.2

| Field | Value |
|---|---|
| Story | Story 1.2 — Refuse unknown and unsafe paths (ADO 749) |
| Branch / head | story/1.2-refuse-unknown-and-unsafe-paths @ 0594bd4 (uncommitted working tree) · base 0594bd4 |
| Generated | 2026-12-07T06:32:00Z |
| AIRE version | 1.1 |
| Status | PASS (unit tests) · coverage gate N/A — no testable source changed |

## Commands run
| # | Command | Working directory | Exit code |
|---|---|---|---|
| 1 | `npm test` (baseline on the fresh branch) | repo root | 0 |
| 2 | `node --test tests/unit/server-refusals.test.js` (first run: 36/37, see self-healing) | repo root | 1 |
| 3 | `node --test --experimental-test-coverage --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.js"` | repo root | 0 |
| 4 | `git diff --name-only 0594bd4` (changed source lines: none) | repo root | 0 |
| 5 | `npm test` (full regression) | repo root | 0 |

## Tools
| Tool | Version |
|---|---|
| Node.js (runner `node:test`, built-in V8 coverage) | v24.22.2 |

## Result
- Tests passed: **62/62** (37 new in `tests/unit/server-refusals.test.js`, 25 existing)
- Changed-line coverage: **N/A** — the story changes no testable source; the diff is the new test file only. `src/server.js` is unchanged because Story 1.1 already enforces every refusal (its recorded scope decision). Whole-file coverage of `src/server.js` from the same run, for transparency: 146/149 lines, 97.99% (uncovered 64–66: the response-already-started branch of `sendServerError`).
- Baseline: 25 passed, 0 failed · Post-change: 62 passed, 0 failed · New failures: 0
- Test placement: PASS — 0 violations (`test-placement-check.log`)
- API contract tests: N/A — `reports/api-contract-test-evidence/story-1.2/evidence-manifest.md`
- Static evals, judge scores and scorecard: `reports/eval-evidence/story-1.2/`

## Self-healing
| Loop | Attempt | Failure | Root cause | Fix | Verification |
|---|---|---|---|---|---|
| SH-LOOP-1 | 1 of 3 | `the response is a plain 500 with no stack trace, error code or path` — body leaks "Error" | test defect: the leak list held `Error`, which the expected generic body `Internal Server Error` contains | the leak check now looks for the stack-trace form `Error:` | command 3: 62/62 pass |

## Artifacts
| File | What it is |
|---|---|
| `baseline-regression.log` | baseline on the freshly cut branch (25/25) |
| `unit-test-run.log` | raw output of the final passing run, with the coverage table |
| `coverage/lcov.info` | lcov report from the same run |
| `coverage/changed-lines-coverage.json` | gate metric (N/A, with reason and whole-file figure) |
| `full-regression.log` | whole suite after the change |
| `test-placement-check.log` | placement check |
