# Evidence Manifest — API contract tests — story-3.2

| Field | Value |
|---|---|
| Story | Story 3.2 — Contact Information page (ADO 754) |
| Generated | 2026-12-07T07:50:38Z |
| AIRE version | 1.1 |
| Status | N/A — no endpoint added or changed |

The story adds one static page (`src/site/contact-information.html`) that the existing allow-list already serves; no
route, handler or request contract changes (`spec/plans/architecture.md` Section 5). Serving the page
through the real server is exercised by `tests/unit/site/contact-information.test.js`.
