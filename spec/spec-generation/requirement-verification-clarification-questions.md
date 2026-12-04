# Requirements Clarification Questions — Epic 737

I detected one contradiction in your responses that needs clarification. All other answers are
consistent and recorded.

## Contradiction 1: No unit tests (Q7) vs. the mandatory unit-test gate and server code (Q6)

You chose "Browser-based tests only (Playwright), no Node.js unit tests" (Q7:B), but also "a small
Node.js static server script in the project, started with `npm start`" (Q6:A), and Novus Test
Automation enabled (Novus:A).

These conflict because:

- AIRE's Unit Test gate is mandatory for every story: unit tests must cover at least 90% of the lines
  the story adds or changes. It may be marked N/A only when a story changes no testable source
  (docs or config only). The Node.js server script from Q6:A is testable source, so it must have
  unit tests — "no unit tests" would block that story.
- Browser (Playwright) tests are exactly what Novus produces: with Novus enabled, `/novus-automate`
  turns each story's approved manual test plan into Java + Playwright tests under `tests/e2e/`, and
  that folder is reserved for Novus. So the browser tests from Q7:B are already covered by Novus;
  they are not a replacement for unit tests.

### Clarification Question 1
How should the pages and the server be tested?

A) Keep the Node.js server (Q6:A). Unit tests (Node's built-in test runner) cover the server script and check each HTML page's structure (heading text, the three links and their targets, the home link). Browser tests come from Novus via `/novus-automate`

B) Drop the server code: serve with a ready-made static server through npx (Q6:B, for example `npx http-server src`). Unit tests then only check each HTML page's structure with Node's built-in test runner. Browser tests come from Novus via `/novus-automate`

C) Keep the Node.js server (Q6:A). Unit tests cover only the server script; the HTML pages are verified only by the Novus browser tests

X) Other (please describe after [Answer]: tag below)

[Answer]: A
