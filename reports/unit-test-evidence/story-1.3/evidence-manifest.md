# Evidence Manifest — Unit tests, coverage and regression — story-1.3

| Field | Value |
|---|---|
| Story | Story 1.3 — Send security headers on every response (ADO 750) |
| Branch / head | story/1.3-send-security-headers-on-every-response @ 17a9e2a (uncommitted working tree) · base 17a9e2a |
| Generated | 2026-12-07T07:18:00Z |
| AIRE version | 1.1 |
| Status | PASS |

## Commands run
| # | Command | Working directory | Exit code |
|---|---|---|---|
| 1 | `npm test` (baseline on the fresh branch) | repo root | 0 |
| 2 | `node --test tests/unit/server-headers.test.js` | repo root | 0 |
| 3 | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.js"` | repo root | 0 |
| 4 | `node changed-cov.js story-1.3 coverage/lcov.info 17a9e2a… coverage/changed-lines-coverage.json src/server.js` (git diff vs base intersected with lcov DA records) | repo root | 0 |
| 5 | `npm test` (full regression) | repo root | 0 |

## Tools
| Tool | Version |
|---|---|
| Node.js (runner `node:test`, built-in V8 coverage) | v24.22.2 |

## Result
- Tests passed: **99/99** (14 new in `tests/unit/server-headers.test.js`, 85 existing)
- Changed lines covered: **26/26, 100%** (`src/server.js`) · Threshold 90% · **PASS**
- Whole-file coverage (transparency): lines 98.28%, branches 92.31%, functions 100% (uncovered 77–79: the pre-existing response-already-started branch of `sendServerError`)
- Baseline: 85 passed, 0 failed · Post-change: 99 passed, 0 failed · New failures: 0
- Test placement: PASS — 0 violations (`test-placement-check.log`)
- API contract tests: N/A — `reports/api-contract-test-evidence/story-1.3/evidence-manifest.md`
- Static evals, judge scores and scorecard: `reports/eval-evidence/story-1.3/`

## Artifacts
| File | What it is |
|---|---|
| `baseline-regression.log` | baseline on the freshly cut branch (85/85) |
| `unit-test-run.log` | raw output of the final passing run, with the coverage table |
| `coverage/lcov.info` | lcov report from the same run |
| `coverage/changed-lines-coverage.json` | gate metric |
| `full-regression.log` | whole suite after the change |
| `test-placement-check.log` | placement check |

## Exceptions and notes
- Self-healing: all loops 0 attempts used.
