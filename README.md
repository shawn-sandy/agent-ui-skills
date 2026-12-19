# Auk

![Agent UI Skills. Six hairline component specimens on a dot grid: box, button with a blue focus ring, alert, dialog over an inert page, tabs, and a popover rising above its cell. Six components, one skills tree, nothing installed.](docs/hero.png)

Vendor-neutral UI component skills for AI coding agents. The repository, plugin and
marketplace are named `auk`; until 0.1.0 all three were `agent-ui-skills`, and GitHub
redirects the old repository address.

Each component skill describes one UI component and ships a complete reference: semantic HTML
with a real accessibility contract, plain CSS driven by custom properties, and
dependency-free JavaScript. An agent reads the reference and builds the component
into your project, in your stack.

There is nothing to install into your app. The canonical references require no
framework, no design system, no package and no vendor. Each component in Agent UI
Skills also ships a required React projection demo that shows how to wrap the
same DOM contract in typed props when a consuming app already uses React. That
demo is reference material, not production code.

## Status

Version 0.1.0. Nine skills ship: six components - **box**, **button**, **alert**,
**dialog**, **tabs** and **popover** - and three workflows: **theme**, which binds a
project's existing colours, radius and type to the components' custom properties;
**compose**, which shapes how a component is emitted into a project built from
components; and **video feed**, which builds a latest-videos section from a video
platform into the project's own stack, with YouTube as its first platform reference. The components were chosen to stress different parts of the format
rather than to be a useful catalog - a purely presentational primitive, no
JavaScript, a live region, heavy focus management, keyboard navigation, and a
non-modal layer in the browser's top layer. Their skill names are prefixed for
discovery: `ui-box`, `ui-button`, `ui-alert`, `ui-dialog`, `ui-tabs`, `ui-popover`,
`ui-theme`, `ui-compose` and `ui-video-feed`.

`ui-compose` is the skill that shapes output for a component-based project: props
typed from the contract table, a split only where a prop changes which parts render,
sibling auk components composed rather than re-typed, and a component that renders
alone. Every component skill's Build it points at it, so the set is meant to ship
together: a selective install of one component skill still carries the four rules on
that line, but the mapping itself lives in `ui-compose`.

Both vendors load the tree and use it: see [docs/vendor-support.md](docs/vendor-support.md)
for what actually happened, including what did not work.

Supported versions: tested on 2026-12-19 against `auk` 0.1.0 and all nine skills,
with Claude Code 2.1.353 on `claude-sonnet-5-5`, where all nine fired, and with
`codex-cli 0.145.0` on `gpt-5.6-luna`, where six of nine used their auk skill with an
overlapping plugin installed, and with it switched off, three of the other three did.
From 1.0.0 the public
surface follows the [stability contract](docs/component-spec.md#10-stability-contract);
0.x may still change it, and [CHANGELOG.md](CHANGELOG.md) records each release.

## Fits your design system

Every brand-bearing value chains to one of 23 semantic roles, so a brand is at most
23 lines. Copy `skills/ui-theme/references/auk-roles.css` in, then bind the roles:

```css
:root {
  --auk-role-primary: var(--color-action-primary);
  --auk-role-on-primary: var(--color-action-on-primary);
  --auk-role-text: var(--color-text-default);
  --auk-role-surface: var(--color-surface-default);
  --auk-role-border: var(--color-border-default);
  --auk-role-radius: var(--radius-md);
  --auk-role-font: var(--font-sans);
}
```

Every unbound role keeps its shipped default. The same roles ship as
`skills/ui-theme/references/auk.tokens.json`, a DTCG 2025.10 token file for a token
build or, vendor-specific, a Figma or Penpot import. Procedure: [docs/theming.md](docs/theming.md).

## Install

The repository is both a plugin and its own marketplace. Once installed, see
[docs/usage.md](docs/usage.md) for how to ask for components and what each skill does.

**Skills CLI**

```
npx skills add shawn-sandy/auk
```

One command installs the nine skills into Claude Code, Codex, Cursor, Copilot and the
other agents the CLI supports.

**Claude Code**

```
/plugin marketplace add shawn-sandy/auk
/plugin install auk@auk
```

Skills load as `auk:ui-button`, `auk:ui-theme` and so on. Before 0.1.0 the plugin was
named `agent-ui-skills` at version 0.4.0. If you installed it under that name, remove the
old plugin and marketplace, then run the two commands above:

```
/plugin uninstall agent-ui-skills@agent-ui-skills
/plugin marketplace remove agent-ui-skills
```

**ChatGPT / Codex**

Install from the plugin directory, or add this repository to a workspace marketplace.

**Any other agent**

Skills follow the [Agent Skills open standard](https://agentskills.io/specification).
Copy any folder from `skills/` into your agent's skills directory, keeping its
`ui-` prefix.

## Layout

```
agent-ui-skills/
├── .claude-plugin/
│   ├── plugin.json         # Claude Code plugin manifest
│   └── marketplace.json    # Claude Code marketplace, source "./"
├── .codex-plugin/
│   └── plugin.json         # ChatGPT / Codex plugin manifest
├── skills/                 # one directory per skill
│   └── ui-<component>/
│       ├── SKILL.md        # what it is, when to use it, how to build it
│       └── references/
│           ├── ui-<component>.md   # contract, HTML, CSS, JS, accessibility
│           ├── demo.html        # standalone, opens from disk
│           └── react-demo.tsx   # required typed React projection reference
├── evals/                  # skill-triggering scenarios, at least three per skill
├── tests/                  # frontmatter, manifests, and browser suites
├── scripts/
│   ├── check.sh            # the single local gate
│   └── build-demos.mjs     # rewrites each demo's component code from its reference
└── docs/                   # specification, evaluations, vendor results
```

One `skills/` tree serves every vendor. The manifests are thin and additive; there
is no build step and no duplicated content.

The `ui-` prefix belongs to the skill identity only. Component DOM contracts stay
unprefixed: the button skill still ships `auk-button`, `--auk-button-*`,
`initButton` and `AukButtonProps`.

## Verifying it

```
npm install && npx playwright install chromium
bash scripts/check.sh
```

Six gates run in order: the unit, objective and integration suites; a portability
lint over `skills/`; a check that no file under `skills/` loads an external
resource; a check that every demo still matches its reference;
`claude plugin validate .`; and the browser suite, which drives every demo
with the keyboard and scans it with axe-core.

`bash scripts/check.sh --prove` additionally runs a deliberately broken fixture
through the gate to show it can fail.

Every demo also opens directly from disk with no server, no build step and no
stylesheet beyond the reference's own CSS:

```
open skills/ui-dialog/references/demo.html
```

A demo inlines its component's CSS and JavaScript so it stays self-contained, which
means that code exists twice. The second copy is generated, not hand-kept:

```
node scripts/build-demos.mjs           # rewrite every demo from its reference
node scripts/build-demos.mjs --check   # report stale demos, write nothing
```

Edit the reference and re-run it. `scripts/check.sh` runs `--check` as a gate, so a
demo that drifts from its reference fails the build.

## Documentation

- [docs/usage.md](docs/usage.md) - how to use the skills in a project: asking for a
  component, what each skill is for, and the common workflows.
- [docs/development.md](docs/development.md) - the tools and versions needed to work on
  auk, and how to release.
- [docs/sandbox.md](docs/sandbox.md) - setting up and running the cross-framework
  sandbox that checks the skills in plain HTML, React and Astro.
- [docs/component-spec.md](docs/component-spec.md) - the authoring contract for
  `SKILL.md` and the reference.
- [docs/evaluations.md](docs/evaluations.md) - whether a realistic request actually
  reaches the right skill, measured across three models.
- [docs/vendor-support.md](docs/vendor-support.md) - what each vendor did with the
  tree, including the failures.
- [docs/theming.md](docs/theming.md) - the four doors into a component's styling, and
  the layer order a project declares so its own reset does not undo one.
- [docs/properties.md](docs/properties.md) - every `--auk-*` property with its
  fallback and kind, generated from the references.

## Principles

- **Semantic HTML first.** Correct elements and ARIA, no opinion imposed on class names.
- **Plain CSS.** Custom properties with fallbacks, so a component works standalone
  and themes cleanly when a design system is present.
- **Vanilla JavaScript.** No dependencies. Port it to your framework if you want to.
- **Accessibility is not optional.** Every reference states the WCAG criteria it
  satisfies, including keyboard handling and focus management.

## Contributing

Contributions are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) has the full guide; the
short version:

1. Read [CLAUDE.md](CLAUDE.md) for the commands and the rules every file under
   `skills/` must follow, and [docs/component-spec.md](docs/component-spec.md) for
   the authoring contract. Its stability section says what counts as a breaking
   change.
2. Install the tools in [docs/development.md](docs/development.md), then set up and
   run the gate:

   ```
   npm install && npx playwright install chromium
   bash scripts/check.sh
   ```

3. Change a component's code in its reference, then regenerate the demo with
   `node scripts/build-demos.mjs`. Never hand-edit the generated component regions of
   a demo; the page around them (its markup, styling and wiring) is hand-written and
   yours to edit.
4. A new component needs its skill folder, a browser test in `tests/e2e/` for every
   WCAG criterion it claims, and at least three trigger scenarios in `evals/`.
   `/new-component` walks the whole running order in Claude Code.
5. Open one pull request per change, with a conventional commit title such as
   `fix(ui-tabs): ...`. `main` is protected, so the `check` status must pass before
   it merges. Add a [CHANGELOG.md](CHANGELOG.md) line when users will notice the
   change.

Report security issues privately, as [SECURITY.md](SECURITY.md) describes, not in a
public issue.

## License

MIT
