#!/usr/bin/env bash
# Sets an issue's Estimate (a number field, in days) on the project board in
# scripts/repo-config.sh, adding the issue to the board if it isn't there yet.
#
# Usage: board-estimate.sh <issue-number> <days>     e.g. board-estimate.sh 12 2
#
# Needs GH_TOKEN (or gh auth) with the `project` scope, so it only works from a local session:
# cloud sessions can't reach the board.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=repo-config.sh
. "$here/repo-config.sh"
if [ -z "${PROJECT_OWNER:-}" ] || [ -z "${PROJECT_NUMBER:-}" ]; then
  echo "No project board configured (PROJECT_OWNER / PROJECT_NUMBER in scripts/repo-config.sh)." >&2
  exit 1
fi
REPO="$(bash "$here/repo.sh")"
PROJECT="/${PROJECT_OWNER_TYPE:-users}/$PROJECT_OWNER/projectsV2/$PROJECT_NUMBER"
number="${1:?usage: board-estimate.sh <issue-number> <days>}"
days="${2:?usage: board-estimate.sh <issue-number> <days>}"

field_id="$(gh api "$PROJECT/fields" --jq '.[] | select(.name == "Estimate") | .id')"
if [ -z "$field_id" ]; then
  echo "The board has no Estimate field; add a Number field named Estimate." >&2
  exit 1
fi

issue_id="$(gh api "repos/$REPO/issues/$number" --jq .id)"
item="$(gh api -X POST "$PROJECT/items" -f type=Issue -F id="$issue_id" --jq .id 2>/dev/null || true)"
[[ "$item" =~ ^[0-9]+$ ]] || item=""
for _ in 1 2 3 4 5 6; do
  [ -n "$item" ] && break
  item="$(gh api "$PROJECT/items?per_page=100" --paginate \
    --jq ".[] | select(.content.number == $number) | .id" | head -n 1)"
  [ -n "$item" ] || sleep 5
done
if [ -z "$item" ]; then
  echo "Issue #$number isn't on the board and couldn't be added." >&2
  exit 1
fi

printf '{"fields":[{"id":%s,"value":%s}]}' "$field_id" "$days" |
  gh api -X PATCH "$PROJECT/items/$item" --input - >/dev/null
echo "Issue #$number: Estimate -> $days"
