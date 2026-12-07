### Eval Scorecard — Story 2.2 · **PASS**

| Check | Result | Threshold | Status |
|---|---|---|---|
| D1 Lint | no linter in the repo (looked for eslint, stylelint, htmlhint) | 0 new | N/A |
| D2 Type check | 0 new errors (node --check) | 0 new | PASS |
| D3 Static security | no SAST tool in the repo (looked for semgrep, bandit) | 0 new | N/A |
| D4 Dependencies | 0 critical / 0 high new (npm audit; no dependency change) | 0 new | PASS |
| D5 Licences | 0 violations (no package added or changed) | none disallowed | PASS |
| D6 Complexity | no complexity tool (looked for lizard, radon) | ≤ 15 | N/A |
| D7 Secrets | 0 findings | 0 | PASS |
| Unit coverage | changed source is HTML (no executable lines); structural: the list, its 3 items and every link's text, href and attributes asserted | ≥ 90% | N/A |
| API contract | no endpoint added or changed (markup only; targets on the existing allow-list) | all applicable C1–C6 | N/A |
| Regression | 0 new failures (116/116 passing; baseline 99/99) | 0 new | PASS |
| J1 Architecture | 1.000 | ≥ 0.85 | PASS |
| J2 Security (OWASP 2025) | 1.000 | ≥ 0.85 | PASS |

**Verdict**: PASS · judge `claude-opus-5-5` · rubric v1.0.0 (from `architecture.md` v1.0.0)
**Self-healing**: all loops 0/3

#### J1 Architecture — criteria (weights renormalised over applicable criteria)

| ID | Weight | Score | Citation | Note or violation |
|---|---|---|---|---|
| J1-01 | 0.25 | N/A | — | no server code in this diff |
| J1-02 | 0.10 | N/A | — | no server code in this diff |
| J1-03 | 0.15 | 1.00 | src/site/index.html:12 | the list is plain markup; no script, style block or style attribute added; styling comes from the existing styles.css |
| J1-04 | 0.10 | N/A | — | no server code in this diff |
| J1-05 | 0.15 | N/A | — | no response code in this diff |
| J1-06 | 0.10 | 1.00 | src/site/index.html:13 | relative page links personal-information.html, contact-information.html, hobby.html (lines 13-15); no target attribute; all three are on the Section 3 allow-list |
| J1-07 | 0.10 | 1.00 | tests/unit/site/home-links.test.js:12 | no dependency added; the test uses the approved node-html-parser dev dependency |
| J1-08 | 0.05 | 1.00 | — | no JavaScript in the page, no forms, storage, frameworks or templating |

#### J2 Security — criteria

| ID | Weight | Score | Citation | Note or violation |
|---|---|---|---|---|
| J2-A01 | 0.35 | N/A | — | no request handling in this diff; the link targets are already allow-listed |
| J2-A02 | 0.25 | 1.00 | src/site/index.html:12 | the list adds no inline script or style, so the strict CSP stays unweakened; no listing introduced |
| J2-A03 | 0.10 | N/A | — | no dependency change |
| J2-A09 | 0.10 | N/A | — | no logging in this diff |
| J2-A10 | 0.20 | N/A | — | no error handling in this diff |
