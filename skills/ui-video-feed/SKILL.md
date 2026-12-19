---
name: ui-video-feed
description: Video feed workflow - builds a latest-videos section from a playlist, channel or account, played in a modal player. For recent videos from YouTube or another platform. Not for one embed.
license: MIT
metadata:
  kind: workflow
---

# Video feed

A workflow that builds a "latest videos" section into the project in hand: the first
videos from one playlist, channel or account, shown as cover cards and played on the
page in a modal player at the video's own shape. Nothing is installed; the section is
written in the project's own stack, conventions and design tokens.

## When to use

- A site should show its latest videos, Shorts or episodes from a video platform and
  keep visitors on the page while they watch.
- An existing video list needs its feed, covers, player or failure handling brought up
  to this procedure.

## When not to use

- A single embedded video on one page. Embed it directly.
- A full video archive with search, pagination or a carousel; those are non-goals.
- A modal that is not a video player. That is `ui-dialog`.

## Clarify when needed

Use any description the user provides of the platform, the source, the site and its
stack to infer the inputs. The six inputs are the props of this workflow: platform,
source (playlist, channel or account), count, aspect ratio, copy and theme. If the
description, missing props or requirements leave the platform or the source unknown,
ask; there is no default for either. Ask for the count and the aspect ratio when the
work starts, offering 4 and 16:9 as defaults (9:16 for Shorts and vertical video).
Take copy and theme from the project when they are not given, and state the
assumptions made.

## Build it

1. Read `references/ui-video-feed.md` for the common video shape, the decision order,
   the cards, the player, failure handling and the acceptance checks.
2. Open the platform's reference under `references/platforms/`. YouTube ships as
   `references/platforms/youtube.md`. When no reference exists for the platform, say
   so, stop, and offer to draft one from `references/platforms/template.md`; never
   guess a platform's feed, API or embed rules.
3. Pick the feed mode the platform reference allows: a live call when the site runs
   server code at request time, or a stored snapshot refreshed on a schedule when the
   site is static or the source is unreliable.
4. Map every item to the common video shape before any markup sees it, and validate
   each id with the platform's own rule.
5. Build the cards and the player in the project's stack. The player is `ui-dialog`:
   read `skills/ui-dialog/references/ui-dialog.md` rather than writing a new modal.
   Where the project has the auk dialog or `ui-button`, use them for the player and
   its Close; where it does not, follow the dialog reference in plain HTML and say so.
   Name in the reply any auk component the build skipped.
6. In a component-based project, follow `ui-compose`: props from the contract table,
   split only on structure, compose sibling auk components, render alone.
7. Bind colour, type, spacing and radius to the project's tokens. When auk components
   are already bound, `ui-theme` has done that for the dialog.
8. Run the reference's acceptance checks, then a live check at phone and desktop width.

## Non-negotiable

- Keep the source's own order. Never re-sort by date.
- A card holds a cover image, never an embedded player. The player's frame is created
  on the cover's click, before the dialog opens, with autoplay and fullscreen allowed,
  and removed when it closes, so one click plays and only one video ever plays.
- Without script, every cover is a plain link to the video on its platform.
- Every id is validated before it goes into any address, and titles render as text.
- Keys and tokens stay on the server or in a CI secret, never in the page or a log.
- A failing feed never breaks the page: show the last good list, or leave the section
  out when there is none yet.
- Covers fill their card at the chosen ratio, centred and never stretched, with no
  letterbox bars.
