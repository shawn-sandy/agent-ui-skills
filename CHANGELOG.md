# Changelog

All notable changes to auk are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project follows
[semantic versioning](https://semver.org/) from 1.0.0 under the
[stability contract](docs/component-spec.md#10-stability-contract). Before 1.0.0, a
minor release may still change the public surface.

## Unreleased

### Changed

- Components build with the auk components the project already has. A skill that
  contains another auk component names it and reuses it; without it, the build writes
  plain HTML and says so, and it flags any existing component it left out. This
  replaces the compose skill's rule of building a missing sibling first.
- `ui-dialog` and `ui-popover`: the header close is an icon-only auk button carrying
  `data-part="close"`. The `auk-dialog-close` class and the close's colour, border,
  radius and font properties are removed; theme the close through `--auk-button-*`.
  `--auk-dialog-close-size` and `--auk-popover-close-size` now size only a close written
  as a plain button, in a project without the auk button.
- `ui-button`, `ui-dialog` and `ui-popover`: the minimum target size falls back to
  `max(44px, 2.75rem)`, so it stays at 44 by 44 pixels when the root font is below
  16px. Dialog and popover now claim 2.5.8 Target Size (Minimum) for their close.

### Fixed

- `ui-dialog`: the React example's `title` prop no longer clashes with the native
  `title` attribute's type.
- The Claude plugin manifest no longer carries a `$schema` key, which plugin sync
  reported as an unrecognized field.

## 0.1.0 - 2026-12-19

### Changed

- Renamed the plugin, marketplace and repository from `agent-ui-skills` 0.4.0 to
  `auk`, and reset the version to 0.1.0. Skills now load as `auk:ui-button` and so on;
  the README explains how to move an existing install (#48).
- The `@claude` workflow now runs only for repository owners, members and
  collaborators (#54).

### Added

- `ui-video-feed`, a workflow skill that builds a latest-videos section with a modal
  player, with YouTube as its first platform reference (#47).

### Fixed

- `ui-video-feed`: one-click play with fullscreen, late covers and a trimmed
  description (#50).
- `ui-dialog`: the dialog stays open on drag release, openers are delegated, and page
  scroll is locked while it is open (#52).
- `ui-tabs`: follows the reading direction in right-to-left layouts and ignores
  nested tab sets (#51).
- `ui-button`: unavailable submits are blocked and pointer feedback is restored (#53).

## 0.x under the name agent-ui-skills

Before the rename, the project shipped as `agent-ui-skills`, from 0.2.0 to 0.4.0.
`docs/evaluations.md` and `docs/vendor-support.md` record runs made against 0.2.0 on
2026-09-02 and against 0.4.0 on 2026-09-04. Those releases have no changelog entries
of their own.
