# Contributing

Thanks for helping. Set up the tools listed in
[docs/development.md](docs/development.md), then, before you change anything, read:

- [CLAUDE.md](CLAUDE.md) - commands, the portability and writing rules for `skills/`,
  and what is generated rather than hand-edited.
- [docs/component-spec.md](docs/component-spec.md) - the authoring contract for every
  skill. It wins over every other document, and section 10 says what counts as a
  breaking change.

Components build with each other. A skill whose markup contains another auk component,
such as a dialog's buttons, names that component's skill and reuses it when the
project has it. Without it, the build writes plain HTML and says so, and it flags any
existing component it left out. "Components inside a component" in the contract has
the details.

## The gate

```
npm install && npx playwright install chromium
bash scripts/check.sh           # the six gates
bash scripts/check.sh --prove   # what CI runs: also proves gates 1-4 can fail
```

Gate 5 needs the `claude` CLI on your PATH. A change is ready when the gate exits zero.

## Pull requests

- One pull request per change. Keep unrelated fixes apart.
- `main` is protected: every change lands through a pull request, and the `check`
  status must be green before it merges.
- Use [conventional commits](https://www.conventionalcommits.org/) for commit
  messages and pull request titles, for example `fix(ui-tabs): ...`,
  `feat: add ui-<component> skill` or `docs: ...`.
- Add a line to the matching section of [CHANGELOG.md](CHANGELOG.md) when the change
  is visible to people who use the skills.
