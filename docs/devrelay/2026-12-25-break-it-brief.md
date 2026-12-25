---
status: draft
created: 2026-12-25
updated: 2026-12-25
repo: shawn-sandy/auk
priority: Medium
difficulty: Medium
artifact: https://claude.ai/artifact/8iPBZqLnmy8a1GLsZzhWQp
published: ef8327a70161
---

# Implementation brief: Break It, see an accessibility problem in your own component

**View:** [artifact page](https://claude.ai/artifact/8iPBZqLnmy8a1GLsZzhWQp)

**Goal:** When someone builds a component from Auk and it ends up with an accessibility problem, let them feel the problem in that component, understand who it affects, and see it fixed. A report tells them something failed; this shows them why it matters.

**Scope:**

- **Your component, broken and fixed.** One page with the person's own component working in two versions, as it is now and with the fix, and a switch between them.
- **Feel it.** Each problem gets a matching view: no name shows what a screen reader would announce, weak contrast shows the measured ratio beside a readable version, keyboard problems hide the mouse pointer and number the Tab stops, and small targets show the size to hit.
- **Explain it.** Each problem has one plain sentence on what goes wrong, who it affects, the WCAG rule, and the lines of code that fix it.
- **Practice mode.** With no component to check, the page opens on Auk's dialog with four protections to turn off: focus, name, Escape key and contrast.
- **A new Auk skill** that builds the page from a WCAG review, such as one from DevRelay's `wcag-guide`, or from a problem the person describes.

**Constraints:**

- Show only problems that were measured or seen in the running component. Anything else is marked as not confirmed.
- The page never says a component is compliant, and says its screen reader wording is an approximation.
- The person's own files are not changed. Applying the fix is a separate yes.
- The page is one file, works offline, and is itself accessible. Page code is type-checked JavaScript.
- `wcag-guide` stays as it is and is not required.
- This version covers components built from Auk's six: alert, box, button, dialog, popover and tabs. For anything else, the skill says it is not covered yet.
- Next step, not in this version: any web component.
- Assumed: it ships after Auk 1.0.
- Not included: finding every problem on a page, native apps, or a score.

**Developer handoff:**

Before merging:

- [ ] Try practice mode with a real screen reader and confirm the wording is close enough.

**Acceptance criteria:**

- [ ] `npm run check` passes with the new skill and its test scenarios.
- [ ] Given a sample Auk button changed to have no name, weak contrast and a small target, a browser test finds all three views, each with the right rule and fix.
- [ ] A browser test confirms each problem is present in the broken version and gone in the fixed one.
- [ ] In practice mode, each of the four switches breaks only its own protection, and turning it back on restores it.
- [ ] The page can be used by keyboard alone, and Escape always leaves a broken example.
- [ ] Given an Auk component with no problems, the page says what was checked and does not invent one; given a component not built from Auk, the skill says it is not covered yet.

**Verification:** Build an Auk dialog, then remove its name and weaken its contrast. Ask to see what is wrong with it, open the page, switch each problem between broken and fixed, then apply one fix and check that problem is gone.

**Delivery:** One pull request with test results and screenshots. Merging and releasing each need your OK.

**Approval:** Not approved. This is a draft. Do not build it: summarize it and ask for approval first.
