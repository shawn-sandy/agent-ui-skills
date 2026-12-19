# YouTube

The worked example for `ui-video-feed`. It answers every question in `template.md` for
YouTube, and maps a playlist to the common video shape in `../ui-video-feed.md`.

## Source

A playlist, named by its playlist id. A channel's uploads are a playlist too: its id is
the channel id with the leading `UC` replaced by `UU`. The section shows the playlist's
own order as set on YouTube, never re-sorted by date.

## Feed modes

| Mode | How | Key | Limits |
| --- | --- | --- | --- |
| Atom feed | `https://www.youtube.com/feeds/videos.xml?playlist_id=<id>` | none | about the first 15 videos only; can return 503 for hours |
| Data API v3 | `playlistItems.list` with `part=snippet,contentDetails`, `playlistId` and `maxResults` set to the count (up to 50), called on the server | required | 1 quota unit per call, of a default 10,000 a day |

With the Data API:

- Skip items titled "Private video" or "Deleted video", and follow `nextPageToken`
  until the count is filled.
- Use `contentDetails.videoPublishedAt` as `publishedAt`. `snippet.publishedAt` is when
  the video was added to the playlist.

Either mode can feed a live call or a stored snapshot. Because the Atom feed can fail
for hours, prefer the Data API for a live call, falling back to the Atom feed and then
to the last good list, or use a stored snapshot.

## Ids and addresses

- Video id: exactly 11 characters from `[A-Za-z0-9_-]`. Reject anything else before
  building any address.
- `watchUrl`: `https://www.youtube.com/watch?v=<id>`; Shorts may use
  `https://www.youtube.com/shorts/<id>`.
- `embedUrl`: `https://www.youtube-nocookie.com/embed/<id>`.
- Link to the full source: `https://www.youtube.com/playlist?list=<playlist id>`.

## Autoplay and fullscreen

The frame is created when a cover is clicked, never preloaded. Its address is the
`embedUrl` with `autoplay=1&playsinline=1` added to the query:
`https://www.youtube-nocookie.com/embed/<id>?autoplay=1&playsinline=1`. `autoplay=1`
starts the video on the click that opened the dialog; `playsinline=1` keeps it in the
dialog on phones instead of jumping to the system player.

The frame's `allow` attribute is
`autoplay; encrypted-media; picture-in-picture; fullscreen`, and it carries the boolean
`allowfullscreen` attribute. Without `autoplay` in `allow` the browser blocks the start
and the viewer presses play twice; without `fullscreen` the player's fullscreen button
is disabled.

Check it live: one click on a cover plays the video, and the player's fullscreen
button enters and leaves fullscreen.

## Covers

Every cover source below serves the uploaded thumbnail when there is one and YouTube's
auto-chosen frame otherwise; they differ only in shape. Accept only HTTPS addresses on
`i.ytimg.com`, and save the chosen cover with each video in the stored snapshot.

Vertical (9:16) cards:

1. The original-aspect cover, `https://i.ytimg.com/vi/<id>/oardefault.jpg`, which
   serves a vertical upload at its own shape with no bars. Check it once per video and
   cache the result.
2. When a video has none, the largest of the API's sizes - `snippet.thumbnails.maxres`
   (16:9), then `standard` or `high` (4:3) - or the Atom feed's `media:thumbnail`,
   cropped past its letterbox bars.
3. Only then `https://i.ytimg.com/vi/<id>/sddefault.jpg` (4:3), cropped past its bars.

Landscape (16:9) cards: `snippet.thumbnails.maxres` first, else `standard` or `high`,
or the Atom feed's `media:thumbnail`, cropped past any bars.

## Content security policy

- `frame-src`: `https://www.youtube-nocookie.com`
- `img-src`: `https://i.ytimg.com`

## Data API key setup

Once per site. The key goes wherever the API call runs, named `YOUTUBE_API_KEY`. One
key can serve several sites; they share its daily quota.

1. Open the YouTube Data API v3 page in the Google Cloud Console library, pick or create
   a project, and choose Enable.
2. Go to APIs and Services, then Credentials, create an API key and copy it.
3. Under API restrictions, allow only the YouTube Data API v3.
4. Store it where the call runs:
   - Stored snapshot: a repository secret in the CI that runs the scheduled job.
   - Live call: an environment variable on the host, available to server code at
     runtime, on every deployment that runs it (staging and production alike).
5. Check it works. Stored snapshot: run the refresh job once by hand and check its log
   says it read from the Data API. Live call: redeploy, load the page, and check the
   logs show no fallback to the Atom feed.

## Failure modes

An error, a bad playlist id, a timeout, a missing key and an exhausted quota all fall
back the same way: the Atom feed where a live call allows it, then the last good list,
then no section.
