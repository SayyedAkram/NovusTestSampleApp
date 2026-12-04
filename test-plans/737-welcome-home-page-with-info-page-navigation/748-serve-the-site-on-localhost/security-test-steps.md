# Security Test Steps — 748 Serve the site on localhost

**Purpose**: verify the loopback-only binding the Security Baseline requires for this local server.
**Scope**: Story 1.1 AC-1 (bind address). Path refusal is covered by 749; headers by 750.

## System Under Test
| Item | Value |
|------|-------|
| Environment | DEV — this project's only environment is the local site at `http://127.0.0.1:3000/` (Epic OQ-1 resolution: localhost; `spec/plans/architecture.md` Sections 5 and 8) |
| Development branch | `feat/NovusTestSampleApp` |
| This item's PR | the `[STORY]` PR for Story 1.1 (748), merged into `feat/NovusTestSampleApp` |
| Confirm it is deployed | The story is `Ready for Testing` on the board, and the checked-out `feat/NovusTestSampleApp` contains the story's merge commit. TO CONFIRM: how the tested build is identified (no deployment pipeline) |
| Services the test needs | none |
| Test data / accounts to seed | a second device on the same network (phone or laptop), or the machine's LAN IP |

> If the build under test does not contain the merge, that is a **blocker on the dev team** — report it
> and do not log functional failures against a build without the change.

---

### TC-SEC-01 — Server listens on the loopback interface only

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-NF-06 (SECURITY-07 network exposure) |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server started with `npm start` |
| **Test data** | none |

**Steps**
1. Windows: run `netstat -ano | findstr :3000`. macOS/Linux: run `lsof -iTCP:3000 -sTCP:LISTEN` or `ss -ltn 'sport = :3000'`.
2. Read the local address column for the listening socket.

**Expected result**
- The only listening address is `127.0.0.1:3000`; there is no `0.0.0.0:3000`, `[::]:3000` or LAN-IP entry.

**Pass/Fail criteria**: PASS when the socket is bound to `127.0.0.1` only; any wildcard or LAN binding is a FAIL.
**Cleanup**: stop the server.

### TC-SEC-02 — Another device on the network cannot open the site

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-NF-06 |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Server running; a second device on the same Wi-Fi/LAN |
| **Test data** | `http://<LAN-IP>:3000/` |

**Steps**
1. On the second device, open `http://<LAN-IP>:3000/` in a browser.
2. Also try `http://<LAN-IP>:4321/` after restarting the server with `PORT=4321`.

**Expected result**
- The browser cannot connect in both cases (connection refused / site can't be reached).

**Pass/Fail criteria**: PASS when the site is unreachable from the other device on every port tried; if any page loads it is a FAIL.
**Cleanup**: stop the server; clear `PORT`.
