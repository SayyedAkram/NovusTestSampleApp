# AIRE Hook Log — auto-752

Every check the AIRE hooks ran for story `auto-752`, one row per hook event, oldest first. Written by `aire-workflow/hooks/check-docs.cjs`; never edit it by hand.

Result: `PASS` · `BLOCKED` (PreToolUse: the write was refused) · `FAIL` (PostToolUse: the write was kept and the agent told to fix it) · `BLOCKED-STOP` (Stop: the agent was sent back to fix it) · `WARN` (SessionStart: the inconsistencies were given to the agent) · `ERROR` (the checker failed; on PreToolUse the write was refused)

| Time (UTC) | Session | Event | Target | Stage | Checks | Result | Reason |
|---|---|---|---|---|---|---|---|
| 2026-12-15T15:59:05Z | 103bf140 | PreToolUse Write | runtime-artifacts/stories/auto-752/audit.md | story-run | prerequisites | PASS | — |
| 2026-12-15T15:59:05Z | 103bf140 | PostToolUse Write | runtime-artifacts/stories/auto-752/audit.md | story-run | shape | PASS | — |
