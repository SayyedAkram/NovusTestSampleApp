---
name: novus-automate
description: >
  Opt-in Novus Test Automation (aire-workflow/extensions/testing/novus-automation/). Starts with a
  preflight that checks every prerequisite (Node, Git, Java 17–21, Maven, the pinned Novus, Playwright's
  Chromium, the browser MCP, the repo-host CLI) in one report and, per missing item, asks "Install it for
  me" or "I'll do it myself"; it goes on only when all mandatory items pass. Then turns ONE story's
  APPROVED manual test plan (test-plans/…/<TICKET-ID>-<title>/ — e2e, api, integration and security
  steps) into Novus automated tests (Java 17, Spring Boot, TestNG, Playwright) under tests/e2e/ of the
  app repo, using only the Novus classes in the pinned syntax reference. Automates only a story or
  enhancement that is In Testing on the ADO board AND tagged ve-verified (read live; bugs never), and
  needs a loopback URL or a host on the Base Branch's aut.allowedHosts list. Walks each case in a browser MCP to find locators on the live page — never reads application
  source — then generates, compiles, scans and runs the tests ONCE, and records every case's state and
  reason in tests/e2e/automation/<TICKET-ID>.md. Works on its own automation/<TICKET-ID>-<title> branch
  in a .aire-automation/ worktree and writes only tests/e2e/ there, plus one audit entry. Raises the
  [AUTO] PR only after the story's own PR has merged; `--publish` raises a deferred one without a run;
  `--fix-pr` applies the review of a rejected, still-open [AUTO] PR inside the story's own test files
  and updates the same PR, replying to every comment. When tests fail it offers the product failures as
  defect candidates, drafts each bug for /raise-defect (run in a new window), then checks the board
  (`--check-defects`) and records the outcome.
  Never touches test-plans/, the Story Tracker or board status, and is never Verification Engineer
  sign-off.
when_to_use: >
  Trigger when the user says: "/novus-automate 4821 --url …", "/novus-automate 1.2 --url …",
  "/novus-automate 4821 --publish", "novus-automate", "automate the test cases for 4821",
  "automate story 1.2's manual tests", "generate Novus tests for 4821", "automate the manual tests on
  localhost", "automate the tests against DEV", "raise the AUTO PR for 4821", "the AUTO PR was rejected", "fix the AUTO PR",
  "/novus-automate 4821 --fix-pr", "address the review on the Novus PR", "raise bugs for the failed Novus tests",
  "/novus-automate 4821 --check-defects", "did my Novus defects get logged", "check the Novus
  prerequisites", "is my machine ready for novus-automate".
allowed-tools: Read Grep Glob Bash Write Edit
---

# Novus Automate — manual test plan → Novus tests

Load `aire-workflow/agents/novus-automate-agent.md` and follow it exactly.
