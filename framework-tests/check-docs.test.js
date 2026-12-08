#!/usr/bin/env node
'use strict';

// Tests for aire-workflow/hooks/check-docs.cjs and its Claude Code hook wiring, against a synthetic AIRE
// workspace: an epic cycle with two stories on Azure DevOps (4821, 4822), every design stage skipped,
// the STOP CHECKPOINT documents and test plans written.
// Not distributed (it lives outside aire-workflow/). Run: node --test framework-tests/check-docs.test.js

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, execFileSync } = require('child_process');

const REPO = path.resolve(__dirname, '..');
const SCRIPT = path.join(REPO, 'aire-workflow', 'hooks', 'check-docs.cjs');
const HOOKS = JSON.parse(fs.readFileSync(path.join(REPO, '.claude', 'settings.json'), 'utf8')).hooks;

function run(cwd, args, stdin) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd, input: stdin, encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

// A hook call as Claude Code makes it: event JSON on stdin. Returns the exit code, the raw streams, and
// what the model is told: deny (PreToolUse JSON), feedback (PostToolUse: exit 2 + stderr), block (Stop
// JSON) or context (SessionStart JSON).
function hook(cwd, ev) {
  const r = run(cwd, ['hook'], JSON.stringify({ session_id: 's', transcript_path: '/t', cwd, ...ev }));
  if (r.code === 2) return { ...r, json: null, kind: 'feedback', text: r.err };
  let j = null;
  try { j = r.out ? JSON.parse(r.out) : null; } catch (_) { j = undefined; }
  const h = (j && j.hookSpecificOutput) || {};
  const kind = !j ? null : h.permissionDecision === 'deny' ? 'deny' : j.decision === 'block' ? 'block' : h.additionalContext ? 'context' : 'other';
  return { ...r, json: j, kind, text: h.permissionDecisionReason || j?.reason || h.additionalContext || '' };
}

const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const silent = (r) => r.code === 0 && r.out === '' && r.err === '';

// ------------------------------------------------------------------ fixture

const STATE = `# aire State Tracking

## Project Information
- **Project Type**: Greenfield
- **Start Date**: 2026-11-04T09:00:00Z
- **Current Stage**: IMPLEMENTATION - STOP CHECKPOINT

## Workspace State
- **Existing Code**: No
- **Reverse Engineering Needed**: No
- **Workspace Root**: /work/app

## Code Location Rules
- **Application Code**: Workspace root (NEVER in spec/)
- **Documentation**: spec/ only

## Stage Progress
### PLANNING PHASE
- [x] Workspace Detection
- [x] Requirements Analysis
- [x] User Stories
- [x] Workflow Planning
- [ ] Application Design - SKIP

## Tracker
- Parent Epic: 4800
- Epic URL: https://dev.azure.com/acme/Billing/_workitems/edit/4800
- Organization: https://dev.azure.com/acme
- Project: Billing

## Branching
- Base Branch: develop         (the development branch — story PRs merge here)
- Epic Branch: epic/4800-billing   (docs only)
- Docs Worktree: .aire-docs
- Test Plan Folder: test-plans/4800-billing/   (on the Base Branch — Section 7)
- Epic PR: (not raised — raised by archive-epic at cycle end)

## Context Project
- **Existing Knowledge**: No
- **Existing Knowledge Path(s)**: —
- **New References**: No
- **New Reference Path(s)**: —

## Extension Configuration
| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | Yes | Requirements Analysis |

## Story Tracker
| Story | Title | Requires | Tracker ID | Status | PR | Merged | Start | End | Recorded |
|-------|-------|----------|------------|--------|----|--------|-------|-----|----------|
| 1.1 | Create invoice | none | 4821 | ToDo | — | — | | | 2026-11-04T09:10:00Z |
| 1.2 | Pay invoice | 1.1 | 4822 | ToDo | — | — | | | 2026-11-04T09:10:00Z |

## Dependency Graph
\`\`\`mermaid
graph TD
  S11[1.1] --> S12[1.2]
\`\`\`

### Waves
- Wave 1: 1.1(4821)
- Wave 2: 1.2(4822)

### Suggested lanes
| Lane | Stories |
|---|---|
| dev-1 | 1.1, 1.2 |
| dev-2 | |

Requirements coverage verified post-design: 3/3 REQ-IDs — 2026-11-04T10:00:00Z

## Test Plans
- **Stories covered**: 2
- **Manual test plans**: test-plans/4800-billing/ — 2 folder(s), 4 test cases
- **Test Plan PR**: https://dev.azure.com/acme/Billing/_git/app/pullrequest/77
- **AC coverage**: 4/4
- **Approved**: 2026-11-04T10:30:00Z
`;

const AUDIT = `# Audit Log

## Workspace Detection
**Timestamp**: 2026-11-04T09:00:00Z
**User Email**: dev@example.com
**User Input**: "using aire, build billing https://dev.azure.com/acme/Billing/_workitems/edit/4800"
**AI Response**: "started"
**Context**: start

---

## Requirements Analysis
**Timestamp**: 2026-11-04T09:05:00Z
**User Email**: dev@example.com
**User Input**: "Approve & Continue"
**AI Response**: "approved"
**Context**: approval

---
`;

const ARCH = `# Architecture — Billing

> **Version**: 1.0.0 · **Generated**: 2026-11-04T10:10:00Z · **AIRE**: v1.0
> **Derived from**: spec/plans/requirements.md, spec/plans/stories.md, spec/plans/package-dependencies.md
> **Existing-system baseline**: none (greenfield)

## 1. System Context
\`\`\`mermaid
C4Context
  title System Context — Billing
  Person(u, "User")
\`\`\`

## 2. Component Inventory
| Component | Responsibility | Status | Source |
|---|---|---|---|
| api | billing API | new | stories.md |

\`\`\`mermaid
flowchart TB
  subgraph Business
    a[routes] --> b[service]
  end
\`\`\`

## 3. Layering and Boundaries
Controllers call services; services call repositories.

## 4. Data Architecture
Invoices table.

## 5. API and Integration Contracts
REST.

## 6. Cross-Cutting Decisions
Logging.

## 7. Non-Functional Targets
| Concern | Target | Source | How it is verified |
|---|---|---|---|

## 8. Infrastructure and Deployment
Container.

## 10. Explicitly Out of Scope
Refunds.
`;

const JUDGE = `# Judge Rubrics
> Rubric version: 1.0.0 · Derived: 2026-11-04T10:12:00Z · AIRE: v1.0

## J1 — Architecture conformance
| ID | Criterion | Scores 0 when the diff shows | Weight | Source |
|---|---|---|---|---|
| J1-01 | Controllers never query the database | a repository call in a route handler | 0.60 | architecture.md Section 3 |
| J1-02 | Payments are one transaction | a charge and a state write in two transactions | 0.40 | architecture.md Section 4 |

## J2 — Security (OWASP Top 10:2025)
| ID | Criterion | Scores 0 when the diff shows | Weight | Source |
|---|---|---|---|---|
| J2-A01 | Every new endpoint enforces authorization | a route added without the auth guard | 0.50 | OWASP A01 · SECURITY-08 |
| J2-A05 | Queries are parameterised | a query built by string concatenation | 0.50 | OWASP A05 · SECURITY-05 |
`;

const PKG = `# Package Dependencies — Billing

> **Version**: 1 · **Generated**: 2026-11-04T10:05:00Z · **AIRE**: v1.0 · **Cycle**: 4800
> **Approved**: 2026-11-04T10:06:00Z

## 1. Runtimes and tools
| Runtime / tool | Approved version | Latest stable | Checked | Notes |
|---|---|---|---|---|
| Node.js | 22.11.0 | 22.11.0 (LTS) | 2026-11-04T10:05:00Z | |

## 2. Packages
| Package | Ecosystem | Type (runtime / dev) | Approved version | Latest stable | Status | Needed by | Checked | Notes |
|---|---|---|---|---|---|---|---|---|
| express | npm | runtime | 5.1.0 | 5.1.0 | new | Story 1.1, 1.2 | 2026-11-04T10:05:00Z | |

## 3. Install commands
npm install --save-exact express@5.1.0
`;

const EXECUTIONS = '# Execution Plan\n\n## Detailed Analysis Summary\n### Change Impact Assessment\n- **User-facing changes**: Yes\n### Risk Assessment\n- **Risk Level**: Low\n\n## Workflow Visualization\n```mermaid\nflowchart TD\n  WD --> RA\n```\n\n## Phases to Execute\n### PLANNING PHASE\n- [ ] Application Design - SKIP\n  - **Rationale**: no new components\n### IMPLEMENTATION PHASE\n- [ ] Functional Design - SKIP\n- [ ] NFR Requirements - SKIP\n- [ ] NFR Design - SKIP\n- [ ] Infrastructure Design - SKIP\n- [ ] Test Plans - EXECUTE (ALWAYS, at the STOP CHECKPOINT, ONE approval)\n\n## Estimated Timeline\n1 day\n\n## Success Criteria\nWorks.\n';

const summary = (tid, title) => `# Test Plan Summary — ${tid} ${title}\n\n**Story**: ${title}\n**Tracker ID**: [${tid}](https://dev.azure.com/acme/Billing/_workitems/edit/${tid})\n\n## Applicable Test Plans\n| Test Plan | Artifact | Cases | Status |\n|---|---|---|---|\n| API | api-test-steps.md | 2 | Not run |\n\n## Acceptance Criteria → Test Case Coverage\n| AC | Criterion | Test cases | Covered |\n|---|---|---|---|\n\n**Coverage check**: 2/2 acceptance criteria have at least one test case.\n\n## Execution Record (filled in by Verification Engineer when the story is tested)\n| Test case | Run date | Result | Defect raised |\n\n## Open Questions\n- none\n`;
const STEPS = '## System Under Test\n| Item | Value |\n|------|-------|\n| Environment | DEV |\n\n### TC-API-01 — happy path\n\n### TC-API-02 — rejects bad input\n';

const FILES = {
  'runtime-artifacts/aire-state.md': STATE,
  'runtime-artifacts/audit.md': AUDIT,
  'spec/plans/epic-brief.md': '# Epic 4800 — Billing\nInvoices and payments.\n',
  'spec/spec-generation/requirement-verification-questions.md': '## Question 1\nScope?\n\nA) Small\n\nX) Other (please describe after [Answer]: tag below)\n\n[Answer]: A\n',
  'spec/plans/requirements.md': '# Requirements\n\n### REQ-F-01 — Create invoice\n### REQ-F-02 — Pay invoice\n### REQ-NF-01 — Secure\n',
  'spec/spec-generation/team-size-question.md': '## Question 1\nHow many developers are in the pod that will implement these stories?\n\nB) 2 developers\n\n[Answer]: B\n',
  'spec/spec-generation/story-generation.md': '- [x] plan\n\nHow many user stories should I create for this work?\nRecommended: 2 stories\n[Answer]: ok\n\n## Question: Design References\nAny Design References to be attached in the story?\n\nA) Yes — paste the link(s) after [Answer]:, one per line\n\nB) No\n\n[Answer]: B\n',
  'spec/plans/stories.md': 'EPIC TICKET: https://dev.azure.com/acme/Billing/_workitems/edit/4800\n\n## Story 1.1 — Create invoice\n**Tracker ID**: 4821\n**Covers**: REQ-F-01, REQ-NF-01\n**Touches**: src/billing/invoice.js, tests/unit/billing/invoice.test.js\n- AC-1 creates\n- AC-2 validates\n\n## Story 1.2 — Pay invoice\n**Tracker ID**: 4822\n**Covers**: REQ-F-02\n**Touches**: src/billing/pay.js\n- AC-1 pays\n- AC-2 rejects\n\n## Requirements Coverage Matrix\n| REQ-ID | covering stories | status |\n|---|---|---|\n| REQ-F-01 | 1.1 | Full |\n',
  'spec/plans/personas.md': '# Personas\nClerk.\n',
  'spec/plans/dependency-graph.yml': 'version: 1\ngenerated_at: 2026-11-04\nteam_size: 2\nmax_parallel_width: 1\n\nshared_files: []\n\nwaves:\n  wave 1: ["1.1(4821)"]\n  wave 2: ["1.2(4822)"]\n\nlanes:\n  dev-1: ["1.1", "1.2"]\n  dev-2: []\n\nstories:\n  - id: "1.1"\n    title: Create invoice\n    tracker_id: "4821"\n    requires: []\n    enables: ["1.2"]\n  - id: "1.2"\n    title: Pay invoice\n    tracker_id: "4822"\n    requires:\n      - "1.1"\n    enables: []\n',
  'spec/plans/executions.md': EXECUTIONS,
  'spec/plans/package-dependencies.md': PKG,
  'spec/plans/architecture.md': ARCH,
  'spec/plans/judge-rubrics.md': JUDGE,
};
for (const [tid, slug, title] of [['4821', 'create-invoice', 'Create invoice'], ['4822', 'pay-invoice', 'Pay invoice']]) {
  const dir = `test-plans/4800-billing/${tid}-${slug}/`;
  FILES[dir + 'test-plan-summary.md'] = summary(tid, title);
  FILES[dir + 'api-test-steps.md'] = STEPS;
}

// The story-run documents for story 1.1: its state fragment, baseline and plan.
const FRAGMENT = '# Story State — story-1.1\nWorkflow: dev-implement · Branch: story/1.1-create-invoice · Created: 2026-11-04T11:00:00Z · AIRE v1.0\n\n## Story Tracker Row\n| Story | Title | Requires | Tracker ID | Status | PR | Merged | Start | End | Recorded |\n|---|---|---|---|---|---|---|---|---|---|\n| 1.1 | Create invoice | none | 4821 | In Progress | — | — | 2026-11-04T11:00:00Z | | 2026-11-04T11:00:00Z |\n\n## Claim\n- Tracker: ADO 4821 · In Progress — verified 2026-11-04T11:00:00Z\n';
const storyRunDocs = (root, prefix = '') => {
  write(root, `${prefix}runtime-artifacts/stories/story-1.1/state.md`, FRAGMENT);
  write(root, `${prefix}reports/unit-test-evidence/story-1.1/baseline-regression.log`, 'ok\n');
  write(root, `${prefix}spec/spec-generation/story-1.1-code-generation.md`, '- [ ] Step 1 — invoice model (REQ-F-01, AC-1)\n');
};

function makeWorkspace(overrides = {}, { gitInit = false } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aire-docs-'));
  const files = { ...FILES, ...overrides };
  for (const [rel, text] of Object.entries(files)) {
    if (text === null) continue;
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  }
  if (gitInit) {
    git(root, 'init', '-q', '-b', 'epic/4800-billing');
    git(root, 'config', 'user.email', 't@example.com'); git(root, 'config', 'user.name', 't');
    git(root, 'config', 'core.autocrlf', 'false');
    git(root, 'add', '-A'); git(root, 'commit', '-qm', 'fixture');
  }
  return root;
}

const write = (root, rel, text) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), text); };
const abs = (root, rel) => path.join(root, rel);
const preWrite = (root, rel, content = 'x') => hook(root, { hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: abs(root, rel), content } });
const preEdit = (root, rel, oldStr, newStr, extra = {}) => hook(root, { hook_event_name: 'PreToolUse', tool_name: 'Edit', tool_input: { file_path: abs(root, rel), old_string: oldStr, new_string: newStr, replace_all: false, ...extra } });
const post = (root, rel) => hook(root, { hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: abs(root, rel) }, tool_response: { success: true } });
const stop = (root, active = false) => hook(root, { hook_event_name: 'Stop', stop_hook_active: active });
const STATE_FILE = 'runtime-artifacts/aire-state.md';
const DESIGN_COMPLETE = 'Design complete — awaiting dev-implement';

// A bug cycle: one ticket (4840) on bug/4840-login-redirect, its single story and its own Test Plan Folder.
const BUG_STATE = STATE
  .replace('- Epic Branch: epic/4800-billing   (docs only)\n- Docs Worktree: .aire-docs\n- Test Plan Folder: test-plans/4800-billing/   (on the Base Branch — Section 7)\n- Epic PR: (not raised — raised by archive-epic at cycle end)', '- Bug Branch: bug/4840-login-redirect\n- Test Plan Folder: test-plans/4840-login-redirect/   (rides the [BUG] PR — Section 7)\n- Bug PR: (pending)')
  .replace('- Parent Epic: 4800\n- Epic URL: https://dev.azure.com/acme/Billing/_workitems/edit/4800', '- Workflow Type: bug\n- Parent Epic: none              (bug flow)\n- Epic URL: —')
  .replace(/## Story Tracker[\s\S]*?(?=## Dependency Graph)/, '## Story Tracker\n| Story | Title | Requires | Tracker ID | Status | Start | End | Recorded |\n|-------|-------|----------|------------|--------|-------|-----|----------|\n| 1.1 | Fix login redirect | none | 4840 | Active | | | 2026-11-04T09:10:00Z |\n\n')
  .replace(/## Dependency Graph[\s\S]*?(?=Requirements coverage)/, '')
  .replace(/## Test Plans[\s\S]*$/, '');
const BUG_FILES = {
  [STATE_FILE]: BUG_STATE,
  'spec/plans/stories.md': '# Story — 4840\n\n## Story 1.1: Fix login redirect\n- AC-1 the redirect lands on the dashboard (REQ-F-01)\n',
  'spec/plans/bug-brief.md': '# Bug 4840\nLogin redirect is broken.\n',
  'spec/plans/impact-analysis.md': '# Impact Analysis — 4840\n## Root-Cause Hypothesis\nsrc/auth/login.js:12-20\n## Affected Files\n| File | Why it must change | Defect-line origin (5b) | Originating ticket (5b) |\n|------|--------------------|-------------------------|-------------------------|\n## Blast Radius\nsmall\n',
  'spec/spec-generation/story-generation.md': null, 'spec/spec-generation/team-size-question.md': null, 'spec/plans/personas.md': null, 'spec/plans/dependency-graph.yml': null, 'spec/plans/epic-brief.md': null,
  'test-plans/4840-login-redirect/test-plan-summary.md': summary('4840', 'Fix login redirect'),
};

// ------------------------------------------------------------------ manifest and commands

test('selftest: doc-checks.json is consistent', () => {
  const r = run(REPO, ['selftest']);
  assert.equal(r.code, 0, r.out);
});

test('status: a complete epic workspace has no invalid document', () => {
  const r = run(makeWorkspace(), ['status']);
  assert.equal(r.code, 0, r.out.split('\n').filter((l) => /invalid|error/.test(l)).join('\n'));
  assert.match(r.out, /architecture\s+present/);
  assert.match(r.out, /judge-rubrics\s+present/);
  assert.match(r.out, /test-plan-per-story\s+present/);
});

test('a bug cycle does not owe the epic-only documents', () => {
  const r = run(makeWorkspace(BUG_FILES), ['status']);
  assert.equal(r.code, 0, r.out.split('\n').filter((l) => /invalid|error/.test(l)).join('\n'));
  assert.match(r.out, /dependency-graph\s+n\/a/);
  assert.match(r.out, /stories-ticket\s+present/);
});

test('outside an AIRE workspace every command and hook is a silent no-op', () => {
  const plain = fs.mkdtempSync(path.join(os.tmpdir(), 'not-aire-'));
  assert.ok(silent(preWrite(plain, 'spec/plans/stories.md')));
  assert.ok(silent(stop(plain)));
  assert.equal(run(plain, ['status']).code, 0);
});

test('the framework repository itself is not an AIRE workspace: the hook is a silent no-op there', () => {
  assert.ok(!fs.existsSync(abs(REPO, STATE_FILE)), 'fixture: this repository has no aire-state.md');
  assert.ok(silent(preWrite(REPO, 'spec/plans/stories.md')));
  assert.ok(silent(hook(REPO, { hook_event_name: 'SessionStart', source: 'startup' })));
  assert.ok(silent(stop(REPO)));
});

test('story keys come from the branch name (pr-fix.md Step 3)', () => {
  const { storyKeyForBranch } = require(SCRIPT);
  assert.equal(storyKeyForBranch('story/1.2-login-endpoint'), 'story-1.2');
  assert.equal(storyKeyForBranch('story/4840-1.5-fix-redirect'), 'story-1.5', 'an epic-bugfix branch carries the bug ID first');
  assert.equal(storyKeyForBranch('remediate/1-payments-naming'), 'remediate-1', 'a remediation story branch');
  assert.equal(storyKeyForBranch('bug/4840-login-timeout-r2'), 'bug-4840');
  assert.equal(storyKeyForBranch('enhancement/4850-export-to-csv'), 'enhancement-4850');
  assert.equal(storyKeyForBranch('ve/4821-reset-password'), 've-4821');
  for (const b of ['develop', 'main', 'epic/4800-billing', 'test-plans/4800-billing-2', '']) assert.equal(storyKeyForBranch(b), null, b);
});

// ------------------------------------------------------------------ PreToolUse

test('PreToolUse: prerequisites present -> allowed, no output', () => {
  assert.ok(silent(preWrite(makeWorkspace(), 'spec/plans/stories.md')));
});

test('PreToolUse: stories.md before requirements.md -> denied, naming requirements.md', () => {
  const r = preWrite(makeWorkspace({ 'spec/plans/requirements.md': null }), 'spec/plans/stories.md');
  assert.equal(r.code, 0);
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /spec\/plans\/requirements\.md/);
  assert.doesNotMatch(r.text, /single bug\/enhancement story/, 'a rule for another cycle type does not apply');
});

test('PreToolUse: requirements.md while a question is unanswered -> denied', () => {
  const r = preWrite(makeWorkspace({ 'spec/spec-generation/requirement-verification-questions.md': '## Question 1\nA) x\n\n[Answer]:\n' }), 'spec/plans/requirements.md');
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /unanswered \[Answer\]/);
});

test('PreToolUse: architecture.md before package-dependencies.md (STOP CHECKPOINT Step 1.0 before 1.1) -> denied', () => {
  const r = preWrite(makeWorkspace({ 'spec/plans/package-dependencies.md': null }), 'spec/plans/architecture.md', ARCH);
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /package-dependencies\.md/);
});

test('PreToolUse: a stage marker written in full is checked against everything its stage owes', () => {
  const root = makeWorkspace();
  assert.ok(silent(preWrite(root, STATE_FILE, `${STATE}\n${DESIGN_COMPLETE}\n`)));
  fs.unlinkSync(abs(root, 'spec/plans/judge-rubrics.md'));
  const r = preWrite(root, STATE_FILE, `${STATE}\n${DESIGN_COMPLETE}\n`);
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /judge-rubrics\.md/);
});

test('PreToolUse: recording ## Test Plans needs a test-plan folder for every story', () => {
  const root = makeWorkspace({ [STATE_FILE]: STATE.replace(/## Test Plans[\s\S]*$/, '') });
  fs.rmSync(abs(root, 'test-plans/4800-billing/4822-pay-invoice'), { recursive: true });
  const r = preWrite(root, STATE_FILE, STATE);
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /no test-plan folder for story 1\.2/);
});

test('PreToolUse: an Edit that completes a marker line from a fragment is caught from the resulting file', () => {
  // "[ ] User Stories" -> "[x] User Stories": the fragment alone is not a "- [x] User Stories" line.
  const root = makeWorkspace({ [STATE_FILE]: STATE.replace('- [x] User Stories', '- [ ] User Stories'), 'spec/plans/personas.md': null });
  const r = preEdit(root, STATE_FILE, '[ ] User Stories', '[x] User Stories');
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /User Stories/);
  assert.match(r.text, /personas\.md/);
  write(root, 'spec/plans/personas.md', '# Personas\nClerk.\n');
  assert.ok(silent(preEdit(root, STATE_FILE, '[ ] User Stories', '[x] User Stories')));
});

test('PreToolUse: ordinary state edits, and re-writing a recorded marker, are never blocked', () => {
  const root = makeWorkspace({ 'spec/plans/personas.md': null });
  assert.ok(silent(preEdit(root, STATE_FILE, '- **Existing Code**: No', '- **Existing Code**: Yes')));
  assert.ok(silent(preEdit(root, STATE_FILE, '- [x] Workflow Planning', '- [x] Workflow Planning\n- [x] Requirements Analysis')));
});

test('PreToolUse: an Edit whose old_string is not in the file is left to the Edit tool to refuse', () => {
  assert.ok(silent(preEdit(makeWorkspace(), STATE_FILE, 'no such text', DESIGN_COMPLETE)));
});

test('PreToolUse: a session working in a subdirectory still resolves the repository root', () => {
  const root = makeWorkspace({ 'spec/plans/requirements.md': null });
  fs.mkdirSync(abs(root, 'src/api'), { recursive: true });
  const r = hook(abs(root, 'src/api'), { hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: abs(root, 'spec/plans/stories.md'), content: 'x' } });
  assert.equal(r.kind, 'deny');
});

test('PreToolUse: code on a story branch waits for the story\'s plan and baseline; other branches are not gated', () => {
  const root = makeWorkspace({}, { gitInit: true });
  git(root, 'checkout', '-qb', 'story/1.1-create-invoice');
  const blocked = preWrite(root, 'src/billing/invoice.js');
  assert.equal(blocked.kind, 'deny');
  assert.match(blocked.text, /story-1\.1-code-generation\.md/);
  assert.match(blocked.text, /baseline-regression\.log/);
  assert.equal(preWrite(root, 'tests/unit/billing/invoice.test.js').kind, 'deny', 'unit tests are code too');

  storyRunDocs(root);
  assert.ok(silent(preWrite(root, 'src/billing/invoice.js')), 'a plan with open steps is enough to write code');
  assert.ok(silent(preWrite(root, 'tests/api/billing/invoice.api.test.js')));
  assert.ok(silent(preWrite(root, 'docs/notes.md')), 'a path no document owns is never blocked');

  git(root, 'checkout', '-q', 'epic/4800-billing');
  assert.ok(silent(preWrite(root, 'src/billing/pay.js')), 'no story key on the epic branch');
});

test('PreToolUse: the plan waits for the baseline (dev-implement Step 1.5 item 4.5 before Code Generation item 4.1)', () => {
  const root = makeWorkspace({}, { gitInit: true });
  git(root, 'checkout', '-qb', 'story/1.1-create-invoice');
  write(root, 'runtime-artifacts/stories/story-1.1/state.md', FRAGMENT);
  const r = preWrite(root, 'spec/spec-generation/story-1.1-code-generation.md', '- [ ] Step 1\n');
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /baseline-regression\.log/);
  write(root, 'reports/unit-test-evidence/story-1.1/baseline-regression.log', 'ok\n');
  assert.ok(silent(preWrite(root, 'spec/spec-generation/story-1.1-code-generation.md', '- [ ] Step 1\n')));
});

test('PreToolUse: a bug branch gates its fix on Bug-generation.md and the bug\'s baseline', () => {
  const root = makeWorkspace(BUG_FILES, { gitInit: true });
  git(root, 'checkout', '-qb', 'bug/4840-login-redirect');
  const r = preWrite(root, 'src/auth/login.js');
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /Bug-generation\.md/);
  write(root, 'runtime-artifacts/stories/bug-4840/state.md', FRAGMENT.replace(/story-1\.1/g, 'bug-4840').replace('In Progress |', 'Active |'));
  write(root, 'reports/unit-test-evidence/bug-4840/baseline-regression.log', 'ok\n');
  write(root, 'spec/spec-generation/Bug-generation.md', '- [ ] Step 1 — fix the redirect\n');
  assert.ok(silent(preWrite(root, 'src/auth/login.js')));
});

// ------------------------------------------------------------------ PostToolUse

test('PostToolUse: a document with its shape -> no output', () => {
  const root = makeWorkspace();
  assert.ok(silent(post(root, 'spec/plans/architecture.md')));
  assert.ok(silent(post(root, 'spec/plans/judge-rubrics.md')));
  assert.ok(silent(post(root, 'spec/plans/package-dependencies.md')));
  assert.ok(silent(post(root, 'spec/plans/dependency-graph.yml')));
});

test('PostToolUse: a requires line\'s trailing comment that names other stories adds no edge', () => {
  const yml = FILES['spec/plans/dependency-graph.yml'].replace('    requires: []\n', '    requires: []   # CR-4: no longer waits for 1.2\n');
  assert.ok(silent(post(makeWorkspace({ 'spec/plans/dependency-graph.yml': yml }), 'spec/plans/dependency-graph.yml')));
});

const shapeCases = [
  ['judge rubric weights that do not sum to 1.0 and a stale version', () => ({ 'spec/plans/judge-rubrics.md': JUDGE.replace('| 0.60 |', '| 0.50 |').replace('Rubric version: 1.0.0', 'Rubric version: 0.9.0') }), 'spec/plans/judge-rubrics.md', [/J1 weights sum to 0\.9/, /Rubric version 0\.9\.0 != architecture\.md version 1\.0\.0/]],
  ['an architecture without its System Context diagram or Section 10', () => ({ 'spec/plans/architecture.md': ARCH.replace('C4Context', 'flowchart LR').replace('## 10. Explicitly Out of Scope', '## 10. Later') }), 'spec/plans/architecture.md', [/System Context diagram/, /Explicitly Out of Scope/]],
  ['a design input missing from "Derived from"', () => ({ 'spec/plans/architecture.md': ARCH.replace(', spec/plans/package-dependencies.md', '') }), 'spec/plans/architecture.md', [/"Derived from" does not list spec\/plans\/package-dependencies\.md/]],
  ['a dependency cycle', () => ({ 'spec/plans/dependency-graph.yml': FILES['spec/plans/dependency-graph.yml'].replace('    requires: []\n    enables: ["1.2"]', '    requires: ["1.2"]\n    enables: ["1.2"]') }), 'spec/plans/dependency-graph.yml', [/dependency cycle/]],
  ['waves not re-shaped after an edge was added', () => ({ 'spec/plans/dependency-graph.yml': FILES['spec/plans/dependency-graph.yml'].replace('  wave 1: ["1.1(4821)"]\n  wave 2: ["1.2(4822)"]', '  wave 1: ["1.1(4821)", "1.2(4822)"]') }), 'spec/plans/dependency-graph.yml', [/1\.2 \(listed in wave 1, belongs in wave 2\)/, /waves: lists 1 waves, the requires edges give 2/, /Re-shaping the graph after a change/]],
  ['a story missing from the lanes and a stale max_parallel_width', () => ({ 'spec/plans/dependency-graph.yml': FILES['spec/plans/dependency-graph.yml'].replace('dev-1: ["1.1", "1.2"]', 'dev-1: ["1.1"]').replace('max_parallel_width: 1', 'max_parallel_width: 3') }), 'spec/plans/dependency-graph.yml', [/lanes: is missing story 1\.2/, /max_parallel_width is 3, the largest wave has 1 stories/]],
  ['a state copy of the waves and lanes that was not updated', () => ({ [STATE_FILE]: STATE.replace('- Wave 2: 1.2(4822)\n', '').replace('| dev-1 | 1.1, 1.2 |', '| dev-1 | 1.1 |') }), STATE_FILE, [/### Waves is missing story 1\.2/, /### Suggested lanes differs from spec\/plans\/dependency-graph\.yml lanes: for dev-1/]],
  ['waves without wave numbers and without ADO work item IDs', () => ({ 'spec/plans/dependency-graph.yml': FILES['spec/plans/dependency-graph.yml'].replace('  wave 1: ["1.1(4821)"]\n  wave 2: ["1.2(4822)"]', '  - ["1.1"]\n  - ["1.2"]') }), 'spec/plans/dependency-graph.yml', [/label each line with its wave number, in order/, /waves: is missing the ADO work item ID of 1\.1, 1\.2 — write each story as <id>\(<tracker_id>\)/]],
  ['a state copy of the waves with a wrong ADO work item ID', () => ({ [STATE_FILE]: STATE.replace('- Wave 2: 1.2(4822)', '- Wave 2: 1.2(4821)') }), STATE_FILE, [/### Waves has the wrong ADO work item ID for 1\.2 \(written 4821, tracker_id is 4822\)/]],
  ['a non-ISO audit timestamp', () => ({ 'runtime-artifacts/audit.md': AUDIT.replace('2026-11-04T09:05:00Z', '04/11/2026 09:05') }), 'runtime-artifacts/audit.md', [/not ISO 8601/]],
  ['a status outside the status model', () => ({ [STATE_FILE]: STATE.replace('| 4822 | ToDo |', '| 4822 | Ready for Development |') }), STATE_FILE, [/story 1\.2 has Status "Ready for Development"/]],
  ['double-encoded UTF-8', () => ({ 'spec/plans/requirements.md': FILES['spec/plans/requirements.md'] + 'Storyâ†”Parent\n' }), 'spec/plans/requirements.md', [/double-encoded/]],
  ['an eval scorecard whose PASS verdict hides a FAIL', () => ({ 'reports/eval-evidence/story-1.1/eval.json': JSON.stringify({ key: 'story-1.1', results: { D1_lint: { status: 'PASS' }, regression: { status: 'FAIL', newFailures: 1 } }, verdict: 'PASS' }) }), 'reports/eval-evidence/story-1.1/eval.json', [/verdict is PASS but a result is not PASS or N\/A/]],
  ['a PR feedback item with an unknown class', () => ({ 'reports/pr-feedback/story-1.1/round-1/feedback-ledger.md': '# Feedback Ledger — PR #12 — story-1.1 — round 1\n\n| ID | Source | Author | Where | Request (quoted) | Class | Grounded in | Status | Evidence |\n|---|---|---|---|---|---|---|---|---|\n| FB-01 | thread | @a | src/x.js:1 | "fix" | MAYBE | AC-1 | open | — |\n' }), 'reports/pr-feedback/story-1.1/round-1/feedback-ledger.md', [/Class is not one of/]],
];
for (const [name, files, rel, expect] of shapeCases) {
  test(`PostToolUse: ${name} -> exit 2 with the reasons on stderr, which Claude Code shows the model`, () => {
    const r = post(makeWorkspace(files()), rel);
    assert.equal(r.code, 2, r.out + r.err);
    assert.equal(r.out, '');
    for (const rx of expect) assert.match(r.text, rx);
  });
}

test('PostToolUse: decorative emoji in headings and bold EXECUTE/SKIP are accepted', () => {
  const root = makeWorkspace({ 'spec/plans/executions.md': EXECUTIONS.replace('### PLANNING PHASE', '### \u{1F535} PLANNING PHASE').replace('Application Design - SKIP', 'Application Design - **SKIP**') });
  assert.ok(silent(post(root, 'spec/plans/executions.md')));
});

test('PostToolUse: a review report whose Status carries an emoji is accepted; versions must be contiguous', () => {
  const review = (n) => `# Code Review - Story 1.1: Create invoice\n\n**Review Number**: ${n}\n**Status**: \u2705 APPROVED\n\n## Review Summary\nok\n\n## AC & Requirements Verification\nMet.\n\n## Issues Found\nnone\n\n## Issue Summary\n**Counts**: Blockers: 0 | High: 0\n\n## Approval Status\n**Decision**: APPROVED\n`;
  const root = makeWorkspace({ 'reports/reviews/story-1.1-code-review-v1.md': review(1) });
  assert.ok(silent(post(root, 'reports/reviews/story-1.1-code-review-v1.md')));
  write(root, 'reports/reviews/story-1.1-code-review-v3.md', review(3));
  assert.match(post(root, 'reports/reviews/story-1.1-code-review-v3.md').text, /not contiguous \(1, 3\)/);
});

// ------------------------------------------------------------------ rules the rule files allow (verified false positives)

test('an empty J1 table (J1: N/A — no architecture document) is accepted', () => {
  const judge = JUDGE.replace(/\| J1-01[^\n]*\n\| J1-02[^\n]*\n/, '').replace('## J2', 'J1: N/A — no architecture document\n\n## J2');
  assert.ok(silent(post(makeWorkspace({ 'spec/plans/judge-rubrics.md': judge }), 'spec/plans/judge-rubrics.md')));
});

test('a superseded requirement needs no covering story; a live one does', () => {
  const struck = FILES['spec/plans/requirements.md'] + '### ~~REQ-F-03 — Refunds~~ (SUPERSEDED by CR-1)\n';
  assert.equal(run(makeWorkspace({ 'spec/plans/requirements.md': struck }), ['check', 'spec/plans/stories.md']).code, 0);
  const live = FILES['spec/plans/requirements.md'] + '### REQ-F-03 — Refunds\n';
  const r = run(makeWorkspace({ 'spec/plans/requirements.md': live }), ['check', 'spec/plans/stories.md']);
  assert.equal(r.code, 1);
  assert.match(r.out, /no story covers REQ-F-03/);
});

test('story audit trails folded in at cycle close keep their own (earlier) timestamps', () => {
  const fold = '\n## Story Audit Trails (folded at cycle close)\n\n### story-1.1\n\n## Code Generation\n**Timestamp**: 2026-11-04T08:00:00Z\n**User Email**: dev@example.com\n';
  assert.ok(silent(post(makeWorkspace({ 'runtime-artifacts/audit.md': AUDIT + fold }), 'runtime-artifacts/audit.md')));
  const disorder = AUDIT + '\n## Late\n**Timestamp**: 2026-11-04T08:00:00Z\n**User Email**: dev@example.com\n';
  assert.match(post(makeWorkspace({ 'runtime-artifacts/audit.md': disorder }), 'runtime-artifacts/audit.md').text, /chronological/);
});

test('a "## Session Identity" section an older run left is ignored; an email elsewhere is not', () => {
  const legacy = `${STATE}\n## Session Identity\n- Email: old@example.com\n`;
  assert.ok(silent(post(makeWorkspace({ [STATE_FILE]: legacy }), STATE_FILE)));
  assert.match(post(makeWorkspace({ [STATE_FILE]: `${STATE}\nOwner: dev@example.com\n` }), STATE_FILE).text, /email address/);
});

test('the Story Tracker may be created before the coverage matrix is appended (user-stories Step 17)', () => {
  const stories = FILES['spec/plans/stories.md'].split('## Requirements Coverage Matrix')[0];
  const root = makeWorkspace({ [STATE_FILE]: STATE.replace(/## Story Tracker[\s\S]*?(?=## Dependency Graph)/, ''), 'spec/plans/stories.md': stories });
  assert.ok(silent(preEdit(root, STATE_FILE, '## Dependency Graph', '## Story Tracker\n| Story | Title |\n|---|---|\n| 1.1 | Create invoice |\n\n## Dependency Graph')));
});

test('local RE stitch ledger: story rows (Delta Folder "—") are not duplicates; a repeated delta is', () => {
  const head = '# Local RE Stitch Ledger — cycle deltas and story merges stitched into aire-archives/local-re/\n\n| Cycle | Ticket | Delta Folder | Stitched At | Commit Range | Files Refreshed |\n|---|---|---|---|---|---|\n';
  const rows = '| story | 4821 PR 12 | — | 2026-11-05T09:00:00Z | a1b2c3d..e4f5a6b | 3 |\n| story | 4822 PR 13 | — | 2026-11-05T10:00:00Z | e4f5a6b..f6a7b8c | 2 |\n';
  const rel = 'aire-archives/local-re/stitch-ledger.md';
  assert.ok(silent(post(makeWorkspace({ [rel]: head + rows }), rel)));
  const dup = '| epic | 4800 | 4800-billing | 2026-11-06T09:00:00Z | a..b | 9 |\n';
  assert.match(post(makeWorkspace({ [rel]: head + rows + dup + dup }), rel).text, /Delta Folder 4800-billing appears more than once/);
});

// ------------------------------------------------------------------ Stop

test('Stop: a document changed since HEAD is malformed -> the model gets one more turn, once', () => {
  const root = makeWorkspace({}, { gitInit: true });
  write(root, 'spec/plans/judge-rubrics.md', JUDGE.replace('| 0.40 |', '| 0.30 |'));
  const r = stop(root);
  assert.equal(r.code, 0);
  assert.equal(r.kind, 'block');
  assert.match(r.text, /J1 weights sum to 0\.9/);
  assert.ok(silent(stop(root, true)), 'stop_hook_active: never twice in a row');
});

test('Stop: a stage marker written outside Write/Edit (e.g. by a shell command) is still checked', () => {
  const root = makeWorkspace({}, { gitInit: true });
  fs.unlinkSync(abs(root, 'spec/plans/judge-rubrics.md'));
  git(root, 'commit', '-qam', 'rubrics removed');
  fs.appendFileSync(abs(root, STATE_FILE), `\n${DESIGN_COMPLETE}\n`);
  const r = stop(root);
  assert.equal(r.kind, 'block');
  assert.match(r.text, /Design complete/);
  assert.match(r.text, /judge-rubrics\.md/);
});

test('Stop: a clean tree and a renamed document need nothing', () => {
  const root = makeWorkspace({}, { gitInit: true });
  assert.ok(silent(stop(root)));
  git(root, 'mv', 'spec/plans/personas.md', 'spec/plans/personas-old.md');
  git(root, 'mv', 'spec/plans/personas-old.md', 'spec/plans/personas.md');
  git(root, 'mv', 'spec/plans/requirements.md', 'spec/plans/requirements-v1.md');
  const r = stop(root);
  assert.ok(r.code === 0 && r.json !== undefined, r.err);
});

// ------------------------------------------------------------------ SessionStart

test('SessionStart: documents that exist while a prerequisite is missing are added as context', () => {
  const r = hook(makeWorkspace({ 'spec/plans/requirements.md': null }), { hook_event_name: 'SessionStart', source: 'startup' });
  assert.equal(r.kind, 'context');
  assert.match(r.text, /requirements\.md/);
  assert.ok(silent(hook(makeWorkspace(), { hook_event_name: 'SessionStart', source: 'startup' })));
});

test('SessionStart: a new cycle with no stories yet has nothing to report (per-story documents are n/a)', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aire-new-'));
  write(root, STATE_FILE, '# aire State Tracking\n\n## Stage Progress\n- [x] Workspace Detection\n\n## Tracker\n- Parent Epic: none\n- Epic URL: —\n- Organization: https://dev.azure.com/acme\n- Project: Billing\n\n## Branching\n- Base Branch: develop\n- Epic Branch: epic/demo\n- Test Plan Folder: test-plans/demo/\n');
  assert.ok(silent(hook(root, { hook_event_name: 'SessionStart', source: 'startup' })));
});

// ------------------------------------------------------------------ failure, size and wiring

test('the checker failing exits 1 with a reason (the PreToolUse hook then blocks: onFailure "block")', () => {
  const r = run(makeWorkspace(), ['hook'], '{ not json');
  assert.equal(r.code, 1);
  assert.match(r.err, /could not run/);
});

test('a UTF-8 BOM before the payload is tolerated', () => {
  const root = makeWorkspace();
  const r = run(root, ['hook'], `﻿${JSON.stringify({ cwd: root, hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: abs(root, 'spec/plans/stories.md'), content: 'x' } })}`);
  assert.ok(silent(r), r.err);
});

test('a long list of problems is cut to fit Claude Code\'s 10,000-character hook output limit', () => {
  const root = makeWorkspace({}, { gitInit: true });
  for (let i = 0; i < 60; i++) write(root, `spec/plans/change-requests/CR-${i}/impact-ledger.md`, `# CR-${i} — notes\nnothing yet\n`);
  const r = stop(root);
  assert.equal(r.kind, 'block');
  assert.match(r.text, /\.\.\.and \d+ more; run: node aire-workflow\/hooks\/check-docs.cjs status/);
  assert.ok(r.out.length < 10000, `${r.out.length} characters`);
});

test('staged (pre-commit): malformed JSON and a newly staged marker with missing documents are refused', () => {
  const root = makeWorkspace({}, { gitInit: true });
  write(root, 'reports/eval-evidence/story-1.1/eval.json', '{ "key": "story-1.1", ');
  git(root, 'add', 'reports/eval-evidence/story-1.1/eval.json');
  let r = run(root, ['staged']);
  assert.equal(r.code, 1);
  assert.match(r.out, /not valid JSON/);

  git(root, 'reset', '-q'); fs.rmSync(abs(root, 'reports'), { recursive: true });
  fs.unlinkSync(abs(root, 'spec/plans/judge-rubrics.md'));
  git(root, 'commit', '-qam', 'rubrics removed');
  fs.appendFileSync(abs(root, STATE_FILE), `\n${DESIGN_COMPLETE}\n`);
  git(root, 'add', STATE_FILE);
  r = run(root, ['staged']);
  assert.equal(r.code, 1);
  assert.match(r.out, /judge-rubrics\.md/);
});

test('.claude/settings.json: the hook command, with ${CLAUDE_PROJECT_DIR} substituted, runs this checker', () => {
  for (const ev of ['PreToolUse', 'PostToolUse', 'Stop', 'SessionStart']) {
    const h = HOOKS[ev][0].hooks[0];
    assert.equal(h.command, 'node', ev);
    assert.deepEqual(h.args, ['${CLAUDE_PROJECT_DIR}/aire-workflow/hooks/check-docs.cjs', 'hook'], ev);
  }
  assert.equal(HOOKS.PostToolUse[0].matcher, 'Write|Edit|Bash', 'after a shell command, earlier failures are re-checked');
  const h = HOOKS.PreToolUse[0].hooks[0];
  assert.equal(HOOKS.PreToolUse[0].matcher, 'Write|Edit');
  assert.equal(h.onFailure, 'block');
  const root = makeWorkspace({ 'spec/plans/requirements.md': null });
  const args = h.args.map((a) => a.replace('${CLAUDE_PROJECT_DIR}', REPO));
  const r = spawnSync(h.command, args, { cwd: root, encoding: 'utf8', input: JSON.stringify({ cwd: root, hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: abs(root, 'spec/plans/stories.md'), content: 'x' } }) });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).hookSpecificOutput.permissionDecision, 'deny');
});

test('the checker loads only the security check, and the manifest names no security document', () => {
  const src = fs.readFileSync(SCRIPT, 'utf8');
  const loaded = [...src.matchAll(/require\(['"]\.\/(check-[^'"]+)['"]\)/g)].map((m) => m[1]);
  assert.deepEqual(loaded, ['check-security.cjs']);
  const manifest = JSON.parse(fs.readFileSync(path.join(REPO, 'aire-workflow', 'hooks', 'doc-checks.json'), 'utf8'));
  for (const [id, d] of Object.entries(manifest.docs)) {
    assert.doesNotMatch(id, /security/i, id);
    for (const c of [...(d.cross || []), ...((d.done && d.done.cross) || [])]) assert.doesNotMatch(c, /security/i, `${id}: ${c}`);
  }
});

test('speed: the checker\'s own time per hook call stays under 300 ms', () => {
  // Node start-up dominates on some machines (endpoint protection software scans each spawn); the budget is the
  // time above a bare `node -e ""`.
  const root = makeWorkspace({}, { gitInit: true });
  const N = 5;
  let t0 = Date.now();
  for (let i = 0; i < N; i++) spawnSync(process.execPath, ['-e', '']);
  const bare = (Date.now() - t0) / N;
  t0 = Date.now();
  for (let i = 0; i < N; i++) preWrite(root, 'spec/plans/stories.md');
  const ms = (Date.now() - t0) / N;
  assert.ok(ms - bare < 300, `PreToolUse ${ms.toFixed(0)} ms = node ${bare.toFixed(0)} ms + checker ${(ms - bare).toFixed(0)} ms`);
});

// ------------------------------------------------------------------ edge cases

test('PreToolUse: a write that adds a state section and its stage marker together is judged on the result', () => {
  const noTracker = STATE.replace(/## Story Tracker[\s\S]*?(?=## Dependency Graph)/, '').replace('- [x] User Stories', '- [ ] User Stories');
  const root = makeWorkspace({ [STATE_FILE]: noTracker });
  const tracker = '## Story Tracker\n| Story | Title | Requires | Tracker ID | Status |\n|---|---|---|---|---|\n| 1.1 | Create invoice | none | 4821 | ToDo |\n| 1.2 | Pay invoice | 1.1 | 4822 | ToDo |\n\n';
  const complete = noTracker.replace('- [ ] User Stories', '- [x] User Stories').replace('## Dependency Graph', `${tracker}## Dependency Graph`);
  assert.ok(silent(preWrite(root, STATE_FILE, complete)), 'section and marker in one write');
  const r = preWrite(root, STATE_FILE, noTracker.replace('- [ ] User Stories', '- [x] User Stories'));
  assert.equal(r.kind, 'deny', 'the marker without its section');
  assert.match(r.text, /Story Tracker/);
});

test('a brace in a Code Root path never hangs the checker; a {a,b} Code Root is a glob', () => {
  const codeRoot = (p) => `${STATE}\n## Code Root\n- **Path(s)**: ${p}\n`;
  const root = makeWorkspace({ [STATE_FILE]: codeRoot('`apps/{web,api}`, `lib/{broken`') }, { gitInit: true });
  git(root, 'checkout', '-qb', 'story/1.1-create-invoice');
  const t0 = Date.now();
  assert.ok(silent(preWrite(root, 'docs/notes.md')));
  assert.ok(Date.now() - t0 < 5000);
  assert.equal(preWrite(root, 'apps/web/main.js').kind, 'deny', 'apps/web is a code root: code waits for the plan');
  assert.equal(preWrite(root, 'lib/{broken/x.js').kind, 'deny', 'the unmatched brace is a literal path');
});

test('an AIRE workspace in a sub-folder of the git repository: code gating, Stop and staged all work', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'aire-sub-'));
  git(repo, 'init', '-q', '-b', 'story/1.1-create-invoice');
  git(repo, 'config', 'user.email', 't@example.com'); git(repo, 'config', 'user.name', 't');
  git(repo, 'config', 'core.autocrlf', 'false');
  const app = abs(repo, 'app');
  for (const [rel, text] of Object.entries(FILES)) write(app, rel, text);
  git(repo, 'add', '-A'); git(repo, 'commit', '-qm', 'fixture');
  assert.equal(preWrite(app, 'src/billing/invoice.js').kind, 'deny', 'the story key is read from the branch');
  write(app, 'spec/plans/architecture.md', ARCH.replace('C4Context', 'flowchart LR'));
  const s = stop(app);
  assert.equal(s.kind, 'block');
  assert.match(s.text, /System Context diagram/);
  git(repo, 'add', 'app/spec/plans/architecture.md');
  const r = run(app, ['staged']);
  assert.equal(r.code, 1);
  assert.match(r.out, /System Context diagram/);
});

test('the workspace is found from the file being written, wherever the session\'s directory is', () => {
  const root = makeWorkspace({ 'spec/plans/requirements.md': null });
  const r = hook(os.tmpdir(), { hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: abs(root, 'spec/plans/stories.md'), content: 'x' } });
  assert.equal(r.kind, 'deny');
});

test('a state file copied into aire-archives/ is never taken for a workspace', () => {
  const root = makeWorkspace({}, { gitInit: true });
  const archived = 'aire-archives/epics/4800-billing';
  write(root, `${archived}/${STATE_FILE}`, STATE);
  git(root, 'rm', '-q', '--cached', STATE_FILE); fs.unlinkSync(abs(root, STATE_FILE)); // the live cycle is closed
  assert.ok(silent(preWrite(root, `${archived}/spec/plans/stories.md`)), 'archived docs are not checked as a live cycle');
});

test('the checker\'s own folder stays editable when its manifest cannot be read', () => {
  const root = makeWorkspace();
  const hooks = abs(root, 'aire-workflow/hooks');
  fs.mkdirSync(hooks, { recursive: true });
  fs.copyFileSync(SCRIPT, path.join(hooks, 'check-docs.cjs'));
  fs.writeFileSync(path.join(hooks, 'doc-checks.json'), '<<<<<<< HEAD\n{}\n');
  const call = (file) => spawnSync(process.execPath, [path.join(hooks, 'check-docs.cjs'), 'hook'], { cwd: root, encoding: 'utf8', input: JSON.stringify({ cwd: root, hook_event_name: 'PreToolUse', tool_name: 'Edit', tool_input: { file_path: file, old_string: '<<<<<<< HEAD\n', new_string: '' } }) });
  assert.equal(call(path.join(hooks, 'doc-checks.json')).status, 0, 'the fix can be written');
  assert.equal(call(abs(root, 'spec/plans/stories.md')).status, 1, 'everything else fails closed');
});

test('the hook runs in a project whose package.json declares "type": "module"', () => {
  const root = makeWorkspace();
  fs.writeFileSync(abs(root, 'package.json'), JSON.stringify({ name: 'esm-project', type: 'module' }));
  const hooks = abs(root, 'aire-workflow/hooks');
  fs.mkdirSync(hooks, { recursive: true });
  for (const f of ['check-docs.cjs', 'doc-checks.json', 'check-security.cjs', 'security-rules.cjs']) fs.copyFileSync(path.join(path.dirname(SCRIPT), f), path.join(hooks, f));
  for (const ev of ['SessionStart', 'Stop']) {
    const r = spawnSync(process.execPath, [path.join(hooks, 'check-docs.cjs'), 'hook'], { cwd: root, encoding: 'utf8', input: JSON.stringify({ cwd: root, hook_event_name: ev }) });
    assert.doesNotMatch(r.stderr, /ReferenceError|ES module/, `${ev}: loaded as CommonJS`);
    assert.equal(r.status, 0, `${ev}: ${r.stderr}`);
  }
});

// ------------------------------------------------------------------ the story-run layout (branching-strategy.md Sections 4 and 7)

// A story being built: the main tree holds the story branch (cut from develop, which carries an earlier
// cycle's test plans), the epic branch is checked out at .aire-docs/, and this cycle's test plans exist
// only on origin/test-plans/<cycle>.
function storyRun() {
  const planFiles = Object.keys(FILES).filter((k) => k.startsWith('test-plans/'));
  const root = makeWorkspace(Object.fromEntries(planFiles.map((k) => [k, null])), { gitInit: true });
  git(root, 'checkout', '-q', '--orphan', 'develop');
  git(root, 'rm', '-rqf', '.');
  write(root, 'test-plans/4700-login/4701-sign-in/test-plan-summary.md', summary('4701', 'Sign in'));
  git(root, 'add', '-A'); git(root, 'commit', '-qm', 'base');
  git(root, 'checkout', '-q', '-b', 'test-plans/4800-billing');
  for (const k of planFiles) write(root, k, FILES[k]);
  git(root, 'add', '-A'); git(root, 'commit', '-qm', 'test plans');
  git(root, 'update-ref', 'refs/remotes/origin/test-plans/4800-billing', 'HEAD');
  git(root, 'checkout', '-q', 'develop');
  fs.appendFileSync(path.join(root, '.git', 'info', 'exclude'), '.aire-docs/\n');
  git(root, 'worktree', 'add', '-q', '.aire-docs', 'epic/4800-billing');
  git(root, 'checkout', '-q', '-b', 'story/1.1-create-invoice');
  return root;
}

test('story-run layout: the documents in .aire-docs/ are the workspace\'s, and a document written there is checked', () => {
  const root = storyRun();
  assert.ok(!fs.existsSync(abs(root, STATE_FILE)), 'fixture: the main tree is the story branch');
  fs.unlinkSync(abs(root, '.aire-docs/spec/plans/requirements.md'));
  const r = preWrite(root, '.aire-docs/spec/plans/stories.md');
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /spec\/plans\/requirements\.md/, 'reported by its logical path');
});

test('story-run layout: the cycle\'s test plans are read from origin/test-plans/<cycle> when only another cycle\'s are on disk', () => {
  const root = storyRun();
  assert.ok(fs.existsSync(abs(root, 'test-plans/4700-login')), 'fixture: an earlier cycle\'s plans are on disk');
  assert.ok(!fs.existsSync(abs(root, 'test-plans/4800-billing')), 'fixture: this cycle\'s plans are not');
  const r = run(root, ['status']);
  assert.match(r.out, /test-plan-per-story\s+present/);
  assert.match(r.out, /test-plan-summary\s+present/);
  assert.doesNotMatch(r.out, /\binvalid\b/);
});

test('story-run layout: a .aire-test-plans/ folder left behind by `git worktree remove` does not hide the plans on git', () => {
  const root = storyRun();
  fs.mkdirSync(abs(root, '.aire-test-plans/test-plans/4800-billing/4821-create-invoice'), { recursive: true });
  const r = run(root, ['status']);
  assert.match(r.out, /test-plan-per-story\s+present/);
  assert.match(r.out, /test-plan-summary\s+present/);
  assert.doesNotMatch(r.out, /test-plan-\S+\s+(?:invalid|missing)/);
});

test('story-run layout: Stop checks a document changed in .aire-docs/, and code on the story branch against the plan there', () => {
  const root = storyRun();
  assert.ok(silent(stop(root)));
  write(root, '.aire-docs/spec/plans/judge-rubrics.md', JUDGE.replace('| 0.40 |', '| 0.30 |'));
  const r = stop(root);
  assert.equal(r.kind, 'block');
  assert.match(r.text, /spec\/plans\/judge-rubrics\.md: J1 weights sum to 0\.9/);
  git(root, '-C', '.aire-docs', 'checkout', '--', 'spec/plans/judge-rubrics.md');
  write(root, 'src/billing/invoice.js', 'module.exports = {};\n');
  assert.match(stop(root).text, /story-1\.1-code-generation\.md/, 'code before its plan');
  storyRunDocs(root, '.aire-docs/');
  assert.ok(silent(stop(root)), 'the plan and baseline in .aire-docs/ satisfy the code on the story branch');
});

// ------------------------------------------------------------------ the hook log (reports/hooks-log/)

const CYCLE_LOG = 'reports/hooks-log/hooks-log.md';
const storyLog = (key) => `reports/hooks-log/${key}/hooks-log.md`;
const readLog = (root, rel) => (fs.existsSync(abs(root, rel)) ? fs.readFileSync(abs(root, rel), 'utf8') : null);
const rows = (text) => (text || '').split('\n').filter((l) => /^\| \d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ \|/.test(l));

test('hook log: planning writes go to the cycle log with time, stage, checks, result and the reason', () => {
  const root = makeWorkspace({ 'spec/plans/requirements.md': null });
  assert.equal(preWrite(root, 'spec/plans/stories.md').kind, 'deny');
  assert.ok(silent(preWrite(root, 'spec/plans/epic-brief.md')));
  const text = readLog(root, CYCLE_LOG);
  assert.match(text, /^# AIRE Hook Log — cycle\n/);
  assert.match(text, /\| Time \(UTC\) \| Session \| Event \| Target \| Stage \| Checks \| Result \| Reason \|/);
  const [blocked, passed] = rows(text);
  assert.match(blocked, /\| PreToolUse Write \| spec\/plans\/stories\.md \| user-stories \| prerequisites \| BLOCKED \| \[docs\] .*spec\/plans\/requirements\.md/);
  assert.match(passed, /\| spec\/plans\/epic-brief\.md \| workspace-detection \| prerequisites \| PASS \| — \|$/);
  assert.match(blocked, /^\| \d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ \| s \|/, 'real-clock ISO 8601 timestamp, session id');
});

test('hook log: a malformed write is logged FAIL by PostToolUse; a path no check covers is not logged', () => {
  const root = makeWorkspace();
  write(root, 'spec/plans/judge-rubrics.md', JUDGE.replace('| 0.40 |', '| 0.30 |'));
  assert.equal(post(root, 'spec/plans/judge-rubrics.md').kind, 'feedback');
  assert.ok(silent(preWrite(root, 'assets/logo.png')));
  const r = rows(readLog(root, CYCLE_LOG));
  assert.equal(r.length, 1, r.join('\n'));
  assert.match(r[0], /\| PostToolUse Write \| spec\/plans\/judge-rubrics\.md \| [^|]+ \| shape \| FAIL \| \[docs\] .*J1 weights sum to 0\.9/);
});

test('hook log: a story logs to its own file — named by the branch, or by the path written', () => {
  const root = makeWorkspace({}, { gitInit: true });
  write(root, 'reports/unit-test-evidence/story-1.2/coverage/changed-lines-coverage.json', '{');
  post(root, 'reports/unit-test-evidence/story-1.2/coverage/changed-lines-coverage.json');
  assert.equal(rows(readLog(root, storyLog('story-1.2'))).length, 1, 'on the epic branch, the story folder of the path names the story');
  git(root, 'checkout', '-qb', 'story/1.1-create-invoice');
  assert.equal(preWrite(root, 'src/billing/invoice.js').kind, 'deny');
  const text = readLog(root, storyLog('story-1.1'));
  const r = rows(text);
  assert.equal(r.length, 1);
  assert.match(r[0], /\| src\/billing\/invoice\.js \| [^|]+ \| prerequisites, secrets \| BLOCKED \| \[docs\] .*story-1\.1-code-generation\.md/);
  assert.match(text, /^# AIRE Hook Log — story-1\.1\n/);
  assert.match(text, /for story `story-1\.1`/);
  assert.equal(readLog(root, CYCLE_LOG), null, 'no story event reached the cycle log');
});

test('hook log: a bug branch logs to bug-<ID>', () => {
  const root = makeWorkspace({}, { gitInit: true });
  git(root, 'checkout', '-qb', 'bug/4840-redirect');
  write(root, 'src/app.js', 'const x = 1;\n');
  post(root, 'src/app.js');
  assert.match(rows(readLog(root, storyLog('bug-4840')))[0], /\| PostToolUse Write \| src\/app\.js \| [^|]+ \| security \| PASS \|/);
  assert.equal(readLog(root, CYCLE_LOG), null);
});

test('hook log: a story run writes its story log in .aire-docs/ and never the cycle log', () => {
  const root = storyRun();
  hook(root, { hook_event_name: 'SessionStart', source: 'startup' });
  assert.equal(readLog(root, `.aire-docs/${CYCLE_LOG}`), null, 'parallel story runs never share the cycle log');
  write(root, 'src/app.js', 'el.innerHTML = comment.body;\n');
  post(root, 'src/app.js');
  const r = rows(readLog(root, `.aire-docs/${storyLog('story-1.1')}`));
  assert.match(r[0], /\| SessionStart startup \| workspace \|/);
  assert.match(r[1], /\| src\/app\.js \| [^|]+ \| security \| FAIL \| \[security\] src\/app\.js:1 /);
  assert.ok(!fs.existsSync(abs(root, 'reports')), 'nothing under reports/ on the story branch');
});

test('hook log: only the hooks write it — a Write/Edit to it is refused, and Stop never checks it', () => {
  const root = makeWorkspace({}, { gitInit: true });
  assert.ok(silent(preWrite(root, 'spec/plans/personas.md')));
  const r = preWrite(root, CYCLE_LOG, 'rewritten');
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /written only by the AIRE hooks/);
  assert.match(rows(readLog(root, CYCLE_LOG)).pop(), /\| hook log lock \| BLOCKED \|/);
  assert.ok(silent(stop(root)), 'the log alone changed since HEAD: nothing to check, nothing logged');
  assert.equal(rows(readLog(root, CYCLE_LOG)).length, 2);
});

test('hook log: Stop and SessionStart rows; "|" and line breaks in a reason cannot break the table', () => {
  const root = makeWorkspace({}, { gitInit: true });
  hook(root, { hook_event_name: 'SessionStart', source: 'startup' });
  write(root, 'spec/plans/judge-rubrics.md', JUDGE.replace('| 0.40 |', '| 0.30 |'));
  assert.equal(stop(root).kind, 'block');
  const r = rows(readLog(root, CYCLE_LOG));
  assert.match(r[0], /\| SessionStart startup \| workspace \| — \| existing documents \| (?:PASS|WARN) \|/);
  assert.match(r[1], /\| Stop \| 1 changed since HEAD: spec\/plans\/judge-rubrics\.md; failing: spec\/plans\/judge-rubrics\.md \| [^|]+ \| documents \| BLOCKED-STOP \|/);
  for (const row of r) assert.equal(row.replace(/\\\|/g, '').split('|').length, 10, row);
});

test('hook log: parallel hook calls share one header; AIRE_HOOK_LOG=0 turns it off', async () => {
  const { spawn } = require('child_process');
  const event = (root) => JSON.stringify({ session_id: 's', cwd: root, hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: abs(root, 'spec/plans/personas.md'), content: 'x' } });
  const root = makeWorkspace();
  await Promise.all(Array.from({ length: 6 }, () => new Promise((resolve) => {
    const c = spawn(process.execPath, [SCRIPT, 'hook'], { cwd: root });
    c.on('close', resolve);
    c.stdin.end(event(root));
  })));
  const text = readLog(root, CYCLE_LOG);
  assert.equal((text.match(/^# AIRE Hook Log/gm) || []).length, 1);
  assert.equal(rows(text).length, 6);
  assert.deepEqual(fs.readdirSync(abs(root, 'reports/hooks-log')), ['hooks-log.md'], 'no temporary file left behind');
  const off = makeWorkspace();
  spawnSync(process.execPath, [SCRIPT, 'hook'], { cwd: off, input: event(off), env: { ...process.env, AIRE_HOOK_LOG: '0' } });
  assert.ok(!fs.existsSync(abs(off, 'reports/hooks-log')));
});

test('hook log: a checker failure is logged ERROR where the event would have gone', () => {
  const root = makeWorkspace();
  const { logHookError } = require(SCRIPT);
  logHookError(JSON.stringify({ session_id: 'abc', cwd: root, hook_event_name: 'PreToolUse', tool_name: 'Edit', tool_input: { file_path: abs(root, 'spec/plans/stories.md') } }), new Error('boom | bad'));
  assert.match(rows(readLog(root, CYCLE_LOG))[0], /\| abc \| PreToolUse Edit \| spec\/plans\/stories\.md \| — \| checker \| ERROR \| boom \\\| bad \|$/);
  logHookError('{ not json', new Error('x'));
});

// ------------------------------------------------------------------ re-checking failures

const BAD_JUDGE = JUDGE.replace('| 0.40 |', '| 0.30 |');
const bash = (root, extra = {}) => hook(root, { hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'sed -i s/a/b/ x' }, tool_response: {}, ...extra });

test('re-check: a failure fixed by a shell command gets a PASS row naming the failure; still failing adds nothing', () => {
  const root = makeWorkspace();
  write(root, 'spec/plans/judge-rubrics.md', BAD_JUDGE);
  assert.equal(post(root, 'spec/plans/judge-rubrics.md').kind, 'feedback');
  assert.ok(silent(bash(root)), 'a Bash call is never answered');
  assert.equal(rows(readLog(root, CYCLE_LOG)).length, 1, 'still failing: no row');
  write(root, 'spec/plans/judge-rubrics.md', JUDGE);
  assert.ok(silent(bash(root)));
  const r = rows(readLog(root, CYCLE_LOG));
  assert.equal(r.length, 2);
  assert.match(r[1], /\| s \| Re-check \(after Bash\) \| spec\/plans\/judge-rubrics\.md \| [^|]+ \| shape \| PASS \| fixed — resolves the FAIL at \d{4}-\d\d-\d\dT[\d:]+Z \(PostToolUse Write\) \|$/);
  bash(root);
  assert.equal(rows(readLog(root, CYCLE_LOG)).length, 2, 'closed: not re-checked again');
});

test('re-check: a write to another file re-checks the open failures too', () => {
  const root = makeWorkspace();
  write(root, 'spec/plans/judge-rubrics.md', BAD_JUDGE);
  post(root, 'spec/plans/judge-rubrics.md');
  write(root, 'spec/plans/judge-rubrics.md', JUDGE);
  post(root, 'spec/plans/personas.md');
  assert.match(rows(readLog(root, CYCLE_LOG)).pop(), /\| Re-check \(after Write\) \| spec\/plans\/judge-rubrics\.md \|.*\| PASS \|/);
});

test('re-check: Stop logs the PASS of a failure fixed and committed during the turn, and never blocks for it', () => {
  const root = makeWorkspace({}, { gitInit: true });
  write(root, 'spec/plans/judge-rubrics.md', BAD_JUDGE);
  post(root, 'spec/plans/judge-rubrics.md');
  git(root, 'commit', '-qam', 'committed while failing');
  assert.ok(silent(stop(root)), 're-checking never changes the answer');
  assert.equal(rows(readLog(root, CYCLE_LOG)).length, 1, 'still failing: no row');
  write(root, 'spec/plans/judge-rubrics.md', JUDGE);
  git(root, 'commit', '-qam', 'fixed');
  assert.ok(silent(stop(root)));
  assert.match(rows(readLog(root, CYCLE_LOG)).pop(), /\| Re-check \(Stop\) \| spec\/plans\/judge-rubrics\.md \|.*\| PASS \| fixed — resolves the FAIL at .* \(PostToolUse Write\) \|$/);
});

test('re-check: a blocked Stop names its failing files, and the next Stop logs each one\'s PASS', () => {
  const root = makeWorkspace({}, { gitInit: true });
  write(root, 'spec/plans/judge-rubrics.md', BAD_JUDGE);
  assert.equal(stop(root).kind, 'block');
  write(root, 'spec/plans/judge-rubrics.md', JUDGE);
  assert.ok(silent(stop(root)));
  const r = rows(readLog(root, CYCLE_LOG));
  assert.equal(r.length, 2, 'restored to HEAD, the file is no longer changed: only the re-check logs it');
  assert.match(r[0], /\| Stop \| 1 changed since HEAD: spec\/plans\/judge-rubrics\.md; failing: spec\/plans\/judge-rubrics\.md \| [^|]+ \| documents \| BLOCKED-STOP \|/);
  assert.match(r[1], /\| Re-check \(Stop\) \| spec\/plans\/judge-rubrics\.md \|.*\| PASS \| fixed — resolves the BLOCKED-STOP at .* \(Stop\) \|$/);
});

test('re-check: the check command logs its result, closing an open failure, and re-checks the rest', () => {
  const root = makeWorkspace();
  write(root, 'spec/plans/judge-rubrics.md', BAD_JUDGE);
  post(root, 'spec/plans/judge-rubrics.md');
  write(root, 'spec/plans/judge-rubrics.md', JUDGE);
  assert.equal(run(root, ['check', 'spec/plans/judge-rubrics.md']).code, 0);
  const r = rows(readLog(root, CYCLE_LOG));
  assert.match(r.pop(), /\| — \| check command \| spec\/plans\/judge-rubrics\.md \| [^|]+ \| prerequisites, shape, completion \| PASS \| — \|$/);
  bash(root);
  assert.equal(rows(readLog(root, CYCLE_LOG)).length, 2, 'the check command\'s PASS closed it');
});

test('re-check: a security failure passes once the rule it broke is gone from the file', () => {
  const root = makeWorkspace({}, { gitInit: true });
  git(root, 'checkout', '-qb', 'bug/4840-redirect');
  write(root, 'src/app.js', 'el.innerHTML = comment.body;\n');
  assert.equal(post(root, 'src/app.js').kind, 'feedback');
  write(root, 'src/app.js', 'el.textContent = comment.body;\n');
  bash(root);
  assert.match(rows(readLog(root, storyLog('bug-4840'))).pop(), /\| Re-check \(after Bash\) \| src\/app\.js \| [^|]+ \| security \| PASS \| fixed — resolves the FAIL/);
});

test('re-check: a failed file that is gone is closed NOT RE-CHECKED', () => {
  const root = makeWorkspace();
  write(root, 'spec/plans/judge-rubrics.md', BAD_JUDGE);
  post(root, 'spec/plans/judge-rubrics.md');
  fs.unlinkSync(abs(root, 'spec/plans/judge-rubrics.md'));
  bash(root);
  assert.match(rows(readLog(root, CYCLE_LOG)).pop(), /\| spec\/plans\/judge-rubrics\.md \| [^|]+ \| re-check \| NOT RE-CHECKED \| no longer in this workspace — closes the FAIL/);
});

test('a write is judged on its own file: an older malformed file matching the same pattern does not fail it', () => {
  const older = 'test-plans/4700-login/4701-sign-in/api-test-steps.md';
  const root = makeWorkspace({ [older]: '## System Under Test\n\n### TC-API-01 - hyphen, not the dash\n' });
  assert.ok(silent(post(root, 'test-plans/4800-billing/4821-create-invoice/api-test-steps.md')));
  const r = post(root, older);
  assert.equal(r.kind, 'feedback', 'the malformed file still fails when it is the one written');
  assert.match(r.text, /4701-sign-in\/api-test-steps\.md: no "### TC-<PLAN>-<nn> — <title>" test case/);
});

// ------------------------------------------------------------------ Novus automation worktree (on demand)
//
// The real layout: the main tree on a story branch, .aire-docs/ on the epic branch, and .aire-automation/
// on automation/4821-create-invoice (cut from develop) — common/branching-strategy.md Section 8.

const AUTO_AWS_KEY = 'AKIA' + 'Q7Z2M4N8P1R5T3V6';
const E2E_JAVA = 'tests/e2e/src/test/java/com/tpg/automation/app/t4821/T4821E2eTests.java';
// The ## Cases header is taken from the reference's summary template (section 9.11), so the hook's
// pattern and the template the agent writes can never drift apart unnoticed.
const AUTO_CASES_HEADER = fs.readFileSync(path.join(__dirname, '..', 'aire-workflow', 'extensions', 'testing',
  'novus-automation', 'novus-syntax-reference.md'), 'utf8').match(/^\| TC \| Plan file \|.*$/m)[0].trim();
const AUTO_CASES_COLS = AUTO_CASES_HEADER.split('|').length - 2;
const AUTO_SUMMARY = '# Novus Automation — 4821 Create invoice\n\n## Source\n\n| Item | Value |\n|---|---|\n| Mode | local |\n\n## Cases\n\n'
  + `${AUTO_CASES_HEADER}\n|${'---|'.repeat(AUTO_CASES_COLS)}\n| TC-API-01 | api-test-steps.md${' | x'.repeat(AUTO_CASES_COLS - 2)} |\n`
  + '\n## Novus Gaps\n\nnone\n\n## Code Review\n\nnone\n\n## Changes This Run\n\nnone\n\n## Defects\n\nnone — no failed cases\n';

function automationRun() {
  const root = storyRun();
  fs.appendFileSync(path.join(root, '.git', 'info', 'exclude'), '.aire-automation/\n');
  git(root, 'worktree', 'add', '-q', '-b', 'automation/4821-create-invoice', '.aire-automation', 'develop');
  return root;
}
const autoLog = (root) => path.join(root, '.git', 'aire-hooks-log', 'auto-4821.md');

test('story keys: automation/<TICKET-ID>-<title> is auto-<TICKET-ID>', () => {
  const { storyKeyForBranch } = require(SCRIPT);
  assert.equal(storyKeyForBranch('automation/4821-create-invoice'), 'auto-4821');
  assert.equal(storyKeyForBranch('automation/4821'), 'auto-4821');
});

test('automation worktree: tests/e2e/ writes are allowed; anything else is refused', () => {
  const root = automationRun();
  assert.ok(silent(preWrite(root, `.aire-automation/${E2E_JAVA}`, 'class T4821E2eTests {}\n')));
  const r = preWrite(root, '.aire-automation/src/app.ts', 'export {};\n');
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /may write only tests\/e2e\//);
});

test('automation worktree: a secret written under tests/e2e/ is refused, without echoing it', () => {
  const root = automationRun();
  const r = preWrite(root, `.aire-automation/${E2E_JAVA}`, `class A { String k = "${AUTO_AWS_KEY}"; }\n`);
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /secret/);
  assert.ok(!r.text.includes(AUTO_AWS_KEY));
});

test('automation worktree: on a branch that is not automation/... nothing may be written', () => {
  const root = automationRun();
  git(root, '-C', '.aire-automation', 'checkout', '-q', '-b', 'scratch');
  const r = preWrite(root, `.aire-automation/${E2E_JAVA}`, 'class A {}\n');
  assert.equal(r.kind, 'deny');
  assert.match(r.text, /automation\/<TICKET-ID>-<title> branch/);
});

const NOVUS_POM = '<project>\n  <properties>\n    <aire.basePackage>com.tpg.automation.app</aire.basePackage>\n  </properties>\n</project>\n';

test('main tree: once tests/e2e/ is the Novus module, story, bug, enhancement and ve runs may not write it; a null key may', () => {
  for (const branch of ['story/1.1-create-invoice', 'bug/4840-login', 'enhancement/4850-export', 've/4821-reset']) {
    const root = makeWorkspace({}, { gitInit: true });
    git(root, 'checkout', '-q', '-b', branch);
    write(root, 'tests/e2e/pom.xml', NOVUS_POM);
    const r = preWrite(root, E2E_JAVA, 'class T4821E2eTests {}\n');
    assert.equal(r.kind, 'deny', branch);
    assert.match(r.text, /rule 4d/, branch);
  }
  const base = makeWorkspace({}, { gitInit: true }); // epic branch: no story key
  write(base, 'tests/e2e/pom.xml', NOVUS_POM);
  assert.notEqual(preWrite(base, E2E_JAVA, 'class A {}\n').kind, 'deny');
});

test('main tree: a project\'s own tests/e2e/ (no Novus module) is written as on a project without Novus', () => {
  for (const branch of ['story/1.1-create-invoice', 'bug/4840-login', 'enhancement/4850-export', 've/4821-reset']) {
    const root = makeWorkspace({}, { gitInit: true });
    git(root, 'checkout', '-q', '-b', branch);
    assert.notEqual(preWrite(root, 'tests/e2e/cypress/login.cy.ts', 'it("logs in", () => {});\n').kind, 'deny', `${branch}: no pom.xml`);
    write(root, 'tests/e2e/pom.xml', '<project><artifactId>their-own-e2e</artifactId></project>\n');
    assert.notEqual(preWrite(root, 'tests/e2e/src/test/java/LoginIT.java', 'class LoginIT {}\n').kind, 'deny', `${branch}: a pom without <aire.basePackage>`);
  }
});

test('automation worktree: the summary is checked for its NA-10 headings; the run log is not', () => {
  const root = automationRun();
  write(root, '.aire-automation/tests/e2e/automation/4821.md', AUTO_SUMMARY);
  assert.ok(silent(post(root, '.aire-automation/tests/e2e/automation/4821.md')));
  write(root, '.aire-automation/tests/e2e/automation/4821.runs.md', '# Novus Automation Runs — 4821\n');
  assert.ok(silent(post(root, '.aire-automation/tests/e2e/automation/4821.runs.md')), 'exceptPaths: the run log is not a summary');
  write(root, '.aire-automation/tests/e2e/automation/4821.md', AUTO_SUMMARY.replace('## Novus Gaps', '## Gaps'));
  const r = post(root, '.aire-automation/tests/e2e/automation/4821.md');
  assert.equal(r.kind, 'feedback');
  assert.match(r.text, /Novus Gaps/);
  write(root, '.aire-automation/tests/e2e/automation/4821.md', AUTO_SUMMARY.replace('## Code Review', '## Review'));
  const noReview = post(root, '.aire-automation/tests/e2e/automation/4821.md');
  assert.equal(noReview.kind, 'feedback', 'NA-21: the summary must carry the code review');
  assert.match(noReview.text, /Code Review/);
});

test('automation worktree: Stop diffs against the worktree HEAD and flags changes outside tests/e2e/', () => {
  const root = automationRun();
  const wt = path.join(root, '.aire-automation');
  write(root, `.aire-automation/${E2E_JAVA}`, `class A {\n  String k = "${AUTO_AWS_KEY}";\n}\n`);
  git(wt, 'add', '-A'); git(wt, 'commit', '-qm', 'existing line with a key');
  fs.appendFileSync(path.join(wt, E2E_JAVA), '// a harmless new line\n');
  assert.ok(silent(stop(root)), 'a secret already in the worktree HEAD is not a new line');
  fs.appendFileSync(path.join(wt, E2E_JAVA), `// another: ${AUTO_AWS_KEY}\n`);
  let r = stop(root);
  assert.equal(r.kind, 'block');
  assert.match(r.text, /secret/);
  git(wt, 'checkout', '--', E2E_JAVA);
  write(root, '.aire-automation/src/stray.js', 'x\n');
  r = stop(root);
  assert.equal(r.kind, 'block');
  assert.match(r.text, /\.aire-automation\/src\/stray\.js is outside tests\/e2e\//);
});

test('automation worktree: Stop also runs when the main tree is not an AIRE workspace', () => {
  const root = automationRun();
  git(root, 'worktree', 'remove', '--force', '.aire-docs');
  git(root, 'checkout', '-q', 'develop');
  write(root, '.aire-automation/README.md', 'x\n');
  const r = stop(root);
  assert.equal(r.kind, 'block');
  assert.match(r.text, /outside tests\/e2e\//);
});

test('automation worktree: the hook log goes to the common git dir, untracked, and survives worktree removal', () => {
  const root = automationRun();
  preWrite(root, `.aire-automation/${E2E_JAVA}`, 'class A {}\n');
  preWrite(root, '.aire-automation/src/app.ts', 'x\n');
  const text = fs.readFileSync(autoLog(root), 'utf8');
  assert.match(text, /^# AIRE Hook Log — auto-4821/);
  assert.equal(rows(text).length, 2);
  assert.match(rows(text)[1], /BLOCKED/);
  assert.equal(git(root, '-C', '.aire-automation', 'status', '--porcelain'), '', 'nothing written inside the worktree');
  git(root, 'worktree', 'remove', '--force', '.aire-automation');
  assert.ok(fs.existsSync(autoLog(root)));
});

test('automation audit fragment: written through .aire-docs/ and checked like any story fragment', () => {
  const root = automationRun();
  const frag = '.aire-docs/runtime-artifacts/stories/auto-4821/audit.md';
  assert.notEqual(preWrite(root, frag, '# Audit Trail — auto-4821\n').kind, 'deny');
  write(root, frag, '# Not an audit trail\n');
  const r = post(root, frag);
  assert.equal(r.kind, 'feedback');
  assert.match(r.text, /Audit Trail/);
});
