# Implementation brief: production readiness, Phase 1 (release hardening)

Status: approved 2026-12-19 with both defaults. Source: the production readiness plan
(https://claude.ai/artifact/H4fGi9E2osi1UBphm1rDAV), Phase 1, due Jan 4–15, 2027, for the
1.0.0 release on Feb 8, 2027. Phase 2 (fresh evals and vendor runs) and Phase 3
(context-cost work) get their own briefs.

**Goal:** Give auk the release layer a production plugin needs: a written stability
promise, a repeatable release, and CI that gives the same result on every run.

**Scope:**

1. **Stability contract.** `docs/component-spec.md` names what 1.0 freezes (the
   `auk-*` classes, `data-*` attributes, `init*` functions, `--auk-*` custom properties
   and the 23 role properties) and what counts as a breaking change under semver. The
   README stops telling users to pin a commit and gains a supported-versions line.
2. **Project files.** `CHANGELOG.md` (0.1.0 entry, plus a short note on 0.x under
   the old name), `SECURITY.md` and `CONTRIBUTING.md` pointing at `scripts/check.sh`
   and CLAUDE.md. CLAUDE.md records why plugin validation runs without `--strict`.
3. **Release tooling.** `scripts/bump-version.mjs` sets the version in
   `package.json`, `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json` in one
   step. A release workflow tags `v<version>` and drafts a GitHub release from the
   matching CHANGELOG section.
4. **Reproducible CI.** `check.yml` pins the Claude Code CLI version, pins every
   action to a commit SHA, installs from a committed CI-only lockfile with `npm ci`,
   and caches npm and the Playwright browser.

**Constraints:** No change to anything under `skills/`. The plugin package keeps
shipping without a lockfile. No lint, format or typecheck tooling is added (CLAUDE.md).
Assumed defaults, to confirm at approval: the CI lockfile lives at
`ci/package-lock.json`, and all nine skills are frozen as stable in 1.0. Not in scope:
tagging any release, eval reruns, vendor runs, splitting the ui-theme reference.

**Acceptance criteria:**

- `node scripts/bump-version.mjs 0.1.1` changes exactly the three manifests, and
  `tests/integration/manifests.spec.ts` still passes; a unit test covers the script.
- Every `uses:` line in `.github/workflows/*.yml` is a 40-character SHA with the
  version in a comment, and the CLI install names an exact version.
- Two CI runs on the same commit install identical dependency versions, and the
  second run restores the Playwright browser from cache.
- The release workflow, run in dry-run mode, prints the tag and release notes it
  would publish, and publishes nothing.
- `bash scripts/check.sh --prove` passes, and the README no longer says "pin a
  commit".

**Delivery:** One pull request per part (contract and docs, release tooling, CI), each
with check results. No tag or release is published. Merges wait for Shawn.

**Approval:** Approved by Shawn on 2026-12-19 with both defaults: the CI lockfile
lives at `ci/package-lock.json`, and all nine skills are frozen as stable in 1.0.

## Start prompt

Copy this into a Claude Code session opened in the `shawn-sandy/auk` checkout, after the
brief is approved:

```text
/devrelay:build-team Build the approved brief at
docs/devrelay/2026-12-19-production-readiness-phase-1-brief.md in shawn-sandy/auk.
Split it into three parts that run in parallel, each on its own branch from main:
(1) stability contract, README, CHANGELOG, SECURITY, CONTRIBUTING and the CLAUDE.md
note; (2) scripts/bump-version.mjs with a unit test, plus the release workflow with a
dry-run mode; (3) check.yml hardening: pinned CLI version, SHA-pinned actions, the
ci/package-lock.json lockfile with npm ci, and npm and Playwright caching.
Do not touch skills/. Run bash scripts/check.sh --prove for each part. Open one pull
request per part with the check results in its description. Do not publish a tag or
release, and do not merge anything; ask me first.
```
