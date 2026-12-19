# Implementation brief: fix the auk skills code-review bugs

Approved 2026-12-19. Source: the auk skills code review
(https://claude.ai/artifact/8WMshxGJabzj2RVdaKQ5tN), reviewed at main `d9c5dfc` (0.1.0).

**Goal:** Fix the eight bugs from the auk skills code review so the dialog, button,
tabs and video-feed references behave correctly before Phase 1 of the 1.0 plan.

**Scope:**

1. **ui-dialog:** close only when both the press and the release land on the
   backdrop. Openers added after init still work (delegated click). The page behind
   an open modal does not scroll.
2. **ui-button:** an `aria-disabled` submit button can't submit its form, including by
   Enter in a text field. Drop `pointer-events: none` so the not-allowed cursor and a
   title tooltip show.
3. **ui-tabs:** arrow keys follow reading direction in `dir="rtl"`. A tab set nested
   inside a panel does not affect the outer set.
4. **ui-video-feed:** opening a cover plays the video (`autoplay=1&playsinline=1`) and
   fullscreen works (`allow` on the frame). Covers rendered after the feed loads open
   the player. The description is 200 characters or fewer.

**Constraints:** Every public name stays the same: `auk-*` classes, `data-*`
attributes, `init*` functions and CSS custom properties. Edit the references only, then
regenerate demos with `node scripts/build-demos.mjs`; never hand-edit generated
regions. Follow the portability and writing rules in CLAUDE.md. Not in scope: the
review's improvements table, context-cost work and new platforms.

**Acceptance criteria:**

- Each of the eight bugs has a Playwright test that fails on main and passes after
  the fix.
- A press inside the dialog with a release on the backdrop leaves it open; a plain
  backdrop click still closes it.
- In an RTL page, ArrowRight moves to the tab on the right, and a nested tab set
  stays independent.
- `bash scripts/check.sh --prove` passes: unit, lint, demo drift, manifests and the
  browser suite.
- Live check of the video feed on a real page: one click plays, and fullscreen works.

**Delivery:** One pull request per skill (dialog, button, tabs, video-feed), each with
its test evidence. Merge only after Shawn approves.

## Start prompt

Copy this into a Claude Code session opened in the `shawn-sandy/auk` checkout:

```text
/devrelay:build-team Build the approved brief at
docs/devrelay/2026-12-19-code-review-bug-fixes-brief.md in shawn-sandy/auk.
Split it into four parts, one per skill: ui-dialog, ui-button, ui-tabs and
ui-video-feed. Build the parts in parallel, each on its own branch from main.
Bug 3 (late-rendered video covers) depends on the ui-dialog delegated-click fix,
so build ui-video-feed on top of the ui-dialog branch or after it merges.
For every bug, write the Playwright test first and show it failing on main, then
fix the reference, run node scripts/build-demos.mjs, and run
bash scripts/check.sh --prove. Open one pull request per skill with the test
evidence in its description. Do not merge anything; ask me first.
```
