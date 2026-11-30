---
name: verify
description: Run this repo's CI checks (typecheck, lint including the .claude/rules drift check, test, Prettier) from the repo root and report each failure with file:line. Use before opening or updating a PR, or when asked whether the tree passes CI.
allowed-tools: Bash(yarn turbo run *) Bash(yarn format:check) Bash(git diff *) Bash(git status *) Bash(gh run list *)
context: fork
agent: general-purpose
model: haiku
background: false
---

# Verify

This is your task: run the checks below now and report. Don't ask what to do first. Arguments,
if any: `$ARGUMENTS`.

Run the same checks as `.github/workflows/ci.yml`, from the repository root. All of them work
offline, including in cloud sessions. This runs in a forked subagent, so the logs stay out of the
caller's context; only the report below goes back.

1. `yarn turbo run typecheck lint test --continue --output-logs=errors-only`
   (`--continue` so one failing package doesn't hide failures in the others).
2. `yarn format:check`
3. Only if the change touches `*.stories.tsx` (check `git diff --name-only origin/main...HEAD`
   and `git status --short`): `yarn turbo run build-storybook`.

## Report

- One line per check: pass or fail.
- For each failure: the task (e.g. `@app/mobile#typecheck`), `file:line`, and the error
  message. Group repeated errors instead of listing every occurrence.
- If a failure is in files this change doesn't touch, it is probably pre-existing. Check the
  latest CI run on `main` with `gh run list --branch main --workflow CI -L 1` and say so,
  rather than treating it as caused by this change.
- If `//#lint:claude-rules` fails, the fix is `node scripts/claude-rules.mjs --write`.

Don't fix anything. The caller decides what to do with the report.
