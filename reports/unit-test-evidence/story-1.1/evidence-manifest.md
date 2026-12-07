# Evidence Manifest — Unit tests, coverage and regression — story-1.1

| Field | Value |
|---|---|
| Story | Story 1.1 — Serve the site on localhost (ADO 748) |
| Branch / head | story/1.1-serve-the-site-on-localhost @ 1edcd88 (uncommitted working tree) · base 1edcd88 |
| Generated | 2026-12-07T05:57:34Z |
| AIRE version | 1.1 |
| Status | PASS |

## Commands run
| # | Command | Working directory | Exit code |
|---|---|---|---|
| 1 | `ls tests/unit tests/api package.json` (baseline: no suite) | repo root | 2 |
| 2 | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-reporter=spec --test-reporter-destination=unit-test-run.log --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.js"` | repo root | 0 |
| 3 | `node changed-cov.js` (git diff vs base intersected with lcov DA records; new files count every line) | repo root | 0 |
| 4 | `npm test` (full regression) | repo root | 0 |

## Tools
| Tool | Version |
|---|---|
| Node.js (runner `node:test`, built-in V8 coverage) | v24.22.2 |
| npm | 11.19.1 |

## Result
- Tests passed: **25/25**
- Changed lines covered: **146/149, 98.0%** (`src/server.js`; uncovered lines 64–66: the response-already-started branch of `sendServerError`) · Threshold 90% · **PASS**
- Whole-file coverage (transparency): lines 97.99%, branches 82.86%, functions 100%
- Baseline: no test suite (0 tests) · Post-change: 25 passed, 0 failed · New failures: 0
- Test placement: PASS — 0 violations (`test-placement-check.log`)
- API contract tests: N/A — recorded in `reports/api-contract-test-evidence/story-1.1/evidence-manifest.md`
- Static evals, judge scores and scorecard: `reports/eval-evidence/story-1.1/`

## Artifacts
| File | What it is |
|---|---|
| `baseline-regression.log` | baseline on the freshly cut branch (no suite) |
| `unit-test-run.log` | raw spec-reporter output of the final passing run, with the coverage table |
| `coverage/lcov.info` | lcov report from the same run |
| `coverage/changed-lines-coverage.json` | gate metric |
| `full-regression.log` | whole suite after the change |
| `test-placement-check.log` | placement check |

## Exceptions and notes
- `package.json` `test` script is `node --test "tests/unit/**/*.test.js"` instead of `node --test tests/unit/` (package-dependencies.md Section 3): Node 24 does not accept a folder argument (verified: it fails), the glob runs the same files including `tests/unit/site/`. Recorded as a plan deviation.
- Self-healing: SH-LOOP-1, SH-LOOP-2, SH-LOOP-3 — 0 attempts used.
