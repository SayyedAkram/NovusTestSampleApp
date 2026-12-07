# Evidence Manifest — API contract tests — story-1.3

| Field | Value |
|---|---|
| Story | Story 1.3 — Send security headers on every response (ADO 750) |
| Generated | 2026-12-07T07:17:41Z |
| AIRE version | 1.1 |
| Status | N/A — no endpoint added or changed |

The story adds response headers to the existing static-file responses and a fixed reply for
malformed requests; no route, request body, parameter or authentication contract exists
(`spec/plans/architecture.md` Section 5). The headers on 200, 404, 500 and the parser-level 400 are
exercised over a real loopback socket by `tests/unit/server-headers.test.js`.
