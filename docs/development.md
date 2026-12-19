# Developer requirements

What you need to work on auk itself: editing skills, running the gate, building the
sandbox and cutting releases. For using the skills in a project, see
[usage.md](usage.md). For the rules a change must follow, see
[CONTRIBUTING.md](../CONTRIBUTING.md) and [CLAUDE.md](../CLAUDE.md).

## Required

| Tool | Version | Why |
| --- | --- | --- |
| Node.js | 22 (what CI runs) | the test suites and every script under `scripts/` |
| npm | the one that ships with Node 22 | installs the dev dependencies; there are no runtime dependencies |
| Git | any recent | branches and pull requests; `main` is protected |
| Bash | any recent | `scripts/check.sh`, `scripts/eval.sh` and `scripts/sandbox.sh` are Bash. On Windows, use WSL |
| Playwright Chromium | installed by `npx playwright install chromium` | gate 6, the browser suite |
| Claude Code CLI (`claude`) | on your `PATH`; CI pins 2.1.353 | gate 5 runs `claude plugin validate .` |

No framework, bundler, linter or formatter is required. The repository deliberately has
none (see CLAUDE.md).

## Set up

```sh
git clone https://github.com/shawn-sandy/auk.git
cd auk
npm install
npx playwright install chromium
bash scripts/check.sh            # the six gates; a change is ready when this passes
```

`npm test` runs only the unit, objective and integration suites, which is the fast
loop while you edit. `npm run test:e2e` runs only the browser suite.

### Matching CI exactly

The root `package-lock.json` is git-ignored so that plugin installs do not ship it. CI
installs from `ci/package-lock.json` instead. To get the same dependency versions CI
uses:

```sh
cp ci/package-lock.json package-lock.json
npm ci
```

## Needed only for some tasks

| Task | Also needs |
| --- | --- |
| The cross-framework sandbox ([sandbox.md](sandbox.md)) | Python 3, for the plain HTML stack's `http.server`; network access to the npm registry, because each stack installs its own dependencies; optionally Google Chrome with `PW_CHANNEL=chrome` |
| Trigger evals (`scripts/eval.sh`) | the `claude` CLI signed in to an account that can run Haiku, Sonnet and Opus |
| Vendor checks ([vendor-support.md](vendor-support.md)) | the Codex CLI, and Cursor for the install-path check |
| Opening pull requests from the terminal | the GitHub CLI (`gh`), signed in |
| Cutting a release | write access to `shawn-sandy/auk`, to run the `release` workflow from `main` |

## Releasing

1. Run `node scripts/bump-version.mjs <version>`. It updates `package.json`,
   `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json` together.
2. Add the matching `## [<version>]` section to `CHANGELOG.md`, and merge both changes
   to `main` through a pull request.
3. Run the `release` workflow from `main` with that version. It defaults to a dry run,
   which prints the tag and notes. With the dry run off, it creates the tag and a
   draft release, which you publish by hand.
