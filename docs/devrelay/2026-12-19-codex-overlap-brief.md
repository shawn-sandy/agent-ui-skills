# Implementation brief: auk wins on Codex beside an overlapping plugin

Approved by Shawn on 2026-12-19. Tracks
[issue #72](https://github.com/shawn-sandy/auk/issues/72).

**Goal:** Codex should pick the auk alert, button and tabs skills even when another UI
skill plugin is installed. Where it can't be guaranteed, the docs should say how to
avoid the conflict.

**Scope**

1. **Descriptions that survive the cut:** Codex shortens each description to about 160
   characters when many skills are loaded. Rework the nine descriptions so the
   deciding words, including "auk", come before that cut.
2. **A test for it:** a unit test fails when a description's first 160 characters
   don't name the component and the word "auk".
3. **Install advice:** the README and usage guide tell users to remove
   `agent-ui-skills` or other overlapping UI skill plugins before installing auk, with
   the commands for Claude Code and Codex.
4. **Re-run and record:** rerun the alert, button and tabs obvious scenarios on Codex
   with agent-ui-kit still on, and record the result in `docs/vendor-support.md`.

**Constraints**

- Descriptions stay at 200 characters or fewer, written in the third person, with no
  framework words.
- The trigger tests running now aren't touched, and no skill markup or behaviour
  changes.
- If Codex still prefers the other plugin, record that honestly as a known limit
  rather than chasing it.

**Acceptance criteria**

1. The new description test fails on the current main and passes after the change.
2. The re-run either shows the auk skill used for all three with the other plugin on,
   or records a clear limit with the workaround.
3. Claude Code still picks the right skill for all nine obvious scenarios.
4. `bash scripts/check.sh --prove` passes, and the README and usage guide carry the
   install advice.
5. Issue #72 is linked from the pull request and closed by it.

**Delivery:** One pull request. The Codex re-run needs Shawn's machine, so the session
there does step 4. The merge waits for Shawn's go-ahead.

```
Implement the approved brief at docs/devrelay/2026-12-19-codex-overlap-brief.md in
shawn-sandy/auk (issue #72). Write the failing description test first, then rework the
nine SKILL.md descriptions so the component and "auk" sit in the first 160 characters.
Add the remove-overlapping-plugins advice to README.md and docs/usage.md. On a machine
with Codex and agent-ui-kit installed, rerun the alert, button and tabs obvious
scenarios and record the result in docs/vendor-support.md. Run
`bash scripts/check.sh --prove`, open one PR that closes #72, and do not merge without
approval.
```
