# Evidence Manifest — API contract tests — story-2.1

| Field | Value |
|---|---|
| Story | Story 2.1 — Welcome User home page heading (ADO 751) |
| Generated | 2026-12-07T07:00:35Z |
| AIRE version | 1.1 |
| Status | N/A — no endpoint added or changed |

The story adds two static site files (`src/site/index.html`, `src/site/styles.css`) that the existing
allow-list already serves; no route, handler or request contract changes (`spec/plans/architecture.md`
Section 5). Serving both files through the real server is exercised by `tests/unit/site/home-heading.test.js`.
