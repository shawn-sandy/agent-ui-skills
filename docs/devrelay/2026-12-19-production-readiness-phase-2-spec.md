# Build spec: production readiness, Phase 2

Spec for the approved brief
[2026-12-19-production-readiness-phase-2-brief.md](2026-12-19-production-readiness-phase-2-brief.md).
Base: `main` 1c8d83a, auk 0.1.0. Status: approved by Shawn on 2026-12-19.

## Locked decisions (Shawn, 2026-12-19)

- Part 1 (eval tooling) is merged as #61 and is not redone.
- Part 4's harness is merged as #62. Its results table predates #65, so the sandbox
  pages are rebuilt from the current skills and the table is re-measured.
- The full sweep runs: 66 baseline, 96 isolated and 96 crowded calls (258).
- Vendor and install-path checks may change this machine, and put back what they add.
  The auk plugin already installed in Claude Code stays.
- One PR per part. Nothing is merged without Shawn's say-so.

## Strategy

Three parts in parallel, each in its own git worktree off `main`. They meet only
through this spec.

## Parts

| Part | Branch | Writes | Runs |
| --- | --- | --- | --- |
| A. Evals | `docs/phase-2-evaluations` | `docs/evaluations.md`, this spec file | `scripts/eval.sh baseline`, `scripts/eval.sh skills`, `EVAL_ISOLATE=0 scripts/eval.sh skills`, then `node scripts/score-evals.mjs <file>` on each skills result |
| B. Vendors | `docs/phase-2-vendor-support` | `docs/vendor-support.md`, the README supported-versions paragraph (README.md lines 44-48) | The checks below |
| C. Sandbox | `docs/phase-2-sandbox-results` | The Results and Resolved defects sections of `docs/sandbox.md` | The agent prompt in `docs/sandbox.md`, then `bash scripts/sandbox.sh all` |

### A. Evals

- `docs/evaluations.md` is rewritten against auk 0.1.0 and dated with the run date.
  The 0.2.0 and 0.4.0 tables are replaced, not kept beside the new ones.
- It shows baseline signals, isolated and crowded pass counts per model, and a
  per-scenario table for all nine skills.
- The crowded run on this machine also loads an installed copy of the plugin. The doc
  says so, and says which prefixes the scorer counted.
- Any skill whose `obvious` scenario fails on two or more models gets a GitHub issue,
  linked from the doc.
- Copy `evals/results/*.json` aside between sweeps: each skills run overwrites its
  own file, and the isolated and crowded files have different names, so only a
  repeated sweep loses data.

### B. Vendors

Per skill, for all nine, on Claude Code and on Codex:

- the skill registers and is listed under the `auk` name;
- a headless run of its `obvious` scenario invokes it (Claude Code: the `Skill` call in
  the stream; Codex: `codex exec` output carries the skill's contract).

Once per vendor: `claude plugin validate .` with and without `--strict`, recorded
exactly as it exits (the `--strict` row is known stale).

Install paths, each with the skill count it produced and the CLI version:

1. `npx skills add shawn-sandy/auk` in a scratch project.
2. `/plugin marketplace add shawn-sandy/auk` then `/plugin install auk@auk`.
3. The Codex plugin path.

Record tool versions (`claude --version`, `codex --version`, the model each used). A
check that cannot be run is recorded as not run, with the reason. Record what was
changed on the machine and confirm it was put back.

### C. Sandbox

- A fresh agent session builds the 18 pages with the prompt in `docs/sandbox.md`,
  from the skills at `main` 1c8d83a, without reading any `demo.html`.
- The table records passed/run per skill for demo, HTML, React and Astro, with the
  toolchain versions the run printed.
- A check that fails on a built page and passes on the demo is a skill defect: it
  gets its own fix PR with a test, on its own branch.

## Data rule

A number, version or PASS/FAIL goes into a doc only if a command in this build
printed it. Nothing is carried over from the old docs or estimated.

## Privacy

No home-directory paths, account names, email addresses or raw transcripts in any
doc. `evals/results/` and `sandbox/` stay untracked. Check: `git status --porcelain`
shows only the files in the Writes column, and
`grep -n -E "/Users/|@gmail" <changed docs>` prints nothing.

## Shared files

`README.md` belongs to part B. Parts A and C do not edit it. No part edits anything
under `skills/`, `scripts/` or `tests/`; a defect goes back to the coordinator.

## Checks

| Check | Pass condition | Scope |
| --- | --- | --- |
| `bash scripts/check.sh --prove` | exits 0, output observed | per part |
| Traceability | every count in a doc matches a stored result file or captured command output | per part |
| Privacy grep | prints nothing | per part |
| `bash scripts/sandbox.sh clean` | "git status is clean of sandbox/ output" | part C |
| Reference prose wrap | changed docs wrap at 88 columns outside tables and fences | per part |

## Conventions

From `CLAUDE.md`: no emojis, 88-column prose, no estimated numbers, no lint or
format tooling added, generated files untouched. From the user's global rules:
`gh pr create` with a body file, no `rm`, no `curl`, no merge without approval.

## Open questions

None.

## Follow-ups

- Cursor is installed (3.17.8) but the brief names only Claude Code and Codex vendor
  checks. Cursor is covered only as a target of `npx skills add`.
- The project overview artifact is refreshed after the PRs merge, not in this build.
