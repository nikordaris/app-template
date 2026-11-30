#!/usr/bin/env bash
# SessionStart hook (see .claude/settings.json). Claude Code cloud sessions start from a fresh
# clone, so this installs dependencies there; locally it exits immediately.
#
# Whatever it prints is added to Claude's context, so it reports the outcome in one line.
set -uo pipefail

[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

# The VM's global `yarn` can be Yarn 1, but package.json pins Yarn 4 via `packageManager`.
# Put corepack's shims first on PATH, for this script and (via CLAUDE_ENV_FILE) for every
# command Claude runs in the session. Corepack downloads Yarn 4 from repo.yarnpkg.com, which
# the cloud network allowlist blocks; COREPACK_NPM_REGISTRY makes it fetch the same release
# (@yarnpkg/cli-dist) from registry.npmjs.org instead.
shims="$HOME/.corepack-shims"
mkdir -p "$shims"
corepack enable --install-directory "$shims" >/dev/null 2>&1
export PATH="$shims:$PATH"
export COREPACK_NPM_REGISTRY=https://registry.npmjs.org
if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  {
    echo "export PATH=\"$shims:\$PATH\""
    echo "export COREPACK_NPM_REGISTRY=$COREPACK_NPM_REGISTRY"
  } >>"$CLAUDE_ENV_FILE"
fi

log=/tmp/yarn-install.log
start=$(date +%s)
if yarn install --immutable >"$log" 2>&1; then
  echo "Cloud session setup: yarn $(yarn --version) installed dependencies in $(($(date +%s) - start))s."
else
  echo "Cloud session setup: yarn install failed; see $log. Last lines:"
  tail -n 15 "$log"
fi
exit 0
