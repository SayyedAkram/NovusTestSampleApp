# Evidence Manifest — API contract tests — story-1.1

| Field | Value |
|---|---|
| Story | Story 1.1 — Serve the site on localhost (ADO 748) |
| Generated | 2026-12-07T05:57:34Z |
| AIRE version | 1.1 |
| Status | N/A — no endpoint added or changed |

The story adds a static file server: there is no route, controller, handler or resolver with a request
body, parameters or authentication (`spec/plans/architecture.md` Section 5 — "There are no API endpoints
with request bodies, parameters or authentication"). Contract source checked: architecture.md Section 5;
no API spec in New References; no OpenAPI document. The HTTP behaviour (status codes, content types,
headers, error bodies) is exercised through a real loopback socket by the unit tests in
`tests/unit/server.test.js` (25/25 passing, E1).
