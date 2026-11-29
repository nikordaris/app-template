# Claude-specific notes

`AGENTS.md` (root and per-package) is the shared index for all coding agents; Claude Code
reads it natively. Coding rules live in `.cursor/rules/` (source of truth — do not edit unless
asked). The other files in `.claude/rules/` are generated from them by
`scripts/claude-rules.mjs` and load automatically: always-on rules at startup, path-scoped
rules when you read a matching file. For product constraints on feature work, read
`.cursor/rules/product-context.mdc` before planning.

Do not create a `CLAUDE.md` or `CLAUDE.local.md` anywhere in the repo, even an uncommitted one:
either stops Claude Code from reading the `AGENTS.md` files in that directory and below. Put Claude-only instructions in this file instead.

## Verify before opening a PR

Run from the repo root, matching `.github/workflows/ci.yml`:

```bash
yarn turbo run typecheck lint test
yarn format:check
```

`/verify` runs these and reports failures. `lint` also checks that `.claude/rules/` matches
`.cursor/rules/`. If it reports drift, run
`node scripts/claude-rules.mjs --write`.

## Agent workflow

The user follows agent work on GitHub, often from a phone, and doesn't read chat transcripts.
Work can stop at any point (a question, a usage limit, a closed app) and continue in a
different session. So **GitHub is the agent's memory, and chat is disposable**: anything the next
session or the user needs goes on the PR, the issue, or the board, never only in chat.

### Where each thing lives

| What | Where |
| --- | --- |
| Spec | Issue body (`/new-issue`) |
| Plan, progress, handoff | The **draft PR's body**, opened when work starts and edited in place |
| What changed and why | PR body: **Changes** and **Decisions** |
| Code | Commits, pushed at every checkpoint |
| Questions and answers | `<!-- agent-question -->` PR comment; the user replies on the PR or in chat. The workflow's issue comment links to it |
| Why for a specific line | Inline `<!-- agent-note -->` comments, used sparingly |
| Independent review | PR review with inline `<!-- agent-review -->` threads; the builder replies in each |
| Feedback rounds | Inline `<!-- agent-reply -->` replies and one `<!-- fix-pr -->` summary per round |
| Stage | Board Status, set through `status/*` labels (see "Issues and board"). **Needs Review** means the user has something to do; the issue's latest comment says what |

**Markers:** every comment, review, and reply an agent writes starts with an `<!-- agent-… -->`
marker (or `<!-- fix-pr -->`). Agents post as the user, so a comment with no marker and no bot
author is from the user.

An inline comment needs a line that's in the PR's diff:
`gh api repos/nikordaris/forming-app/pulls/<PR>/comments -f commit_id=<head sha> -f path=<file> -F line=<n> -f side=RIGHT -f body='<!-- agent-note -->…'`.

### The agent PR body

Keep this layout, and rewrite the whole body each time it's updated
(`gh api -X PATCH repos/nikordaris/forming-app/pulls/<PR> -F body=@<file>`):

```markdown
Closes #N

## Status

**Stage:** <Planning | Waiting on you | Tests | Building | Verifying | Review triage | Fix round K | Ready for review>
**Next:** <the exact next step, so a new session can start on it>
**Handoff:** <what's half done, gotchas, failed attempts, commands to rerun; "none" when clean>

## Plan

**Outcome:** …

**Acceptance criteria**

- [ ] …

**Out of scope:** … · **Files:** … · **Tests:** …

## Progress

- [ ] Plan written
- [ ] Tests first
- [ ] Build
- [ ] Verify
- [ ] Review triaged

<the rest of .github/PULL_REQUEST_TEMPLATE.md: Summary, Changes, Decisions, Verification, …>
```

### Checkpoints

At each stage boundary, before asking a question, and before ending any turn:

1. Commit and push. While the implementation is incomplete, end the commit message with
   `[skip-cd]`: Amplify then skips the PR preview build (and the backend deploy for `preview/*`
   branches). The push that completes the work must not have it.
2. Update the PR body's Status, Progress, and Decisions.

If a session dies, the last checkpoint is all the next one gets.

### Questions

Ask only about one-way doors: choices that are expensive to reverse after merge and that the issue
and docs leave open (see `/work-issue` step 4). Never ask for plan approval; the user validates
work through code review and device QA of the PR preview. Make every other call yourself and
record it under **Decisions**.

When you need the user, don't ask only in chat:

1. Post a PR comment starting with `<!-- agent-question -->` (on the issue if there's no PR yet).
   Number the questions, give options where you can, and say what you'd do by default. A question
   about one line can be an inline comment instead.
2. Checkpoint, with Stage "Waiting on you". The PR stays a draft.
3. Add `status/needs-review` to the issue, then end the turn. The card moves to Needs Review, and
   the workflow comments on the **issue**, mentioning the user, with a link to the question.

The user may answer in chat or on the PR. If the answer came in chat, post it on the PR in a
`<!-- agent-answer -->` comment quoting it. Then update the Plan or Decisions it affects, and add
`status/in-progress`.

### The user's review loop

A card in **Needs Review** is the single "needs you" queue: a PR ready for review, or an agent
question. Open the issue and read the latest comment, which says which and links to the PR (and
the open question, if any). Resolve it there, then run `/work-issue N` (to continue) or
`/fix-pr <PR>` (to address review feedback). Either one moves the card back to In Progress.

### Isolated contexts

- `/verify` runs in a forked Haiku subagent, so logs stay out of the build context.
- `/review-pr` is forked into the read-only `pr-reviewer` agent (`.claude/agents/`, Sonnet). It
  gets only a PR number and reads the issue, the PR body's Plan, the diff, and the rules itself,
  so it isn't biased by the session that built the change.
- Tests for logic are written from the Plan before the code, in their own
  `Add acceptance tests for #N` commit.

To save Pro usage, the review runs once per PR. `/fix-pr` re-reviews only with `--review`, and
the reviewer looks at Storybook screenshots only with `--visual`.

## Cloud sessions (claude.ai/code, Claude mobile app)

Cloud sessions have only read-only AWS credentials (see below; AWS SSO can't run there). These
**cannot** run, so say so instead of attempting them: `ampx sandbox`,
`yarn workspace @app/backend generate:outputs`, and `/qa-pr`
(it serves the app from the laptop). The checks
above and `yarn turbo run build-storybook` work offline. `amplify_outputs.json` is absent, so
`apps/mobile/app.config.js` falls back to placeholder config — expected, not a bug.

`yarn codegen` does work offline: it builds the GraphQL client from the schema source (no
deployed backend), so a schema edit and its regenerated `packages/api/src/generated/` go in the
same PR. CI's lint job fails if they drift.

**Read-only AWS debugging** goes through the `aws-api` MCP server (`.mcp.json`, tool
`call_aws`). It runs as the IAM user `claude-debug`, whose access key is set in the cloud
environment's variables, in us-east-1 with `READ_OPERATIONS_ONLY`. Locally it uses the default
AWS credential chain. It can read Amplify build jobs, CloudFormation stacks and events,
CloudWatch logs (Lambda, AppSync), metrics, X-Ray traces, and resource config. It **can't** read
app data: DynamoDB items, S3 objects, SQS messages, secrets or SSM values, or Cognito users.
Don't try to work around that. Recipes:

- Amplify build: `aws amplify list-apps`, then `list-jobs --app-id <id> --branch-name main`,
  then `get-job … --job-id <n>`. Fetch the failing step's `logUrl` with `curl -s` (it's
  presigned).
- Backend deploy failure: find the stack with `aws cloudformation list-stacks`, then
  `describe-stack-events --stack-name <name>`, and look for the first `*_FAILED` reason. Gen 2
  nests stacks, so follow the failing nested stack.
- Lambda: `aws logs filter-log-events --log-group-name /aws/lambda/<fn> --start-time <ms>`, or
  a Logs Insights query with `start-query` and `get-query-results`.

A `SessionStart` hook (`scripts/cloud-session-start.sh`) installs dependencies when a cloud
session starts. It puts Corepack's Yarn 4 on `PATH`, points Corepack at the npm registry
(`repo.yarnpkg.com`, Corepack's default, is blocked), and prints one line with the result. If it
reports a failure, fix that before running the checks.

GitHub goes through Anthropic's proxy (`CLAUDE_CODE_REMOTE=true`). `git push` works for the
session's current branch.

- **Use the session's built-in GitHub tools** for issues, pull requests, diffs, and comments.
  When a skill says `gh …`, do the same thing with the built-in tools.
- **`gh` only works through `gh api` with REST paths.** The proxy blocks GitHub's GraphQL API
  completely ("GitHub GraphQL is not available from Claude Code sessions"), and `gh pr …` and
  `gh issue …` are built on it, so they fail with a 403. `gh` itself is present only if the
  environment's setup script installed it (`command -v gh`). REST equivalents:
  - read an issue: `gh api repos/nikordaris/forming-app/issues/<N>` (and `/comments`)
  - list PRs: `gh api 'repos/nikordaris/forming-app/pulls?state=open'`
  - open a PR: `gh api repos/nikordaris/forming-app/pulls -f title=… -f head=<branch> -f base=main -F body=@<file>`
  - comment: `gh api repos/nikordaris/forming-app/issues/<N>/comments -F body=@<file>`
- **The Projects board is unreachable.** The proxy only allows repository paths
  (`repos/nikordaris/forming-app/…`) and returns 403 "sessions are bound to their configured
  repositories" for the board's `/users/…` paths. Change Status with a signal label instead
  (see "Issues and board"); labels are repository data, so that works. Estimates can't be set
  from the cloud: tell the user the number.

## Issues and board

Each piece of information lives in exactly one place:

| What | Where |
| --- | --- |
| Kind of work | `type/*` label: feature, bug, chore, spike |
| Part of the code | `area/*` label(s): mobile, backend, api, auth, ui, domain, ci, docs |
| Size | **Estimate** board field, in days: 0.5, 1, 2, 3, or 5. Split anything over 3. |
| Workflow stage | **Status** board field (below). `blocked` label for anything waiting on something else. |
| Release stage | Milestone: M1 Minimum Usable Product, M2 Alpha Ready, M3 Beta Ready, M4 Open Access (each milestone's description gives its exit bar). Formation-engine work (pools, generated options, scheduler workers) has no milestone and stays deferred unless an issue explicitly scopes it. |

`area/backend` work can be written and codegen'd in a cloud session, but deploying or seeding a
sandbox needs AWS, so anything that has to be exercised against a live backend is local work.

### Status: handoffs between the user and the agent

The board is GitHub Projects v2 **#2 "Forming"** (owner `nikordaris`). Review and QA happen on
the PR, before merge, so merging means done.

| Status | Set by |
| --- | --- |
| **Backlog** | Automatically, when an issue is created (the board auto-adds issues), or the user |
| **Agent Ready** | The user, when an issue is ready to hand to `/work-issue` |
| **In Progress** | `/work-issue` when it starts or resumes (its draft PR shows the progress), or `/fix-pr` when it picks up review feedback or an answer (signal label) |
| **Needs Review** | An agent, when the user has something to do: `/work-issue` when its PR is done, `/fix-pr` when its fixes are pushed, or either when it's waiting on an answer (signal label `status/needs-review`). The issue's latest comment says which. The workflow marks the PR ready for review only when its Stage is "Ready for review". |
| **In Review** | The user, while reviewing. Feedback goes in PR comments; the user then runs `/fix-pr`. |
| **Done** | Automatically, when merging the PR closes the issue |

**Agents move cards with signal labels**, in local and cloud sessions alike: add `status/<name>`
to the issue (`status/in-progress`, `status/needs-review` for Needs Review, or any other status
name in lowercase with hyphens). The `Board status` workflow (`.github/workflows/board-status.yml`) sets the Status and
removes the label a few seconds later. Add it with the built-in GitHub tools, or:

```bash
gh api repos/nikordaris/forming-app/issues/<N>/labels -f 'labels[]=status/needs-review'
```

Locally you can also set it directly: `bash scripts/board-status.sh <N> needs-review`.

**Estimate** (field 417535071) can only be set from a local session:

```bash
ITEM=$(gh api "/users/nikordaris/projectsV2/2/items?per_page=100" --paginate \
  --jq ".[] | select(.content.number == <N>) | .id")
echo '{"fields":[{"id":417535071,"value":2}]}' |
  gh api -X PATCH "/users/nikordaris/projectsV2/2/items/$ITEM" --input -
# Read the board, including Status (field 417507096) and Estimate:
gh api "/users/nikordaris/projectsV2/2/items?per_page=100&fields=417507096,417535071" --paginate
```

Issue forms live in `.github/ISSUE_TEMPLATE/`. `/new-issue` writes their field labels as `### `
headings.

## Branches, commits, PRs

- Branch `issue-<N>-<slug>` for issue work, or `preview/issue-<N>-<slug>` when the issue has the
  `backend-preview` label. `/new-issue` adds it when the planned change touches
  `packages/backend/amplify/`; `/work-issue` and `/fix-pr` add it and rename the branch if
  unplanned backend changes turn up.
- PR body follows `.github/PULL_REQUEST_TEMPLATE.md` when present, and includes `Closes #<N>`.
- Never commit `amplify_outputs.json`, `.amplify/`, or `apps/mobile/.env`.

## PR previews

Every PR gets an Amplify PR preview (check "AWS Amplify Console Web Preview"). A `preview/*`
branch gets its own backend (deleted when the PR closes). Any other PR shares `main`'s backend,
which is fine before launch because `main` is effectively staging. On every push,
`.github/workflows/app-preview.yml` publishes the PR's app as an EAS Update, if the PR affects
`@app/mobile` or is a `preview/*` PR, and posts a sticky "Expo preview" comment with a QR code that opens it in
Expo Go against that PR's backend. It doesn't wait for Amplify, except for a `preview/*` PR's
first backend deploy (`scripts/app-preview-resolve.sh`). `/qa-pr` (the laptop tunnel) is still the way to test against
your own sandbox, or to test a change before pushing it.

### When the Expo preview is stuck or missing

The `App preview` workflow runs on each push (`pull_request`) and when Amplify's check completes
(`check_run`, from `main`'s copy). Its "Decide what to publish" step logs why it did or didn't
publish: `gh api 'repos/nikordaris/forming-app/actions/workflows/app-preview.yml/runs?per_page=10'`,
then read that run's log. A status reading "Waiting for this PR's backend to deploy" on a
`preview/*` PR depends on Amplify: diagnose its build with the `aws-api` MCP (read-only; see
"Cloud sessions"). Amplify app `forming-app` is `dln66vifv9j21`, and each PR's preview is Amplify
branch `pr-<N>`.

1. **GitHub:** `gh api repos/nikordaris/forming-app/commits/<head sha>/check-runs` and find
   "AWS Amplify Console Web Preview". Its `details_url` ends in `/pr-<N>/<job id>`.
2. **No check at all:** Amplify never picked up the push. `aws amplify list-branches --app-id
   dln66vifv9j21` shows whether `pr-<N>` exists; if it does, `list-jobs --branch-name pr-<N>`
   shows whether any job has the PR's head commit (`commitId`). Dependabot PRs get no Expo
   preview by design.
   A check that seems missing may sit on an older commit: Amplify finishes the running job and
   queues each new push behind it, and posts no check for a build that waited behind another
   build of the same PR. A PR build that finds a newer job queued, or whose commit says
   `[skip-cd]`, skips its backend deploy.
3. **Check `queued` or `in_progress` for more than about 30 minutes:** `get-job` with that job
   id. A `PENDING` job is usually waiting behind other builds (`list-jobs` on `main` and other
   `pr-*` branches shows what's running). A `NotFoundException` means the branch was deleted
   (the PR closed); nothing will ever finish that check.
4. **Check failed:** `get-job`, then `curl -s` the failing step's `logUrl`. For a `preview/*` PR
   whose backend deploy failed, read the CloudFormation events of its stacks, named
   `amplify-dln66vifv9j21-pr<N>-branch-*` (`list-stacks`, then `describe-stack-events` on the root
   and on the nested stack that failed first).
5. **Check succeeded, Expo preview still pending or failed:** read the `App preview` run's log
   (above).

A PR's backend stacks should be gone once it closes. A root stack left in `DELETE_FAILED` leaves
resources behind; report it with the failing resource's reason rather than trying to fix it.

The MCP can't start or stop builds. If a build needs re-running and no code change is due, say
so and let the user choose: **Redeploy this version** in the Amplify console, or an empty commit
(`git commit --allow-empty -m "Re-run the Amplify preview"`) pushed to the PR branch.
