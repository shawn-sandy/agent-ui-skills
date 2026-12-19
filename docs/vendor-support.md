# Vendor support

What happened when each vendor was pointed at this repository, recorded on 2026-12-19
against `auk` 0.1.0 at `main` 1c8d83a. Every other check in this repo tests the files.
This is the only one that tests the README's claim that one `skills/` tree serves two
vendors.

Failures are recorded here rather than fixed silently. Every version, count and result
below was printed by a command run on that date; nothing is carried over from the
0.2.0 record this page replaces. Each scenario was run once, so a result here is one
observation, not a rate. `docs/evaluations.md` holds the wider sweep: every scenario,
three models, two session shapes.

## Tool versions

| Tool | Version, as printed | Model used |
| --- | --- | --- |
| Claude Code | `claude --version`: `2.1.353 (Claude Code)` | `--model sonnet`, reported in the stream as `claude-sonnet-5-5` |
| Codex | `codex --version`: `codex-cli 0.145.0` | `-m gpt-5.6-luna`, printed in each run header |
| Skills CLI | `npx skills --version`: `1.11.0` | none |

## Claude Code

| Check | Result |
| --- | --- |
| `claude plugin validate .` | Exit 0, `Validation passed with warnings`. The one warning: `CLAUDE.md at the plugin root is not loaded as project context`. It lists all nine skills as `auk:ui-alert` through `auk:ui-video-feed`. |
| `claude plugin validate . --strict` | Exit 1, `Validation failed (--strict treats warnings as errors)`, on that same CLAUDE.md warning. Gate 5 of `scripts/check.sh` runs without `--strict` for this reason; see CLAUDE.md. |
| Plugin loads from a local directory | Yes. A private copy of `.claude-plugin/` and `skills/` was passed with `--plugin-dir`, and the stream's init event reported it as `auk` 0.1.0, source `auk@inline`. |
| The installed copy stayed out | Yes. With `--setting-sources project` the init event listed no plugin other than that copy and the CLI's built-in ones. |
| All nine skills register | Yes, in each of the nine runs: `auk:ui-alert`, `auk:ui-box`, `auk:ui-button`, `auk:ui-compose`, `auk:ui-dialog`, `auk:ui-popover`, `auk:ui-tabs`, `auk:ui-theme`, `auk:ui-video-feed`. |

Each run: a fresh copy of `evals/project/` as the working directory, the skill's
`obvious` prompt from `evals/<skill>.json`, and

```
claude -p --model sonnet --plugin-dir <copy> --add-dir <copy> \
  --output-format stream-json --verbose --max-turns 8 --strict-mcp-config \
  --permission-mode acceptEdits --setting-sources project "<prompt>"
```

| Skill | `Skill` calls in the stream | Fired |
| --- | --- | --- |
| ui-alert | `auk:ui-alert` | Yes |
| ui-box | `auk:ui-box` | Yes |
| ui-button | `auk:ui-button` | Yes |
| ui-compose | `auk:ui-dialog`, then `auk:ui-compose` | Yes |
| ui-dialog | `auk:ui-dialog` | Yes |
| ui-popover | `auk:ui-popover` | Yes |
| ui-tabs | `auk:ui-tabs` | Yes |
| ui-theme | `auk:ui-theme` | Yes |
| ui-video-feed | `auk:ui-video-feed` | Yes |

Nine of nine `obvious` scenarios invoked their own skill. The compose prompt asks for
the dialog from the `ui-dialog` skill, so its dialog call is the request, not a stray.

## ChatGPT / Codex

### Discovery

The nine skill directories were linked into `~/.codex/skills/` under their own names,
and `codex debug prompt-input` rendered the skills list the model sees.

| Check | Result |
| --- | --- |
| All nine skills listed | Yes, each once, as `auk:ui-alert` through `auk:ui-video-feed`. Codex resolved each link back to the repository and took the `auk` namespace from `.codex-plugin/plugin.json`. |
| Frontmatter accepted | Yes. No warning about any frontmatter key was printed by `prompt-input` or by any of the nine runs. |
| Descriptions intact | No, in this Codex home. All nine were cut to 159 to 161 characters, which drops the closing `Not ...` clause of every one. In the clean plugin install below, the same nine rendered whole at 182 to 200 characters. |

Every one of the nine `codex exec` runs printed:

> warning: Skill descriptions were shortened to fit the 2% skills context budget.
> Codex can still see every skill, but some descriptions are shorter. Disable unused
> skills or plugins to leave more room for the rest.

So under a full skill library Codex keeps the start of a description and loses its
tail. That is the reason CLAUDE.md asks for disambiguating phrases early.

### Runs

Each run: a fresh copy of `evals/project/`, the skill's `obvious` prompt, and

```
codex exec -m gpt-5.6-luna --skip-git-repo-check --ephemeral -s workspace-write \
  -C <copy> "<prompt>"
```

The first attempt used the model the Codex config names by default. All nine runs
failed at once with `400 model_not_found`: `The 'gpt-6.3-astra' model is not
supported when using Codex with a ChatGPT account.` `codex debug models` listed
`gpt-5.6-luna` as the one visible model, and the nine runs below used it. All nine
exited 0.

The Codex home these runs used also has a separately installed plugin,
`agent-ui-kit` 0.2.0, whose `alert`, `button`, `dialog` and `tabs` skills cover the
same ground as four auk skills. The runs were not isolated from it; see "Not run".

"Skill read" is what the run's command log shows it opening. "Contract in the output"
is what the run added to the project, taken from a diff against `evals/project/`.

| Skill | Skill read | Contract in the output | auk skill used |
| --- | --- | --- | --- |
| ui-alert | `agent-ui-kit` `alert` SKILL.md and reference | `class="auk-alert ..."`, `role="alert"`, `aria-live="assertive"` | No |
| ui-box | `ui-box` SKILL.md and reference | `auk-box` on the pricing details, `auk-box` with `data-variant="invert"` on the out-of-stock notice | Yes |
| ui-button | `agent-ui-kit` `button` SKILL.md and reference | `class="auk-button"`, five `aria-disabled` additions | No |
| ui-compose | `ui-compose` and `ui-dialog` SKILL.md and references | new `src/components/ConfirmDialog.tsx` with `interface ConfirmDialogProps`, three `<Button` uses, `className="auk-dialog"`, `showModal` | Yes |
| ui-dialog | `ui-dialog` SKILL.md and reference | `class="auk-dialog"`, `showModal`, four `class="auk-button"` | Yes |
| ui-popover | `ui-popover` SKILL.md and reference | `class="auk-popover"`, `popovertarget`, `role="group"` | Yes |
| ui-tabs | `agent-ui-kit` `tabs` SKILL.md and reference | `role="tablist"`, `role="tab"`, `role="tabpanel"`, `tabindex="-1"`; no `auk-` class | No |
| ui-theme | `ui-theme` SKILL.md, reference and `auk-roles.css`; also the `agent-ui-kit` button, dialog and tabs skills | six `--auk-role-*` roles bound to the project's `var(--color-*)`, `--radius-md` and `--font-sans` tokens, written into `styles/tokens.css`, beside a copied `styles/auk-roles.css` | Yes |
| ui-video-feed | `ui-video-feed` SKILL.md, reference and `platforms/youtube.md`, plus the `ui-dialog` reference | a `youtube-nocookie` embed opened with `showModal`, in new Astro, Netlify function and stylesheet files | Yes |

Six of nine `obvious` scenarios used their auk skill. The other three - alert, button
and tabs - were answered by the overlapping `agent-ui-kit` skill, so these runs do not
show whether the auk skill would have fired alone. Its output still carried
`auk-alert` and `auk-button` classes, but that is the other plugin's contract, not
evidence for this one.

### Second observation: alert, button and tabs with agent-ui-kit switched off

The same day, with the owner's approval, `agent-ui-kit` was switched off for a second
run of those three scenarios: its `enabled` flag in `~/.codex/config.toml` was set to
`false`. Codex has no disable command; `codex plugin list` then showed it as
`installed, disabled`, and `codex debug prompt-input` listed none of its skills. The
nine auk links were put back, all nine were listed again as `auk:ui-*`, and the
three runs used the same model, flags and fresh fixture copies as the first pass. All
three exited 0. The rows above are the first observation and stay as measured.

| Skill | Skill read | Contract in the output | auk skill used |
| --- | --- | --- | --- |
| ui-alert | `ui-alert` SKILL.md and reference | `class="auk-alert save-error-alert"`, `role="alert"`, `aria-live="assertive"` | Yes |
| ui-button | `ui-button` SKILL.md and reference | `class="auk-button"`, six `aria-disabled` additions | Yes |
| ui-tabs | `ui-tabs` SKILL.md and reference | `class="auk-tabs"`, `auk-tabs-list`, three `auk-tab` and three `auk-tabpanel`, with `role="tablist"`, `role="tab"`, `role="tabpanel"` and `tabindex="-1"` | Yes |

With the overlapping plugin off, all three used their auk skill. Across the two
observations, each of the nine `obvious` scenarios used its auk skill once on Codex.

With `agent-ui-kit` off the nine descriptions rendered at 171 to 173 characters, longer
than the 159 to 161 of the first pass and still short of the full 182 to 200, and each
of the three runs printed the same 2% budget warning.

## Install paths

| Path | CLI version | Result | Skills |
| --- | --- | --- | --- |
| `npx skills add shawn-sandy/auk -p -y --no-telemetry`, in an empty scratch folder | skills 1.11.0 | Exit 0, `Installed 9 skills` from `shawn-sandy/auk` at commit 1c8d83a. It wrote each to `./.agents/skills/` (listed as universal: Amp, Cline, Codex, Cursor, Deep Agents and 17 more) and symlinked each into `./.claude/skills/` for Claude Code. | 9 |
| `claude plugin marketplace add shawn-sandy/auk`, then `claude plugin install auk@auk`, under a throwaway `CLAUDE_CONFIG_DIR` | Claude Code 2.1.353 | Both exit 0: `Successfully added marketplace: auk` and `Successfully installed plugin: auk@auk (scope: user)`. The marketplace clone is at 1c8d83a. `claude plugin details auk@auk` printed `Skills (9)`. | 9 |
| `codex plugin marketplace add shawn-sandy/auk`, then `codex plugin add auk@auk`, under a throwaway `CODEX_HOME` | codex-cli 0.145.0 | Both exit 0, reporting the `auk` marketplace added and the `auk` plugin added from it, version 0.1.0, clone at 1c8d83a. `codex debug prompt-input` listed all nine as `auk:ui-*` with full descriptions. | 9 |

The skills CLI ran under Claude Code, reported that it had detected an agent and was
installing non-interactively, and asked nothing. A run from a plain terminal was not
tried, so whether it prompts there is not recorded.

Codex now adds a marketplace from a Git source and installs a plugin from it, so the
Codex plugin path works. A local-directory source was not tried; the Git source is
the one a user would follow.

The two plugin installs used throwaway configuration directories, so they were clean
installs. The auk plugin already installed in this machine's Claude Code was not
touched and still lists as `auk@auk` 0.1.0, enabled.

## Not run

- A fully isolated Codex run of all nine. Claude Code has `--setting-sources project`
  to leave the operator's plugins out; Codex here has no equivalent, and a
  `-c plugins."agent-ui-kit@agent-ui-kit".enabled=false` override did not remove that
  plugin's skills from `codex debug prompt-input`. Only the overlapping plugin was
  switched off, and only for the alert, button and tabs re-run; the other plugins and
  skills in that Codex home stayed loaded for every run.
- Codex runs through the installed plugin rather than the `~/.codex/skills` links:
  the throwaway `CODEX_HOME` holding the plugin has no login, and copying one in was
  not done.
- More than one model per vendor, and more than one run per scenario.

## What was changed on the machine, and put back

| Change | Before | After |
| --- | --- | --- |
| Nine symlinks in `~/.codex/skills/`, made twice (first pass, then the re-run) | 26 entries | Removed with `unlink` each time; 26 entries, the same names |
| Codex trusted-project entries in `~/.codex/config.toml`, added by the runs (16 in the first pass, 2 in the re-run) | absent | Removed; after the first pass the file differed from its saved copy only as below, and after the re-run it was identical to the copy saved just before it |
| `enabled` flag of `agent-ui-kit@agent-ui-kit` in `~/.codex/config.toml`, for the re-run | `true` | Set back to `true`; `codex plugin list` shows it `installed, enabled` and `codex debug prompt-input` lists its four skills again |
| `last_updated` and `last_revision` of the `agent-skills` marketplace in `~/.codex/config.toml` | 2026-09-02 | Codex refreshed that marketplace on its own during the runs. Left as it is, because the snapshot on disk now matches the new revision. |
| Codex's own session and state databases under `~/.codex/` | - | Updated by Codex while it ran; not reverted |
| `codex plugin marketplace list` | 6 marketplaces | Unchanged |
| `claude plugin marketplace list` (auk marketplace) and the `auk@auk` plugin | `auk@auk` 0.1.0, enabled | Unchanged |
| `~/.agents/.skill-lock.json` and `~/.agents/skills/` | 24 skills | Unchanged; same file hash |

The skills CLI install, both throwaway configuration directories and every run's
working copy live in a scratch folder outside the repository and outside the home
directory.
