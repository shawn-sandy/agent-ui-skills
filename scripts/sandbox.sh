#!/usr/bin/env bash
# Cross-framework sandbox helper (docs/sandbox.md). Everything under sandbox/ is
# git-ignored and agent-built; this script only installs, builds and tests it.
#
#   bash scripts/sandbox.sh install   install each stack's own dependencies
#   bash scripts/sandbox.sh build     run each stack's `npm run build`
#   bash scripts/sandbox.sh test [..] run the sandbox Playwright suite (args pass through)
#   bash scripts/sandbox.sh all       install, build, test, then check git status
#   bash scripts/sandbox.sh clean     confirm git status shows nothing from sandbox/
#
# SANDBOX_STACKS=html,react limits the stacks; PW_CHANNEL=chrome uses installed Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."

STACKS="${SANDBOX_STACKS:-html,react,astro}"

each_stack() {
  local stack
  for stack in ${STACKS//,/ }; do
    local dir="sandbox/$stack"
    if [ ! -f "$dir/package.json" ]; then
      printf '   skip %s: no %s/package.json (build the pages first, docs/sandbox.md)\n' "$stack" "$dir"
      continue
    fi
    printf '\n== %s: %s\n' "$stack" "$*"
    (cd "$dir" && "$@")
  done
}

clean_check() {
  local dirty
  dirty=$(git status --porcelain --untracked-files=all -- sandbox)
  if [ -n "$dirty" ]; then
    printf 'sandbox/ output is visible to git:\n%s\n' "$dirty"
    return 1
  fi
  printf 'git status is clean of sandbox/ output\n'
}

case "${1:-}" in
  install) each_stack npm install --no-audit --no-fund ;;
  build) each_stack npm run build ;;
  test) shift; npx playwright test -c playwright.sandbox.config.ts "$@" ;;
  clean) clean_check ;;
  all)
    each_stack npm install --no-audit --no-fund
    each_stack npm run build
    status=0
    npx playwright test -c playwright.sandbox.config.ts || status=$?
    clean_check
    exit "$status"
    ;;
  *) sed -n '2,13p' "$0"; exit 2 ;;
esac
