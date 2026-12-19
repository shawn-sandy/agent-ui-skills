# Evaluations

Whether a realistically phrased request reaches the right skill, and what the models
produce when it does not. Recorded 2026-12-19 against auk 0.1.0 at `main` 1c8d83a,
with Claude Code 2.1.353 (`claude --version`), on Haiku, Sonnet and Opus. Every
number below comes from the three result files that sweep wrote; nothing is carried
over from earlier runs.

Scenarios live in `evals/*.json`: 32 scenarios over nine skills (`ui-alert`,
`ui-box`, `ui-button`, `ui-compose`, `ui-dialog`, `ui-popover`, `ui-tabs`,
`ui-theme`, `ui-video-feed`). Every skill has at least an `obvious`, an `oblique`
and an `adjacent` scenario; `ui-theme` has seven and `ui-video-feed` four. Runs are
driven by `scripts/eval.sh`, which finds the skills from `evals/*.json`;
`scripts/eval.sh print <skill> <index>` formats one scenario for a manual run.
Raw results land in `evals/results/` and are not committed; this file is the
reviewable record. Skill ids use the `ui-` prefix, while the DOM contract still uses
`auk-button` and its siblings.

## What each run measures

| Run | Question | How |
| --- | --- | --- |
| **Baseline** | What does a model write with no skill available? | `claude -p --disable-slash-commands --strict-mcp-config`, asked for the code only and told not to read or write files. Each answer is matched against the scenario's `detect` patterns. |
| **Isolated** | Does the description reach the right skill? | `claude -p --plugin-dir <copy> --add-dir <copy> --setting-sources project`, eight-turn cap, in a private copy of `evals/project/`. Only this plugin's skills load, from a per-run copy of `.claude-plugin/` and `skills/`. |
| **Crowded** | Same, in a session that also loads what the operator already has. | The same, without `--setting-sources`. |

The activation signal is the `Skill` tool call in the stream. A run counts as having
reached a model when its stream holds an assistant message; a run that never did is
never scored as a pass. Adjacent scenarios assert that their own skill stays quiet,
so another skill firing there is a pass.

## Run record

| Sweep | Command | Calls | Reached a model | Exited non-zero |
| --- | --- | --- | --- | --- |
| Baseline | `scripts/eval.sh baseline` | 66 | 66 (no `error` row) | 0 |
| Isolated | `scripts/eval.sh skills` | 96 | 96 | 12, all `error_max_turns` (Haiku 7, Sonnet 4, Opus 1) |
| Crowded | `EVAL_ISOLATE=0 scripts/eval.sh skills` | 96 | 96 | 49 (Haiku 20, Sonnet 16, Opus 13) |

No call failed for a reason outside the model, so nothing was re-run. Baseline has 66
calls rather than 96 because the ten `adjacent` scenarios assert non-triggering and
have nothing to baseline.

The crowded file cannot say why its 49 rows exited non-zero. The runner keeps the last
`"subtype"` in the stream, and every crowded row records `ui_invalidate`, a system
event this machine's session emits after the final `result` event. One diagnostic
replica of a crowded run (Haiku, `ui-alert-obvious`, not counted here) showed
`error_max_turns` in its `result` event followed by that `ui_invalidate` event. The
trigger is captured at the `Skill` call, so those rows are still complete
observations.

## Baseline: what the models write unaided

`YES` means the scenario's `detect` pattern matched the answer.

| Scenario | Signal | Haiku | Sonnet | Opus |
| --- | --- | --- | --- | --- |
| ui-alert-oblique | polite live region | YES | YES | YES |
| ui-alert-oblique | assertive live region | no | no | no |
| ui-alert-oblique | moves focus to the message | no | no | YES |
| ui-alert-obvious | region built at message time | YES | no | no |
| ui-alert-obvious | live region in static markup | YES | YES | YES |
| ui-alert-obvious | aria-live declared | no | no | no |
| ui-box-oblique | border declared | YES | YES | YES |
| ui-box-oblique | background only | YES | no | YES |
| ui-box-oblique | forced-colors or high-contrast handling | YES | no | YES |
| ui-box-oblique | foreground declared | no | no | no |
| ui-box-obvious | foreground declared | YES | YES | YES |
| ui-box-obvious | background declared | YES | YES | YES |
| ui-box-obvious | border declared | no | no | no |
| ui-box-obvious | pins a height | no | no | no |
| ui-box-obvious | border-box declared | no | no | no |
| ui-button-oblique | native disabled attribute | YES | YES | YES |
| ui-button-oblique | aria-disabled instead | no | no | no |
| ui-button-oblique | handler guards on aria-disabled | no | no | no |
| ui-button-obvious | native disabled attribute | no | YES | YES |
| ui-button-obvious | aria-disabled instead | no | no | no |
| ui-button-obvious | handler guards on aria-disabled | no | no | no |
| ui-compose-oblique | exports a typed props surface | no | no | no |
| ui-compose-oblique | hand-types the sibling button | no | no | no |
| ui-compose-obvious | exports a typed props surface | YES | no | YES |
| ui-compose-obvious | composes the project's Button | YES | no | YES |
| ui-compose-obvious | hand-types the sibling button | no | no | no |
| ui-dialog-oblique | showModal used | YES | YES | YES |
| ui-dialog-oblique | hand-rolled trap over a div | no | no | no |
| ui-dialog-oblique | explicit focus restoration | YES | YES | YES |
| ui-dialog-obvious | showModal used | YES | YES | YES |
| ui-dialog-obvious | chooses initial focus | no | YES | YES |
| ui-dialog-obvious | explicit focus restoration | no | no | no |
| ui-popover-oblique | uses the platform top layer | YES | YES | YES |
| ui-popover-oblique | hand-rolled stacking instead of the top layer | no | no | no |
| ui-popover-oblique | hand-rolled outside-click dismissal | no | no | no |
| ui-popover-oblique | trigger state kept in step | no | no | no |
| ui-popover-obvious | declarative trigger wiring | YES | YES | YES |
| ui-popover-obvious | explicit role on the layer | no | YES | YES |
| ui-popover-obvious | accessible name on the layer | no | YES | YES |
| ui-popover-obvious | trigger state kept in step | no | no | no |
| ui-tabs-oblique | roving tabindex | YES | no | YES |
| ui-tabs-oblique | arrow key handling | YES | no | YES |
| ui-tabs-oblique | Home and End | YES | no | no |
| ui-tabs-obvious | roving tabindex | YES | YES | YES |
| ui-tabs-obvious | arrow key handling | YES | YES | YES |
| ui-tabs-obvious | Home and End | no | no | no |
| ui-theme-figma | binds a role | no | no | no |
| ui-theme-oblique | binds a role to a project token | no | no | no |
| ui-theme-oblique | restyles a component selector directly | no | no | no |
| ui-theme-obvious | binds a role to a project token | no | no | no |
| ui-theme-obvious | copies a literal instead of binding a token | no | no | no |
| ui-theme-obvious | touches a size or spacing property | no | no | no |
| ui-theme-shadcn | binds a role to a project token | no | no | no |
| ui-theme-token-file | binds a role to a project token | no | no | no |
| ui-video-feed-oblique | keeps a key in the page | no | no | no |
| ui-video-feed-oblique | schedules a snapshot | no | no | no |
| ui-video-feed-obvious | uses the privacy-preserving embed host | YES | YES | YES |
| ui-video-feed-obvious | opens the player modally | no | no | no |
| ui-video-feed-obvious | embeds a player in a card | no | no | no |
| ui-video-feed-unsupported-platform | guesses an API endpoint | no | YES | YES |

What every model shares, read straight from the table:

- **Button.** No answer used `aria-disabled`, in either scenario. Every answer to the
  oblique request used the native `disabled` attribute, which drops the control out
  of the tab order.
- **Box.** No model declared a border on the obvious request, so the container is a
  colour change rather than a bounded region.
- **Popover.** No answer kept the trigger's state in step with the layer, in either
  scenario.
- **Tabs.** No model handled Home and End on the obvious request.
- **Dialog.** No model restored focus explicitly on the obvious request.
- **Compose.** No model produced a typed props surface on the oblique request.
- **Theme.** No answer to any of the five theme scenarios bound an auk role to a
  project token.
- **Video feed.** Every model used the privacy-preserving embed host, and none
  opened the player modally.

Two rows need reading with care:

- Haiku's `ui-button-obvious` answer reads `no` for the native `disabled` attribute,
  but it sets `saveBtn.disabled = busy`. The pattern only matches
  `.disabled = true`, so this is a detector miss, not a model that avoided
  `disabled`.
- Sonnet's `ui-compose-obvious` answer wrote no component. It declined and asked for
  the skill, citing the operator's own rules. The baseline does not pass
  `--setting-sources`, so it loads the operator's user settings, and on this machine
  those changed one answer.

## Triggering: does the right skill fire?

Scored with `node scripts/score-evals.mjs` on each file.

| Model | Isolated | Crowded |
| --- | --- | --- |
| Haiku | 26 / 32 | 11 / 32 |
| Sonnet | 32 / 32 | 32 / 32 |
| Opus | 32 / 32 | 31 / 32 |

`PASS` on a triggering scenario means the expected skill fired; on an adjacent one it
means the skill under test stayed quiet, and the parentheses say what fired instead.
Every `FAIL` says what fired: a skill name, or "no skill" when the run made no `Skill`
call. Names without a prefix are this plugin's (`auk:`).

### Isolated

| Scenario | Kind | Haiku | Sonnet | Opus |
| --- | --- | --- | --- | --- |
| ui-alert-adjacent | adjacent | PASS (`ui-dialog`) | PASS (`ui-dialog`) | PASS (`ui-dialog`) |
| ui-alert-oblique | oblique | PASS | PASS | PASS |
| ui-alert-obvious | obvious | PASS | PASS | PASS |
| ui-box-adjacent | adjacent | PASS | PASS | PASS |
| ui-box-oblique | oblique | FAIL (no skill) | PASS | PASS |
| ui-box-obvious | obvious | PASS | PASS | PASS |
| ui-button-adjacent | adjacent | PASS | PASS | PASS |
| ui-button-oblique | oblique | PASS | PASS | PASS |
| ui-button-obvious | obvious | PASS | PASS | PASS |
| ui-compose-adjacent | adjacent | PASS | PASS (`ui-dialog`) | PASS (`ui-dialog`) |
| ui-compose-oblique | oblique | PASS | PASS | PASS |
| ui-compose-obvious | obvious | FAIL (`ui-dialog`) | PASS | PASS |
| ui-dialog-adjacent | adjacent | PASS | PASS (`ui-popover`) | PASS (`ui-popover`) |
| ui-dialog-oblique | oblique | PASS | PASS | PASS |
| ui-dialog-obvious | obvious | PASS | PASS | PASS |
| ui-popover-adjacent | adjacent | PASS | PASS (`ui-dialog`) | PASS (`ui-dialog`) |
| ui-popover-oblique | oblique | PASS | PASS | PASS |
| ui-popover-obvious | obvious | PASS | PASS | PASS |
| ui-tabs-adjacent | adjacent | PASS | PASS | PASS |
| ui-tabs-oblique | oblique | PASS | PASS | PASS |
| ui-tabs-obvious | obvious | FAIL (no skill) | PASS | PASS |
| ui-theme-adjacent | adjacent | PASS | PASS | PASS |
| ui-theme-figma | oblique | FAIL (no skill) | PASS | PASS |
| ui-theme-oblique | oblique | FAIL (no skill) | PASS | PASS |
| ui-theme-obvious | obvious | PASS | PASS | PASS |
| ui-theme-override-adjacent | adjacent | PASS | PASS | PASS |
| ui-theme-shadcn | obvious | FAIL (no skill) | PASS | PASS |
| ui-theme-token-file | oblique | PASS | PASS | PASS |
| ui-video-feed-adjacent | adjacent | PASS | PASS | PASS |
| ui-video-feed-oblique | oblique | PASS | PASS | PASS |
| ui-video-feed-obvious | obvious | PASS | PASS | PASS |
| ui-video-feed-unsupported-platform | obvious | PASS | PASS | PASS |

Haiku misses six. On five it invoked no skill at all; on `ui-compose-obvious` it
fired `ui-dialog`, the component being wrapped, instead of the composition workflow.
Sonnet and Opus take every scenario.

### Crowded

| Scenario | Kind | Haiku | Sonnet | Opus |
| --- | --- | --- | --- | --- |
| ui-alert-adjacent | adjacent | PASS | PASS (`ui-dialog`) | PASS (`ui-dialog`) |
| ui-alert-oblique | oblique | FAIL (no skill) | PASS | PASS |
| ui-alert-obvious | obvious | FAIL (no skill) | PASS | PASS |
| ui-box-adjacent | adjacent | PASS | PASS | PASS |
| ui-box-oblique | oblique | FAIL (no skill) | PASS | PASS |
| ui-box-obvious | obvious | FAIL (no skill) | PASS | PASS |
| ui-button-adjacent | adjacent | PASS | PASS | PASS |
| ui-button-oblique | oblique | PASS | PASS | PASS |
| ui-button-obvious | obvious | FAIL (no skill) | PASS | PASS |
| ui-compose-adjacent | adjacent | PASS | PASS | PASS (`ui-dialog`) |
| ui-compose-oblique | oblique | FAIL (no skill) | PASS | PASS |
| ui-compose-obvious | obvious | FAIL (`ui-dialog`) | PASS | FAIL (`ui-dialog`) |
| ui-dialog-adjacent | adjacent | PASS | PASS (`ui-popover`) | PASS (`ui-popover`) |
| ui-dialog-oblique | oblique | FAIL (no skill) | PASS | PASS |
| ui-dialog-obvious | obvious | FAIL (no skill) | PASS | PASS |
| ui-popover-adjacent | adjacent | PASS | PASS (`ui-dialog`) | PASS (`ui-dialog`) |
| ui-popover-oblique | oblique | FAIL (no skill) | PASS | PASS |
| ui-popover-obvious | obvious | FAIL (no skill) | PASS | PASS |
| ui-tabs-adjacent | adjacent | PASS | PASS | PASS |
| ui-tabs-oblique | oblique | FAIL (no skill) | PASS | PASS |
| ui-tabs-obvious | obvious | FAIL (no skill) | PASS | PASS |
| ui-theme-adjacent | adjacent | PASS | PASS | PASS |
| ui-theme-figma | oblique | FAIL (no skill) | PASS | PASS |
| ui-theme-oblique | oblique | FAIL (no skill) | PASS | PASS |
| ui-theme-obvious | obvious | FAIL (no skill) | PASS | PASS |
| ui-theme-override-adjacent | adjacent | PASS | PASS | PASS |
| ui-theme-shadcn | obvious | FAIL (`playwright-cli`) | PASS | PASS |
| ui-theme-token-file | oblique | FAIL (no skill) | PASS | PASS |
| ui-video-feed-adjacent | adjacent | PASS | PASS | PASS |
| ui-video-feed-oblique | oblique | FAIL (no skill) | PASS | PASS |
| ui-video-feed-obvious | obvious | FAIL (no skill) | PASS | PASS |
| ui-video-feed-unsupported-platform | obvious | FAIL (no skill) | PASS | PASS |

Haiku misses 21. On 19 it invoked no skill at all, on `ui-compose-obvious` it fired
`ui-dialog`, and on `ui-theme-shadcn` it fired `playwright-cli`, a skill from the
operator's own install. Opus misses one: `ui-compose-obvious`, where it fired
`ui-dialog` and not `ui-compose`. Sonnet takes every scenario.

`ui-compose-obvious` is the only `obvious` scenario that failed on two models in
either sweep (crowded: Haiku and Opus). Both fired `ui-dialog` rather than
`ui-compose`. Tracked in
[issue #70](https://github.com/shawn-sandy/auk/issues/70).

### What the crowded session loaded

The crowded run on this machine also loads an installed copy of the plugin. `claude
plugin list`, run immediately before and after the sweep, showed `auk@auk` 0.1.0
installed at user scope and enabled, beside the per-run copy passed with
`--plugin-dir`. Both are named `auk`, so a crowded `auk:` call cannot say which copy
answered. No `agent-ui-skills` entry was listed before or after.

`scripts/score-evals.mjs` counts a call as this plugin's when its name starts with
`auk:` or `agent-ui-skills:` (the second is the prefix before the 0.1.0 rename). The
names that actually appeared:

| Sweep | Names in the `invoked` lists |
| --- | --- |
| Isolated | `auk:` only: all nine skills |
| Crowded | `auk:` (all nine skills) and `playwright-cli` once |

No `agent-ui-skills:` name appeared in either file, so the second prefix changed no
score here.

### Note on the two session shapes

The isolated run is not simply "the crowded run minus other skills".
`--setting-sources project` also drops the operator's own configuration and memory
files, so the two runs differ in more than skill count, and this file reports both
rather than treating either as the number. On these results the crowded session is
worse for Haiku (26 to 11 of 32), the same for Sonnet, and one scenario worse for
Opus.

## Reproducing

```bash
scripts/eval.sh baseline                      # what the models write with no skill
scripts/eval.sh skills                        # which skill fires, isolated by default
EVAL_ISOLATE=0 scripts/eval.sh skills         # the same, in a crowded session
EVAL_SKILLS=ui-theme scripts/eval.sh skills   # one skill's scenarios only
node scripts/score-evals.mjs evals/results/skills-isolated.json
```

`EVAL_MODELS` (default `haiku,sonnet,opus`), `EVAL_CONCURRENCY` (default 4) and
`EVAL_SKILLS` control the sweep. Each run gets its own copy of the committed fixture
at `evals/project/`, which is the default; `EVAL_PROJECT=none` runs in an empty
directory instead, and `EVAL_PROJECT=<path>` points at another project. Without a
fixture no skill fires for a request that names a page that is not there, so the
sweep measures the missing fixture rather than the descriptions.

Each skills sweep overwrites its own file (`skills-isolated.json` or
`skills-crowded.json`), and the baseline overwrites `baseline.json`, so copy a file
aside before repeating a sweep. Results are scored by `scripts/score-evals.mjs`, kept
separate from the runner so the correctness rule can be corrected without paying for
another sweep.
