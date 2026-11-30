#!/usr/bin/env bash
# Creates the labels the issue forms, skills, and workflows use (see "Issues and board" in
# .claude/rules/claude.md). Safe to re-run: existing labels are left alone.
#
# Usage: bash scripts/setup-labels.sh      (needs gh auth with write access to the repo)
set -euo pipefail

repo="$(bash "$(dirname "$0")/repo.sh")"

label() {
  if gh api "repos/$repo/labels" -f name="$1" -f color="$2" -f description="$3" >/dev/null 2>&1; then
    echo "created $1"
  else
    echo "exists  $1"
  fi
}

label type/feature 1d76db 'A new user-visible capability'
label type/bug d73a4a 'Something is broken'
label type/chore c5def5 'Maintenance, tooling, or CI with no user-visible change'
label type/spike fbca04 'Time-boxed investigation; output is a decision or doc'
for area in mobile backend api auth ui domain ci docs; do
  label "area/$area" ededed "Touches $area"
done
label blocked b60205 'Waiting on something else'
label backend-preview 5319e7 'Changes packages/backend/amplify/: the PR gets its own backend (preview/ branch)'
label status/in-progress 0e8a16 'Signal: Board status workflow moves the card to In Progress'
label status/needs-review 0e8a16 'Signal: Board status workflow moves the card to Needs Review'
