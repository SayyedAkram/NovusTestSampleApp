# Novus Automation Workflow: End-to-End Flows

These diagrams show how the `/novus-automate` menu works from start to finish. The rules behind
every box are in `novus-automation.md` (NA-01 … NA-21) and the step-by-step procedure in
`aire-workflow/agents/novus-automate-agent.md`.

## Index

1. [The Menu: Step 1 and its Three Lists](#1-the-menu-step-1-and-its-three-lists)
2. [Option A: Automate One Story and Raise its Automation PR](#2-option-a-automate-one-story-and-raise-its-automation-pr)
3. [Failed Tests to Defects: One Case at a Time](#3-failed-tests-to-defects-one-case-at-a-time)
4. [Option B: Review Comments on an Automation PR](#4-option-b-review-comments-on-an-automation-pr)
5. [Option C: automation-verified, then Close or Keep In Testing](#5-option-c-automation-verified-then-close-or-keep-in-testing)
6. [Staying on the Latest Base Branch: Rounds and the Pre-Push Re-Check](#6-staying-on-the-latest-base-branch-rounds-and-the-pre-push-re-check)


---

# 1. The Menu: Step 1 and its Three Lists

`/novus-automate` takes no arguments and needs nothing enabled. It assumes the machine's
prerequisites are installed (it never checks them), opens the menu, and comes back to it after every action until you choose Exit.

```mermaid
flowchart TD
    TRIGGER(["<b>The user types /novus-automate</b><br/>(no arguments)"])
    TRIGGER --> SETUP["<b>Session setup</b><br/>The prerequisites are assumed installed:<br/>nothing is checked, asked or installed. Every tool runs from PATH.<br/>The project, its base branch and the board are found on origin."]
    SETUP --> MENU{"<b>Step 1 — the menu</b><br/>A) Stories that can be automated<br/>B) Stories with an Automation PR pending<br/>C) Stories whose Automation PR has merged<br/>D) Exit"}
    MENU -->|"D"| EXIT(["Novus Automation closed"])
    MENU --> LISTS["<b>Build the lists</b>, fresh every time<br/>Plan folders from origin, every Automation PR with its comments,<br/>each ticket's status and tags read live in one board query,<br/>and, for merged stories, the summary and the current plan,<br/>sorted by <b>novus-tools.cjs lists</b>. Bugs are never listed."]
    LISTS -->|"A"| LIST_A["<b>A</b>: In Testing or Closed, a test plan, and either<br/>no automation-verified tag and no open or merged Automation PR,<br/>or <b>a later round</b>: Automation PR merged (tagged or not)<br/>and a TO CONFIRM case answered in the plan since"]
    LISTS -->|"B"| LIST_B["<b>B</b>: In Testing or Closed,<br/>an open Automation PR<br/>with unanswered comments"]
    LISTS -->|"C"| LIST_C["<b>C</b>: In Testing or Closed,<br/>no automation-verified tag,<br/>Automation PR merged"]
    LIST_A --> FLOW_A["Pick ONE story and give the URL<br/>(see flow 2)"]
    LIST_B --> FLOW_B["Pick ONE Automation PR<br/>(see flow 4)"]
    LIST_C --> FLOW_C["Pick ONE story<br/>(see flow 5)"]
    FLOW_A --> BACK(["Back to the menu"])
    FLOW_B --> BACK
    FLOW_C --> BACK

    classDef trigger fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#1F1F1F
    classDef planning fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#1F1F1F
    classDef checkpoint fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#1F1F1F
    classDef stop fill:#FFCDD2,stroke:#C62828,stroke-width:3px,color:#1F1F1F
    classDef build fill:#C8E6C9,stroke:#2E7D32,stroke-width:2px,color:#1F1F1F
    classDef done fill:#A5D6A7,stroke:#2E7D32,stroke-width:3px,color:#1F1F1F

    class TRIGGER trigger
    class LISTS,LIST_A,LIST_B,LIST_C planning
    class SETUP planning
    class MENU checkpoint
    class FLOW_A,FLOW_B,FLOW_C build
    class EXIT,BACK done
```

Each list takes exactly one choice. An answer with two choices, or one that is not in the list, is
asked once more; a second one goes back to the menu. An empty list says why and goes back to the menu.

A story whose Automation PR has merged is back in list A as **a later round** once its test plan
answers a case the merged summary recorded as `TO CONFIRM` (tagged `automation-verified` or not). The
entry names the round and the answered cases; picking it runs flow 2 on a new `-r<n>` branch, where only
those cases are generated and a new Automation PR is raised. Until it is tagged, the story is in list C
as well.

---

# 2. Option A: Automate One Story and Raise its Automation PR

```mermaid
flowchart TD
    PICK(["<b>Option A</b>: the person types one number or one story ID<br/>and the URL, for example <b>1 http://localhost:3000</b><br/>(no URL: it is asked once)"])
    PICK --> CYCLE["<b>Cycle and state</b><br/>The framework finds the story's cycle on origin<br/>with git show, never checking anything out.<br/>Novus is always available: nothing to enable."]
    CYCLE --> GATES{"<b>Readiness checks</b>, all run, failures reported together<br/>1) Host: local, or in aut.allowedHosts on the base branch<br/>2) Probe: the URL answers within 15 seconds<br/>3) Board gate, read live: <b>In Testing or Closed</b>,<br/>no <b>automation-verified</b> tag, not a bug"}
    GATES -->|"A check fails"| GATE_STOP["Nothing is written. Each failure is named with its fix,<br/>then back to the menu."]
    GATES -->|"All pass"| PLAN["<b>Read the approved test plan</b> from origin<br/>and every field of every case. Cases with TO CONFIRM, an out-of-scope type<br/>or an unverifiable expected result are recorded as not automated."]
    PLAN --> CREDS{"<b>Credentials check</b><br/>Every AUT_ROLE variable the selected cases need is set?"}
    CREDS -->|"Some are missing"| CREDS_Q["How to set each one at a hidden prompt, then:<br/><b>A) Stop</b> (set them, restart, run again)<br/><b>B) Continue</b> (those cases become not automated)"]
    CREDS_Q -->|"B"| WT
    CREDS -->|"All set"| WT["<b>Automation branch and worktree</b> (see flow 6)<br/>.aire-automation/ on automation/&lt;ID&gt;-&lt;title&gt;, base merged in.<br/>Your own checkout and branch are never touched."]
    WT --> DISCOVER["<b>Discovery dry run</b> in the browser MCP on the live page<br/>(never the application's source), then <b>generate</b> Novus classes<br/>for this story only, from the pinned syntax reference"]
    DISCOVER --> COMPILE{"<b>Compile and scan</b>"}
    COMPILE -->|"A failure in this story's files"| COMPILE_FIX["Fix inside t&lt;ID&gt;/ only.<br/><b>Self-heals up to 3 attempts</b>, then stops."]
    COMPILE_FIX --> COMPILE
    COMPILE -->|"Pass"| REVIEW{"<b>Code review</b> (NA-21), read-only<br/>Does each test do and check what its manual case says?<br/>Can it give a false result? Only this story's files?<br/>Security Baseline on these files? Is the record true?<br/>Any Blocker or High finding?"}
    REVIEW -->|"Yes, a fix round is left"| REVIEW_FIX["Fix inside t&lt;ID&gt;/ only, never weakening a check,<br/>then compile, scan and review again.<br/><b>At most 3 fix rounds</b>."]
    REVIEW_FIX --> COMPILE
    REVIEW -->|"Still open after 3 fix rounds"| REVIEW_STOP["Stop: each open finding is listed.<br/>No run, no commit, no PR. The worktree is kept."]
    REVIEW -->|"None (Advisory findings are only recorded)"| RUN["<b>Run once</b>: every case ends pass, fail,<br/>did not run (skip) or not automated.<br/>A failing test is never retried or weakened."]
    RUN --> RECORD["<b>Record and push</b><br/>The summary (with its Code Review section),<br/>a run-log row and the audit entry.<br/>Only tests/e2e/ is committed; the base branch is re-checked before the push."]
    RECORD --> MERGECHECK{"<b>Merge check</b> (a guard)<br/>The story's own code PR has merged?"}
    MERGECHECK -->|"Yes"| PR["<b>Raise the Automation PR</b> right away<br/>[AUTOMATION][&lt;ID&gt;] Novus tests — &lt;title&gt;,<br/>labelled ai-generated and aire-anx-v&lt;N&gt;,<br/>its body carrying the code review verdict"]
    MERGECHECK -->|"No"| NOPR["The PR is not raised. The branch stays pushed<br/>and the story stays in list A for the next run."]
    PR --> RESULT["<b>Results</b>: pass, fail, did not run, not automated,<br/>the Automation PR link and the summary"]
    NOPR --> RESULT
    RESULT --> FAILED{"Any case failed?"}
    FAILED -->|"Yes"| DEFECTS["<b>Defect hand-off</b> (see flow 3)"]
    FAILED -->|"No"| FINISH
    DEFECTS --> FINISH(["The worktree is removed.<br/>Back to the menu."])

    classDef trigger fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#1F1F1F
    classDef planning fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#1F1F1F
    classDef checkpoint fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#1F1F1F
    classDef stop fill:#FFCDD2,stroke:#C62828,stroke-width:3px,color:#1F1F1F
    classDef build fill:#C8E6C9,stroke:#2E7D32,stroke-width:2px,color:#1F1F1F
    classDef pr fill:#B2EBF2,stroke:#00695C,stroke-width:2px,color:#1F1F1F
    classDef done fill:#A5D6A7,stroke:#2E7D32,stroke-width:3px,color:#1F1F1F

    class PICK trigger
    class CYCLE,PLAN,WT planning
    class GATES,CREDS,COMPILE,REVIEW,MERGECHECK,FAILED checkpoint
    class GATE_STOP,NOPR,REVIEW_STOP stop
    class CREDS_Q,DISCOVER,COMPILE_FIX,REVIEW_FIX,RUN,RECORD,RESULT,DEFECTS build
    class PR pr
    class FINISH done
```

---

# 3. Failed Tests to Defects: One Case at a Time

A defect is a manual defect: the person raises it with `/raise-defect`. The framework drafts it and
records what happened, but never creates, links or moves a work item for it.

```mermaid
flowchart TD
    START(["An Option A run has failed cases"])
    START --> SORT["<b>Sort the failures</b> (from novus-tools.cjs failures)<br/>Only <b>likely product or environment</b> failures are candidates.<br/>A case with an open bug shows as already logged.<br/>Each candidate gets a /raise-defect draft and its evidence is copied."]
    SORT --> ANY{"Any candidate?"}
    ANY -->|"No"| OTHERS["Each failure is listed with its own next step<br/>(fix the test through Option B, or seed the data)"]
    ANY -->|"Yes"| ASK{"<b>Do you want to raise a defect<br/>for the failed test cases?</b><br/>A) Yes<br/>B) No"}
    ASK -->|"B) No"| NOTRAISED["Every candidate still pending is recorded as <b>not raised</b>"]
    ASK -->|"A) Yes"| LIST{"<b>Pick ONE failed test case</b><br/>A) Failed Test Case — TC-… title — error<br/>B) Failed Test Case — …<br/>(letters stay with their cases; no later choice)"}
    LIST -->|"Second invalid answer"| NOTRAISED
    LIST -->|"One case"| DRAFT["<b>The draft</b>: Project, Title, Description<br/>(ending with Novus ref: &lt;ID&gt;/&lt;TC&gt;), Steps to reproduce,<br/>Expected and Actual result, Severity, Attachments, Linked story.<br/>Raise it with <b>/raise-defect</b> in a new Claude Code window."]
    DRAFT --> BACKQ{"Back in this window:<br/>A) Defect raised<br/>B) Deferred"}
    BACKQ -->|"A"| CHECK["The framework finds the bug by its <b>Novus ref:</b> line<br/>among the story's linked work items<br/>(not found: it asks once for the bug ID).<br/>Recorded as <b>logged: Bug &lt;id&gt;</b> or <b>no defect logged</b>."]
    BACKQ -->|"B"| REASON["<b>Why is this defect deferred?</b> (one line)<br/>Recorded as <b>deferred</b> with the reason."]
    CHECK --> SAVE["The summary's <b>## Defects</b> is rewritten,<br/>committed and pushed: the Automation PR updates"]
    REASON --> SAVE
    SAVE --> LEFT{"Cases still pending?"}
    LEFT -->|"Yes"| LIST
    LEFT -->|"No"| ALLDONE["<b>All failed test cases are handled</b>,<br/>with the totals"]
    NOTRAISED --> RECORD["The summary's <b>## Defects</b> is rewritten and pushed"]
    RECORD --> MENU(["Back to the menu"])
    ALLDONE --> MENU
    OTHERS --> MENU

    classDef trigger fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#1F1F1F
    classDef planning fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#1F1F1F
    classDef checkpoint fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#1F1F1F
    classDef build fill:#C8E6C9,stroke:#2E7D32,stroke-width:2px,color:#1F1F1F
    classDef pr fill:#B2EBF2,stroke:#00695C,stroke-width:2px,color:#1F1F1F
    classDef done fill:#A5D6A7,stroke:#2E7D32,stroke-width:3px,color:#1F1F1F

    class START trigger
    class SORT,OTHERS,DRAFT planning
    class ANY,ASK,LIST,BACKQ,LEFT checkpoint
    class CHECK,REASON,NOTRAISED build
    class SAVE,RECORD pr
    class ALLDONE,MENU done
```

---

# 4. Option B: Review Comments on an Automation PR

```mermaid
flowchart TD
    LIST{"<b>Option B list</b><br/>Stories In Testing or Closed whose Automation PR is open<br/>and has unanswered comments.<br/>Pick ONE, or X) Exit"}
    LIST -->|"Empty"| NONE["<b>No Automation PR has any comment to work on</b><br/>(or, after the last one: all Automation PRs are updated)"]
    LIST -->|"X"| MENU
    LIST -->|"One story"| WT["<b>Worktree on the PR's own branch</b><br/>fast-forwarded, base merged in.<br/>Your own checkout and branch are never touched."]
    WT --> READ["<b>Read the unanswered comments</b><br/>(newer than the framework's last reply) and run the hand-edit check"]
    READ --> TRIAGE["<b>Triage</b>: each comment gets one class<br/>FIX-LOCATOR · FIX-CHECK · FIX-STEP · FIX-STRUCTURE · FIX-LITERAL<br/>AMEND-PLAN · DECLINE · DEFER · ANSWER · HAND-EDITED"]
    TRIAGE --> CODE{"Any fix to the code?"}
    CODE -->|"No"| REPLY
    CODE -->|"Yes"| FIX["Re-check the live page when a locator, check or step changes<br/>(the URL is asked once), fix inside t&lt;ID&gt;/ only,<br/>re-stamp the markers, compile and scan,<br/><b>code review</b> (at most 3 fix rounds; still open: stop),<br/>run once, record"]
    FIX --> PUSH["Commit and push to the same branch:<br/>the Automation PR updates.<br/>A <b>Fix round</b> line is added to the PR body."]
    PUSH --> REPLY["<b>Reply to every comment</b><br/>AIRE novus-automate: &lt;class&gt; — what was done, or why not.<br/>Never resolve a thread, approve or merge."]
    REPLY --> DONE["<b>The review comments are addressed and pushed</b><br/>The worktree is removed."]
    DONE --> LIST
    NONE --> MENU(["Back to the menu"])

    classDef planning fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#1F1F1F
    classDef checkpoint fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#1F1F1F
    classDef build fill:#C8E6C9,stroke:#2E7D32,stroke-width:2px,color:#1F1F1F
    classDef pr fill:#B2EBF2,stroke:#00695C,stroke-width:2px,color:#1F1F1F
    classDef done fill:#A5D6A7,stroke:#2E7D32,stroke-width:3px,color:#1F1F1F

    class WT,READ,TRIAGE planning
    class LIST,CODE checkpoint
    class FIX,DONE build
    class PUSH,REPLY pr
    class NONE,MENU done
```

---

# 5. Option C: automation-verified, then Close or Keep In Testing

```mermaid
flowchart TD
    LIST{"<b>Option C list</b><br/>Stories In Testing or Closed, no automation-verified tag,<br/>whose Automation PR has merged.<br/>Pick ONE, or X) Exit"}
    LIST -->|"Empty"| NONE["<b>All the Automation PRs are merged<br/>and the stories are automation-verified</b>"]
    LIST -->|"X"| MENU
    LIST -->|"One story"| LIVE{"<b>Read it live</b><br/>Still In Testing or Closed, untagged,<br/>and its Automation PR merged?"}
    LIVE -->|"No"| CHANGED["Say what changed"]
    LIVE -->|"Yes"| STATUS{"Status?"}
    STATUS -->|"Closed"| TAGONLY["<b>Add the automation-verified tag</b><br/>No question: the tag is the whole change"]
    STATUS -->|"In Testing"| ASK{"<b>What should I do?</b> (asked before any write)<br/>A) Tag it and close it<br/>B) Tag it and keep it In Testing<br/>X) Exit, nothing changes"}
    ASK -->|"X"| MENU
    ASK -->|"Second invalid answer"| LIST
    ASK -->|"A"| TAGA["<b>Add the automation-verified tag</b><br/>keeping every existing tag, then verify it"]
    ASK -->|"B"| TAGB["<b>Add the automation-verified tag</b><br/>Nothing moves. The Verification Engineer<br/>can close it later with ve-list-work."]
    TAGA --> CLOSE["<b>Move to Closed</b> on the board, verified,<br/>with a comment naming the merged Automation PR.<br/>The Story Tracker row is updated too (.aire-docs/).<br/>The Parent Epic is never checked or moved."]
    CLOSE --> AUDIT
    TAGONLY --> AUDIT
    TAGB --> AUDIT
    CHANGED --> LIST
    AUDIT["<b>One audit entry</b>, Mode close"] --> REFRESH["<b>Refresh</b> Option C's list, built live"]
    REFRESH --> LIST
    NONE --> MENU(["Back to the menu"])

    classDef planning fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#1F1F1F
    classDef checkpoint fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#1F1F1F
    classDef build fill:#C8E6C9,stroke:#2E7D32,stroke-width:2px,color:#1F1F1F
    classDef pr fill:#B2EBF2,stroke:#00695C,stroke-width:2px,color:#1F1F1F
    classDef done fill:#A5D6A7,stroke:#2E7D32,stroke-width:3px,color:#1F1F1F

    class CHANGED,REFRESH planning
    class LIST,LIVE,STATUS,ASK checkpoint
    class TAGA,TAGB,TAGONLY,AUDIT build
    class CLOSE pr
    class NONE,MENU done
```

An In Testing story is asked first, before anything is written, so X leaves it exactly as it was —
untagged and still in this list next time. A second invalid answer goes back to the list, also with
nothing written. After A, B or a Closed story, the list is rebuilt live; when it is empty, you are back
at the menu. The Parent Epic is never checked or moved: close it on the board yourself.

A story with an open linked bug is in `Bug fixing` (`/raise-defect` moves it there), so it is never
in this list.

---

# 6. Staying on the Latest Base Branch: Rounds and the Pre-Push Re-Check

You never need to pull or rebase before `/novus-automate`: it never uses your local base branch.

```mermaid
flowchart TD
    START(["An Option A run (or an Option B round) reaches the worktree step"])
    START --> FETCH["<b>git fetch origin</b><br/>Your local base branch is never read."]
    FETCH --> ROUND{"<b>The story's latest automation round</b><br/>What happened to its Automation PR?"}
    ROUND -->|"Merged"| NEWROUND["<b>A new round</b>: automation/&lt;ID&gt;-&lt;title&gt;-r2 (then -r3 ...)<br/>cut from origin's base branch.<br/>A merged branch is never reused, so a squash merge<br/>or a deleted branch can never cause a conflict."]
    ROUND -->|"Open, none yet, or closed with the branch still on origin"| REUSE["<b>Reuse the round's branch</b>"]
    ROUND -->|"Branch gone and never merged"| GONE["Stop: restore the branch,<br/>or close its Automation PR, then run again."]
    REUSE --> FF{"<b>git pull --ff-only</b><br/>Fast-forward possible?"}
    FF -->|"No: diverged"| DIVERGED["Stop: <b>local branch has diverged from origin</b>.<br/>The framework never rebases, resets or force-pushes."]
    FF -->|"Yes"| MERGE
    NEWROUND --> MERGE["<b>Base merge</b>: origin's base branch is merged in<br/>and its commit is recorded as the <b>run base</b>."]
    MERGE -->|"Conflict"| CONFLICT["Stop: <b>base merge conflict</b>, naming the files."]
    MERGE --> WORK["Discovery, generate, compile, code review, run once, record and commit,<br/>all against the run base."]
    WORK --> RECHECK{"<b>Pre-push re-check</b><br/>Fetch origin's base branch again.<br/>Did it move since the run base?"}
    RECHECK -->|"No"| PUSH
    RECHECK -->|"Yes"| REMERGE["Merge it in, then <b>compile and scan again</b><br/>(the review and the tests are not rerun: one run per action).<br/>The summary says <b>Base at push ... compiled, not rerun</b>."]
    REMERGE -->|"Conflict or failing compile"| HOLD["Stop before the push.<br/>The commit stays in the kept worktree."]
    REMERGE -->|"Clean"| PUSH["<b>Push</b>. The Automation PR body says<br/><b>Built on &lt;base&gt; @ &lt;commit&gt;</b>."]
    PUSH --> DONE(["Up to date with the base branch"])

    classDef trigger fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#1F1F1F
    classDef planning fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#1F1F1F
    classDef checkpoint fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#1F1F1F
    classDef stop fill:#FFCDD2,stroke:#C62828,stroke-width:3px,color:#1F1F1F
    classDef build fill:#C8E6C9,stroke:#2E7D32,stroke-width:2px,color:#1F1F1F
    classDef pr fill:#B2EBF2,stroke:#00695C,stroke-width:2px,color:#1F1F1F
    classDef done fill:#A5D6A7,stroke:#2E7D32,stroke-width:3px,color:#1F1F1F

    class START trigger
    class FETCH,NEWROUND,REUSE,MERGE planning
    class ROUND,FF,RECHECK checkpoint
    class GONE,DIVERGED,CONFLICT,HOLD stop
    class WORK,REMERGE build
    class PUSH pr
    class DONE done
```
