---
status: approved
created: 2026-12-25
updated: 2026-12-25
repo: shawn-sandy/auk
issue: https://github.com/shawn-sandy/auk/issues/77
priority: Medium
difficulty: Medium
artifact: https://claude.ai/artifact/NeRWaNKkWXx1t56vMB4BsC
published: 96e6d5109101
---

# Implementation brief: Auk theme switcher

**View:** [Brief](https://claude.ai/artifact/NeRWaNKkWXx1t56vMB4BsC) and [working prototype](https://claude.ai/artifact/Cq3ojaoNYwDuD9hkmZNmMp)

**Issue:** [#77](https://github.com/shawn-sandy/auk/issues/77)

**Goal:** Give a team one page that shows every Auk component and restyles them all when they pick a design system, so they can choose and check a look before building with it.

**Scope:**

- **One page, every component.** A single HTML file built from Auk's own component code. A new component shows up when the file is rebuilt.
- **Switch and compare.** Pick a design system and its theme, such as light or dark, or put two side by side.
- **Readability check.** For each look, list the text and focus rings that fall below the accessibility limits, measured from what the browser painted.
- **Where the look comes from.** Show which of Auk's 23 theme settings the design system fills, and which stay on Auk's default.
- **Teams add their own.** The `ui-theme` skill comes with the page and adds the team's design systems to a copy in their project.

**Constraints:**

- The page works offline, with no framework or install, and passes Auk's portability check.
- The build starts by copying the finished styles from Claude Design into Auk's component code, because the page is made from the code.
- Page code is type-checked JavaScript.
- Auk is public. It ships with only the one or two base design systems you choose to share; the rest stay on your private page.
- Settings with no match stay on the default. The page never invents a color.
- Ships in Auk 1.0, so it must be merged before the release candidate on January 11, 2027. The final release is planned for January 25.
- Not included: editing a design system on the page, a setting for heading fonts, or components for the compose, theme and video feed skills.
- Fixed separately, also before the release candidate, because they change the button itself: the delete button's label is hard to read in several themes, and its border takes the brand's main color.

**Developer handoff:**

Before starting:

- [ ] Turn Auk's components into a Claude Design file and clean up their styles there, before January 4, so the page shows the updated look.
- [ ] Choose one or two base design systems to share publicly, so people have something to test with.

Before merging:

- [ ] Open the page on your phone and switch through your own design systems.

**Acceptance criteria:**

- [ ] `npm run check` passes, with a new test that fails when the page is out of date with the component code.
- [ ] A browser test switches through every design system it ships with and finds that each setting it fills changes the components that use it, and that the rest stay on Auk's default.
- [ ] A browser test finds a deliberately unreadable brand listed by the readability check.
- [ ] With two brands side by side, the dialog, popovers and tabs on each side work by keyboard without affecting the other.
- [ ] At 375 pixels wide, nothing scrolls sideways.
- [ ] In a sample project with its own token file, `ui-theme` adds that brand to the page and leaves unmatched settings on the default.

**Verification:** In a sample project, ask for a page to preview the brand with Auk. Open the file from disk, switch between the brand and Auk's default, compare them side by side, and open the dialog on each side.

**Delivery:** One pull request with test results and screenshots, plus your private page rebuilt from the finished version. Merging and releasing each need your OK.

**Approval:** Approved by Shawn on 2026-12-25. Finish the Before starting tasks before building.
