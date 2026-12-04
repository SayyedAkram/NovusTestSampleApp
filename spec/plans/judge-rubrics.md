# Judge Rubrics

> Rubric version: 1.0.0 · Derived: 2026-12-04T12:11:26Z · AIRE: v1.1

## J1 — Architecture conformance

| ID | Criterion | Scores 0 when the diff shows | Weight | Source |
|---|---|---|---|---|
| J1-01 | The server maps request paths through a fixed allow-list, never a filesystem lookup from the URL | a file path built from the request URL (for example `path.join(root, req.url)`) or any path not in the Section 3 map being read | 0.25 | architecture.md Section 3 |
| J1-02 | The server never reads, rewrites or templates page markup | page content modified, concatenated or generated in `src/server.js` | 0.10 | architecture.md Section 3 |
| J1-03 | Pages contain no scripts and no inline styles; all styling lives in `styles.css` | a `<script>` element, an inline `style` attribute, or a `<style>` block in an HTML page; a second stylesheet | 0.15 | architecture.md Sections 3, 10 |
| J1-04 | `src/server.js` exports a server factory for a given site folder and listens only when run directly | listening at module load when imported, or a hard-coded site folder with no way to pass another | 0.10 | architecture.md Section 3 |
| J1-05 | Responses follow the contract: 200 with the matching content type; 404 `Not Found` for anything outside the allow-list or a missing file; 500 generic body otherwise | a different status, body or content type for those cases | 0.15 | architecture.md Section 5 |
| J1-06 | Navigation links follow the contract: relative page links from home, "Back to Home" to `/`, no `target` attribute | a `target` attribute, an absolute external URL, or a different link target | 0.10 | architecture.md Section 5 |
| J1-07 | Only Node.js built-ins at runtime; only the approved dev dependency | a new entry in `dependencies`, or any package not in package-dependencies.md | 0.10 | architecture.md Sections 6, 7, 10 |
| J1-08 | No out-of-scope architecture is added | authentication, cookies, forms, storage, JavaScript in pages, frameworks, TLS setup, templating | 0.05 | architecture.md Section 10 |

Not included: architecture.md Section 4 (no data — nothing to check) and Section 8 (local process
only — nothing in a diff to check beyond J1-04).

## J2 — Security (OWASP Top 10:2025)

| ID | Criterion | Scores 0 when the diff shows | Weight | Source |
|---|---|---|---|---|
| J2-A01 | No file outside the site folder can be served (path traversal) | a request path, decoded or not, reaching `fs` without passing the allow-list | 0.35 | OWASP A01 · SECURITY-05, SECURITY-08 |
| J2-A02 | Security headers are set on every response and directory listing is impossible | a response path that skips the four headers, a weakened CSP (`unsafe-inline`, `*`, script sources), or a folder listing | 0.25 | OWASP A02 · SECURITY-04, SECURITY-09 |
| J2-A03 | Dependencies are pinned exactly with a committed lockfile | a version range (`^`, `~`, `*`, `latest`) in `package.json`, or a manifest change without the lockfile | 0.10 | OWASP A03 · SECURITY-10 |
| J2-A09 | Logs carry no sensitive values | logging of request headers, environment variables or full error objects with stack traces | 0.10 | OWASP A09 · SECURITY-03 |
| J2-A10 | Exceptional conditions return a generic error | a stack trace, Node.js error message or filesystem path in a response body; an unhandled error crashing the server on a bad request | 0.20 | OWASP A10 · SECURITY-15 |

Left out, with the reason:
- **A04 Cryptographic Failures** — no cryptography, secrets or TLS (loopback-only by requirement).
- **A05 Injection** — no queries, shell calls or HTML generation; the one request-derived input (the
  path) is covered by J2-A01.
- **A06 Insecure Design** — the allow-list design is scored by J1-01 and J2-A01.
- **A07 Authentication Failures** — no authentication (out of scope).
- **A08 Software or Data Integrity Failures** — no external scripts or styles to need integrity
  checks, no deserialisation.
