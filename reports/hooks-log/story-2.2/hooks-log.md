# AIRE Hook Log — story-2.2

Every check the AIRE hooks ran for story `story-2.2`, one row per hook event, oldest first. Written by `aire-workflow/hooks/check-docs.cjs`; never edit it by hand.

Result: `PASS` · `BLOCKED` (PreToolUse: the write was refused) · `FAIL` (PostToolUse: the write was kept and the agent told to fix it) · `BLOCKED-STOP` (Stop: the agent was sent back to fix it) · `WARN` (SessionStart: the inconsistencies were given to the agent) · `ERROR` (the checker failed; on PreToolUse the write was refused)

| Time (UTC) | Session | Event | Target | Stage | Checks | Result | Reason |
|---|---|---|---|---|---|---|---|
| 2026-12-07T07:32:51Z | 6689ee58 | PreToolUse Write | tests/unit/site/home-links.test.js | story-run | prerequisites, secrets | PASS | — |
| 2026-12-07T07:32:52Z | 6689ee58 | PostToolUse Write | tests/unit/site/home-links.test.js | story-run | security | PASS | — |
