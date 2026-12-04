# Epic Brief — Welcome Home Page with Info Page Navigation

- **Epic**: [737](https://dev.azure.com/aire-build-test/aire-anx-novus/_workitems/edit/737)
- **Organization / Project**: aire-build-test / aire-anx-novus
- **State at capture**: New
- **Tags**: intent-intake
- **Fetched**: 2026-12-04T11:29:32Z
- **Acceptance Criteria field**: empty on the Epic

## Intent (baseline, from the Epic description)

- **fill_level**: baseline
- **confidence**: high
- **context_link**: plain English, no external doc
- **gate**: intake-passed

### 1. Outcome

A user can open a "Welcome User" home page and move between it and three information pages
(Personal Information, Contact Information, Hobby) in both directions.

### 2. Business outcome and KPI

- **KPI**: Validate the AIRE Annexus + Novus workflow end to end on a simple sample app.
- **Target (if known)**: Not set.

### 3. Success signal

- **Baseline signal**: All 4 pages load and navigation works both ways.

### 4. Scope: explicitly out of scope

- Login / authentication
- Real content on the info pages (no forms, no saving or editing data); each page shows only its
  heading and the home link
- Any database or backend API
- Styling beyond centred headings and a top-right home link

### 5. Constraints

- Plain HTML.

### 6. Open questions and confidence

- **Confidence**: High
- **OQ-1**: Where will the pages be hosted or served so Novus tests can reach them?
  **Resolution**: localhost.

### Idea as described

Home page headed "Welcome User" (centred), with a list of 3 links: Personal Information, Contact
Information, Hobby. Each link opens a page with that name as a centred heading and a link in the
top-right corner back to the home page.
