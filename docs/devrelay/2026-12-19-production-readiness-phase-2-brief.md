# Implementation brief: production readiness, Phase 2 (fresh evidence)

Status: approved 2026-12-19, including the sandbox build across HTML, React and Astro. Source: the production readiness plan
(https://claude.ai/artifact/H4fGi9E2osi1UBphm1rDAV), Phase 2, planned Jan 11–22, 2027, for
the 1.0.0 release on Feb 8, 2027. Builds on Phase 1 (merged: #56, #57, #58).

**Goal:** Replace the evidence recorded against agent-ui-skills 0.2.0 with fresh
results for all nine auk 0.1.0 skills, so the README's support claims and the 1.0
release rest on measured runs.

**Scope:**

1. **Trigger evals.** Run the baseline, isolated and crowded sweeps
   (`scripts/eval.sh baseline|skills`) for all nine skills on Haiku, Sonnet and Opus,
   and rewrite `docs/evaluations.md` against auk 0.1.0. Fix the eval tooling so it
   covers `ui-compose` and `ui-video-feed` (the usage text lists seven skills).
2. **Vendor runs.** Run the Claude Code and Codex checks in `docs/vendor-support.md`
   for the five skills never vendor-tested (box, popover, theme, compose, video-feed),
   re-check the original four under the auk name, and correct the stale "`--strict`
   passes" row.
3. **Install paths.** Confirm `npx skills add shawn-sandy/auk`,
   `/plugin marketplace add shawn-sandy/auk` + `/plugin install auk@auk`, and the
   Codex plugin path each install all nine skills, recording the CLI versions used.
4. **README.** Update the supported-versions line to what the new runs show, and only
   that.
5. **Sandbox build across frameworks.** A git-ignored `sandbox/` folder proves the
   skills are framework-agnostic: from the same plain prompt per skill (the eval
   `obvious` scenarios), an agent given only the installed auk skills builds one page
   per skill in each target stack - plain HTML (served with `python3 -m http.server`),
   a React app (Vite) and an Astro site - each served from its own build/preview
   server. A committed Playwright config (`playwright.sandbox.config.ts`) runs one
   project per stack against those URLs. Because the existing e2e specs target the
   demos' own ids, the sandbox uses a small set of contract-level checks keyed on the
   DOM contract (`auk-*` classes, roles, ARIA state, keyboard and focus behaviour), so
   one test suite runs unchanged against every stack. A short `docs/sandbox.md`
   explains how to rebuild and run it, and how to add a stack.

**Constraints:** No changes under `skills/` except fixes for a failure a run exposes,
each as its own PR with a test. Raw transcripts stay out of git (`evals/results/` is
ignored); the docs carry the reviewable record. Never estimate a number: a result is
recorded only if a run produced it. Runs need an authenticated `claude` CLI and an
installed Codex and Cursor, so parts 2 and 3 run on Shawn's machine (or a session with
those tools); Claude Code eval sweeps can run in any session with an API login. The sandbox's
generated pages are never committed; only the ignore rule, the Playwright config, any
helper script and `docs/sandbox.md` are. Not in scope: Phase 3 context-cost work, new
skills, Instagram.

**Acceptance criteria:**

- `docs/evaluations.md` shows baseline, isolated and crowded results for all nine
  skills on three models, dated and tagged auk 0.1.0.
- `docs/vendor-support.md` shows a Claude Code and a Codex result for all nine skills,
  with tool versions, and no row claims something the runs did not show.
- Each install path's result is recorded, with the skill count it produced.
- Any skill whose obvious scenario fails to trigger on two or more models has an
  issue or fix PR linked from the docs.
- `sandbox/` is in `.gitignore`, and `git status` stays clean after a full sandbox
  build.
- The sandbox Playwright run covers all six component skills in all three stacks
  (HTML, React, Astro), and each skill x stack result is recorded; a check that fails
  on built output but passes on the demo is filed as a skill defect.
- `bash scripts/check.sh --prove` passes on the docs PR.

**Delivery:** One PR for the eval tooling fix, one PR for the rewritten evaluation and
vendor docs plus the README line, one PR for the sandbox setup (ignore rule, config,
docs), and one PR per skill fix if a run exposes a defect.
Merges wait for Shawn.

**Approval:** Approved by Shawn on 2026-12-19.

## Start prompt

Copy this into a Claude Code session on a machine with the `claude` CLI signed in and
Codex and Cursor installed, opened in the `shawn-sandy/auk` checkout:

```text
/devrelay:build-team Build the approved brief at
docs/devrelay/2026-12-19-production-readiness-phase-2-brief.md in shawn-sandy/auk.
Part 1, first: fix scripts/eval.sh and scripts/run-evals.mjs so every sweep covers all
nine skills, with a unit test, and open its PR. Then in parallel: part 2 runs
scripts/eval.sh baseline and skills (isolated and crowded) on haiku, sonnet and opus
and rewrites docs/evaluations.md; part 3 runs the Claude Code and Codex vendor checks
for all nine skills and the three install paths and rewrites docs/vendor-support.md
and the README supported-versions line; part 4 adds the git-ignored sandbox/ build in
three stacks (plain HTML served with python3 -m http.server, a Vite React app, an
Astro site), each page built only from the installed skills and the skill's obvious
eval prompt, plus playwright.sandbox.config.ts with one project per stack and
contract-level checks keyed on the auk DOM contract, and records every
skill x stack result. Record only measured results. Open one PR per
part, plus one PR per skill defect a run exposes. Do not merge anything; ask me first.
```
