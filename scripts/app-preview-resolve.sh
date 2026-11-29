#!/usr/bin/env bash
# Decides what .github/workflows/app-preview.yml does for one event, and writes the answer to
# $GITHUB_OUTPUT (stdout when unset):
#
#   number         PR number ('' when there's nothing to do)
#   sha            commit to publish and report on
#   action         publish | report-failure | wait | none
#   config_url     site whose amplify_outputs.json the app is built with (publish only)
#   note           extra line for the PR comment ('' when none)
#   status_state   "Expo preview" status to set for action wait/none ('' to leave it alone)
#   status_description
#
# The app only reads the backend's URL, region, and Cognito ids from amplify_outputs.json, and
# those never change for a backend. So the preview doesn't wait for each Amplify build:
#   - Other PRs use main's backend: publish on every push with main's config.
#   - `preview/*` PRs have their own backend at https://pr-<N>.<app>.amplifyapp.com: publish on
#     every push once that site has a config. Before the first deploy there's none, so wait for
#     Amplify's check, and publish again when it completes (the backend is then current).
#     Amplify posts no check for a build that was queued behind another build of the same PR, so
#     when an older commit's check completes and the PR's head is still waiting, publish the head.
#
# Env: EVENT (pull_request | check_run), SHA, BRANCH, AMPLIFY_APP_ID, GITHUB_REPOSITORY;
# PR for pull_request; URL (the check's details URL) and CONCLUSION for check_run.
set -euo pipefail

: "${EVENT:?}" "${SHA:?}" "${AMPLIFY_APP_ID:?}" "${GITHUB_REPOSITORY:?}"
out="${GITHUB_OUTPUT:-/dev/stdout}"

site() { printf 'https://%s.%s.amplifyapp.com' "$1" "$AMPLIFY_APP_ID"; }

# Whether a site publishes a backend config the app can use.
has_config() {
  curl -fsSL "$1/amplify_outputs.json" 2>/dev/null | jq -e '.data.url' >/dev/null 2>&1
}

backend_note() {
  printf "This PR's backend may not have %s's changes yet. If it changes the backend, give Amplify about 10 minutes to deploy it." "${1::7}"
}

finish() {
  {
    echo "number=$pr"
    echo "sha=$SHA"
    echo "action=$action"
    echo "config_url=$config_url"
    echo "note=$note"
    echo "status_state=$status_state"
    echo "status_description=$status_description"
  } >>"$out"
  exit 0
}

pr='' action=none config_url='' note='' status_state='' status_description=''

case "$EVENT" in
  pull_request) pr="${PR:?}" ;;
  check_run)
    # The details URL is the preview site when the build succeeded, and the Amplify console
    # (…/#/<app>/pr-<N>/<job>) when it failed.
    pr="$(printf '%s' "${URL:-}" |
      sed -nE -e 's#^https://pr-([0-9]+)\..*#\1#p' \
        -e 's#^https://console\.aws\.amazon\.com/amplify/.*/pr-([0-9]+)/.*#\1#p')"
    if [ -z "$pr" ]; then
      echo "::notice::${URL:-} is not a PR preview; nothing to do." >&2
      finish
    fi
    ;;
  *)
    echo "unknown EVENT $EVENT" >&2
    exit 2
    ;;
esac

own=false
case "${BRANCH:-}" in preview/*) own=true ;; esac

WAITING="Waiting for this PR's backend to deploy"

# The "Expo preview" status description on a commit.
preview_status() {
  gh api "repos/$GITHUB_REPOSITORY/commits/$1/status" \
    --jq '.statuses[] | select(.context == "Expo preview") | .description' 2>/dev/null || true
}

# A run for a commit that's no longer the PR's head publishes nothing for it. If GitHub can't say,
# treat the commit as current.
head="$(gh api "repos/$GITHUB_REPOSITORY/pulls/$pr" --jq .head.sha 2>/dev/null || echo "$SHA")"
if [ "$head" != "$SHA" ]; then
  if [ "$EVENT" = check_run ] && [ "$own" = true ] && [ "${CONCLUSION:-}" = success ] &&
    [ "$(preview_status "$head")" = "$WAITING" ] && has_config "$(site "pr-$pr")"; then
    # This older build created the PR's backend; the head's own check may never come.
    echo "::notice::Publishing ${head::7}, which was waiting for this PR's backend." >&2
    SHA="$head"
    action=publish config_url="$(site "pr-$pr")" note="$(backend_note "$SHA")"
    finish
  fi
  status_state=success status_description="Superseded by ${head::7}"
  pr=''
  finish
fi

if [ "$own" = false ]; then
  if [ "$EVENT" = pull_request ]; then
    action=publish config_url="$(site main)"
  fi
  # Amplify's check doesn't matter here: the push already published with main's config.
  [ "$action" = none ] && pr=''
  finish
fi

pr_site="$(site "pr-$pr")"
preview="$(curl -fsSL "$pr_site/preview.json" 2>/dev/null || true)"
built="$(jq -r '.commit // empty' <<<"$preview" 2>/dev/null || true)"
skipped="$(jq -r '.skipped // empty' <<<"$preview" 2>/dev/null || true)"

if [ "$EVENT" = check_run ]; then
  if [ "${CONCLUSION:-}" != success ]; then
    action=report-failure
  elif [ "$built" = "$SHA" ] && [ -n "$skipped" ]; then
    # The push already published this commit, unless it was waiting for the first deploy.
    if [ "$(preview_status "$SHA")" = "$WAITING" ]; then
      status_state=success status_description="Skipped: $skipped"
    fi
    pr=''
  elif [ "$built" = "$SHA" ]; then
    action=publish config_url="$pr_site"
  else
    echo "::notice::$pr_site/preview.json is for ${built:-nothing}, not $SHA; leaving it to the next run." >&2
    pr=''
  fi
  finish
fi

# pull_request on a `preview/*` PR.
if ! has_config "$pr_site"; then
  action=wait status_state=pending status_description="$WAITING"
  finish
fi
action=publish config_url="$pr_site"
if [ "$built" != "$SHA" ] || [ -n "$skipped" ]; then
  note="$(backend_note "$SHA")"
fi
finish
