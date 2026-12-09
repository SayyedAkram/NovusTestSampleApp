---
name: novus-automate
description: >
  Novus Test Automation (aire-workflow/extensions/testing/novus-automation/), always available, nothing
  to enable. /novus-automate
  takes no arguments and opens a menu it returns to after every action. A) Stories that can be
  automated — stories and enhancements that are In Testing or Closed on the ADO board, not tagged
  automation-verified, with no open or merged Automation PR — or whose Automation PR merged and whose
  test plan has since answered a TO CONFIRM case, automated again as a later round (read live; bugs
  never): the person picks
  ONE and gives a loopback URL or a host on the Base Branch's aut.allowedHosts list; the agent turns
  its APPROVED manual test plan (test-plans/…/<TICKET-ID>-<title>/ — e2e, api, integration and security
  steps) into Novus automated tests (Java 17, Spring Boot, TestNG, Playwright) under tests/e2e/, using
  only the Novus classes in the pinned syntax reference, walking each case in a browser MCP to find
  locators on the live page (never reading application source), compiles and scans them, reviews the
  code against the plan and the Security Baseline (Blocker and High findings fixed, at most 3 rounds;
  still open → stop, no run, no PR), runs them ONCE,
  records every case's state in tests/e2e/automation/<TICKET-ID>.md, raises the [AUTOMATION] PR right
  away, and walks the failed cases one at a time through a defect hand-off: a draft for /raise-defect
  in a new window, then "Defect raised" (checked on the board) or "Deferred" with a reason, recorded in
  the summary. B) Stories with an Automation PR pending — applies the open review comments on one
  Automation PR inside the story's own test files, updates the same PR and replies to every comment.
  C) Stories whose Automation PR has merged — adds the automation-verified tag; for a story still In
  Testing it asks first whether to tag and close it (board and Story Tracker), tag and keep it In
  Testing, or exit with nothing changed, then shows the list again. It never closes the Parent Epic.
  D) Exit. Prerequisites are
  assumed installed; it never checks or installs them. Works on its own automation/<TICKET-ID>-<title> branch in a
  .aire-automation/ worktree; never edits test-plans/, never raises a defect itself, and is never
  Verification Engineer sign-off.
when_to_use: >
  Trigger when the user says: "/novus-automate", "novus-automate", "automate the test cases for 4821",
  "automate story 1.2's manual tests", "generate Novus tests", "automate the manual tests on
  localhost", "automate the tests against DEV", "which stories can be automated", "the Automation PR
  has review comments", "fix the Automation PR", "address the review on the Novus PR", "raise bugs for
  the failed Novus tests", "the Automation PR merged", "mark the story automation-verified", "close the
  automated stories".
allowed-tools: Read Grep Glob Bash Write Edit
---

# Novus Automate — the Novus automation menu

Load `aire-workflow/agents/novus-automate-agent.md` and follow it exactly.
