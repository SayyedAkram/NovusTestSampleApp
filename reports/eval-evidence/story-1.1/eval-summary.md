### Eval Scorecard — Story 1.1 · **PASS**

| Check | Result | Threshold | Status |
|---|---|---|---|
| D1 Lint | no linter in the repo (looked for eslint) | 0 new | N/A |
| D2 Type check | 0 new errors (node --check) | 0 new | PASS |
| D3 Static security | no SAST tool in the repo (looked for semgrep, bandit) | 0 new | N/A |
| D4 Dependencies | 0 critical / 0 high new (npm audit) | 0 new | PASS |
| D5 Licences | 0 violations (MIT, ISC, BSD-2-Clause) | none disallowed | PASS |
| D6 Complexity | no complexity tool (looked for lizard, radon) | ≤ 15 | N/A |
| D7 Secrets | 0 findings | 0 | PASS |
| Unit coverage | 98% of changed lines (146/149) | ≥ 90% | PASS |
| API contract | no endpoint added or changed (static files only) | all applicable C1–C6 | N/A |
| Regression | 0 new failures (25/25 passing; baseline had no suite) | 0 new | PASS |
| J1 Architecture | 1.000 | ≥ 0.85 | PASS |
| J2 Security (OWASP 2025) | 0.975 | ≥ 0.85 | PASS |

**Verdict**: PASS · judge `claude-opus-5-5` · rubric v1.0.0 (from `architecture.md` v1.0.0)
**Self-healing**: all loops 0/3

#### J1 Architecture — criteria (weights renormalised over applicable criteria)

| ID | Weight | Score | Citation | Note or violation |
|---|---|---|---|---|
| J1-01 | 0.25 | 1.00 | src/server.js:50 | own-property lookup in the fixed ROUTES map; the file read uses only route.file (src/server.js:78) |
| J1-02 | 0.10 | 1.00 | src/server.js:78 | file bytes sent unchanged |
| J1-03 | 0.15 | N/A | — | no HTML page in this diff |
| J1-04 | 0.10 | 1.00 | src/server.js:70 | createServer({ siteDir }) factory; listens only under require.main === module |
| J1-05 | 0.15 | 1.00 | src/server.js:74 | 200 with matching type; 404 Not Found for unknown path and ENOENT; generic 500 otherwise |
| J1-06 | 0.10 | N/A | — | no navigation links in this diff |
| J1-07 | 0.10 | 1.00 | package.json:14 | no dependencies; only node-html-parser 9.0.10 as approved dev dependency |
| J1-08 | 0.05 | 1.00 | — | no auth, cookies, forms, storage, page JS, frameworks, TLS setup or templating |

#### J2 Security — criteria

| ID | Weight | Score | Citation | Note or violation |
|---|---|---|---|---|
| J2-A01 | 0.35 | 1.00 | src/server.js:50 | raw path must equal an allow-list key before fs is reached; encoded or traversal paths never match |
| J2-A02 | 0.25 | 0.90 | src/server.js:71 | no clientError handler: a malformed HTTP request gets the Node.js default 400 response, which carries none of the security headers (every handled response does, via send() at src/server.js:53) |
| J2-A03 | 0.10 | 1.00 | package.json:15 | exact version 9.0.10, lockfile committed with the manifest |
| J2-A09 | 0.10 | 1.00 | src/server.js:84 | logs the error code and the allow-listed file name only; no headers, env or stack |
| J2-A10 | 0.20 | 1.00 | src/server.js:91 | try/catch around the handler and fs callback error branch return the generic 500; tests cover both |
