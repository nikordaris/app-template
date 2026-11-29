---
name: qa-pr
description: Serve a pull request to Expo Go on the user's phone from the current worktree — switch to the PR's branch, start a tunnel, and show a QR code plus the PR's device QA checklist. `/qa-pr --done` switches back.
argument-hint: '<pr-number> | --done'
disable-model-invocation: true
allowed-tools: Bash(git show origin/main\:scripts/qa-pr.sh) Bash(bash -s -- *) Bash(gh pr view *) Bash(gh issue view *) Bash(git status *)
---

# QA PR on device

Arguments: `$ARGUMENTS`

This runs in the worktree the user already has open. Never create a new worktree: setting one
up costs a full dependency install. It needs the user's laptop, since the phone reaches it
through an Expo tunnel. In a cloud session, say it can't run there and stop.

If the PR already has an "Expo preview" comment, the user can scan that QR code instead, with no
laptop needed. Use this skill to test against the user's own sandbox, or when the PR has no
preview yet. If the preview is stuck pending, say why ("When the Expo preview is stuck or
missing" in `.claude/rules/claude.md`) before falling back to the tunnel.

Always run the script from `main`, not the checked-out copy: a PR branch may predate the script
or change it.

```bash
git show origin/main:scripts/qa-pr.sh | bash -s -- <args>
```

## Switch back (`--done`)

Run the script with `--done`. It stops the tunnel, checks out the branch the user started
from, and reinstalls dependencies only if they differ. If it refuses because of uncommitted
changes, show them and ask what to do. Don't use `git stash`, which is shared with the user's
other worktrees.

## Set up (`<N>`)

1. `git status --short --untracked-files=no`. If tracked files have changes, stop and ask: the
   user can commit them first (a WIP commit is fine), or pick another worktree.
2. `gh pr view <N> --json number,title,state,headRefName,body,files,closingIssuesReferences`.
   If the PR is closed or merged, say so and ask whether to continue.
3. If any changed file is under `packages/backend/amplify/`, warn before starting: the app will
   talk to the user's personal sandbox (this worktree's `amplify_outputs.json`), which doesn't
   have this PR's backend changes. Offer to run `yarn workspace @app/backend sandbox` after
   the switch, which deploys the PR's backend to that sandbox and needs AWS SSO. Only run it if
   the user says yes. Without it, QA only the parts that don't depend on the backend change.
4. Run the script with `<N>`. It:
   - checks out the PR (detached if another worktree has its branch)
   - runs `yarn install` only if dependencies changed
   - starts the tunnel, then prints the `exp://` URL and a QR code

   Only one tunnel runs at a time, so this replaces any running one.
5. Reply with:
   - the QR code, copied verbatim into a code block, and the `exp://` URL (Expo Go → scan, or
     paste the URL)
   - the device QA checklist: the PR body's **Device QA** section; otherwise the linked issue's
     **How to QA on device** (`gh issue view <M>`); otherwise 3–6 steps you derive from the
     diff, marked as derived
   - a reminder to run `/qa-pr --done` to switch back

## After the user reports back

- Summarize what passed and failed against the checklist.
- Offer to post the summary on the PR with `gh pr comment <N> --body-file <file>`. Post only
  when the user agrees.
- For failures, offer to fix them on the PR branch (if it's checked out here rather than
  detached) or to file them with `/new-issue`.
