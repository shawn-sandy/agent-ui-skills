---
status: approved
created: 2026-12-25
updated: 2026-12-25
repo: shawn-sandy/auk
issue: https://github.com/shawn-sandy/auk/issues/79
priority: Medium
difficulty: Medium
artifact: 1e6c0987-a20d-4b43-8c07-45982d6238d8
published: 6533bd28c392
---

# Implementation brief: Design system generator for Auk

**View:** [artifact page](https://claude.ai/artifact/4ktLhKj2EDb4MNFcXAUGwy)

**Issue:** [#79](https://github.com/shawn-sandy/auk/issues/79)

**Goal:** Let a team with no design system answer a few questions and get one they can use with Auk, so they can see every component in their own look instead of starting from a blank page.

**Scope:**

- **A short interview.** Name, main color, the feel they want, fonts, and whether they need a dark theme. Every question has a suggested answer.
- **Start from a starter.** They can begin from one of the base design systems the theme switcher ships with and change what they want, or start fresh.
- **A finished design system.** Colors, fonts, spacing and corners, with a note on where each is used, covering all of Auk's theme settings, in light and dark if asked.
- **Two results.** A design system in Claude Design, with Auk's components shown in the new look, and a theme file for their project.
- **Straight into the switcher.** The new design system is added to their theme switcher page, ready to compare.

**Constraints:**

- Starts after Auk 1.0 ships on January 25, 2027, and needs the [theme switcher](https://claude.ai/artifact/NeRWaNKkWXx1t56vMB4BsC) to be built first.
- A new Auk workflow skill. It works in any coding agent. Where Claude Design is not available, the theme file and the switcher page are the result.
- Every color pair is measured before it is handed over. One that is too hard to read is adjusted, and the person is told.
- It never replaces a design system the project already has. `ui-theme` stays the way to connect one of those.
- It uses only fonts the person has, or ones free to use, and never copies another brand's look or logo.
- Assumed: a small first version, about ten colors and one font for text plus one for headings. Auk itself has a single font setting today, so the heading font shows in the design system but not in Auk's components.
- Not included: logos, icons, new components, or importing from Figma.

**Acceptance criteria:**

- [ ] `npm run check` passes with the new skill and its test scenarios.
- [ ] Given only a name and one color, the skill fills in the rest with its suggested answers and produces a complete theme file.
- [ ] A browser test applies a generated light and dark theme to all six components and finds no text or focus ring below the accessibility limits.
- [ ] Given a pale main color, the result is still readable and the skill says what it changed.
- [ ] A design system made from a starter keeps every value the person did not change.
- [ ] In a project that already has a design system, the skill stops and points to `ui-theme`.

**Verification:** In an empty sample project, ask for a design system for a made-up company, answer the questions, open the result in Claude Design, then open the theme switcher and compare it with a starter.

**Delivery:** One pull request with test results, screenshots and one sample design system. Merging and releasing each need your OK.

**Approval:** Approved by Shawn on 2026-12-25. Do not start building until Auk 1.0 has shipped and the theme switcher is built.
