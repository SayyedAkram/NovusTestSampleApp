# Evidence Manifest — API contract tests — story-3.3

| Field | Value |
|---|---|
| Story | Story 3.3 — Hobby page (ADO 755) |
| Generated | 2026-12-07T07:55:17Z |
| AIRE version | 1.1 |
| Status | N/A — no endpoint added or changed |

The story adds one static page (`src/site/hobby.html`) that the existing allow-list already serves; no
route, handler or request contract changes (`spec/plans/architecture.md` Section 5). Serving the page
through the real server is exercised by `tests/unit/site/hobby.test.js`.
