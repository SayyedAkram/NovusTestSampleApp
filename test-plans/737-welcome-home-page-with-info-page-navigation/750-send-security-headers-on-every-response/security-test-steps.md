# Security Test Steps — 750 Send security headers on every response

**Purpose**: verify the exact value of each security header on 200, 404 and 500 responses, and that the
browser enforces them.
**Scope**: Story 1.3 AC-1 to AC-4.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 1.3 (750), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: how the tested build is identified (no deployment pipeline) |
| Services the test needs | none |
| Test data / accounts to seed | none; `curl`, and Chrome with developer tools |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-SEC-01 — Content-Security-Policy value on 200, 404 and 500

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-NF-06 (SECURITY-04 security headers) |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server running; for the 500, the disposable-copy setup from 749 api-test-steps TC-API-05 |
| **Test data** | `/`, `/does-not-exist.html`, the unreadable page in the disposable copy |

**Steps**
1. Run `curl -sI` on `/`, then on `/does-not-exist.html`, then (in the disposable copy) on the unreadable page.
2. Read the `Content-Security-Policy` value of each.

**Expected result**
- The value is `default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` on all three.
- It has no `script-src`, no `'unsafe-inline'`, no `*`.

**Pass/Fail criteria**: PASS when the policy allows no scripts, styles only from self, and `frame-ancestors 'none'`, on all three responses; anything looser or missing is a FAIL.
**Cleanup**: restore and delete the disposable copy.

### TC-SEC-02 — The browser blocks an injected inline script and inline style (negative)

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-NF-06 |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Server running; Chrome open at `http://127.0.0.1:3000/` |
| **Test data** | none |

**Steps**
1. Open developer tools, Console tab.
2. Run: `var s=document.createElement('script');s.textContent='window.injected=1';document.body.appendChild(s);` then run `window.injected`.
3. Run: `var st=document.createElement('style');st.textContent='body{background:red}';document.head.appendChild(st);`

**Expected result**
- Step 2: the console reports a Content Security Policy violation and `window.injected` is `undefined`.
- Step 3: a CSP violation is reported and the background does not turn red.

**Pass/Fail criteria**: PASS when both are blocked by CSP; if the script runs or the style applies it is a FAIL.
**Cleanup**: reload the page.

### TC-SEC-03 — X-Content-Type-Options is nosniff

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-NF-06 |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `/`, `/styles.css`, `/does-not-exist.html` |

**Steps**
1. Run `curl -sI` on each path and read `X-Content-Type-Options`.

**Expected result**
- The value is exactly `nosniff` on every response.

**Pass/Fail criteria**: PASS when every response carries `nosniff`; a missing or different value is a FAIL.
**Cleanup**: none.

### TC-SEC-04 — X-Frame-Options is DENY and the page cannot be framed

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-NF-06 |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server running; a local file `frame-test.html` on the desktop containing `<iframe src="http://127.0.0.1:3000/"></iframe>` |
| **Test data** | `frame-test.html` |

**Steps**
1. Run `curl -sI http://127.0.0.1:3000/` and `curl -sI http://127.0.0.1:3000/does-not-exist.html`; read `X-Frame-Options`.
2. Open `frame-test.html` in Chrome.

**Expected result**
- The value is exactly `DENY` on both responses.
- In Chrome the frame stays empty or shows a "refused to connect" message; the console reports the page refused to be framed.

**Pass/Fail criteria**: PASS when the header is `DENY` and the site does not render inside the frame; otherwise FAIL.
**Cleanup**: delete `frame-test.html`.

### TC-SEC-05 — Referrer-Policy is no-referrer

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-06 |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Server running |
| **Test data** | `/`, `/does-not-exist.html` |

**Steps**
1. Run `curl -sI` on each path and read `Referrer-Policy`.
2. In Chrome, open `/`, open developer tools, Network tab, then click the first list link (once Story 2.2 is merged); select the new request and look at its request headers.

**Expected result**
- The header value is exactly `no-referrer` on both responses.
- The navigation request in step 2 carries no `Referer` header.

**Pass/Fail criteria**: PASS when the policy is `no-referrer` and no `Referer` is sent; otherwise FAIL. Step 2 is recorded "not yet available" until Story 2.2 is merged.
**Cleanup**: none.
