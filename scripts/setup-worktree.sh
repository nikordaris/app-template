#!/usr/bin/env bash
# Populates a freshly created git worktree with gitignored files (node_modules,
# local env/config) copied from an existing worktree, then runs yarn install
# to reconcile any dependency drift.
#
# Usage: setup-worktree.sh <source-worktree-root> <dest-worktree-root>
set -euo pipefail

SRC="${1:?usage: setup-worktree.sh <source-worktree-root> <dest-worktree-root>}"
DST="${2:?usage: setup-worktree.sh <source-worktree-root> <dest-worktree-root>}"

if [ "$SRC" = "$DST" ]; then
  echo "source and destination are the same worktree, nothing to do" >&2
  exit 0
fi

copy() {
  local rel="$1"
  local src="$SRC/$rel"
  local dst="$DST/$rel"

  if [ ! -e "$src" ] || [ -e "$dst" ]; then
    return 0
  fi

  mkdir -p "$(dirname "$dst")"
  # -c clones on APFS (instant, copy-on-write); falls back to a regular copy
  # when cloning isn't supported (e.g. different volume).
  cp -Rc "$src" "$dst" 2>/dev/null || { rm -rf "$dst"; cp -R "$src" "$dst"; }
  echo "copied $rel"
}

# Every workspace location (the root reports as "."), so new packages are picked
# up without editing this script.
workspaces=$(cd "$SRC" && yarn workspaces list --json |
  node -e 'require("readline").createInterface({ input: process.stdin }).on("line", (l) => console.log(JSON.parse(l).location))')

while IFS= read -r workspace; do
  [ "$workspace" = "." ] && workspace=""
  copy "${workspace:+$workspace/}node_modules"
done <<<"$workspaces"

copy "apps/mobile/.env"
copy "packages/backend/amplify_outputs.json"
copy "packages/backend/.amplify"

echo "reconciling dependencies with yarn install..."
(cd "$DST" && yarn install)

echo "worktree setup complete: $DST"
