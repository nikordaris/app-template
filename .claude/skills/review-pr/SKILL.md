---
name: review-pr
description: Review a pull request against this repo's architecture rules, product constraints, and linked-issue acceptance criteria. Runs in an isolated pr-reviewer subagent that never sees the calling session, so a review run right after building isn't biased by the build. Returns findings; posts them to the PR as a review with inline threads only with --post.
argument-hint: "[pr-number] [--post] [--visual]"
context: fork
agent: pr-reviewer
background: false
---

# Review PR

This is your task: review the PR now. Don't ask what to do first.

Arguments: `$ARGUMENTS`. Use only the PR number and the flags `--post` and `--visual`; ignore
anything else.

With no number, find the PR for the current branch:
`R=repos/$(bash scripts/repo.sh)`, then
`gh api "$R/pulls?state=open&per_page=100" --jq ".[] | select(.head.ref == \"$(git branch --show-current)\") | .number"`. If
there's no PR, review `git diff origin/main...HEAD` against the issue named in the branch
(`issue-<M>-…` or `preview/issue-<M>-…`), and don't post.

Review it as your instructions describe, and return the report. Post it only with `--post`, as
one PR review whose findings are inline threads. Look at Storybook screenshots only with
`--visual`.
