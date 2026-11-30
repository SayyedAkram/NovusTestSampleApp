---
name: intent-intake
description: >
  Use this skill when someone wants to turn a raw idea, feature request, or piece of product context
  into an Intent that can enter the team's issue tracker — the light front-door gate. Trigger it on "I have an idea",
  "capture this as an intent", "start an intent", "get this into ADO", "turn this research/PRD/deck
  into an intent", or any moment a fuzzy idea needs to become real. It first asks what to create — an
  Epic, an Enhancement story (label `enhancement`) or a Change Request story (label `change-request`) —
  then whether the user has a document to reference or wants to explain in plain English. It gathers a
  consistent baseline — just enough thought to justify the item — produces a baseline intent artifact,
  and pushes the Epic or story directly to Azure DevOps Boards as a work item. It does NOT do deep elaboration or refinement; that happens later, with engineers, in intent-refinement.
compatibility: The az CLI (azure-devops extension) must be available — pushes the Epic or story directly to ADO at the end of intake.
---

# Intent Intake

The membrane between fuzzy thinking and a tracked Epic or story. Everything upstream — research, prototyping, KPI
exploration — lives wherever the team likes (Confluence, git, a napkin). Nothing is "real" until it
clears this gate and becomes an Epic, an Enhancement story or a Change Request story. This skill keeps the gate **fast and consistent**: a baseline
of thought, no more.

## Keep it light on purpose

The overwhelm people feel comes from refinement-depth thinking leaking into the intake moment.
Don't let it. Intake gathers six things and stops. Testable criteria, the domain model, NFRs, risk
registers — none of that belongs here; it happens later, with engineers, in intent-refinement. If you
find yourself asking for measurable thresholds or bounded contexts, you've gone too deep — pull back.

**Light means few questions, never less reading.** Everything the person shares is read in full, every
time (next section). Skipping or skimming a link, file or screenshot to keep the intake light is a
violation of this skill.

## Read everything the person shares (MANDATORY — every step)

This applies to anything the person gives you at any point in the run, whichever way they chose to start
in Step 0.5: a link, a file path, an attached file, a screenshot or other image, pasted text.

1. **Read each item in full before you pre-fill a field or ask a question.** Every page, sheet, slide,
   tab and frame — not the first one, not a sample, not the title. A screenshot does not replace a link
   given alongside it: read both.
2. **Read each kind the way it can actually be read:**
   - **Figma link** (`figma.com/design/…`, `/file/…`, `/board/…`, `/proto/…`, `/make/…`, `/slides/…`):
     read it through the **Figma MCP**, never as a web page (figma.com needs a sign-in and returns
     nothing useful to a fetch). Find the Figma MCP tools at runtime — load them first if they are
     deferred — and follow the provider's own usage guidance. Take the file key and, when present, the
     node id from the URL (`node-id=1-2` means node `1:2`). List the structure of the file or the linked
     node, then take a screenshot of every frame in it and read the design context (text, layout,
     components) of each. A link to one node covers that node and every frame inside it.
   - **Screenshot or image**: view it.
   - **File**: open the whole file — a long PDF page range by page range, Office documents with a tool that
     reads them.
   - **Web page or document link** (Confluence, SharePoint, Google Docs, an ADO work item, a site):
     fetch it, through the matching connected tool when the site needs a sign-in.
3. **If an item cannot be read or accessed, tell the person straight away** — before drafting anything —
   naming the item and the reason: no Figma MCP connected, access denied, sign-in required, the link is
   broken, the format cannot be opened. Ask how to go on:
   ```
   I could not read <item>: <reason>.
   A) Fix access (connect the Figma MCP / grant access / send a working link) and I'll read it
   B) Share it another way (markdown file, screenshots, or paste the content)
   C) Continue without it — it will be recorded as an open unknown
   [Answer]:
   ```
   Never continue silently, never fill a field from a link's name or a guess of what it contains, and
   never describe an unread item as read. On C, add `<item> not read: <reason>` to the open unknowns.
4. **Say what you read.** Before the first question, list each item with `read in full` or
   `not read: <reason>`, and one line on what it contributed.

## Step -1 — Resolve the ADO project (read-only, no writes)

Resolve the Azure DevOps organization and project, first source that gives both — reuse it silently, no question asked:
1. `## Tracker` → `Organization` and `Project` in `runtime-artifacts/aire-state.md`, if that file and section exist.
2. A work-item URL the person pasted (`https://dev.azure.com/<org>/<project>/_workitems/edit/<id>` or `https://<org>.visualstudio.com/<project>/_workitems/edit/<id>`).
3. An Azure Repos `origin` remote (`git remote get-url origin` — `dev.azure.com` / `visualstudio.com`).

With none of these (this skill runs standalone, before any aire project), ask once for THIS run only (nothing is persisted, per the guardrails below):

```
Azure DevOps organization URL and project name? (e.g. https://dev.azure.com/myorg, "MyProject")
[Answer]:
```

## Step 0 — Ask what to create

**Before doing anything else**, ask the person this question:

```
What do you want to create?

A) Epic
B) Enhancement story
C) Change request story

[Answer]:
```

- **A**: the item is an Epic — everything below runs as written.
- **B or C**: the item is a story, never an Epic. The six baseline fields (Step 2) describe the story.
- **B (Enhancement story)**: a standalone story — no Parent Epic is asked and no Epic link is made.
- **C (Change request story)**: ask once more:
  ```
  Which Epic does this change request belong to? (work item ID or URL — or "none")
  [Answer]:
  ```
  Record the answer as the story's Parent Epic.

## Step 0.5 — Ask how the person wants to start

Next, ask the person this question:

```
How would you like to share your idea?

A) I have a document or design (PRD, research notes, prototype write-up, Confluence page, deck,
   Figma link, screenshots, etc.)
   → paste or share the links/files/content and I'll read them in full first
B) I'll explain it in plain English
   → just tell me the idea in your own words 

[Answer]: 
```

- **If A**: Read everything they provide in full ("Read everything the person shares"), pre-fill every baseline field it already answers, then only ask about the gaps. Capture the `context_link` as the source URLs or file references — all of them.
- **If B**: Choosing plain English never means links are ignored.
  1. **Read what they paste first.** If their explanation, or any later answer, includes a link, a document, a file, a Figma link, a screenshot or pasted content, read each one in full exactly as in A ("Read everything the person shares") before asking anything. Pre-fill every baseline field it answers and record it in `context_link`.
  2. Then work from their words: ask follow-up questions only for the baseline fields still not covered.
  3. Set `context_link` to "plain English — no external doc" only when they shared nothing at all.

## Step 1 — Capture the idea

Get the outcome in their words, business terms. One outcome per intent — if you hear two, flag and
split.

## Step 2 — Fill the baseline (the six)

Gather exactly these, no more. Ask in one or two short, tappable batches (multiple-choice + an open
"Other") — see `references/intake-questions.md`:

1. **Outcome** — one business sentence.
2. **KPI / business outcome** — the metric this moves.
3. **Rough success signal** — directional only ("faster entry", "fewer failed checkouts"). NOT testable yet.
4. **At least one explicit out-of-scope.**
5. **Known hard constraints** — or an honest "none known."
6. **Confidence + open unknowns**, and the context link.

A declared unknown is fine — better than a guess. Record unknowns; don't fill them with plausible fiction.

## Step 3 — Draft the baseline intent

Using `assets/intent-template.md` as a reference shape, draft the filled baseline intent in chat only — do not create any local file yet. Fill the BASELINE sections, leave the FULL sections blank (those are for intent-refinement). Show the draft to the person for review.

## Step 4 — Intake gate

Run the Intake gate checklist mentally. It only checks the six are present and non-garbage
— KPI named, out-of-scope not blank, unknowns declared, context linked, and every item the person shared
read in full or recorded as `not read: <reason>` with their go-ahead. It does not check for
testable criteria; that bar is intentionally not here. Confirm with the person before proceeding.

## Hand off — Push the Epic or Story to Azure DevOps Boards

Once the intake gate passes, push the item chosen in Step 0 as an ADO work item in the project resolved in Step -1. Its tags (`System.Tags`):

| Step 0 answer | Item | Labels/tags |
|---|---|---|
| A | Epic | `intent-intake` |
| B | Story | `intent-intake`, `enhancement` |
| C | Story | `intent-intake`, `change-request` |

Follow this sequence:

1. **Confirm before pushing** — show the user a brief summary of what will be created:
   ```
   Ready to create an ADO [Epic | Enhancement story | Change request story] with the following details:
   - Title: [intent title]
   - Description: [full intent content from the filled template]
   - Labels/tags: [the tags from the table above]
   - Parent Epic: [work item ID, or none]        (change request story only)

   Push? (yes / no)
   ```
2. **On yes**, create the work item in the organization and project resolved in Step -1. The description is always the complete filled intent artifact (all BASELINE sections as-is, verbatim — do not summarise or shorten).
   - **Epic (A)**: `az boards work-item create --type "Epic" --title "<intent title>" --description "<complete filled intent artifact>" --project "{PROJECT}"`, then add `intent-intake` to `System.Tags`.
   - **Story (B or C)** — never an Epic:
     - `az boards work-item create --type "User Story" --title "<intent title>" --description "<complete filled intent artifact>" --project "{PROJECT}" --fields "System.Tags=intent-intake;enhancement"` (or `intent-intake;change-request`).
     - Change request story with a Parent Epic: link it per `aire-workflow/common/tracker-sync.md` Section 6. `none` → no link.
3. **Verify, don't assume**:
   - Re-fetch the created work item (`az boards work-item show`) and confirm (a) it is real and resolvable, (b) every label/tag from the table above is present, exact string, and (c) for a change request story with a Parent Epic, the link is there. Some integrations silently drop a labels/tags field passed at create time — do not treat a successful creation response alone as proof it landed. If a label is missing, retry once by updating the item's labels/tags (append the missing ones to whatever is there). If it still fails after the retry, stop and tell the user explicitly — do NOT report the intake as complete with a label unconfirmed.

After the item is live and its labels/tags are confirmed, tell the person the next step:
- **Epic**: intent-refinement.
- **Enhancement story**: intent-refinement when it needs more detail; then build it with `ticket-implement <TICKET-ID>`.
- **Change request story**: intent-refinement when it needs more detail; then apply it with `epic-change-request <TICKET-ID>` while its Epic's cycle is open.

## HARD GUARDRAILS — do not violate

- **No file or directory creation.** Do not create, write, or modify any file or folder in the workspace. The intent lives only in Azure DevOps Boards.
- **No local artifacts.** Do not save or instantiate `intent-template.md` locally. It is a reference shape — draft the content in chat, then push it.
- **No runtime-artifacts/audit.md writes.** Do not write to `runtime-artifacts/audit.md` or any other log file.
- **Tracker push is the only write action.** Creating the Epic or story in ADO, and a change request story's Parent Epic link (plus, if needed, one retry label/tag update per Step 3 of the hand-off sequence). Reading `## Tracker` from `runtime-artifacts/aire-state.md` and the `origin` remote (Step -1) is read-only and does not violate this.
- **Confirm before every write.** Never create an item without explicit user approval ("yes").
- **An Enhancement or Change request item is ALWAYS a story** — never created as an Epic.
- **EVERY item this skill creates MUST carry the exact label/tag `intent-intake` — no exceptions, not optional** (Epic, Enhancement story and Change request story alike) — and an Enhancement story also the exact `enhancement`, a Change request story also the exact `change-request`. This applies unconditionally to every run, not a per-item judgment call. A pre-existing *similar-looking* label elsewhere in the project (`intake`, `intent_intake`, `Intent-Intake`, `enhance`, `CR`, `change_request`, etc.) is NOT a substitute — the exact strings must be present. Their presence is verified by re-fetching the created item (never assumed from the create call's response alone) before the intake is reported complete. A run that creates the item but cannot confirm its labels is NOT a successful run; stop and surface the failure to the user. See Step 3 of the hand-off sequence for the exact procedure.

## Bundled resources

- `assets/intent-template.md` — reference shape only; never instantiate it as a local file.
- `references/intake-questions.md` — the light question batches for the six baseline fields.
