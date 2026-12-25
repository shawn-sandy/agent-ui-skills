---
status: draft
created: 2026-12-25
updated: 2026-12-25
repo: shawn-sandy/auk
priority: Medium
difficulty: Medium
artifact: https://claude.ai/artifact/NeRWaNKkWXx1t56vMB4BsC
published: db822c32b928
---

# Implementation brief: Auk theme switcher

**View:** [Brief](https://claude.ai/artifact/NeRWaNKkWXx1t56vMB4BsC) and [working prototype](https://claude.ai/artifact/Cq3ojaoNYwDuD9hkmZNmMp)

**Goal:** Give a team one page that shows every Auk component and restyles them all when they pick a design system, so they can choose and check a look before building with it.

**Scope:**

- **One page, every component.** A single HTML file built from Auk's own component code. A new component shows up when the file is rebuilt.
- **Switch and compare.** Pick a design system and its theme, such as light or dark, or put two side by side.
- **Readability check.** For each look, list the text and focus rings that fall below the accessibility limits, measured from what the browser painted.
- **Where the look comes from.** Show which of Auk's 23 theme settings the design system fills, and which stay on Auk's default.
- **Teams add their own.** The `ui-theme` skill comes with the page and adds the team's design systems to a copy in their project.

**Constraints:**

- The page works offline, with no framework or install, and passes Auk's portability check.
- Page code is type-checked JavaScript.
- Auk is public. It ships with made-up example brands only; your own design systems stay on your private page.
- Settings with no match stay on the default. The page never invents a color.
- Ships in Auk 1.0, so it must be merged before the release candidate on January 11, 2027. The final release is planned for about January 24.
- Not included: editing a design system on the page, a setting for heading fonts, or components for the compose, theme and video feed skills.
- Fixed separately, also before the release candidate, because they change the button itself: the delete button's label is hard to read in several themes, and its border takes the brand's main color.

**Developer handoff:**

Before merging:

- [ ] Open the page on your phone and switch through your own design systems.

**Acceptance criteria:**

- [ ] `npm run check` passes, with a new test that fails when the page is out of date with the component code.
- [ ] A browser test switches through every example brand and finds each component's color, corners and font changed.
- [ ] A browser test finds a deliberately unreadable brand listed by the readability check.
- [ ] With two brands side by side, the dialog, popovers and tabs on each side work by keyboard without affecting the other.
- [ ] At 375 pixels wide, nothing scrolls sideways.
- [ ] In a sample project with its own token file, `ui-theme` adds that brand to the page and leaves unmatched settings on the default.

**Verification:** In a sample project, ask for a page to preview the brand with Auk. Open the file from disk, switch between the brand and Auk's default, compare them side by side, and open the dialog on each side.

**Delivery:** One pull request with test results and screenshots, plus your private page rebuilt from the finished version. Merging and releasing each need your OK.

**Approval:** Not approved. This is a draft that Shawn is still reading and may change. Do not build it: summarize it and ask for approval first.
