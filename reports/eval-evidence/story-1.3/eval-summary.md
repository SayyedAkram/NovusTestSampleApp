### Eval Scorecard — Story 1.3 · **PASS**

| Check | Result | Threshold | Status |
|---|---|---|---|
| D1 Lint | no linter in the repo (looked for eslint) | 0 new | N/A |
| D2 Type check | 0 new errors (node --check) | 0 new | PASS |
| D3 Static security | no SAST tool in the repo (looked for semgrep, bandit) | 0 new | N/A |
| D4 Dependencies | 0 critical / 0 high new (npm audit; no dependency change) | 0 new | PASS |
| D5 Licences | 0 violations (no package added or changed) | none disallowed | PASS |
| D6 Complexity | no complexity tool (looked for lizard, radon) | ≤ 15 | N/A |
| D7 Secrets | 0 findings | 0 | PASS |
| Unit coverage | 100% of changed lines (26/26) | ≥ 90% | PASS |
| API contract | no endpoint added or changed (static files only) | all applicable C1–C6 | N/A |
| Regression | 0 new failures (99/99 passing; baseline 85/85) | 0 new | PASS |
| J1 Architecture | 1.000 | ≥ 0.85 | PASS |
| J2 Security (OWASP 2025) | 1.000 | ≥ 0.85 | PASS |

**Verdict**: PASS · judge `claude-opus-5-5` · rubric v1.0.0 (from `architecture.md` v1.0.0)
**Self-healing**: all loops 0/3

#### J1 Architecture — criteria (weights renormalised over applicable criteria)

| ID | Weight | Score | Citation | Note or violation |
|---|---|---|---|---|
| J1-01 | 0.25 | N/A | — | routing unchanged in this diff |
| J1-02 | 0.10 | 1.00 | src/server.js:44 | the new 400 is a fixed string; page markup is never read or rewritten |
| J1-03 | 0.15 | N/A | — | no HTML page in this diff |
| J1-04 | 0.10 | 1.00 | src/server.js:118 | handler registered inside the createServer() factory |
| J1-05 | 0.15 | 1.00 | src/server.js:90 | 200/404/500 contract unchanged; malformed requests get a fixed plain-text 400 |
| J1-06 | 0.10 | N/A | — | no navigation links in this diff |
| J1-07 | 0.10 | 1.00 | tests/unit/server-headers.test.js:11 | built-ins only; no dependency added |
| J1-08 | 0.05 | 1.00 | — | nothing out of scope added |

#### J2 Security — criteria

| ID | Weight | Score | Citation | Note or violation |
|---|---|---|---|---|
| J2-A01 | 0.35 | N/A | — | allow-list unchanged in this diff |
| J2-A02 | 0.25 | 1.00 | src/server.js:44 | the parser-level 400 now carries every security header, closing the Story 1.1 gap (J2-A02 0.9); CSP unweakened |
| J2-A03 | 0.10 | N/A | — | no dependency change |
| J2-A09 | 0.10 | N/A | — | no logging added |
| J2-A10 | 0.20 | 1.00 | src/server.js:85 | generic 400 echoes no request data; reset or unwritable sockets destroyed; server keeps serving |
