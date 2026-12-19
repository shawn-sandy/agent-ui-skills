# Implementation brief: ui-video-feed workflow skill

Approved 2026-12-19. Source: the "Latest videos section" brief (Serve513 podcast
section, shawn-sandy/513 PR #983).

**Goal:** Add a workflow skill to agent-ui-skills that builds a video feed section in
whatever site the agent is in, from any video platform, with YouTube as the worked
example.

**Scope:**

1. `skills/ui-video-feed/`, `metadata.kind: workflow`; SKILL.md under 100 lines with
   the "Clarify when needed" section.
2. A platform-neutral procedure: ask the platform and source (playlist, channel or
   account), then count, aspect ratio, copy and theme; map every platform to one common
   video shape (id, title, date, cover, watch link, embed link); then build the cards,
   play mark, `<dialog>` player and no-JS fallback in the site's own stack.
3. Platform references, one file each. YouTube ships first as the full example,
   carrying the Atom feed, Data API, stored snapshot, API key, cover order and CSP
   guidance from the original brief.
4. A short template for adding another platform later: feed source, auth, ordering,
   covers, embed host, ID rules, failure modes.
5. `evals/ui-video-feed.json` with the three required scenarios, and a README line.

**Constraints:** Follow section 9 of the spec; reuse `ui-dialog` and `ui-compose`. The
core procedure names no platform; hostnames and API details live only in platform
references. If a platform hostname trips the lint or external-resource guard, stop and
ask. Non-goals: server code, and any reference beyond YouTube for now.

**Acceptance criteria:**

1. `npm run check` passes.
2. The skill asks for platform, count and ratio when missing (defaults 4, 16:9).
3. Evals cover YouTube on a server site, YouTube on a static site, and an unsupported
   platform, where the skill says so and offers to draft a reference from the template
   rather than guessing.
4. A live run in one real site meets the original brief's acceptance criteria.

**Delivery:** Feature branch, check output and a PR. Merging is a separate decision.
