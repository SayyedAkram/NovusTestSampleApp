# Code Security Review Report

**Date**: 2026-12-07
**Reviewer**: AI Security Audit (AIRE Security Baseline)
**Rules Source**: `aire-workflow/extensions/security/baseline/security-baseline.md`
**Project**: NovusTestSampleApp — Welcome site (Epic 737)
**Tech Stack**: Node.js 24 (CommonJS, built-in `node:http`, `node:fs`, `node:path`), static HTML and CSS
**Scan Scope**: This story's diff and the attack surface it reaches (diff-scoped run) — Story 1.1 (ADO 748), code review v1. Files: `src/server.js`, `tests/unit/server.test.js`, `package.json`, `package-lock.json`. Attack surface: one HTTP listener on 127.0.0.1, request path as the only input, read-only file access to the site folder.

---

## Executive Summary

- **Total Findings**: 3
- **Critical/Blocker**: 0
- **High**: 0
- **Medium**: 2
- **Low**: 1
- **Security Rules Checked**: 16/16
- **Rules Compliant**: 5/16
- **Rules Non-Compliant**: 3/16 (Medium/Low only — advisory)
- **Rules N/A**: 8/16
- **Overall Risk Rating**: Low

---

## Findings Summary Table

| # | Severity | Security Rule | Title | File(s) | Line(s) |
|---|----------|--------------|-------|---------|---------|
| 1 | Medium | SECURITY-04 | Malformed-request 400 responses carry no security headers | `src/server.js` | 71 |
| 2 | Medium | SECURITY-03 | Console logging instead of a structured logger | `src/server.js` | 39-41, 125 |
| 3 | Low | SECURITY-10 | No documented dependency-scan step or SBOM | `package.json` | — |

---

## Critical / Blocker Findings

None.

## High Findings

None.

## Medium Findings

### [SEC-001] Malformed-request 400 responses carry no security headers
- **Severity**: Medium
- **Security Rule**: SECURITY-04 — HTTP Security Headers
- **Verification Criteria Violated**: "Middleware or response interceptor sets all required headers"
- **File(s)**: `src/server.js` (Line 71)
- **Description**: Every response the request handler writes goes through `send()` (line 53) and carries all five headers. A request that Node's HTTP parser rejects before the handler runs (for example a malformed request line) gets Node's built-in `400 Bad Request`, written by the default `clientError` behaviour, with no headers. The body is empty and no HTML is served, so there is nothing for CSP or framing protection to protect.
- **Evidence**: `return http.createServer((req, res) => {` — no `server.on('clientError', ...)` handler.
- **Impact**: None practical on a loopback-only, read-only static site; noted for completeness.
- **Remediation**: Optional: add a `clientError` handler that writes `HTTP/1.1 400 Bad Request` with the same headers and closes the socket (Story 1.3 owns the headers and may take this).
- **References**: CWE-693, OWASP A02:2025

### [SEC-002] Console logging instead of a structured logger
- **Severity**: Medium
- **Security Rule**: SECURITY-03 — Application-Level Logging
- **Verification Criteria Violated**: "Every service/function entry point includes a configured logger"; "Log configuration routes output to a centralized log service"
- **File(s)**: `src/server.js` (Lines 39-41, 125)
- **Description**: The server writes a start-up line to stdout and error codes to stderr with `console`, as `architecture.md` Section 6 (Logging) decided for this local-only tool. There is no logging framework, timestamp, correlation ID or central log service. No sensitive data is logged: only error codes, the allow-listed file name and the port. The one value that is not fixed, the `PORT` text echoed in the `Invalid PORT` message, comes from the operator's own environment, not from a request.
- **Impact**: Low for a single-user loopback process. The architecture's logging decision should be recorded as a security decision (architecture Section 11 currently says "None").
- **Remediation**: Record the deviation in `architecture.md` Section 11 at the next amendment, or adopt a structured logger if the site ever leaves localhost.
- **References**: CWE-778, OWASP A09:2025

## Low Findings

### [SEC-003] No documented dependency-scan step or SBOM
- **Severity**: Low
- **Security Rule**: SECURITY-10 — Software Supply Chain Security
- **Verification Criteria Violated**: "A dependency vulnerability scanning step is included in CI/CD or documented in build instructions"
- **File(s)**: `package.json`
- **Description**: The one dependency is a dev dependency pinned exactly (`9.0.10`) with a committed lockfile and 0 advisories (`npm audit`, evidence D4). There is no CI and no build instruction naming `npm audit`, and no SBOM (no production deployment exists).
- **Impact**: Minimal; local tool with no runtime dependencies.
- **Remediation**: Document `npm audit` in the README when one is written.
- **References**: CWE-1104, OWASP A03:2025

## Security Baseline Compliance Matrix

| Security Rule | Rule Name | Status | Findings |
|---|---|---|---|
| SECURITY-01 | Encryption at Rest and in Transit | N/A — no data store; HTTP on loopback only, TLS out of scope (architecture Section 10) | 0 |
| SECURITY-02 | Access Logging on Network Intermediaries | N/A — no load balancer, gateway or CDN | 0 |
| SECURITY-03 | Application-Level Logging | Non-Compliant (Medium, advisory) | 1 |
| SECURITY-04 | HTTP Security Headers | Non-Compliant (Medium, advisory) — all handled responses compliant; `Referrer-Policy: no-referrer` is stricter than the baseline value | 1 |
| SECURITY-05 | Input Validation | Compliant — the request path must equal an allow-list key (`src/server.js:50`); `PORT` validated as 0–65535 | 0 |
| SECURITY-06 | Least-Privilege Access Policies | N/A — no IAM policies or roles | 0 |
| SECURITY-07 | Restrictive Network Configuration | Compliant — binds to 127.0.0.1 only (`src/server.js:125`) | 0 |
| SECURITY-08 | Application-Level Access Control | N/A — public, read-only static files, no resources to authorize (architecture Section 6) | 0 |
| SECURITY-09 | Security Hardening | Compliant — no directory listing (allow-list), generic 404/500 bodies, no defaults or sample apps | 0 |
| SECURITY-10 | Software Supply Chain Security | Non-Compliant (Low, advisory) — pinned and locked; no documented scan step | 1 |
| SECURITY-11 | Secure Design Principles | N/A for rate limiting — not public-facing (loopback); misuse (traversal) addressed in REQ-NF-06 | 0 |
| SECURITY-12 | Authentication and Credential Management | N/A — no authentication; no credentials in source (D7: 0) | 0 |
| SECURITY-13 | Software and Data Integrity | N/A — no deserialization, XML or external scripts; HTML parser is test-only | 0 |
| SECURITY-14 | Alerting and Monitoring | N/A — no authentication or authorization events; local process | 0 |
| SECURITY-15 | Exception Handling and Fail-Safe Defaults | Compliant — fs errors handled, handler try/catch returns generic 500, listen errors reported, invalid `PORT` exits 1 | 0 |
| SECURITY-16 | Cryptographic Standards | N/A — no cryptography | 0 |

## OWASP Reference Mapping

SEC-001 → A02:2025 · SEC-002 → A09:2025 · SEC-003 → A03:2025

## Recommendations Priority

### Immediate (Blocks Deployment)
None.
### Short-Term (Current Sprint)
SEC-001 can be taken by Story 1.3 (security headers).
### Medium-Term (Current Release)
SEC-002: record the logging decision in architecture.md Section 11.
### Long-Term (Backlog)
SEC-003.

## Appendix

### Methodology
Manual review of the diff against each rule's verification criteria; evidence from the story's gate run (unit tests 25/25, `npm audit` 0, D7 0).

### Excluded from Scope
Everything outside this story's diff (the AIRE framework files, `packages/`, `framework-tests/`).
