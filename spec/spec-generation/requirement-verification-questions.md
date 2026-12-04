# Requirements Clarification Questions — Epic 737: Welcome Home Page with Info Page Navigation

The Epic is clear about the four pages and the navigation between them. The questions below close the
small gaps that would otherwise be guessed during design and coding, followed by the extension
opt-in questions every project answers.

Please answer each question by filling in the letter after the `[Answer]:` tag. If no option fits,
choose the last option (Other) and describe your preference after the tag.

---

## Question 1
When a user clicks one of the three links on the home page, how should the info page open?

A) In the same browser tab (the home page is replaced; the browser Back button also returns home)

B) In a new browser tab (the home page stays open in its own tab)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
How should the three links on the home page be listed?

A) Numbered list (1. Personal Information, 2. Contact Information, 3. Hobby)

B) Bulleted list

C) Plain list with no numbers or bullets

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
"Heading at the centre of the page" — where exactly should each page's heading sit?

A) Centred horizontally at the top of the page

B) Centred both horizontally and vertically (in the middle of the screen)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 4
What text should the top-right link on each info page show?

A) Home

B) Back to Home

C) Return to Home Page

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 5
The constraint is "plain HTML". Centring a heading and placing a link in the top-right corner needs a
little CSS. Which is acceptable?

A) Plain HTML plus one small shared CSS file (no frameworks, no JavaScript)

B) Plain HTML with the CSS inside each page (a `<style>` block, no separate file, no JavaScript)

C) Plain HTML plus CSS, and small amounts of plain JavaScript are allowed if useful

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 6
How should the pages be served on localhost (so they can be opened in a browser and tested by Novus)?

A) A small Node.js static server script in the project, started with `npm start` (Node.js is already on this machine)

B) Use a ready-made static server through npx (for example `npx http-server src`), with no server code in the project

C) Open the HTML files directly from disk (file://), no server

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 7
AIRE generates unit tests with at least 90% coverage of changed lines for every story. For plain HTML
pages, how should they be tested?

A) Node.js tests that load each HTML file and check its structure (heading text, the three links and their targets, the home link) — using Node's built-in test runner and a small HTML parser

B) Browser-based tests only (Playwright), no Node.js unit tests

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 8
What accessibility level should the pages meet?

A) WCAG 2.1 AA basics: one `<h1>` per page, a page `<title>`, a language attribute, descriptive link text, keyboard-reachable links, sufficient colour contrast

B) No specific accessibility requirement

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 9
Which browsers must the pages work in?

A) Current versions of Chrome, Edge and Firefox

B) Chrome only (the browser Novus tests run in)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question: UI/UX Mockups
Once the design stages are complete, should the user interface be designed for your review before development begins?

A) Yes, design mockups with Claude Design for review

B) Yes, design it in Figma. After [Answer]: add the link of the Figma file to add this cycle's design page to, or write `new` to create a new Figma file

C) No, designs already exist. Place them in spec/context-project/new-references/ (or paste a Figma link) and enter the path after [Answer]:

D) No, skip this step

X) Other (please describe after [Answer]: tag below)

[Answer]: D

## Question: Resiliency Extensions
Should the resiliency baseline be applied to this project?

**What this extension is.** Enabling it applies a set of **directional, design-time best practices** for building resilient systems, derived from the **AWS Well-Architected Framework (Reliability Pillar)** and resilience-review guidance. It steers requirements, design, and code toward fault tolerance, high availability, observability, and recoverability — covering 15 practice areas across business goals, change management, observability, high availability, disaster recovery, and continuous improvement.

**What this extension is NOT.** Enabling it does **not** make your workload production-ready, nor does it certify or guarantee any availability, RTO, or RPO target. It is a **starting point** that scaffolds good resiliency decisions early — it is not a substitute for a formal **AWS Well-Architected Review** of the built system.

Treat the output as a well-grounded **first draft of your resiliency posture** to build on and validate — not a finished, production-certified result.

A) Yes — apply the resiliency baseline as directional best practices and design-time guidance (recommended for business-critical workloads, as an informed starting point that you can validate and harden before go-live)

B) No — skip the resiliency baseline (suitable for PoCs, prototypes, and experimental projects where rapid iteration matters more than reliability)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question: Novus Test Automation Extension
Should AIRE generate Novus automated tests from approved manual test plans when you run `/novus-automate`?

A) Yes — enable `/novus-automate` for this project (each person who runs it needs a Novus clone in NOVUS_HOME, Java 17–21, Maven and a browser MCP connected to Claude Code)

B) No — do not enable it (nothing changes for this project; it can be enabled later)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question: Property-Based Testing Extension
Should property-based testing (PBT) rules be enforced for this project?

A) Yes — enforce all PBT rules as blocking constraints (recommended for projects with business logic, data transformations, serialization, or stateful components)

B) Partial — enforce PBT rules only for pure functions and serialization round-trips (suitable for projects with limited algorithmic complexity)

C) No — skip all PBT rules (suitable for simple CRUD applications, UI-only projects, or thin integration layers with no significant business logic)

X) Other (please describe after [Answer]: tag below)

[Answer]: C
