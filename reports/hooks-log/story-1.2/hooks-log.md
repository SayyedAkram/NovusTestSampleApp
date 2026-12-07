# AIRE Hook Log — story-1.2

Every check the AIRE hooks ran for story `story-1.2`, one row per hook event, oldest first. Written by `aire-workflow/hooks/check-docs.cjs`; never edit it by hand.

Result: `PASS` · `BLOCKED` (PreToolUse: the write was refused) · `FAIL` (PostToolUse: the write was kept and the agent told to fix it) · `BLOCKED-STOP` (Stop: the agent was sent back to fix it) · `WARN` (SessionStart: the inconsistencies were given to the agent) · `ERROR` (the checker failed; on PreToolUse the write was refused)

| Time (UTC) | Session | Event | Target | Stage | Checks | Result | Reason |
|---|---|---|---|---|---|---|---|
| 2026-12-07T06:29:25Z | 6689ee58 | PreToolUse Write | spec/spec-generation/story-1.2-code-generation.md | story-run | prerequisites | PASS | — |
| 2026-12-07T06:29:25Z | 6689ee58 | PostToolUse Write | spec/spec-generation/story-1.2-code-generation.md | story-run | shape | PASS | — |
| 2026-12-07T06:30:06Z | 6689ee58 | PreToolUse Write | tests/unit/server-refusals.test.js | story-run | prerequisites, secrets | PASS | — |
| 2026-12-07T06:30:06Z | 6689ee58 | PostToolUse Write | tests/unit/server-refusals.test.js | story-run | security | PASS | — |
| 2026-12-07T06:30:20Z | 6689ee58 | PreToolUse Edit | tests/unit/server-refusals.test.js | story-run | prerequisites, secrets | PASS | — |
| 2026-12-07T06:30:23Z | 6689ee58 | PostToolUse Edit | tests/unit/server-refusals.test.js | story-run | security | PASS | — |
| 2026-12-07T06:31:53Z | 6689ee58 | PreToolUse Write | reports/eval-evidence/story-1.2/eval-summary.md | story-run | prerequisites | PASS | — |
| 2026-12-07T06:32:05Z | 6689ee58 | PostToolUse Write | reports/eval-evidence/story-1.2/eval-summary.md | story-run | shape | PASS | — |
| 2026-12-07T06:32:06Z | 6689ee58 | PreToolUse Write | reports/unit-test-evidence/story-1.2/evidence-manifest.md | story-run | prerequisites | PASS | — |
| 2026-12-07T06:32:06Z | 6689ee58 | PostToolUse Write | reports/unit-test-evidence/story-1.2/evidence-manifest.md | story-run | shape | PASS | — |
| 2026-12-07T06:32:06Z | 6689ee58 | PreToolUse Write | reports/api-contract-test-evidence/story-1.2/evidence-manifest.md | story-run | prerequisites | PASS | — |
| 2026-12-07T06:32:06Z | 6689ee58 | PostToolUse Write | reports/api-contract-test-evidence/story-1.2/evidence-manifest.md | story-run | shape | PASS | — |
| 2026-12-07T06:33:50Z | 6689ee58 | Stop | 1 changed since HEAD: runtime-artifacts/stories/story-1.2/audit.md | story-run | documents | BLOCKED-STOP | [docs] runtime-artifacts/stories/story-1.2/audit.md: missing /^# Audit Trail — / |
