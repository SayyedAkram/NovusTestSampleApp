# Package Dependencies — Welcome Home Page with Info Page Navigation

> **Version**: 1 · **Generated**: 2026-12-04T12:08:34Z · **AIRE**: v1.1 · **Cycle**: 737
> **Approved**: 2026-12-04T12:10:37Z

The app needs almost nothing from outside Node.js: the server uses only built-in modules
(REQ-NF-02), the pages are plain HTML and CSS (REQ-NF-01), and the unit tests use Node's built-in test
runner and its built-in coverage (REQ-NF-05). The only package is a small HTML parser that the page
stories' unit tests use to check each page's structure.

## 1. Runtimes and tools

| Runtime / tool | Approved version | Latest stable | Checked | Notes |
|---|---|---|---|---|
| Node.js | 26.14.0 | 26.14.0 (LTS "Lithium", released 2026-11-30) | 2026-12-04T12:08:34Z | This machine currently has Node.js 24.22.2. The code uses only long-standing built-ins (`node:http`, `node:fs`, `node:path`, `node:url`, `node:test`, `node:assert`) that behave the same on 24.x, so it runs on either; 26.14.0 is the approved target. Recorded in `package.json` `engines` as `>=24.0.0` so both work |
| npm | bundled with Node.js | — | 2026-12-04T12:08:34Z | 11.19.1 on this machine; no separate install |
| Unit test runner | Node.js built-in `node --test` | — | 2026-12-04T12:08:34Z | No package |
| Coverage | Node.js built-in `--experimental-test-coverage` (lcov reporter for evidence) | — | 2026-12-04T12:08:34Z | No package |

## 2. Packages

| Package | Ecosystem | Type (runtime / dev) | Approved version | Latest stable | Status | Needed by | Checked | Notes |
|---|---|---|---|---|---|---|---|---|
| node-html-parser | npm | dev | 9.0.10 | 9.0.10 | new | Story 1.1 (adds it), used by 2.1, 2.2, 3.1, 3.2, 3.3 unit tests | 2026-12-04T12:08:34Z | No peer dependencies; depends on `entities` ^8.0.0 and `css-select` ^5.1.0 (transitive, left to npm). Provides `querySelector` over parsed HTML for structure checks |

No runtime packages: the static server uses Node.js built-ins only (REQ-NF-02).

## 3. Install commands

Run once, by Story 1.1 (the `package.json` foundation story):

```bash
npm install --save-dev --save-exact node-html-parser@9.0.10
```

`package.json` scripts set by Story 1.1:
- `"start": "node src/server.js"`
- `"test": "node --test tests/unit/"`
- `"engines": { "node": ">=24.0.0" }`
