# Novus Automation Workflow: End-to-End Flows

These diagrams show how the opt-in `/novus-automate` skill runs from start to finish. The rules behind
every box are in `novus-automation.md` (NA-01 … NA-18) and the step-by-step procedure in
`aire-workflow/agents/novus-automate-agent.md`.

## Index

1. [Novus Automation End-to-End Flow: From a Verified Story to a Merged [AUTO] PR](#1-novus-automation-end-to-end-flow-from-a-verified-story-to-a-merged-auto-pr)
2. [Preflight: Install It for Me, or Do It Myself](#2-preflight-install-it-for-me-or-do-it-myself)
3. [Failed Tests to Defects: Triage, /raise-defect and the Return Check](#3-failed-tests-to-defects-triage-raise-defect-and-the-return-check)
4. [Rejected [AUTO] PR: --fix-pr](#4-rejected-auto-pr---fix-pr)
5. [Staying on the Latest Base Branch: Rounds and the Pre-Push Re-Check](#5-staying-on-the-latest-base-branch-rounds-and-the-pre-push-re-check)


---

# 1. Novus Automation End-to-End Flow: From a Verified Story to a Merged [AUTO] PR

A story the Verification Engineer has verified, from `/novus-automate` to Novus tests on the base branch.

```mermaid
flowchart TD
    %% Before the skill runs
    VERIFIED(["The Verification Engineer has tested the story on DEV.<br/>The story is <b>In Testing</b> on the board<br/>and carries the tag <b>ve-verified</b>."])
    VERIFIED --> TRIGGER["<b>The user runs /novus-automate</b><br/>with the story and a URL, for example<br/><b>/novus-automate 4821 --url http://localhost:3000</b><br/>The URL can be local, or a host listed in aut.allowedHosts on the base branch."]

    %% Preflight
    TRIGGER --> PRE{"<b>Preflight</b> (runs before anything else)<br/>The framework checks Node, Git, Java 17 to 21, Maven, the pinned Novus,<br/>Playwright's Chromium, the browser MCP, the GitHub or Azure CLI and the az sign-in,<br/>and shows every result in one table.<br/>Every mandatory item passes?"}
    PRE -->|"An item is missing<br/>(see flow 2)"| PRE_FIX["For each missing item, one at a time:<br/><b>A) Install it for me</b> runs the one command listed for it<br/>in the syntax reference, after Claude Code asks your permission.<br/><b>B) I'll do it myself</b> shows the commands and waits for done.<br/>Sign-ins, sudo, proxies and credentials are always yours to do."]
    PRE_FIX --> PRE

    %% Cycle and gates
    PRE -->|"All mandatory items pass"| CYCLE["<b>Cycle and enablement</b><br/>The framework fetches origin and finds the story's cycle,<br/>reading the cycle state with git show, never checking anything out.<br/>Novus must be enabled for the cycle."]
    CYCLE --> GATES{"<b>Readiness checks</b>, all run, failures reported together<br/>1) Host: local, or in aut.allowedHosts on the base branch<br/>2) Probe: the URL answers within 15 seconds<br/>3) Board gate: the story is <b>In Testing</b> AND tagged <b>ve-verified</b>,<br/>read live from Azure DevOps. Bugs are never automated."}
    GATES -->|"A check fails"| GATE_STOP["The run stops before anything is written<br/>and names each failure with its fix, for example<br/><b>status is Ready for Testing (needs In Testing); tag ve-verified is missing</b>."]

    %% Plan
    GATES -->|"All checks pass"| PLAN["<b>Read the approved test plan</b><br/>from origin: e2e, API, integration and security steps.<br/>Every field of every case is read: Type, Priority, Preconditions,<br/>Test data, Steps, Expected result, Pass/Fail criteria and Cleanup.<br/>Cases with TO CONFIRM, an out-of-scope type or an unverifiable expected result<br/>are recorded as not automated, with the reason."]
    PLAN --> CREDS{"<b>Credentials check</b><br/>Every AUT_ROLE variable the selected cases need is set?<br/>(tested without printing the value)"}
    CREDS -->|"Some are missing"| CREDS_Q["The framework shows how to set each one in your own terminal,<br/>at a hidden prompt, then asks:<br/><b>A) Stop</b> (set them, restart Claude Code, rerun)<br/><b>B) Continue</b> (those cases become not automated)"]
    CREDS_Q -->|"B) Continue"| WT
    CREDS -->|"All set"| WT["<b>Automation branch and worktree</b> (see flow 5)<br/>The framework opens <b>.aire-automation/</b> on <b>automation/&lt;ID&gt;-&lt;title&gt;</b><br/>(or a new <b>-r2</b> round when the last one merged), fast-forwards it,<br/>merges origin's base branch into it and records that commit as the run base.<br/>Your own checkout and branch are never touched."]

    %% Build the tests
    WT --> SCAFFOLD["<b>Scaffold</b> (first story of the repository only)<br/>The Maven module under tests/e2e/ is written byte-for-byte from the templates.<br/>Then the story's suite file and summary are created."]
    SCAFFOLD --> DISCOVER["<b>Discovery dry run</b><br/>For each UI case, the framework walks the steps in the browser MCP<br/>on the live page, never reading the application's source code.<br/>It finds every element's locator (data-testid, then id, then name, then text),<br/>records whether each expected result was seen, and hands you the browser at a sign-in."]
    DISCOVER -->|"Over half of the first case's lookups fail"| NOT_DEPLOYED["The run stops: <b>feature likely not deployed at this URL</b>.<br/>Nothing has been generated."]
    DISCOVER --> GEN["<b>Generate</b><br/>Page, impl and test classes for this story only, under t&lt;ID&gt;/,<br/>using only the Novus classes in the pinned syntax reference.<br/>Each test checks every expected result. Each method gets a hash marker,<br/>so later runs regenerate only the cases whose plan text changed."]
    GEN --> COMPILE{"<b>Compile and scan</b><br/>mvn test-compile, then the scan for forbidden calls,<br/>missing annotations and URL literals."}
    COMPILE -->|"A failure inside this story's files"| COMPILE_FIX["The framework fixes it inside t&lt;ID&gt;/ only.<br/><b>Self-heals up to 3 attempts.</b><br/>(After 3 failed attempts, or a failure in another story's files,<br/>the run stops and shows the errors.)"]
    COMPILE_FIX --> COMPILE
    COMPILE -->|"Pass"| RUN["<b>Run once</b><br/>mvn test with the story's suite against the URL.<br/>Every case ends pass, fail, skip or not automated.<br/>A failing test is never retried, weakened or rewritten to pass."]

    %% Failures and record
    RUN --> FAILED{"Any case failed?"}
    FAILED -->|"Yes (see flow 3)"| TRIAGE["<b>Failure triage</b><br/>Product failures are offered as defect candidates:<br/>numbered cases, <b>A) All</b> or <b>B) Raise later</b>.<br/>Each selected case gets a ready-to-paste /raise-defect draft,<br/>and its screenshot and error are kept in .git/aire-novus-evidence/."]
    FAILED -->|"No"| RECORD
    TRIAGE --> RECORD["<b>Record</b><br/>tests/e2e/automation/&lt;ID&gt;.md is rewritten: Source (with the run base),<br/>Cases, Novus Gaps, Changes This Run and Defects.<br/>One run-log row and one audit entry are written."]
    RECORD --> COMMIT["<b>Commit, re-check, push</b><br/>Only tests/e2e/ is staged and committed.<br/>Before the push, origin's base branch is fetched again;<br/>if it moved, it is merged and the tests are compiled again (not rerun)."]

    %% PR
    COMMIT --> MERGED_STORY{"<b>Has the story's own pull request<br/>merged into the base branch?</b>"}
    MERGED_STORY -->|"Not yet"| DEFERRED["<b>[AUTO] PR deferred</b><br/>After the story merges, run<br/><b>/novus-automate &lt;ID&gt; --publish</b> to raise it."]
    DEFERRED -.-> AUTO_PR
    MERGED_STORY -->|"Yes"| AUTO_PR["<b>The [AUTO] pull request</b> is raised or updated<br/>into the base branch, labelled ai-generated, with the counts,<br/>the summary path and the commit it was built on."]
    AUTO_PR --> GH_AUTO[("GitHub or Azure Repos: the [AUTO] pull request<br/>targets the base branch.")]
    AUTO_PR --> FINISH["<b>Finish</b><br/>The worktree is removed and the completion message lists<br/>every case's result, the gaps, cleanup to do by hand and the PR link.<br/>It is never Verification Engineer sign-off."]
    FINISH --> HANDOFF{"Defects drafted?"}
    HANDOFF -->|"Yes (see flow 3)"| RAISE["Raise them with <b>/raise-defect</b> in a new Claude Code window,<br/>then come back and answer <b>A) Defects raised</b> or <b>B) Deferred</b>.<br/>The framework checks the board and records the result."]
    HANDOFF -->|"No"| NEXT
    RAISE --> NEXT{"<b>The current automation run is complete.</b><br/>Automate another story?"}
    NEXT -->|"A) Yes"| PICK["The framework lists the stories that are In Testing<br/>and tagged ve-verified now. You pick one and give a URL."]
    PICK --> TRIGGER
    NEXT -->|"B) No"| END_RUN(["<b>RUN COMPLETE</b>"])

    %% Review and merge
    GH_AUTO --> REVIEW{"<b>Human review of the [AUTO] PR</b><br/>Approved, or changes requested?"}
    REVIEW -->|"Changes requested (see flow 4)"| FIXPR["<b>/novus-automate &lt;ID&gt; --fix-pr</b><br/>applies the review on the same branch,<br/>replies to every comment and updates the same PR."]
    FIXPR --> REVIEW
    REVIEW -->|"Approved"| MERGE_AUTO["<b>A person merges the [AUTO] PR</b> into the base branch.<br/>The framework never approves or merges."]
    MERGE_AUTO --> DONE(["<b>NOVUS TESTS ON THE BASE BRANCH</b>"])

    classDef intent fill:#EDE7F6,stroke:#5E35B1,stroke-width:2px,color:#1F1F1F
    classDef trigger fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#1F1F1F
    classDef planning fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#1F1F1F
    classDef checkpoint fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#1F1F1F
    classDef stop fill:#FFCDD2,stroke:#C62828,stroke-width:3px,color:#1F1F1F
    classDef build fill:#C8E6C9,stroke:#2E7D32,stroke-width:2px,color:#1F1F1F
    classDef heal fill:#FFE082,stroke:#FF6F00,stroke-width:2px,color:#1F1F1F
    classDef review fill:#B3E5FC,stroke:#0277BD,stroke-width:2px,color:#1F1F1F
    classDef pr fill:#B2EBF2,stroke:#00695C,stroke-width:2px,color:#1F1F1F
    classDef vEng fill:#B2DFDB,stroke:#00695C,stroke-width:2px,color:#1F1F1F
    classDef prfix fill:#FFCCBC,stroke:#BF360C,stroke-width:2px,color:#1F1F1F
    classDef external fill:#FFFDE7,stroke:#F57F17,color:#1F1F1F
    classDef done fill:#A5D6A7,stroke:#2E7D32,stroke-width:3px,color:#1F1F1F

    class VERIFIED intent
    class TRIGGER trigger
    class CYCLE,PLAN,WT,SCAFFOLD planning
    class PRE,GATES,CREDS,COMPILE,FAILED,MERGED_STORY,HANDOFF,NEXT,REVIEW checkpoint
    class PRE_FIX,CREDS_Q,PICK planning
    class GATE_STOP,NOT_DEPLOYED stop
    class DISCOVER,GEN,RUN,RECORD,COMMIT build
    class COMPILE_FIX heal
    class TRIAGE,RAISE vEng
    class AUTO_PR,DEFERRED,FINISH,MERGE_AUTO pr
    class FIXPR prfix
    class GH_AUTO external
    class END_RUN,DONE done
```

---

# 2. Preflight: Install It for Me, or Do It Myself

Runs first on every `/novus-automate` run. Nothing is read, written or installed before its report.

```mermaid
flowchart TD
    START(["/novus-automate starts"])
    START --> NODE{"Is Node.js available?<br/>(the preflight tool needs it)"}
    NODE -->|"No"| NODE_FIX["Node.js is treated as the first missing item:<br/>A) Install it for me, or B) I'll do it myself."]
    NODE_FIX --> NODE
    NODE -->|"Yes"| TOOL["<b>The preflight tool checks every item</b><br/>Node, Git, Java 17 to 21, Maven and the Java it runs on,<br/>the pinned Novus in the local Maven repository, a Novus clone (only when the pin is missing),<br/>Playwright's Chromium, Maven Central (warning only),<br/>the GitHub or Azure CLI and its sign-in, az login for the board gate.<br/>The framework adds the browser MCP. The tool decides every state, never Claude."]
    TOOL --> OFFPATH["Tools installed but not on PATH (an unpacked Maven, a second JDK)<br/>are found and used for this run, and remembered in<br/>.git/aire-novus-env.json. Your PATH is never changed."]
    OFFPATH --> REPORT["<b>One table with every result</b><br/>passing, failing mandatory, or warning only."]
    REPORT --> ANY{"Any mandatory item failing?"}
    ANY -->|"No"| PASS(["<b>Preflight passed</b>: the run goes on"])
    ANY -->|"Yes, one item at a time"| MAY{"May the framework install this item?<br/>(not a sign-in, a sudo command,<br/>a proxy setting or a credential)"}
    MAY -->|"Yes"| ASK{"<b>How do you want to fix it?</b><br/>A) Install it for me<br/>B) I'll do it myself"}
    MAY -->|"No"| SHOW["The framework shows the commands and why only you can run them,<br/>then waits for done."]
    ASK -->|"A"| INSTALL["The framework runs exactly the command listed for this item<br/>and your operating system in the syntax reference.<br/>Claude Code asks your permission first.<br/>A winget install accepts the package's license terms."]
    ASK -->|"B"| SHOW
    INSTALL --> RESTART{"Needs a restart?<br/>(a new browser MCP, a new environment variable)"}
    RESTART -->|"Yes"| STOP_RESTART["The run stops: <b>restart Claude Code, then rerun<br/>/novus-automate with the same arguments</b>."]
    RESTART -->|"No"| RECHECK
    SHOW --> RECHECK["The preflight runs again."]
    RECHECK --> STILL{"Still failing?"}
    STILL -->|"After the framework's own install"| STOP_FAIL["The run stops with the command's output<br/>and your own-install commands.<br/>The framework never tries a different command."]
    STILL -->|"After you said done"| SHOW
    STILL -->|"Fixed"| ANY

    classDef trigger fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#1F1F1F
    classDef planning fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#1F1F1F
    classDef checkpoint fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#1F1F1F
    classDef stop fill:#FFCDD2,stroke:#C62828,stroke-width:3px,color:#1F1F1F
    classDef build fill:#C8E6C9,stroke:#2E7D32,stroke-width:2px,color:#1F1F1F
    classDef done fill:#A5D6A7,stroke:#2E7D32,stroke-width:3px,color:#1F1F1F

    class START trigger
    class TOOL,OFFPATH,REPORT,RECHECK planning
    class NODE,ANY,MAY,ASK,RESTART,STILL checkpoint
    class NODE_FIX,INSTALL,SHOW build
    class STOP_RESTART,STOP_FAIL stop
    class PASS done
```

---

# 3. Failed Tests to Defects: Triage, /raise-defect and the Return Check

After the single test run of a normal run or a `--fix-pr` round. The framework drafts; the person
raises. The framework never creates a work item or closes an AIRE cycle.

```mermaid
flowchart TD
    RUN(["The run's single test run has failed cases"])
    RUN --> LIST["<b>The failures tool</b> lists each failed test from TestNG's results,<br/>its test case (through the hash markers),<br/>its first two error lines and its screenshot."]
    LIST --> SORT{"<b>Sort by the failure's label</b>"}
    SORT -->|"likely generated test"| FIXTEST["Not offered: <b>fix the test</b><br/>with --fix-pr on the [AUTO] PR, or regenerate."]
    SORT -->|"precondition not met"| SEED["Not offered: <b>seed the data, then rerun</b>."]
    SORT -->|"likely product or environment"| OPEN{"Does this case already have<br/>an open bug on the board?<br/>(found by its Novus ref line)"}
    OPEN -->|"Yes"| ALREADY["Not offered: <b>already logged: Bug &lt;id&gt;</b>."]
    OPEN -->|"No, or only a Closed one"| ASK{"<b>Which failed test cases would you like to raise a bug for?</b><br/>1. TC-E2E-01 ...<br/>2. TC-API-02 ...<br/>A) All<br/>B) Raise the defects later"}
    ASK -->|"B) Raise later"| DEFER["Every offered case is recorded as <b>deferred</b>."]
    ASK -->|"Numbers, or A) All"| EVIDENCE["For each selected case, the screenshot and error are copied<br/>to <b>.git/aire-novus-evidence/</b> before the worktree is removed."]
    EVIDENCE --> DRAFT["<b>A ready-to-paste /raise-defect draft</b> for each case:<br/>project, title, description ending with <b>Novus ref: &lt;ID&gt;/&lt;TC-ID&gt;</b>,<br/>steps to reproduce, expected and actual result, suggested severity,<br/>attachments and the linked story. No credential, token or query string.<br/>Saved in .git/aire-novus-defects/&lt;ID&gt;.md."]
    DRAFT --> RECORD["The run's summary records each case's state in <b>## Defects</b>,<br/>then the run is committed, pushed and finished as usual."]
    DEFER --> RECORD
    RECORD --> HAND["<b>Hand-off</b><br/>Open a new Claude Code window, run <b>/raise-defect</b> and paste each draft.<br/>Raising a defect moves the story to <b>Bug fixing</b>; /novus-automate then refuses it<br/>until it is In Testing and tagged ve-verified again."]
    HAND --> NEWWIN["<b>In the new window: /raise-defect</b> (unchanged SDLC skill)<br/>It asks only for what is missing, usually the sprint,<br/>creates the Bug as New, links the story and moves it to Bug fixing."]
    NEWWIN --> BOARD[("Azure DevOps: the Bug, linked to the story")]
    NEWWIN --> BACK{"<b>Back in the Novus window</b><br/>A) Defects raised<br/>B) Deferred<br/>(or, from any window later:<br/>/novus-automate &lt;ID&gt; --check-defects)"}
    BACK --> CHECK["<b>Return check</b> (read-only)<br/>For each drafted or deferred case, the framework looks among the story's<br/>linked work items for a Bug carrying its Novus ref line.<br/>A bug raised without the story link: it asks once for the bug ID."]
    CHECK --> RESULT["It reports each case plainly:<br/><b>defect logged: Bug 4891</b> or <b>no defect logged</b>."]
    RESULT --> SAVE["The summary's <b>## Defects</b> is rewritten on the automation branch<br/>(audit only when that round's [AUTO] PR has merged),<br/>and a defects audit entry is written."]
    SAVE --> NEXT{"<b>The current automation run is complete.</b><br/>Would you like to run /novus-automate to automate another story?<br/>A) Yes, B) No"}
    NEXT -->|"A) Yes"| PICK["Lists the stories that are In Testing and tagged ve-verified;<br/>you pick one and give a URL, and a fresh run starts."]
    NEXT -->|"B) No"| END_RUN(["<b>STOPPED</b>"])

    classDef trigger fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#1F1F1F
    classDef planning fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#1F1F1F
    classDef checkpoint fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#1F1F1F
    classDef build fill:#C8E6C9,stroke:#2E7D32,stroke-width:2px,color:#1F1F1F
    classDef vEng fill:#B2DFDB,stroke:#00695C,stroke-width:2px,color:#1F1F1F
    classDef prfix fill:#FFCCBC,stroke:#BF360C,stroke-width:2px,color:#1F1F1F
    classDef external fill:#FFFDE7,stroke:#F57F17,color:#1F1F1F
    classDef done fill:#A5D6A7,stroke:#2E7D32,stroke-width:3px,color:#1F1F1F

    class RUN trigger
    class LIST,RECORD,SAVE planning
    class SORT,OPEN,ASK,BACK,NEXT checkpoint
    class FIXTEST,SEED,ALREADY,DEFER prfix
    class EVIDENCE,DRAFT,CHECK,RESULT,PICK build
    class HAND,NEWWIN vEng
    class BOARD external
    class END_RUN done
```

---

# 4. Rejected [AUTO] PR: --fix-pr

A reviewer requests changes on an open `[AUTO]` PR. `pr-fix` does not handle `[AUTO]` PRs; this does.

```mermaid
flowchart TD
    REJECT(["A reviewer comments on the [AUTO] PR<br/>or requests changes"])
    REJECT --> TRIGGER["<b>The user runs /novus-automate &lt;ID&gt; --fix-pr</b><br/>(optionally with the PR number and a --url)"]
    TRIGGER --> PRE["<b>Preflight</b> without the board check:<br/>the PR is the authority now, so the story may be in any status."]
    PRE --> PR{"<b>The PR</b><br/>Open, an [AUTO] PR, labelled ai-generated,<br/>on an automation/&lt;ID&gt;- branch?"}
    PR -->|"Merged"| MERGED["Stop: <b>the [AUTO] tests are merged</b>;<br/>fix the test by hand in a normal PR."]
    PR -->|"Closed"| CLOSED["Stop: <b>reopen the [AUTO] PR</b>, then rerun --fix-pr."]
    PR -->|"Open"| WT["<b>The PR's own branch</b> in .aire-automation/<br/>fetched, fast-forwarded, base branch merged in.<br/>History is never rewritten."]
    WT --> READ["<b>Read every comment</b> since the last fix round,<br/>leaving out the framework's own replies."]
    READ --> HAND["<b>The markers tool</b> lists methods edited by hand.<br/>A fix round never changes them."]
    HAND --> CLASS["<b>Each comment gets exactly one class</b>, announced as a list:<br/>FIX-LOCATOR, FIX-CHECK, FIX-STEP, FIX-STRUCTURE, FIX-LITERAL,<br/>AMEND-PLAN, DECLINE, DEFER, ANSWER, HAND-EDITED."]
    CLASS --> ANYFIX{"Any FIX class?"}
    ANYFIX -->|"No"| REPLY
    ANYFIX -->|"Yes"| APPLY["<b>Apply the fixes</b> inside t&lt;ID&gt;/ only.<br/>Locators, checks and steps are re-checked on the live page.<br/>Each changed method's marker is re-stamped,<br/>so it is not mistaken for a hand edit later."]
    APPLY --> GATE{"<b>Compile and scan</b>, then <b>run once</b>"}
    GATE -->|"Compile failure"| HEAL["Fixed inside t&lt;ID&gt;/ only.<br/><b>Self-heals up to 3 attempts.</b>"]
    HEAL --> GATE
    GATE -->|"Run done"| TRIAGE["Failure triage, as in flow 3."]
    TRIAGE --> PUSH["Commit, re-check the base branch, push to the same branch:<br/>the same PR updates. A <b>Fix round n</b> line is added to its body."]
    PUSH --> REPLY["<b>A reply on every comment</b>, naming its class and what was done.<br/>AMEND-PLAN points the Verification Engineer to ve-list-work Option C;<br/>DEFER points to /raise-defect; DECLINE cites the rule (no sleeps, retries or weaker checks)."]
    REPLY --> HUMAN{"<b>Human review again</b><br/>Approved?"}
    HUMAN -->|"More changes requested"| TRIGGER
    HUMAN -->|"Approved"| MERGE["<b>A person merges the [AUTO] PR.</b><br/>The framework never resolves threads, approves or merges."]
    MERGE --> DONE(["<b>NOVUS TESTS ON THE BASE BRANCH</b>"])

    classDef trigger fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#1F1F1F
    classDef planning fill:#BBDEFB,stroke:#1565C0,stroke-width:2px,color:#1F1F1F
    classDef checkpoint fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#1F1F1F
    classDef stop fill:#FFCDD2,stroke:#C62828,stroke-width:3px,color:#1F1F1F
    classDef heal fill:#FFE082,stroke:#FF6F00,stroke-width:2px,color:#1F1F1F
    classDef prfix fill:#FFCCBC,stroke:#BF360C,stroke-width:2px,color:#1F1F1F
    classDef pr fill:#B2EBF2,stroke:#00695C,stroke-width:2px,color:#1F1F1F
    classDef done fill:#A5D6A7,stroke:#2E7D32,stroke-width:3px,color:#1F1F1F

    class REJECT,TRIGGER trigger
    class PRE,WT,READ,HAND planning
    class PR,ANYFIX,GATE,HUMAN checkpoint
    class MERGED,CLOSED stop
    class HEAL heal
    class CLASS,APPLY,TRIAGE,REPLY prfix
    class PUSH,MERGE pr
    class DONE done
```

---

# 5. Staying on the Latest Base Branch: Rounds and the Pre-Push Re-Check

You never need to pull or rebase before `/novus-automate`: it never uses your local base branch.

```mermaid
flowchart TD
    START(["A run (or a --fix-pr round) reaches the worktree step"])
    START --> FETCH["<b>git fetch origin</b><br/>Your local base branch is never read."]
    FETCH --> ROUND{"<b>The story's latest automation round</b><br/>What happened to its [AUTO] PR?"}
    ROUND -->|"Merged"| NEWROUND["<b>A new round</b>: automation/&lt;ID&gt;-&lt;title&gt;-r2 (then -r3 ...)<br/>cut from origin's base branch.<br/>A merged branch is never reused, so a squash merge<br/>or a deleted branch can never cause a conflict."]
    ROUND -->|"Open, none yet, or closed with the branch still on origin"| REUSE["<b>Reuse the round's branch</b>"]
    ROUND -->|"Branch gone and never merged"| GONE["Stop: restore the branch,<br/>or close its [AUTO] PR, then rerun."]
    REUSE --> FF{"<b>git pull --ff-only</b><br/>Fast-forward possible?"}
    FF -->|"No: diverged"| DIVERGED["Stop: <b>local branch has diverged from origin</b>.<br/>The framework never rebases, resets or force-pushes."]
    FF -->|"Yes"| MERGE
    NEWROUND --> MERGE["<b>Base merge</b>: origin's base branch is merged in<br/>and its commit is recorded as the <b>run base</b>."]
    MERGE -->|"Conflict"| CONFLICT["Stop: <b>base merge conflict</b>, naming the files."]
    MERGE --> WORK["Discovery, generate, compile, run once, record and commit,<br/>all against the run base."]
    WORK --> RECHECK{"<b>Pre-push re-check</b><br/>Fetch origin's base branch again.<br/>Did it move since the run base?"}
    RECHECK -->|"No"| PUSH
    RECHECK -->|"Yes"| REMERGE["Merge it in, then <b>compile and scan again</b><br/>(the tests are not rerun: one run per invocation).<br/>The summary says <b>Base at push ... compiled, not rerun</b>."]
    REMERGE -->|"Conflict or failing compile"| HOLD["Stop before the push.<br/>The commit stays in the kept worktree."]
    REMERGE -->|"Clean"| PUSH["<b>Push</b>. The [AUTO] PR body says<br/><b>Built on &lt;base&gt; @ &lt;commit&gt;</b>."]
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
