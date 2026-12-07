# Evidence Manifest — API contract tests — story-1.2

| Field | Value |
|---|---|
| Story | Story 1.2 — Refuse unknown and unsafe paths (ADO 749) |
| Generated | 2026-12-07T06:32:00Z |
| AIRE version | 1.1 |
| Status | N/A — no endpoint added or changed |

The story adds no route, controller, handler or resolver: the static server's request handling is
unchanged, and there are no API endpoints with request bodies, parameters or authentication
(`spec/plans/architecture.md` Section 5). The refusal behaviour (404 for unknown, traversal and folder
paths; generic 500) is exercised through a real loopback socket by `tests/unit/server-refusals.test.js`
(62/62 passing in the full suite, E1).
