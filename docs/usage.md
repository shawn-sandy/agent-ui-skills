# Using the auk skills

This guide is for people building a site or app with the skills. To work on the skills
themselves, see [development.md](development.md) and
[CONTRIBUTING.md](../CONTRIBUTING.md).

An auk skill does not install anything into your project. When you ask your coding
agent for a component, the matching skill tells it how to build that component into
your own code: semantic HTML, plain CSS custom properties and dependency-free
JavaScript, adapted to your stack. The result is ordinary code that you own, review and
edit.

## Install

Pick the path that matches your agent. The README's [Install](../README.md#install)
section has the full detail.

| Agent | Command |
| --- | --- |
| Claude Code, Codex, Cursor, Copilot and others the Skills CLI supports | `npx skills add shawn-sandy/auk` |
| Claude Code, as a plugin | `/plugin marketplace add shawn-sandy/auk`, then `/plugin install auk@auk` |
| ChatGPT / Codex | install from the plugin directory, or add the repository to a workspace marketplace |
| Any other agent | copy the folders under `skills/` into its skills directory, keeping the `ui-` prefix |

If you installed the plugin before 0.1.0, when it was called `agent-ui-skills`, remove
the old plugin and marketplace first, as the README describes.

## Asking for a component

You do not need to name a skill. Ask for the component in plain words, and say which
file or page it belongs in. The agent picks the skill whose description matches.

```text
Add a confirm dialog to src/pages/account.html before the account is deleted.
```

Naming the target matters. An agent that is not told where the work goes tends to ask
instead of acting, and no skill fires until it acts.

To call a skill directly in Claude Code, use its name: `/auk:ui-dialog`.

## The skills

| Skill | Use it for | Example request |
| --- | --- | --- |
| `ui-button` | a control that runs an action on the page, including a submit button and one that is unavailable but still keyboard-reachable | "Make the Save button in settings.html unavailable until the form changes." |
| `ui-alert` | a live region that announces a message added after load: an error banner, a toast, a status line | "Show a success message in profile.html after the form saves." |
| `ui-dialog` | a modal that blocks the page: a confirmation step, focus trapped inside, Escape and focus return | "Ask for confirmation in account.html before deleting the account." |
| `ui-popover` | a non-modal layer: a filter panel, settings flyout or dropdown that closes on Escape or an outside click | "Add a Filters popover to the toolbar in results.html." |
| `ui-tabs` | a row of tabs that shows one panel at a time, driven by the arrow keys | "Split the settings page into Profile, Billing and Notifications tabs." |
| `ui-box` | a padded, bordered container with paired text and background: a card, panel or tile | "Put each plan on pricing.html in its own card." |
| `ui-theme` | binding your design system's colours, radius and type to every auk component at once | "Make the auk components use our brand tokens in tokens.css." |
| `ui-compose` | shaping auk components for a component framework: typed props, composed siblings | used automatically alongside a component skill when your project is built from components |
| `ui-video-feed` | a latest-videos section from a playlist, channel or account, played in a modal | "Add a latest videos section to the homepage from our YouTube playlist." |

`ui-theme`, `ui-compose` and `ui-video-feed` are workflow skills: they guide decisions
and build to your project rather than shipping one fixed component.

## Common workflows

### A plain HTML site

Ask for the component and name the page. The agent writes the markup, the component's
CSS inside the `auk` cascade layer, and, for the dialog, popover and tabs, a small
`init*` script that you call once on page load.

### A component framework (React, Astro, Vue and others)

Ask the same way. `ui-compose` shapes the output into a component with typed props,
reuses your other auk components (a dialog's buttons are your button component), and
keeps the behaviour in the shared `init*` module. The cross-framework sandbox
([sandbox.md](sandbox.md)) checks that the same skills pass the same accessibility and
behaviour checks in plain HTML, React and Astro.

### Matching your brand

Build at least one auk component first, then run `ui-theme`: with no auk component in
the project it stops and writes nothing. It binds your design tokens
(or Figma variables) to 23 semantic roles, so every component picks up your colours,
radius and font without editing each one. See [theming.md](theming.md) for the four
ways to restyle a component and [properties.md](properties.md) for every `--auk-*`
property.

### A video feed

`ui-video-feed` asks how the list is fetched (at build time, or live with a cache) and
where an API key lives. Keys stay on the server or in a CI secret, never in page code.
YouTube is the first platform reference; other platforms follow the same template.

## What you can change

Everything the skill writes is yours. Restyle it through the `--auk-*` custom
properties or your own CSS, rename files, and wrap components however your project
likes. Keep the accessibility contract each reference states, such as the roles, the
keyboard behaviour and the focus handling. Those are what the skill exists to get
right.

## Versions and updates

Auk follows semver from 1.0.0. The
[stability contract](component-spec.md#10-stability-contract) lists what will not change
within a major version, such as class names, attributes, `init*` functions and custom
properties. [CHANGELOG.md](../CHANGELOG.md) records each release, including any changed
default. Because the skills write code into your project, updating the skills does not
change code that was already generated. Ask the agent to rebuild a component when you
want a fix.
