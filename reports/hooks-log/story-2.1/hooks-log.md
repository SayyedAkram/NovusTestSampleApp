# AIRE Hook Log — story-2.1

Every check the AIRE hooks ran for story `story-2.1`, one row per hook event, oldest first. Written by `aire-workflow/hooks/check-docs.cjs`; never edit it by hand.

Result: `PASS` · `BLOCKED` (PreToolUse: the write was refused) · `FAIL` (PostToolUse: the write was kept and the agent told to fix it) · `BLOCKED-STOP` (Stop: the agent was sent back to fix it) · `WARN` (SessionStart: the inconsistencies were given to the agent) · `ERROR` (the checker failed; on PreToolUse the write was refused)

| Time (UTC) | Session | Event | Target | Stage | Checks | Result | Reason |
|---|---|---|---|---|---|---|---|
| 2026-12-07T06:59:11Z | 6689ee58 | PreToolUse Write | spec/spec-generation/story-2.1-code-generation.md | story-run | prerequisites | PASS | — |
| 2026-12-07T06:59:11Z | 6689ee58 | PostToolUse Write | spec/spec-generation/story-2.1-code-generation.md | story-run | shape | PASS | — |
| 2026-12-07T06:59:15Z | 6689ee58 | PreToolUse Write | src/site/index.html | story-run | prerequisites, secrets | PASS | — |
| 2026-12-07T06:59:20Z | 6689ee58 | PostToolUse Write | src/site/index.html | story-run | security | PASS | — |
| 2026-12-07T06:59:20Z | 6689ee58 | PreToolUse Write | src/site/styles.css | story-run | prerequisites | PASS | — |
| 2026-12-07T06:59:54Z | 6689ee58 | PreToolUse Write | tests/unit/site/home-heading.test.js | story-run | prerequisites, secrets | PASS | — |
| 2026-12-07T06:59:54Z | 6689ee58 | PostToolUse Write | tests/unit/site/home-heading.test.js | story-run | security | PASS | — |
| 2026-12-07T07:01:12Z | 6689ee58 | PreToolUse Write | reports/eval-evidence/story-2.1/eval-summary.md | story-run | prerequisites | PASS | — |
| 2026-12-07T07:01:22Z | 6689ee58 | PostToolUse Write | reports/eval-evidence/story-2.1/eval-summary.md | story-run | shape | PASS | — |
| 2026-12-07T07:01:23Z | 6689ee58 | PreToolUse Write | reports/unit-test-evidence/story-2.1/evidence-manifest.md | story-run | prerequisites | PASS | — |
| 2026-12-07T07:01:23Z | 6689ee58 | PostToolUse Write | reports/unit-test-evidence/story-2.1/evidence-manifest.md | story-run | shape | PASS | — |
| 2026-12-07T07:03:11Z | 6689ee58 | Stop | 1 changed since HEAD: runtime-artifacts/stories/story-2.1/audit.md | story-run | documents | PASS | — |
