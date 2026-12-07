# AIRE Hook Log — story-1.1

Every check the AIRE hooks ran for story `story-1.1`, one row per hook event, oldest first. Written by `aire-workflow/hooks/check-docs.cjs`; never edit it by hand.

Result: `PASS` · `BLOCKED` (PreToolUse: the write was refused) · `FAIL` (PostToolUse: the write was kept and the agent told to fix it) · `BLOCKED-STOP` (Stop: the agent was sent back to fix it) · `WARN` (SessionStart: the inconsistencies were given to the agent) · `ERROR` (the checker failed; on PreToolUse the write was refused)

| Time (UTC) | Session | Event | Target | Stage | Checks | Result | Reason |
|---|---|---|---|---|---|---|---|
| 2026-12-07T05:53:31Z | 6689ee58 | PreToolUse Write | spec/spec-generation/story-1.1-code-generation.md | story-run | prerequisites | PASS | — |
| 2026-12-07T05:53:31Z | 6689ee58 | PostToolUse Write | spec/spec-generation/story-1.1-code-generation.md | story-run | shape | PASS | — |
| 2026-12-07T05:53:48Z | 6689ee58 | PreToolUse Write | package.json | — | secrets | PASS | — |
| 2026-12-07T05:53:49Z | 6689ee58 | PostToolUse Write | package.json | — | security | PASS | — |
| 2026-12-07T05:54:18Z | 6689ee58 | PreToolUse Write | src/server.js | story-run | prerequisites, secrets | PASS | — |
| 2026-12-07T05:54:19Z | 6689ee58 | PostToolUse Write | src/server.js | story-run | security | PASS | — |
| 2026-12-07T05:55:02Z | 6689ee58 | PreToolUse Write | tests/unit/server.test.js | story-run | prerequisites, secrets | PASS | — |
| 2026-12-07T05:55:02Z | 6689ee58 | PostToolUse Write | tests/unit/server.test.js | story-run | security | PASS | — |
| 2026-12-07T05:58:07Z | 6689ee58 | PreToolUse Edit | spec/spec-generation/story-1.1-code-generation.md | story-run | prerequisites | PASS | — |
| 2026-12-07T05:58:07Z | 6689ee58 | PostToolUse Edit | spec/spec-generation/story-1.1-code-generation.md | story-run | shape | PASS | — |
| 2026-12-07T06:02:12Z | 6689ee58 | SessionStart compact | workspace | — | existing documents | WARN | [docs] spec/spec-generation/requirement-verification-questions.md exists, but needs: aire-state.md core sections (workspace-detection) — runtime-artifacts/aire-state.md: missing /^# aire State Tracking/<br>[docs] spec/plans/requirements.md exists, but needs: aire-state.md core sections (workspace-detection) — runtime-artifacts/aire-state.md: missing /^# aire State Tracking/ |
| 2026-12-07T06:03:22Z | 6689ee58 | Stop | 1 changed since HEAD: runtime-artifacts/stories/story-1.1/audit.md | story-run | documents | PASS | — |
