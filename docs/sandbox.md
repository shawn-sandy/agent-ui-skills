# Cross-framework sandbox

The sandbox checks that the six component skills (`ui-box`, `ui-button`, `ui-alert`,
`ui-dialog`, `ui-tabs`, `ui-popover`) are framework-agnostic. An agent with only the auk
skills builds one page per skill in each target stack. It starts from the same plain
prompt every time: the skill's `obvious` eval scenario. One Playwright suite then runs
unchanged against every stack's served build.

Nothing under `sandbox/` is committed. Only the harness is committed:

| File | Role |
| --- | --- |
| `.gitignore` | `/sandbox/` - every page, build and `node_modules` there stays local |
| `playwright.sandbox.config.ts` | one project per stack, each with its own server, plus a `demo` project |
| `tests/sandbox/*.spec.ts` | contract-level checks, keyed on the auk DOM contract |
| `tests/sandbox/demo.pages.json` | points the `demo` project at the repo's own `references/demo.html` files |
| `scripts/sandbox.sh` | installs, builds and tests the stacks, then checks `git status` |

## What it proves

- **The skills build outside plain HTML.** A React app and an Astro site get their
  components through `ui-compose`: typed props from the contract table, a router where
  a structural prop splits a component, and composed sibling buttons. Their markup
  meets the same contract as the hand-copied HTML page.
- **The contract can be tested without demo ids.** The e2e suite in `tests/e2e` reads
  each demo's own ids. The sandbox checks read only `auk-*` classes, `data-*`
  attributes, roles, ARIA state, keyboard behaviour and focus. Each page lists the few
  hooks it needs in `pages.json` (which button fails the save, which counter records a
  submit).
- **Failures can be sorted.** The `demo` project runs every check against the repo's
  own demos from disk. A check that passes on the demo and fails on a built page is a
  skill defect: following the skill produced a page that breaks the contract. A check
  that fails on the demo too is a broken check.

What the checks cover, per skill:

| Skill | Checks |
| --- | --- |
| `ui-box` | `auk-box` renders as a block with `border-box`, a declared solid border, both colours and even padding on all four sides; `invert` swaps both colours; text at 200% grows the box instead of clipping; axe |
| `ui-button` | every button has a `type` and none uses native `disabled`; icon-only buttons have a name; an `aria-disabled` button stays focusable and in the Tab order, and Enter, Space, click and Enter in a field neither activate nor submit; targets are at least 24px; axe |
| `ui-alert` | `role` and `aria-live` match the variant, and `aria-atomic="true"`; the live region is empty in the document before the message, and the same element fills; focus stays put; severity word and hidden icon; axe with a message showing |
| `ui-dialog` | native `<dialog class="auk-dialog">` named by its own heading, with no hand-written `role` or `aria-modal`; `data-dialog-open` opens it modally from the keyboard and focus moves in with a visible ring; initial focus is not on the header close control; Escape and `data-dialog-close` close it, and focus returns to the opener; Tab stays inside; a drag from the content released on the backdrop does not close it, but a backdrop click does; axe closed and open |
| `ui-tabs` | `tablist`, `tab` and `tabpanel` roles; ids paired through `aria-controls` and `aria-labelledby`; exactly one `aria-selected="true"` with `tabindex="0"`; unselected panels `hidden`; arrow keys wrap; Home and End; `dir="rtl"` swaps the arrows; one Tab stop for the row; axe |
| `ui-popover` | `role="group"` named by its own heading; trigger `aria-expanded` matches the real open state; a popover with an initial-focus target takes focus from the keyboard with a visible ring; Escape closes an `auto` popover and returns focus to the trigger; no `::backdrop` scrim, nothing `:modal`, and a control behind stays clickable; axe closed and open |

The axe scans cover the whole page with the WCAG 2.0, 2.1 and 2.2 A and AA tags.

## Layout

```
sandbox/
  html/    plain static pages, served by python3 -m http.server     (port 4401)
  react/   Vite + React + TypeScript, built, served by vite preview (port 4402)
  astro/   Astro static site, built, served by astro preview        (port 4403)
```

Each stack folder holds:

- its own `package.json`, with a `build` script, and its own `node_modules`. Nothing
  is installed at the repo root.
- a `pages.json` manifest that maps each skill to the page's URL path and lists the
  hooks that page chose:

```json
{
  "stack": "react",
  "pages": {
    "ui-box": { "path": "/box/" },
    "ui-button": { "path": "/button/", "arm": "#save", "unavailable": "#save", "field": "#display-name", "count": "#save-count" },
    "ui-alert": { "path": "/alert/", "trigger": "#save" },
    "ui-dialog": { "path": "/dialog/" },
    "ui-tabs": { "path": "/tabs/" },
    "ui-popover": { "path": "/popover/", "behind": "#sort-name", "focusOnOpen": true }
  }
}
```

Hooks: `arm` puts `unavailable` into `aria-disabled` (for example by starting a
save), `field` is a text field in the same form and `count` is an element whose
text counts activations that got through. `trigger` makes an alert message arrive.
`behind` is a control behind the popover that must stay usable. `focusOnOpen` means
the author marked one popover descendant for initial focus. A skill missing from the
manifest is skipped for that stack.

## Rebuilding the pages with an agent

The pages are agent output, so they are rebuilt, not regenerated. Start a fresh
session with the auk plugin installed, open this repository, and give it:

```text
Build the auk cross-framework sandbox described in docs/sandbox.md. Use only the
installed auk skills (ui-box, ui-button, ui-alert, ui-dialog, ui-tabs, ui-popover, and
ui-compose for component output). Do not copy any demo.html.

For each of those six skills, read evals/<skill>.json and take its "obvious" scenario
prompt as the request. Build that page three times:
  - sandbox/html/<slug>/index.html - a plain static page, following the skill's Build it.
  - sandbox/react/ - a Vite + React + TypeScript app with one page per skill at
    /<slug>/. Components go in src/components and follow ui-compose.
  - sandbox/astro/ - an Astro site with one page per skill at /<slug>/. Components are
    .astro files and follow ui-compose.
<slug> is the skill name without "ui-". Install each stack's dependencies inside its
own folder and give it a package.json "build" script (html may use a build step that
only copies the Styles and Behaviour blocks in). Write sandbox/<stack>/pages.json in
the shape docs/sandbox.md shows, naming the hooks each page chose. Then run
`bash scripts/sandbox.sh all` and report the skill x stack results.
```

The pages measured below were built this way, in one session, from the skills at
auk 0.1.0 (`main` 14b7068).

## Running it

```sh
bash scripts/sandbox.sh install       # each stack's own npm install
bash scripts/sandbox.sh build         # each stack's npm run build
npx playwright test -c playwright.sandbox.config.ts
bash scripts/sandbox.sh clean         # git status shows nothing from sandbox/
bash scripts/sandbox.sh all           # all four in order
```

- `SANDBOX_STACKS=html,astro` limits the stack projects and their servers. The `demo`
  project always runs, because it needs no server.
- `PW_CHANNEL=chrome` drives an installed Google Chrome. By default the run uses
  Playwright's bundled Chromium, as CI does.
- Servers that are already running on 4401-4403 are reused. The Astro command passes
  `--ignore-lock`. Without it, Astro 7 detects an agent session and moves
  `astro preview` into the background, and Playwright reads that as the server
  exiting early.

The root `playwright.config.ts` (`testDir: ./tests/e2e`) never picks up
`tests/sandbox`, and `vitest.config.ts` excludes `tests/sandbox/**`. `npm run check`
is unchanged, and the sandbox is not one of its gates.

## Adding a stack

1. Create `sandbox/<stack>/` (Vue and Svelte both work this way). Give it a
   `package.json` with a `build` script that writes static output, and a
   `pages.json` in the shape above.
2. Have the agent build the six pages in it using the prompt above, with the stack's
   own component format (`.vue`, `.svelte`) following `ui-compose`.
3. Add an entry to `STACKS` in `playwright.sandbox.config.ts`, with a free port and the
   command that serves the built output in the foreground, for example
   `npm --prefix sandbox/vue run preview -- --host 127.0.0.1 --port 4404 --strictPort`.
   The server must serve `/box/`, because that is its readiness URL.
4. Add the stack to the default `STACKS` list in `scripts/sandbox.sh`. Run it, then add
   a column to the result table below.

The specs need no change. A new stack that fails a check the `demo` project passes has
found a skill defect.

## Results

Measured on 2026-12-19 against auk 0.1.0 (`main` 14b7068): Google Chrome for Testing
158.0.8127.107 (`PW_CHANNEL=chrome`), Playwright 1.66.1, axe-core 4.14.1.
React stack: React 19.3.1, Vite 8.4.4, @vitejs/plugin-react 6.3.1, TypeScript 7.1.2.
Astro stack: Astro 7.5.2. HTML stack: Python 3.13 `http.server`.
Checks passed / run. 130 passed and 2 failed in total, the same on two consecutive
runs.

| Skill | demo (repo) | HTML | React | Astro |
| --- | --- | --- | --- | --- |
| `ui-box` | 4/4 | 4/4 | 4/4 | 4/4 |
| `ui-button` | 6/6 | 6/6 | 6/6 | 6/6 |
| `ui-alert` | 4/4 | 4/4 | 4/4 | 4/4 |
| `ui-dialog` | 8/8 | 8/8 | **7/8** | 8/8 |
| `ui-tabs` | 5/5 | 5/5 | 5/5 | 5/5 |
| `ui-popover` | 6/6 | 6/6 | **5/6** | 6/6 |

## Open items

Both failures pass on the repo demo and fail on the built React page, so both are skill
defects. Per the Phase 2 brief, `skills/` is not changed here. Each fix goes in its own
PR with a test.

1. **`ui-dialog`, React: initial focus lands on the header close control.** Check:
   "dialog: initial focus lands on the safe choice, not the header close control".
   Observed: focus lands on `button.auk-dialog-close`, and the built page has 0
   `[autofocus]` elements. The page follows the guidance: `ui-compose` says to compose a
   footer button "carrying `data-dialog-close` and the native `autofocus`", and the
   skill's own `references/react-demo.tsx` writes this as React's `autoFocus` prop. A
   client-rendered React app does not write that prop to the DOM as the `autofocus`
   attribute; React calls `focus()` on mount instead, and the dialog is closed at mount,
   so the call does nothing. `showModal()` then finds no `[autofocus]` and focuses the
   first focusable descendant, the close button. That is the `baselineFailure` the
   `ui-dialog-obvious` eval describes.
2. **`ui-popover`, React: the initial-focus target never takes focus.** Check:
   "popover: a popover with an initial-focus target takes focus when opened from the
   keyboard". Observed: focus stays on the trigger (`#columns-trigger`), and the built
   page has 0 `[autofocus]` elements. Same cause: the page uses `autoFocus` on the first
   column checkbox, which is what `references/react-demo.tsx` does, and its comment there
   ("autoFocus is the native attribute") is wrong for client-rendered React.

The likely fix for both, not yet measured: have `ui-compose` (and the two React
projections) say that a framework which turns `autofocus` into a scripted `focus()`
call must still write the native attribute to the DOM, for example
`setAttribute('autofocus', '')` from a ref. The fix PR should add a test that measures
it. Astro and plain HTML write the attribute as-is and pass.
