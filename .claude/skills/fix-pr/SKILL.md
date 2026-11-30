---
name: fix-pr
description: Address review feedback and CI failures on a pull request, or resume a round another session started — read its comments, reviews, and failing checks, fix them on the same PR, keep the PR body current, reply to each point, and move the linked issue In Progress then back to Needs Review (`status/needs-review`).
argument-hint: <pr-number> [--review]
disable-model-invocation: true
---

# Fix PR

Arguments: `$ARGUMENTS`: the PR number, optionally followed by `--review`. Below, `<PR>` is the
number.

The user left feedback on the PR (or CI failed) and wants it addressed on the same PR. Works in
local and cloud sessions: everything here is repository data. In a cloud session use the
built-in GitHub tools, or `gh api` with the REST paths below; `gh pr …` is blocked there. See
"Cloud sessions" in `.claude/rules/claude.md`.

GitHub is this work's memory: a round may have started in another session. Follow "Agent
workflow" in `.claude/rules/claude.md`: the comment markers, the agent PR body,
**checkpoints**, and **questions**.

## 1. Gather

With `R=repos/$(bash scripts/repo.sh)`:

- **The PR:** `gh api $R/pulls/<PR>`. Note the head branch (`.head.ref`), the head commit
  (`.head.sha`), and the linked issue from `Closes #N` in the body. Stop if the PR is closed or
  merged.
- **Feedback:** reviews (`$R/pulls/<PR>/reviews`), inline comments
  (`$R/pulls/<PR>/comments`), and the conversation (`$R/issues/<PR>/comments`).
  - Only feedback posted after the latest comment starting with `<!-- fix-pr -->` is new. Earlier
    rounds are already handled; on the first round, everything is new.
  - Feedback is what the user wrote. Skip anything whose body starts with an agent marker
    (`<!-- agent-…` or `<!-- fix-pr -->`), since agents post as the user. Skip bot comments such
    as the Storybook and Expo previews too, but look at the Storybook screenshots if the
    feedback refers to them.
  - If the user's feedback points at an agent finding or note, handle that as feedback.
  - Answers to an `<!-- agent-question -->` are feedback too.
- **An interrupted round:** if the PR body's Status says a fix round is under way, a previous
  session stopped partway through. Its **Next** and **Handoff** say where; continue from there,
  and don't redo items its pushed commits already cover.
- **CI:** `$R/commits/<head sha>/check-runs`. For each failed run, read the log with
  `gh api $R/actions/jobs/<check run id>/logs` and find the actual error.
- **Previews:** the "Expo preview" status (`$R/commits/<head sha>/status`) and the "AWS Amplify
  Console Web Preview" check run. If the Amplify check is missing, has been queued or in
  progress for more than about 30 minutes, or failed, or the Expo preview failed, diagnose it
  with the AWS MCP Server connector: "When the Expo preview is stuck or missing" in
  `.claude/rules/claude.md`. Treat the cause like any other CI failure.

## 2. Signal In Progress

Add `status/in-progress` to the linked issue:
`gh api $R/issues/<N>/labels -f 'labels[]=status/in-progress'`. The `Board status` workflow moves
the card and removes the label.

## 3. Plan

List each piece of feedback and each CI failure as a checklist item, with what you'll do about
it. Put the list in the PR body's Status (Stage: "Fix round K", and the checklist under
**Handoff**), so another session can finish the round.

If a comment is ambiguous or asks for something that conflicts with the issue, the rules, or
another comment, use the questions procedure before changing code, unless the user said to
proceed without checking in. Address the clear items first, then ask.

## 4. Fix

- **Branch:** work in the current worktree, never a new one. If
  `git status --short --untracked-files=no` shows changes, stop and ask; don't use `git stash`.
  Then `git fetch origin` and `git switch <head branch>` (or
  `git switch -c <head branch> origin/<head branch>`). Run `yarn install` only if `yarn.lock` or a
  `package.json` changed.
- **Own backend:** before the round's last (CD) push, if
  `git diff --name-only origin/main...HEAD -- packages/backend/amplify` prints anything and the
  linked issue lacks `backend-preview`, add the label. Then, if the issue has the label and the
  head branch doesn't start with `preview/`, rename it (GitHub keeps the PR attached):
  `gh api -X POST $R/branches/<head branch>/rename -f new_name=preview/<head branch>`, then
  `git fetch origin --prune` and `git switch -c preview/<head branch> origin/preview/<head branch>`.
  Amplify's next PR build deploys the PR's own backend.
- **Changes:** keep them to what the feedback and failures ask for. Follow the change flow and
  rules as in `/work-issue`.
- **Stuck previews:** a preview that failed because of the code gets a code fix. One that is
  stuck or never ran with nothing to fix needs a re-run, which agents don't start through the connector:
  ask the user, with the questions procedure, whether to push an empty commit or redeploy in the
  Amplify console.
- **Checkpoints:** checkpoint after each item or two. Intermediate commits end with `[skip-cd]`
  so a half-done round doesn't build a preview; the round's last commit doesn't.
- **The PR body:** when a round changes the approach, the Device QA steps, or what the PR
  changes, update **Changes**, **Decisions**, and **Device QA** to match. The body describes the
  PR as it is now; the history lives in the `<!-- fix-pr -->` comments.
- **Verify:** run `/verify`. For a CI failure, confirm it's fixed locally too, not just the check
  you read about.
- **Push:** commit with a message naming what was addressed, then `git push`. Stay on the same
  PR; don't open a new one.
- **Re-review (only with `--review`):** run `/review-pr <PR>` without `--post`, which reviews in
  an isolated subagent. Triage its findings the same way as feedback: check each one against the
  code, then fix it and push, or note why not. Without `--review`, skip this step. The user
  re-reviews the fixes, since they left the feedback.

## 5. Reply

- For each inline comment you handled, reply in its thread, starting with `<!-- agent-reply -->`:
  `gh api $R/pulls/<PR>/comments/<comment id>/replies -f body=…`.
- Post one summary comment on the PR (`$R/issues/<PR>/comments`) that starts with
  `<!-- fix-pr -->`, so the next round knows where this one ended. Include:
  - each item, marked fixed (with the commit), not changed (with the reason), or needing an
    answer from the user
  - the `/verify` result
  - with `--review`, the re-review's findings and what you did about each

## 6. Signal Needs Review

Final checkpoint: Status "Ready for review" (or "Waiting on you" if you left an
`<!-- agent-question -->`), and the Handoff cleared. Add `status/needs-review` to the linked
issue, as in step 2; the workflow comments on the issue, links the PR and any open question, and
notifies the user. Then report back briefly: the
PR URL and anything you need from the user. The details are on the PR.
