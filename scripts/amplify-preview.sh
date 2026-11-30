#!/usr/bin/env bash
# Amplify Hosting build steps that differ between branch builds and PR previews (amplify.yml).
#
# Modes, from Amplify's build environment:
#   branch  - a branch build (main). Deploys its backend and exports the web app, as before.
#   own     - a PR from a `preview/*` branch. Deploys its own backend as Amplify branch `pr-<N>`
#             (tagged Stage=preview, deleted with the PR).
#   shared  - any other PR. No backend deploy; the app points at main's backend.
#
# main's build also publishes its `amplify_outputs.json`, which shared PRs download, and
# `expo-go.html`, the phone link in every PR's "Expo preview" comment.
# Every PR build publishes `amplify_outputs.json` and `preview.json` ({ "commit": ... }) at the
# root of its preview site. .github/workflows/app-preview.yml publishes each push's EAS Update
# with main's config, or with a `preview/*` PR's own config from its site
# (scripts/app-preview-resolve.sh).
#
# A PR build skips its work (no backend deploy, no outputs) when it's already out of date: a newer
# job is queued for the same `pr-<N>` branch, or its commit says `[skip-cd]`. Amplify honors
# `[skip-cd]` on pushes but not on the build it starts when a PR opens. Amplify can't cancel a
# build when a new commit arrives; it queues the new one behind it, so skipping early is what
# gets the latest commit built sooner. The site then carries a preview.json with `skipped` set,
# and app-preview.yml publishes nothing for it. A skipped `preview/*` build still republishes the
# PR backend's amplify_outputs.json when that backend exists: app-preview.yml reads it on every
# push (scripts/app-preview-resolve.sh).
#
# Usage: amplify-preview.sh mode | backend | outputs | artifact
set -euo pipefail

SHARED_BACKEND_BRANCH=main
root="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=repo-config.sh
. "$root/scripts/repo-config.sh"

mode() {
  if [ -z "${AWS_PULL_REQUEST_ID:-}" ]; then
    echo branch
    return
  fi
  local source="${AWS_PULL_REQUEST_SOURCE_BRANCH:-}"
  if [ -z "$source" ]; then
    # Documented for PR builds, but if it's ever missing, show what Amplify does provide and fall
    # back to shared.
    echo "amplify-preview: AWS_PULL_REQUEST_SOURCE_BRANCH is unset; PR variables:" \
      "$(env | grep -o '^AWS_PULL_REQUEST[A-Z_]*' | tr '\n' ' ')" >&2
  fi
  case "$source" in
    preview/*) echo own ;;
    *) echo shared ;;
  esac
}

# Shared PRs take main's outputs from main's site, where main's build publishes them (below).
# `ampx generate outputs --branch main` refuses while main is deploying, which is ~10 minutes
# after every merge, so it's only the fallback (e.g. before main has published the file), with
# retries.
shared_outputs() {
  local url="https://$SHARED_BACKEND_BRANCH.${AWS_APP_ID:?}.amplifyapp.com/amplify_outputs.json"
  local out="$root/apps/mobile/amplify_outputs.json"
  if curl -fsSL "$url" -o "$out" &&
    node -e 'process.exit(require(process.argv[1]).data?.url ? 0 : 1)' "$out" 2>/dev/null; then
    echo "amplify-preview: using $url" >&2
    return
  fi
  rm -f "$out"
  echo "amplify-preview: $url unavailable; asking ampx for $SHARED_BACKEND_BRANCH's outputs" >&2
  local attempt
  for attempt in 1 2 3 4 5 6 7 8 9 10 11 12; do
    if AWS_BRANCH="$SHARED_BACKEND_BRANCH" yarn workspace @app/backend generate:outputs:remote; then
      return
    fi
    echo "amplify-preview: attempt $attempt failed (main may be deploying); retrying in 60s" >&2
    sleep 60
  done
  echo "amplify-preview: could not get $SHARED_BACKEND_BRANCH's outputs" >&2
  return 1
}

# Why this PR build should skip its work, or nothing. Any lookup that fails lets the build run.
skip_reason() {
  [ "$current" = branch ] && return
  # Only the summary line, where this repo puts `[skip-cd]`: a body that merely mentions it
  # mustn't skip the build.
  local message
  message="$(git -C "$root" log -1 --format=%s "${AWS_COMMIT_ID:-HEAD}" 2>/dev/null ||
    git -C "$root" log -1 --format=%s HEAD 2>/dev/null || true)"
  case "$message" in
    *'[skip-cd]'*)
      echo "commit says [skip-cd]"
      return
      ;;
  esac
  if [ -z "${AWS_JOB_ID:-}" ] || [ -z "${AWS_APP_ID:-}" ] || [ -z "${AWS_BRANCH:-}" ]; then
    return
  fi
  local jobs newest
  if ! jobs="$(aws amplify list-jobs --app-id "$AWS_APP_ID" --branch-name "$AWS_BRANCH" \
    --max-items 10 --query 'jobSummaries[].jobId' --output text 2>&1)"; then
    echo "amplify-preview: can't list jobs to check for a newer one; building anyway: $jobs" >&2
    return
  fi
  newest="$(tr -s '[:space:]' '\n' <<<"$jobs" | grep -E '^[0-9]+$' | sort -n | tail -1 || true)"
  if [ -n "$newest" ] && [ "$((10#$newest))" -gt "$((10#$AWS_JOB_ID))" ]; then
    echo "job $((10#$newest)) for a newer commit is queued"
  fi
}

# The backend step decides once, before the deploy; the later steps in the same build reuse it.
skip_file="$root/.amplify-preview-skip"

# Tapping a QR code in a PR's "Expo preview" comment on a phone can't open Expo Go: GitHub only
# allows http(s) links. The comment links to main's site, expo-go.html?group=<update group id>,
# and this page forwards to the exp:// URL the QR code encodes. It lives on main's site so it's
# there before a PR's first Amplify build finishes. Only a UUID is accepted, so the page can't be
# used to redirect anywhere else. Skipped until `eas init` has given the app an EAS project.
expo_go_page() {
  local project
  project="$(node -p "require('$root/apps/mobile/app.json').expo.extra?.eas?.projectId ?? ''")"
  if [ -z "$project" ]; then
    echo "amplify-preview: no EAS projectId in apps/mobile/app.json; skipping expo-go.html" >&2
    return
  fi
  cat >"$1" <<HTML
<!doctype html>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${APP_DISPLAY_NAME:-App} preview</title>
<p><a id="open" hidden>Open in Expo Go</a></p>
<script>
  var group = new URLSearchParams(location.search).get('group') || '';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(group)) {
    var url = 'exp://u.expo.dev/${project}/group/' + group;
    var link = document.getElementById('open');
    link.href = url;
    link.hidden = false;
    location.href = url;
  }
</script>
HTML
}

# A PR preview site's landing page. The site only carries this PR's backend config.
pr_page() {
  printf '<!doctype html>\n<meta charset="utf-8" />\n<p>%s PR #%s preview site (%s).</p>\n' \
    "${APP_DISPLAY_NAME:-App}" "${AWS_PULL_REQUEST_ID:-}" "$2" >"$1"
}

current="$(mode)"
echo "amplify-preview: mode=$current branch=${AWS_BRANCH:-} pr=${AWS_PULL_REQUEST_ID:-}" >&2
skipped="$(cat "$skip_file" 2>/dev/null || true)"

case "${1:-}" in
  mode)
    echo "$current"
    ;;
  backend)
    skipped="$(skip_reason)"
    if [ -n "$skipped" ]; then
      printf '%s\n' "$skipped" >"$skip_file"
      echo "amplify-preview: skipping this build ($skipped)" >&2
    elif [ "$current" = shared ]; then
      echo "amplify-preview: shared-backend PR; skipping backend deploy" >&2
    else
      yarn workspace @app/backend deploy:pipeline
    fi
    ;;
  outputs)
    if [ -n "$skipped" ] && [ "$current" = own ]; then
      # The backend wasn't redeployed, but its config is unchanged; keep it on the site. Before
      # the first deploy there's no backend to read, and that's fine.
      yarn workspace @app/backend generate:outputs:remote ||
        echo "amplify-preview: skipped build; no backend outputs yet" >&2
    elif [ -n "$skipped" ]; then
      echo "amplify-preview: skipped build; no outputs" >&2
    elif [ "$current" = shared ]; then
      shared_outputs
    else
      yarn workspace @app/backend generate:outputs:remote
    fi
    ;;
  artifact)
    if [ -n "$skipped" ]; then
      dist="$root/apps/mobile/dist"
      rm -rf "$dist"
      mkdir -p "$dist"
      COMMIT="${AWS_COMMIT_ID:-}" MODE="$current" SOURCE="${AWS_PULL_REQUEST_SOURCE_BRANCH:-}" \
        SKIPPED="$skipped" node -e 'const e = process.env; console.log(JSON.stringify(
          { commit: e.COMMIT, mode: e.MODE, source: e.SOURCE, skipped: e.SKIPPED }))' \
        >"$dist/preview.json"
      pr_page "$dist/index.html" "$current, skipped: $skipped"
      if [ -f "$root/apps/mobile/amplify_outputs.json" ]; then
        cp "$root/apps/mobile/amplify_outputs.json" "$dist/amplify_outputs.json"
      fi
    elif [ "$current" = branch ]; then
      yarn workspace @app/mobile export:web
      # Shared-backend PR previews read this instead of calling ampx (shared_outputs above). The
      # same values already ship in the web app.
      cp "$root/apps/mobile/amplify_outputs.json" "$root/apps/mobile/dist/amplify_outputs.json"
      expo_go_page "$root/apps/mobile/dist/expo-go.html"
    else
      # PR previews only need the backend config for the Expo preview; skip the web export.
      dist="$root/apps/mobile/dist"
      rm -rf "$dist"
      mkdir -p "$dist"
      cp "$root/apps/mobile/amplify_outputs.json" "$dist/amplify_outputs.json"
      printf '{ "commit": "%s", "mode": "%s", "source": "%s" }\n' "${AWS_COMMIT_ID:-}" "$current" \
        "${AWS_PULL_REQUEST_SOURCE_BRANCH:-}" >"$dist/preview.json"
      pr_page "$dist/index.html" "$current"
    fi
    ;;
  *)
    echo "usage: $0 mode | backend | outputs | artifact" >&2
    exit 2
    ;;
esac
