# Video feed procedure

The procedure behind `ui-video-feed`. It describes behaviour, not code, so the section
is written in the consuming project's own stack, conventions and tokens. Nothing in
this file names a platform: feeds, APIs, hosts, id rules and covers live in the
platform references under `platforms/`, one file per platform.

## Inputs

| Input | Meaning | Default |
| --- | --- | --- |
| Platform | The video platform the source lives on | none - ask |
| Source | A playlist, channel or account on that platform, and how the site reads it (the modes its platform reference allows) | none - ask |
| Count | How many videos to show | 4, asked up front |
| Aspect ratio | `9:16` for Shorts and vertical video, `16:9` for regular video; cards, covers and the player all follow it | 16:9, asked up front |
| Copy | The section heading, an optional intro line, and the text of the link to the full source | taken from the project |
| Theme | The project's own colour, type, spacing and radius tokens; nothing is hardcoded | taken from the project |

## Common video shape

Every platform's items are mapped to this one shape before any markup sees them. The
cards, the player and the tests read only this shape, so a second platform is a new
mapping, never a new section.

| Field | Meaning |
| --- | --- |
| `id` | The platform's video id, validated by the platform's id rule |
| `title` | Plain text; rendered as text, never as markup |
| `publishedAt` | When the video was published, not when it joined the source |
| `cover` | The chosen cover address, picked by the platform's cover order for the aspect ratio |
| `watchUrl` | The video's own page on the platform; the no-script fallback |
| `embedUrl` | The player address, built from the validated id on the platform's privacy-preserving embed host |

A stored snapshot holds a list of this shape, cover included, so the page never picks
a cover again at render time.

## Decision order

1. Platform and source. Open the platform reference; if there is none, stop and offer
   to draft one from `platforms/template.md`.
2. Feed mode. A live call suits a site that already runs server code at request time.
   A stored snapshot suits a static site, or any source the reference marks unreliable.
3. Count and aspect ratio.
4. Copy and theme.
5. Where any secret lives, from the platform reference's setup section.

## Feed

Read the source the way the platform reference says, keep the source's own order, and
take the first items up to the count. Skip items the platform marks private, deleted
or unavailable, and keep reading further pages until the count is filled.

Live call: cache the mapped list for about 30 minutes. Give the call a deadline of
about 3 seconds. Keep the last good list in memory with no expiry and in the host's
durable storage, saved whenever the list changes. After a failure, skip the platform
for about 5 minutes so an outage does not slow every page view, and log a warning when
the backup is shown. Every backup read and write gets its own deadline, about 1.5
seconds, and a failed write is retried on the next refresh.

Stored snapshot: a scheduled CI job fetches every few hours, with any key held as a
CI secret, and commits a snapshot of the mapped list only when it has changed. The
site reads that file instead of calling the platform. When a fetch fails, the job
keeps the last snapshot, and the file stays editable by hand.

In both modes the page still renders when the feed fails. Show the last good list;
leave the section out only when no backup exists yet.

## Cards

Each card shows the cover, the title and the date, and nothing else. The date is
formatted in the site's own time zone, and the machine-readable date on the `<time>`
element uses the same zone.

- The card is shaped to the aspect ratio. The cover fills it: centred, never
  stretched, trimming at most a sliver off the edges. When the platform's cover
  carries letterbox bars, crop past them; no bars or blurred side panels ever show.
- Scope the cover's sizing tightly enough that a global image rule in the project, such
  as a library's auto-height rule for every image with alt text, cannot override it.
- The play mark is one inline SVG with the circle and the triangle drawn together,
  centred on the cover and hidden from assistive technology. A CSS circle with a
  separate icon inside sits on the text baseline and drifts below centre.
- The whole cover is one link. Its accessible name is "Play: " followed by the title,
  and its address is the video's `watchUrl`, so it still works with no script.
- Cards stack one per row on phones and sit together in one row from tablet width,
  with no empty tracks when the count is smaller than the row.

## Player

One `ui-dialog` for the whole section, built from
`skills/ui-dialog/references/ui-dialog.md`: a native `<dialog>` opened with
`showModal()`, labelled by its own heading, with a Close button. Every cover link is
one of its openers, and the dialog module prevents the link's navigation when script
runs.

- One small script, run on each opener's click before the dialog opens, sets the
  heading to the video's title and creates the embedded frame from its `embedUrl`.
  The frame gets a title that names the video.
- Order matters. The script sets the heading and creates the frame first; only then
  does the dialog open. A screen reader announces the dialog by its heading when it
  opens, so a heading set afterwards announces the previous video's title, or none.
  Listen for the click on the section itself rather than on each cover: the section
  sits below the document, so on the way up the click reaches the feed script before
  the dialog module's delegated opener, which listens on the document.
- The frame is created on click, never preloaded and never present in the page before
  a cover is chosen. Its address is the `embedUrl` with the platform's autoplay and
  inline-playback parameters added to the query (`autoplay=1&playsinline=1` on
  YouTube), so the one click that opens the dialog also starts the video.
- The frame's `allow` attribute is
  `autoplay; encrypted-media; picture-in-picture; fullscreen`, and it carries the
  boolean `allowfullscreen` attribute. Without `allow` the browser blocks autoplay, so
  the viewer has to press play a second time, and the platform's fullscreen button
  stays disabled.
- Covers rendered after the page loads, as a live call can do, open the player too.
  The dialog module delegates opener clicks from the document, so a new cover with the
  opener attribute works without calling `initDialog` again, and the section-level
  listener above covers it for the same reason.
- On the dialog's `close` event the script removes the frame. Close, Escape and a
  backdrop click all end there, so playback always stops and only one video ever
  plays.
- The player is sized at the aspect ratio to fit the screen in both directions. The
  page behind it does not scroll; the `ui-dialog` reference provides that rule, so the
  feed adds none of its own.
- No framework, carousel or player library is required.

## Security and privacy

- Validate every id with the platform's rule before it goes into any address, and
  accept covers only over HTTPS from the platform's own image host.
- Embed from the platform's privacy-preserving host where it has one.
- Allow the embed host in the content security policy's `frame-src`, and the image
  host in `img-src`.
- Keys and tokens stay on the server or in a CI secret, never in client code, the page
  or a log.

## Non-goals

Comments, likes, autoplay on page load, a carousel, search and pagination.

## Acceptance checks

1. The first N videos show in the source's own order, and the dates match the site's
   time zone, the machine-readable date included.
2. Covers fill their cards at the chosen ratio, centred and never stretched, with no
   letterbox bars or blurred side panels. A test checks the platform's cover order for
   the chosen card shape, including an item with no ideal cover.
3. One click on a cover opens the dialog and starts the video, with no second press of
   play, and the dialog is announced with that video's title. The page does not scroll
   behind it, and Close, Escape and a backdrop click each close it and stop playback.
4. The platform's fullscreen button works inside the player.
5. A cover rendered after the page loaded opens the player like the first ones.
6. Opening a second video never leaves the first one playing.
7. A failing feed - an error, a bad source, a timeout, a missing key or an exhausted
   quota - never breaks the page: the last good list shows, or the section is left out
   when no backup exists yet.
8. Automated tests cover the mapping and ordering, private and deleted items, id
   validation and the time-zone boundary. A live check on a preview deploy covers
   covers, one-click playback, fullscreen and closing at phone and desktop width.
