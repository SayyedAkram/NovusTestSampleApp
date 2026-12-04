# Story Generation Plan — Epic 737: Welcome Home Page with Info Page Navigation

- **Inputs**: `spec/plans/epic-brief.md`, `spec/plans/requirements.md` (v1, approved)
- **team_size**: 2
- **story_creation_mode**: all-at-once (fixed framework default — not asked)
- **Context Project**: no new references, no coding guidelines

---

## 1. Capability Analysis and Slicing (SPIDR, Step 1.5)

| Capability | Requirements | SPIDR axis used | Candidate stories |
|---|---|---|---|
| Local static server | REQ-F-10, REQ-NF-02, REQ-NF-06 | **P — Paths** (serving known files is the happy path; refusing unknown or unsafe paths is a separate path) and **R — Rules** (security headers are a rule applied to every response) | Serve the site on localhost · Refuse unknown and unsafe paths · Send security headers on every response |
| Home page | REQ-F-01, REQ-F-02, REQ-F-03 | **S — Steps** (the page shell with its heading and the shared stylesheet come first; the link list builds on it) | Home page heading and shared stylesheet · Home page link list |
| Info pages | REQ-F-04 to REQ-F-08 | **D — Data** (each page is a separate content variation of the same template) | Personal Information page · Contact Information page · Hobby page |
| Same-tab navigation, accessibility, browsers, tech, testing, maintainability | REQ-F-09, REQ-NF-01, REQ-NF-03, REQ-NF-04, REQ-NF-05, REQ-NF-07 | Cross-cutting — expressed as acceptance criteria on the stories above, not as stories of their own | — |

**Shared hotspots** (R6 — given to ONE foundation story each, so parallel stories never share a file):
- `package.json` / `package-lock.json` (the `start` and `test` scripts and the test-only HTML parser
  dependency) → the first server story.
- The shared stylesheet (heading, list, top-right link and focus styles for every page) → the home
  page heading story. The info pages only link to it.

## 2. Breakdown Approach

Options considered:
- **User Journey-Based** — follow the visitor's path (open home → open a page → return). Natural, but
  the journey crosses every page, so stories would share files.
- **Feature-Based** — one story per page or server capability. Each story owns its own files, which
  suits parallel work and small, mechanical reviews. **Recommended.**
- **Persona-Based** — only one real persona (the site visitor), so it adds nothing here.
- **Domain-Based** — a single tiny domain; adds nothing here.
- **Epic-Based** — the Epic is already the parent; one level of stories is enough.

## 3. Execution Checklist

- [x] Generate `spec/plans/stories.md`, beginning with the `EPIC TICKET:` header line
- [x] Generate every story in one pass, each with: narrative, at most 5 acceptance criteria, a
      `**Covers**:` line naming REQ-IDs, a `**Touches**:` line naming every path it creates or changes,
      and its persona
- [x] Generate `spec/plans/personas.md` and map personas to stories
- [x] Check every story against INVEST and the Step 1.5 sizing ceilings (at most 5 ACs, one new
      layer, no "and"/"or" in the title, one scenario class)
- [x] Populate the Story Tracker in `runtime-artifacts/aire-state.md` (Requires = TBD, Status = ToDo)
- [x] Run the Requirements Coverage check and append the Requirements Coverage Matrix to `stories.md`
- [x] Run the granularity check and split any story that breaks a ceiling
- [x] Present the story set for the Story Set Approval

---

## 4. Questions

Please fill in each `[Answer]:` tag.

### Question 1 — Number of stories

 How many user stories should I create for this work?

    Recommended: 8 stories  (suggested range: 6–9)

   Why 8:
   - 17 requirements reduce to 3 capabilities (server, home page, info pages); SPIDR splits them into
     8 single-purpose stories — the server's happy path, refusal path and header rule; the home
     page's shell and its link list; and one story per info page
   - keeps at least 2 stories (team_size) runnable in parallel at every step: the server and the home
     page can start together, then the three info pages and the remaining server stories run side by
     side
   - each story stays within the sizing ceilings (at most 5 ACs, one layer, one scenario class) and
     owns its own files, so each review is small and mechanical

   Reply with a number to override, or "ok"/"use recommended" to accept 8.
[Answer]: ok

### Question 2 — Breakdown approach

How should the stories be organised?

A) Feature-based — one story per page or server capability (recommended above)

B) User journey-based — stories follow the visitor's path through the site

X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3 — Personas

Which personas should the stories be written for?

A) One persona: the Site Visitor (uses the pages in a browser); the server stories are written for the same visitor ("so that I can open the site on localhost")

B) Two personas: the Site Visitor, plus a Developer / Tester who runs the site locally and points Novus at it (owns the server stories)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 4 — Acceptance criteria format

How should acceptance criteria be written?

A) Given / When / Then scenarios

B) Short checklist statements (for example "The page heading reads 'Hobby'")

X) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question: Design References
Any Design References to be attached in the story?

A) Yes — paste the link(s) after [Answer]:, one per line

B) No

[Answer]: B
