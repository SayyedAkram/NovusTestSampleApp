# Evidence Manifest — API contract tests — story-2.2

| Field | Value |
|---|---|
| Story | Story 2.2 — Home page link list (ADO 752) |
| Generated | 2026-12-07T07:34:19Z |
| AIRE version | 1.1 |
| Status | N/A — no endpoint added or changed |

The story adds a numbered list of three links to `src/site/index.html`; no route, handler or request
contract changes (`spec/plans/architecture.md` Section 5). The three link targets are already on the
server's allow-list; serving them is exercised by `tests/unit/site/home-links.test.js`.
