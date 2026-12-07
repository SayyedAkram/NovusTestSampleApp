### Eval Scorecard — Story 1.2 · **PASS**

| Check | Result | Threshold | Status |
|---|---|---|---|
| D1 Lint | no linter in the repo (looked for eslint) | 0 new | N/A |
| D2 Type check | 0 new errors (node --check) | 0 new | PASS |
| D3 Static security | no SAST tool in the repo (looked for semgrep, bandit) | 0 new | N/A |
| D4 Dependencies | 0 critical / 0 high new (npm audit; no dependency change) | 0 new | PASS |
| D5 Licences | 0 violations (no package added or changed) | none disallowed | PASS |
| D6 Complexity | no complexity tool (looked for lizard, radon) | ≤ 15 | N/A |
| D7 Secrets | 0 findings (2 pattern matches triaged: `/etc/passwd` test inputs, not credentials) | 0 | PASS |
| Unit coverage | no testable source changed (test file only); `src/server.js` whole file 97.99% | ≥ 90% | N/A |
| API contract | no endpoint added or changed (static files only) | all applicable C1–C6 | N/A |
| Regression | 0 new failures (62/62 passing; baseline 25/25) | 0 new | PASS |
| J1 Architecture | 1.000 | ≥ 0.85 | PASS |
| J2 Security (OWASP 2025) | 1.000 | ≥ 0.85 | PASS |

**Verdict**: PASS · judge `claude-opus-5-5` · rubric v1.0.0 (from `architecture.md` v1.0.0)
**Self-healing**: SH-LOOP-1 1/3 (a test assertion defect, fixed); all other loops 0/3

#### J1 Architecture — criteria (weights renormalised over applicable criteria)

| ID | Weight | Score | Citation | Note or violation |
|---|---|---|---|---|
| J1-01 | 0.25 | N/A | — | no routing or file-read code in this diff (src/server.js unchanged) |
| J1-02 | 0.10 | N/A | — | no response-body code in this diff |
| J1-03 | 0.15 | N/A | — | no HTML page in this diff |
| J1-04 | 0.10 | 1.00 | tests/unit/server-refusals.test.js:76 | tests use the createServer({ siteDir, logError }) factory against a temporary site folder |
| J1-05 | 0.15 | N/A | — | no status-code code in this diff; the tests assert the existing 404/500 behaviour |
| J1-06 | 0.10 | N/A | — | no navigation links in this diff |
| J1-07 | 0.10 | 1.00 | tests/unit/server-refusals.test.js:5 | tests require only node: built-ins; no dependency added |
| J1-08 | 0.05 | 1.00 | — | nothing out of scope added |

#### J2 Security — criteria

| ID | Weight | Score | Citation | Note or violation |
|---|---|---|---|---|
| J2-A01 | 0.35 | 1.00 | tests/unit/server-refusals.test.js:127 | 16 traversal variants each assert 404 with zero fs.readFile calls; a sweep asserts every read stays inside the site folder |
| J2-A02 | 0.25 | N/A | — | no header or configuration code in this diff (Story 1.3) |
| J2-A03 | 0.10 | N/A | — | no dependency change |
| J2-A09 | 0.10 | 1.00 | tests/unit/server-refusals.test.js:229 | the logged line carries only the error code and allow-listed file name |
| J2-A10 | 0.20 | 1.00 | tests/unit/server-refusals.test.js:221 | the generic 500 body has no path, code or stack, and the server keeps serving |
