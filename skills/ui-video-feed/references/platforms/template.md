# Platform reference template

Copy this file to `<platform>.md` beside it and answer every heading from the
platform's own documentation, read at the time of writing. `youtube.md` is a finished
example. A heading that cannot be answered from that documentation is left as an open
question, never guessed, and the section is not built until it is answered.

## Source

What a source is on this platform - a playlist, channel, account or showcase - how it
is named, and what order the platform keeps it in.

## Feed modes

Each way to read the source: a public feed, an API, or both. For each, the request,
whether a key or token is needed, which account type it requires, how many items it
returns per call and in total, how paging works, and the quota or rate limit.

Name which field is the publish date, as opposed to when the item joined the source,
and how the platform marks private, deleted or unavailable items.

## Ids and addresses

- The video id rule, written as an exact pattern the site can validate against.
- How to build `watchUrl` and `embedUrl` from a validated id, and the privacy-preserving
  embed host if the platform has one.
- The address of the full source, for the section's closing link.

## Autoplay and fullscreen

The query parameters that make the embed start on the click that opens the dialog and
play inline on phones, and what the platform needs in the frame's `allow` attribute
(and whether it needs `allowfullscreen`) for autoplay and its fullscreen button to
work. The frame is still created on click, never preloaded. End with the live check:
one click plays, and fullscreen works.

## Covers

The cover sources the platform offers, their shapes, and the order to try them for
vertical (9:16) and landscape (16:9) cards. Name the image host the site should accept
covers from, and whether any source letterboxes a vertical upload.

## Content security policy

The `frame-src` and `img-src` hosts the section needs.

## Key or token setup

Where to create a key or token, which permissions to restrict it to, how long it lives
and how it is renewed, and where it is stored for a live call and for a stored snapshot.
Then how to check it works.

## Failure modes

How the platform fails - errors, expired tokens, exhausted quotas, outages - and the
fallback order for each, ending with the last good list and then no section.
