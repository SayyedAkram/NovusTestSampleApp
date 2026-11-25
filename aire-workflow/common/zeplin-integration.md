# Zeplin Integration — Zeplin designs as design references

**Purpose**: single home for how AIRE reads a Zeplin design through the Zeplin MCP and builds it.
A Zeplin design is used exactly like a Figma design given as context: it is registered in
`## Design References` (`common/design-reference-grounding.md`), read before design and code, attached
to the stories it governs, and, when given at the Context Opt-In, built as an exact match (DR-9).

AIRE only reads Zeplin. It never creates or changes a screen or component there. The UI/UX Mockups
stage's Figma modes (`extensions/design/ui-ux/ui-ux-mockups.md` Sections F0 to F5) have no Zeplin
equivalent.

A cycle can use Figma, Zeplin, both, or screenshots. Each Figma link follows the Figma rules, each
Zeplin link follows this file, and screenshots and exports are `mockup or screenshot` references.

---

## 1. What the user gives: one link per screen and one per component

The Zeplin MCP reads one screen or one component per link. It cannot list a project's screens or
components, so a screen or component the user does not link is never seen. Wherever AIRE asks for
Zeplin designs, it asks for **the link of every screen and every component, one per line**.

| Kind | Accepted links |
|---|---|
| Screen | `https://app.zeplin.io/project/<projectId>/screen/<screenId>`, or the short `https://zpl.io/<code>` link Zeplin's Share button gives |
| Component | `https://app.zeplin.io/styleguide/<styleguideId>/component/<componentId>`, or `https://app.zeplin.io/project/<projectId>/styleguide/component/<componentId>` |

- One screen link covers all of that screen's variants (its states and sizes), read together.
- A short `zpl.io` link is accepted for a screen only. For a component, ask for its full
  `app.zeplin.io/...` link: the component tool does not accept the short form.
- A line that is neither form is not a Zeplin link. Say which line and ask for it again; never guess.

## 2. Resolve the Zeplin provider (runtime, never hardcoded)

Tool names differ between deployments, so resolve them each time a Zeplin link must be read, the
same way `extensions/design/ui-ux/ui-ux-mockups.md` Section F0 resolves Figma:

1. List the connected MCP servers and their tools.
2. Match a Zeplin provider: a server whose name or description mentions Zeplin and that exposes a tool
   that reads a screen from its link. Then map, by description, the tools for: reading a screen,
   reading a component, downloading a project's or styleguide's design tokens, and downloading a
   layer's asset. The Zeplin MCP server names these `get_screen`, `get_component`,
   `get_design_tokens` and `download_layer_asset`, but confirm them every time.
3. Record the binding once under `## Design References` in `runtime-artifacts/aire-state.md`:

```markdown
### Zeplin Binding
- **Server**: <resolved MCP server name>
- **Read tools**: <screen>, <component>, <design tokens>
- **Asset tool**: <download asset>
- **Resolved**: <ISO 8601 timestamp>
```

## 3. Zeplin not connected: connect it, or use screenshots

When no provider resolves, show this message. The same message serves every case of a design tool
not connected at the Context Opt-In (`planning/workspace-detection.md` Step 4.7):

- **Zeplin only**: as shown below.
- **Figma only**: `Figma` in place of `Zeplin` in the first line and in A, and the Figma connect steps
  of `extensions/design/ui-ux/ui-ux-mockups.md` Section F0 (steps 1 to 7 and the note after them) in
  place of the Zeplin steps.
- **Both**: the first line reads `Figma and Zeplin are not connected in this session, so these designs
  cannot be read.`, both tools' steps follow (Figma first), A reads `I have connected them. Check
  again.`, and B covers the links of both.

````markdown
Zeplin is not connected in this session, so the Zeplin designs cannot be read.

**How to connect Zeplin to Claude Code**

1. In Zeplin, open your profile and go to **Developer** > **Personal access tokens**. Generate a token
   and copy it.
2. In your terminal (not inside Claude Code), run this command, replacing `<Personal access token>`
   with the token you generated:

   ```bash
   claude mcp add zeplin --env ZEPLIN_ACCESS_TOKEN="<Personal access token>" -- npx -y @zeplin/mcp-server@latest
   ```

3. Close this Claude Code session, then start this session again (restart this claude code session).
4. Type `/mcp` and check that **zeplin** is listed as connected.

A new session resumes this workflow where it stopped.

A) I have connected Zeplin. Check again.

B) Use screenshots instead. Export every screen and component as PNG or JPG, place them in
   spec/context-project/new-references/, and enter the path after [Answer]:

[Answer]:
````

- **A** runs Section 2 again. Still not connected: show the same message again. The check is the
  user's action, not a self-healing loop.
- **B** with a path that exists: register the path as a `mockup or screenshot` row governing what the
  replaced links governed, mark each replaced link's row `replaced by screenshots — <path>`, and
  continue. The screenshots are registered as `mockup or screenshot (exact match)` and built 100% as
  shown (DR-9), with the fidelity check against the images. With both tools missing, B replaces the
  links of both. B with no path, or a path that does not exist: say so and ask for the path again.
- Log the message and the complete raw answer.

**A link the provider cannot open** (an access error such as 403: the account behind the token is not a
member of that Zeplin project or styleguide) is reported by link:
`The Zeplin account connected in this session cannot open <link>. Ask the project owner to add it,
or reconnect Zeplin with a token from an account that has access.` It is followed by the same A/B
choice, where A means access is now granted.

## 4. Reading a Zeplin design (DR-2)

Reading a Zeplin reference means all of the following. Anything less is not reading it.

- **Each screen**: read it with all its variants. Extract the layer tree (structure and order,
  position, size), every text string verbatim, styling (colours, fonts, spacing, radii, borders,
  shadows), every variant as a state or size, and every annotation. Annotations are the designer's
  notes on behaviour and are read like acceptance-criteria detail.
- **Each component**: read its properties, variants and layers the same way.
- **Design tokens**: download them once per Zeplin project (the `projectId` in a screen link) and once
  per styleguide (the `styleguideId` in a component link). They are the design's variables.
- **Governs**: record which requirements, stories and code components each screen and component
  covers, by screen or component name, so Section 5 and Code Generation can find them.

Record what was extracted in the stage's own artifact, as DR-2 requires.

## 5. Attaching Zeplin links to the stories (automatic — asks nothing)

At User Stories generation (`planning/user-stories.md` Step 16), every story whose acceptance
criteria build or change a screen or component that a Zeplin row shows gets a line in `stories.md`:

```markdown
**Zeplin Designs**: <screen or component link>, <link>, …
```

The links are exactly as the user gave them, screens first, then components. The story's ID is added
to each row's `Governs`. A story that shows no Zeplin screen or component gets no line.

At the tracker push, each story's `Zeplin Designs` links are added to the `Design References:` section
of its work item description (`common/tracker-sync.md` Section 3), with no question asked.

## 6. Building a Zeplin design at Code Generation

`implementation/code-generation.md` Step 1.5 reads every Zeplin row that governs the story
(Section 4, for that story's screens and components only).

**Zeplin not connected** → HALT before the plan, exactly like the Figma halt, with:
`This story's design is in Zeplin, and Zeplin is not connected in this session.`, then the Section 3
steps 1 to 4, then `Once connected, type <the keyword that started this run, e.g. dev-implement> again.`
The A/B choice is not offered here: the design source was chosen at the Context Opt-In.

**`Zeplin design (exact match)` rows** follow DR-9 and `implementation/code-generation.md` Step 1.7,
with these substitutions:

| Step 1.7 says (Figma) | For Zeplin |
|---|---|
| Frame | A screen variant or a component variant |
| The frame's design context and screenshot | The screen's or component's layer data. The Zeplin MCP has no screenshot tool, so the fidelity check compares structure, text and values from the layer data (Step 1.7 fidelity items 1 to 3) |
| Figma variables become theme tokens | Zeplin design tokens become theme tokens, with the same naming rule |
| The Code Connect map | None. Reuse an existing project component only when it renders the design exactly; otherwise build a new one |
| Icons and images through the Figma provider | Each layer's own asset through the asset tool, using the layer's source ID from the layer data: `svg` for icons and vector art, `png` for bitmaps, saved into the project's asset folder |
| `not drawn in Figma` | `not drawn in Zeplin` |
| Plan line `Figma exact match: …` | `Zeplin exact match: applied — <n> screens and <m> components, fidelity check after generation` |

The fidelity check is SH-LOOP-7, capped at 3 attempts, with the same Frontend Components Summary table
(the Link column holds the Zeplin link).
