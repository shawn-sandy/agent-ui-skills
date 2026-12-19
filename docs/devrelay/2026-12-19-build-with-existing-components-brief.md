# Fix brief: build with existing auk components

Approved by Shawn on 2026-12-19.

**Goal:** From now on, every auk build uses the auk components the project already has.
If one is there and a build doesn't use it, that gets flagged. If it isn't there, the
build falls back to plain HTML instead of building the missing one first.

**Scope**

1. **The rule in the skills:** for every part another auk component can fill, a build
   checks the project. If the component exists, the build reuses it rather than
   retyping its markup. If it doesn't, the build writes plain HTML for that part and
   says so. The compose skill's current "build it from its own skill first" line
   changes to match, and the rule is added to the dialog, popover and video feed
   skills.
2. **Flag skipped components:** whenever a build doesn't use an auk component that's
   in the project, its report names the component and says why.
3. **Dialog and popover close buttons:** both header close icons become icon-only auk
   buttons with their own accessible labels, replacing their own close classes and
   styles. References, demos and React examples update, and the CHANGELOG notes the
   change.
4. **Rules for contributors:** the authoring contract, CLAUDE.md and CONTRIBUTING state
   the rule, and the contract's checklist gets a line for it.
5. **Repo check:** a unit test flags any reference that uses another component's markup
   without its skill naming that component.

**Constraints**

- Both close buttons keep their behaviour: they close, keep the same accessible names
  and keyboard access, and aren't the first thing focused.
- The tab buttons stay built-in tab parts; they're tabs, not buttons.
- Portability lint, the 88-column wrap and the 100-line `SKILL.md` limit still hold.

**Acceptance criteria**

1. The new unit test fails against the current tree for dialog and popover, and passes
   after the fix. Reverting one skill makes it fail and name the missing component.
2. Both close buttons are icon-only auk buttons, and the existing dialog and popover
   accessibility tests still pass.
3. The skills give all three cases: reuse when present, plain HTML when absent, and a
   flag when a present one is skipped.
4. `bash scripts/check.sh --prove` passes and the cross-framework sandbox still runs
   green.
5. The contract, CLAUDE.md, CONTRIBUTING and the compose skill state the rule with no
   conflicting wording.

**Delivery:** One fix PR with the failing-then-passing test as evidence. The merge
waits for Shawn's go-ahead.

```
Implement the approved fix brief at docs/devrelay/2026-12-19-build-with-existing-components-brief.md
in shawn-sandy/auk. Write the failing tests first. Make the dialog and popover header
closes icon-only auk-buttons. Update ui-compose, ui-dialog, ui-popover and ui-video-feed
with the rule: reuse an auk component that exists in the project, fall back to plain HTML
when it does not, and flag any existing component a build skipped. Update
docs/component-spec.md, CLAUDE.md, CONTRIBUTING and the CHANGELOG. Run
`node scripts/build-demos.mjs` and `bash scripts/check.sh --prove`, open one PR, and do
not merge without approval.
```
