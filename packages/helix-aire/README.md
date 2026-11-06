# helix-aire

Installs and updates the **Helix AIRE** framework in a project repository. It has two commands,
`init` and `update`. It makes no network calls and has no dependencies. It needs Node.js 18 or later.

## Install (clone and link)

```bash
git clone https://github.com/3PillarGlobal/AIRE-Annexus.git
cd AIRE-Annexus/packages/helix-aire
npm install
npm link
helix-aire --version
```

Then, at the root of each project repository:

```bash
helix-aire init              # first install
helix-aire update            # later, after updating the clone (see below)
```

### Updating

First pull the latest framework into the clone, then reinstall and relink the CLI so it picks up any
new dependencies and changes:

```bash
cd /path/to/AIRE-Annexus
git pull
cd packages/helix-aire
npm install
npm link
```

Then run `helix-aire update` at the root of each project repository.

When it runs from a clone, helix-aire reads the framework files **live from that clone**: `CLAUDE.md`,
`.gitattributes`, `aire-workflow/`, `.claude/skills/` and `.claude/settings.json` at the clone's root.
`helix-aire --version` shows which clone and commit it reads.

Installed from a packed `.tgz` instead (`npm install -g ./helix-aire-<version>.tgz`), it uses the copy
of the framework bundled inside the package at pack time.

## What it changes in your repository

| Path | What helix-aire does | What it never touches |
|------|----------------------|-----------------------|
| `CLAUDE.md` | Puts the AIRE instructions **at the top**, between `<!-- HELIX-AIRE:START ... -->` and `<!-- HELIX-AIRE:END -->`. A `claude.md` in any letter case is merged and renamed to `CLAUDE.md`. | Everything outside the markers: your existing instructions stay below the block, byte for byte, with their line endings and BOM. |
| `.gitattributes` | Appends the AIRE block (`# === AIRE ...` to `# === end AIRE ===`), or replaces it in place on update. | Every line outside the block. |
| `aire-workflow/` | Kept as an exact copy of the framework: on update, changed files are replaced and files the framework dropped are removed. The folder belongs to the framework, so don't put your own files in it. | |
| `.claude/skills/` | Keeps each AIRE skill folder (`archive-epic`, `pr-review`, ...) an exact copy of the framework's. A skill the framework retires is removed. | Your own skills, `.claude/settings.local.json`, `.claude/agents/`, and anything else in `.claude/`. |
| `.claude/settings.json` | Adds the AIRE document-check hooks (the handlers that run `aire-workflow/hooks/check-docs.cjs`), or replaces them on update. A file that is not valid JSON is refused, not rewritten. | Your own settings, permissions and hooks. |
| `.aire-version` | Version stamp, in the same format as the distribution pull request. | |

helix-aire does not create or edit `.gitignore`, does not run git, and does not commit anything.
Review what it changed with `git diff`; git is the undo.

## Safety rules

- **It checks everything before it writes anything.** If any check fails, it prints the reason and
  `Nothing was changed.` and exits with code 1. Checks that stop a run:
  - broken markers (a start line with no end line, two blocks, or the end line before the start line);
  - a symlink where a framework folder or file goes;
  - a file where a folder is expected;
  - a UTF-16 or binary `CLAUDE.md`;
  - a `.claude/settings.json` that is not valid JSON;
  - a downgrade;
  - a sub-folder of a git repository.
- **Repeat runs change nothing.** An `update` with nothing new prints `Already up to date` and changes
  no file, not even the timestamp.
- **Line endings don't count as changes.** A file git checked out with CRLF (`core.autocrlf=true`)
  is not rewritten.
- **An interrupted run is finished by `helix-aire update`.**
- **Repos installed by the distribution pull request are adopted.** If a repository already has AIRE
  from `distribute-framework.yml`, `helix-aire update` takes it over (`init` tells you to use
  `update`). An unmarked AIRE `CLAUDE.md` is wrapped in the markers instead of being duplicated.
- **AIRE v0.5 leftovers are not touched.** v0.5's own `.gitattributes` block (`# === AIRE SDLC
  Agentic Framework ...`) is not mistaken for this framework's block.

## Options

| Option | Effect |
|--------|--------|
| `--dir <path>` | Operate on this repository root instead of the current directory |
| `--dry-run` | Print exactly what would change; write nothing |
| `--force` | Allow a downgrade, or installing into a sub-folder of a git repository |
| `-v`, `--version` | Print the helix-aire version and the bundled AIRE framework version |
| `-h`, `--help` | Help |

Exit codes: `0` success (including "already up to date"), `1` refused or failed, `2` usage error.

## For maintainers (this folder lives in the AIRE-Annexus repository)

A clone + `npm link` install needs no build step. `npm pack` copies the framework files from the
repository root into `payload/`, so the `.tgz` works without a clone. `payload/` is git-ignored and
never edited by hand.

```bash
cd packages/helix-aire
npm test               # 57 tests; includes end-to-end runs against the real framework files
npm pack               # builds payload/ automatically, then writes helix-aire-<version>.tgz
```

- **Version rule:** the package's `major.minor` must equal the `AIRE Framework Version` line in
  `CLAUDE.md`, or the build fails. When the framework goes from 1.0 to 1.1, set `"version": "1.1.0"`.
  Use the patch number for releases that only fix the package.
- **What the build ships:** tracked files plus untracked files that are not git-ignored. Text is
  normalised to LF, so a Windows build and a Linux build produce the same package. The build warns if
  framework files have uncommitted changes.
- **Publishing:** `npm publish` refuses the public npm registry (`scripts/guard-publish.js`), because
  the content is proprietary. Publish to the organisation's private registry. Set
  `HELIX_AIRE_ALLOW_PUBLIC_NPM=1` only if a public release is approved. Without a registry, share the
  `.tgz`: `npm install -g ./helix-aire-1.0.0.tgz`, then `helix-aire init`.
