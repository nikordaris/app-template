---
name: work-issue
description: Implement a GitHub issue end to end, or resume one another session started. Opens a draft PR at the start and keeps the plan, progress, handoff notes, decisions and questions on it, so any session can pick the work up; writes tests first, implements, runs /verify, gets an independent /review-pr, and hands the PR over for review.
argument-hint: <issue-number>
disable-model-invocation: true
---

# Work issue

Arguments: `$ARGUMENTS`: the issue number (below, `N`). A trailing `go` from older habits is
ignored: this skill never waits for plan approval.

GitHub is this work's memory, and this chat is disposable. Another session may have started it,
and another may finish it. Follow "Agent workflow" in `.claude/rules/claude.md`: the comment
markers, the agent PR body, **checkpoints**, and **questions**. In a cloud session, use the
built-in GitHub tools or `gh api` REST paths; `gh pr …` and `gh issue …` fail there.

## 1. Read the issue, and find out whether this is a start or a resume

With `R=repos/nikordaris/forming-app`: read `gh api $R/issues/N` and its `/comments`. Stop and
say why if the issue is closed or labeled `blocked`.

Look for an open PR whose body contains `Closes #N`
(`gh api "$R/pulls?state=open&per_page=100"`, then match the body).

- **None:** a fresh start. Go to step 2.
- **A draft PR:** a **resume**. Go to step 1a.
- **A ready (non-draft) PR:** it's in review. Stop and suggest `/fix-pr <PR>`.

### 1a. Resume

Rebuild the context from GitHub alone. Don't ask the user to re-explain.

- The PR body: Status (stage, next step, handoff), Plan, Progress, Decisions.
- The PR conversation (`$R/issues/<PR>/comments`). The comments from the user after the latest
  `<!-- agent-question -->` are answers. Record them as the questions procedure says, and update
  the Plan or Decisions where they change anything.
- Inline threads (`$R/pulls/<PR>/comments`) and `git log --oneline origin/main..origin/<head>`.

If the Status says it's waiting on the user, and there's no answer since the latest question
(on the PR, or in this chat), say so and stop. It's still waiting.

Otherwise, switch to the head branch. Use the same clean-tree rule as step 3, then
`git fetch origin && git switch <head>`, or `git switch -c <head> origin/<head>`. Run
`yarn install` only if dependencies differ. Add `status/in-progress`, then continue from the step
the Status's **Next** names.

## 2. Read what the issue relies on

Read every doc or decision the issue names. For feature work, also read
`.cursor/rules/product-context.mdc`, and check `docs/as-built-mvp.md` so you don't build
something deferred. If the issue asks for a deferred item, stop and say so.

If you don't yet know which code the change touches, have an `Explore` subagent find it and
report back the files, the existing patterns to follow, and the helpers to reuse. Keep only its
summary, not the files it read. Skip this when the issue already names the files.

## 3. Branch and open the draft PR

Work in the current worktree. Never create a new one: setting one up costs a full dependency
install. If `git status --short --untracked-files=no` shows changes, stop and ask. The user can
commit them first (a WIP commit is fine), or pick another worktree. Don't use `git stash`, which
is shared with the user's other worktrees.

If the issue has the `backend-preview` label, prefix the branch with `preview/`
(`preview/issue-N-<slug>`). Amplify then deploys the PR its own backend, and the Expo preview
uses it. Otherwise the PR preview shares `main`'s backend. `/new-issue` adds the label when the
planned change touches `packages/backend/amplify/`; don't re-decide it here.

```bash
before=$(git rev-parse HEAD)
git fetch origin
git switch -c issue-N-<slug> origin/main   # slug: 3-5 kebab-case words from the title
# Install only if dependencies differ from the branch you were on:
git diff --quiet "$before" HEAD -- yarn.lock .yarnrc.yml '*package.json' || yarn install
git commit --allow-empty -m "Start #N [skip-cd]"
git push -u origin HEAD
```

Open a **draft** PR whose body is the agent PR body from `.claude/rules/claude.md`:

```bash
gh api $R/pulls -f title="<imperative summary>" -f head=<branch> -f base=main -F draft=true -F body=@<file>
```

Fill in the **Plan** section briefly. It's a resume aid and the reviewer's checklist, not a
proposal for the user to approve:

- **Outcome:** what the user will see when this is done, in one or two sentences.
- **Acceptance criteria:** a checklist. Use the issue's criteria; if it has none, derive
  testable ones and mark them as yours.
- **Out of scope:** what the issue excludes, plus anything you'd deliberately leave out.
- **Files:** the packages and files you expect to change, following the change flow in step 5.
- **Tests:** the behaviors the tests will cover, one line each, written from the criteria (not
  from code you've imagined).

Add `status/in-progress` to the issue.

## 4. Keep going: no plan approval

Don't ask the user to approve the plan. The user validates the work through code review and QA
of the PR's preview app, not by reading text plans. The Plan section exists so another session
can resume and so `/review-pr` has something to check against. Go straight to step 5.

Ask only for a **one-way door**: a choice that's expensive to reverse once merged, and where the
options lead to different products, so the issue and docs don't settle it. For example: a
schema or data shape that existing records will depend on, a product rule from
`docs/product-model.md` the issue leaves open, or something a user would see that contradicts
the issue. Expect zero of these on most issues. Everything else (naming, file layout, which
helper to use, test structure, UI details the issue doesn't specify) is yours to decide: pick
the option that fits the existing code, record it under **Decisions** with the alternative you
rejected, and keep going. The user will catch anything they disagree with in review.

When a one-way door does come up, use the questions procedure for just that choice, with your
recommended option. If other work doesn't depend on the answer, build that first and checkpoint
before stopping.

## 5. Implement

Checkpoint after each stage below.

**Tests first.** If the plan's Tests list covers logic in `src/services/` or the packages, write
those Vitest tests before any implementation, using only the list and the interfaces in the plan.
Run them and confirm they fail for the expected reason, then commit them on their own as
`Add acceptance tests for #N [skip-cd]`. Tests written after the code tend to confirm what it
does, not what the issue asked for. Afterwards, change those tests only to fix a real mistake in
them, and record why under Decisions. The reviewer checks this.

Then follow the change flow from `AGENTS.md`, doing only the steps the issue needs:

1. Backend schema or resolvers in `packages/backend/amplify/`.
2. `yarn codegen` — regenerates `packages/api/src/generated/` from the schema source, offline
   (no AWS), including in cloud sessions. Commit the result with the schema change.
3. `packages/api/src/react/<domain>/` hooks and keys.
4. Mobile: routes in `app/`, stores and navigation in `src/services/`, presentational bodies in
   `src/components/`. Components never fetch data themselves.

Along the way:

- Add Vitest tests for any other logic in `src/services/` and the packages.
- A new or changed screen body in `apps/mobile/src/components/` gets a co-located,
  props-only story.
- Keep the diff to what the acceptance criteria need; put follow-ups under Notes instead of
  doing them.
- Record each real choice under **Decisions** as you make it: what you chose, what you rejected
  and why, and any deviation from the plan.
- For the few choices that only make sense next to the code, leave an agent note. A
  stuck question about a specific line goes in an inline `<!-- agent-question -->` comment
  instead.
- If the work turns out to touch `packages/backend/amplify/` (schema, resolvers, functions,
  cdk, auth, `backend.ts`) and the issue lacks `backend-preview`, the issue missed it: add the
  label (`gh api $R/issues/N/labels -f 'labels[]=backend-preview'`) and rename the branch before
  the first push without `[skip-cd]`, which builds the first preview. GitHub keeps the PR
  attached: `gh api -X POST $R/branches/<branch>/rename -f new_name=preview/<branch>`, then
  `git fetch origin --prune` and
  `git switch -c preview/<branch> origin/preview/<branch> && git branch -D <branch>`. Record it
  under Decisions.

## 6. Verify

Run `/verify`. It runs in a forked subagent and returns only the report. Fix failures your change
caused, and run it again. Put pre-existing failures under Notes. Put the final result under
**Verification**.

Before that commit, if `git diff --name-only origin/main...HEAD -- packages/backend/amplify`
prints anything and the branch doesn't start with `preview/`, do the label-and-rename from step 5
first.

Commit with an imperative summary line and a body explaining why, **without** `[skip-cd]`, and
push. This is the first push Amplify builds a preview for.

## 7. Independent review

Run `/review-pr <PR> --post` once. It runs in a separate subagent, on Sonnet, that sees only the
PR, the issue, and the Plan, never this conversation. Pass nothing but the number and the flag:
explaining your choices to the reviewer defeats the point. It posts a PR review whose findings
are inline threads.

Triage each finding as you would a colleague's review: check it against the code before you act
on it, then reply in its thread, starting with `<!-- agent-reply -->`:

- **Fixed in `<sha>`**, after fixing it, rerunning `/verify`, and pushing.
- **Not changed: `<reason>`**, when it doesn't hold up. The reviewer can be wrong.

Findings in the review body without a line get their answer in the next comment. Then post one
`<!-- fix-pr -->` comment summarizing the triage, which tells `/fix-pr` where the agent's work
ends. Don't re-run the review: the user reviews next.

## 8. Hand over for review

Final checkpoint:

- Progress all ticked.
- Status: "Ready for review", **Next:** "the user reviews and does device QA".
- Acceptance criteria ticked, or the gap explained.
- **Device QA** carried over from the issue's "How to QA on device", or written by you.

Set the PR body's Stage to "Ready for review" first, then add `status/needs-review` to the issue.
The `Board status` workflow moves the card to Needs Review, comments on the issue with a link to
the PR, and marks the PR ready for review because of that Stage. If they leave feedback, `/fix-pr` handles it; merging
the PR closes the issue, which moves it to **Done**.

## 9. Report

Briefly: the PR URL, and what the user still has to do. Everything else is on the PR already;
don't restate it.
