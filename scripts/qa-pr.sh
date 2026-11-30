#!/usr/bin/env bash
# Switches the current worktree to a pull request and serves it to Expo Go over a tunnel.
#
# Usage: qa-pr.sh <PR#>   check out the PR here, install dependencies only if they changed,
#                         start the tunnel, print the exp:// URL and a QR code
#        qa-pr.sh --done  stop the tunnel and switch back to the branch you started from
#
# Refuses to switch while tracked files have uncommitted changes. Only one tunnel runs at a
# time: Metro uses port 8081, and starting a tunnel stops any other.
set -euo pipefail

# Everything runs inside main(), which bash parses in full before executing: checking out the
# PR can replace this file on disk, and bash otherwise reads scripts as it goes.
main() {
  cd "$(git rev-parse --show-toplevel)"
  local state tunnel
  state="$(git rev-parse --git-dir)/qa-pr-return"
  tunnel=apps/mobile/scripts/expo-tunnel.sh

  if [ "${1:-}" = "--done" ]; then
    bash "$tunnel" stop || true
    if [ ! -f "$state" ]; then
      echo "no QA checkout to return from"
      return 0
    fi
    require_clean
    local before target
    before="$(git rev-parse HEAD)"
    target="$(cat "$state")"
    git checkout -q "$target"
    rm -f "$state"
    install_if_changed "$before"
    echo "back on $target"
    return 0
  fi

  local pr="${1:-}"
  if ! [[ "$pr" =~ ^[0-9]+$ ]]; then
    echo "usage: $(basename "$0") <PR#> | --done" >&2
    return 1
  fi

  if lsof -nP -iTCP:8081 -sTCP:LISTEN >/dev/null 2>&1 && ! pgrep -f "expo start.*--tunnel" >/dev/null; then
    echo "Port 8081 is in use by something other than an Expo tunnel (your own \`expo start\`?)." >&2
    echo "Stop it, then run this again." >&2
    return 1
  fi

  require_clean
  local before
  before="$(git rev-parse HEAD)"
  # Remember where the user started; QA-ing several PRs in a row still returns there.
  if [ ! -f "$state" ]; then
    git symbolic-ref -q --short HEAD >"$state" || git rev-parse HEAD >"$state"
  fi
  # The PR's branch can't be checked out here if another worktree has it; use a detached HEAD.
  if ! gh pr checkout "$pr"; then
    echo "checking out PR #$pr detached instead" >&2
    gh pr checkout "$pr" --detach
  fi
  echo "PR #$pr at $(git rev-parse --short HEAD)"
  install_if_changed "$before"

  # --clear: Metro's cache may hold the previous branch's bundle.
  EXPO_TUNNEL_CLEAR=1 bash "$tunnel" start >/dev/null

  # Non-interactive Expo prints neither the URL nor a QR code, so read the tunnel host from the
  # dev server's manifest.
  local host=""
  for _ in $(seq 1 60); do
    host="$(curl -sf -H 'expo-platform: ios' -H 'accept: application/expo+json,application/json' \
      http://localhost:8081 2>/dev/null |
      node -e 'let s="";process.stdin.on("data",(d)=>(s+=d)).on("end",()=>{try{const m=JSON.parse(s);console.log(m.extra?.expoClient?.hostUri??"")}catch{}})' ||
      true)"
    [ -n "$host" ] && break
    sleep 2
  done
  # Expo tunnels used *.exp.direct and now use *.on.expo.app.
  if [[ "$host" != *.exp.direct && "$host" != *.on.expo.app ]]; then
    echo "Could not read the tunnel URL from the dev server (got '${host}'). Log:" >&2
    tail -n 30 apps/mobile/.expo-tunnel.log >&2
    return 1
  fi

  local url="exp://$host"
  echo "$url" >apps/mobile/.expo-tunnel.url
  echo "$url"
  node -e 'require("qrcode-terminal").generate(process.argv[1], { small: true }, console.log)' "$url"
}

require_clean() {
  if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
    echo "Uncommitted changes to tracked files; commit them first:" >&2
    git status --short --untracked-files=no >&2
    exit 1
  fi
}

# `yarn install` only when the dependency manifests differ from revision $1.
install_if_changed() {
  if git diff --quiet "$1" HEAD -- yarn.lock .yarnrc.yml '*package.json'; then
    echo "dependencies unchanged; skipping yarn install"
  else
    yarn install
  fi
}

main "$@"
exit
