# Setting up a new app from the template

The template works out of the box for local development and CI: `yarn install`, then
`yarn turbo run typecheck lint test` and `yarn format:check` pass, and Expo Go runs the app
against placeholder config. Everything that needs an account (AWS, Expo, the project board) is
off until you configure it, and the workflows skip those steps with a notice instead of failing.

Work through the sections in order; each one turns on more of the pipeline.

## 0. Create the repository

On GitHub, **Use this template → Create a new repository**. Leave "Include all branches" off (the
template has no branches you need; your CI creates `storybook` later).

Make the repository **private** if you want PR previews. Amplify Hosting won't turn on previews for
an app with a backend when its repository is public, because a stranger's PR would run with the
app's IAM role ([AWS docs](https://docs.aws.amazon.com/amplify/latest/userguide/pr-previews.html)).
A public copy still gets CI, a deployed `main`, and Storybook, but no Amplify or Expo PR previews.

On a private repository, GitHub Actions minutes are metered (2,000 a month on the free plan).
Each PR runs the CI jobs, a Storybook build with Playwright screenshots, and an EAS Update, so
watch usage under **Settings → Billing** in your first weeks.

## 1. Name the app

Use the Node version in `.node-version` (also in `.nvmrc`); CI and Amplify use the same one. If
your version manager doesn't know it yet, update its version list first (for nodenv,
`brew upgrade node-build` or `git -C "$(nodenv root)"/plugins/node-build pull`).

```bash
git clone <your new repo> && cd <it>
nodenv install --skip-existing    # or `nvm install`, `fnm install`, `mise install`
corepack enable
yarn install
yarn init-app --name "Acme Notes" --slug acme-notes --bundle-id com.acme.notes
```

That renames the Expo app (`apps/mobile/app.json`), the root package, AWS tags, the display name
in `scripts/repo-config.sh`, and the docs link in the issue forms, then regenerates `yarn.lock`
(it records the root package's name; CI's and Amplify's `yarn install --immutable` fail until it
matches). Commit everything it changed, `yarn.lock` included. Then fill in:

- [`docs/product.md`](product.md): the product brief.
- [`.cursor/rules/as-built.mdc`](../.cursor/rules/as-built.mdc) and
  [`.cursor/rules/product-context.mdc`](../.cursor/rules/product-context.mdc): the short
  versions agents always load. Run `node scripts/claude-rules.mjs --write` after editing a rule.
- The first paragraph of [`AGENTS.md`](../AGENTS.md) and the root `README.md`.

The example `Note` feature (`packages/backend/amplify/data/models/note/`,
`packages/api/src/react/notes/`, `apps/mobile/src/services/notes/`, `apps/mobile/src/components/notes/`)
shows the change flow end to end. Replace it with your first feature when you're ready, then run
`yarn codegen`.

## 2. AWS: a personal sandbox

You need an AWS account, the [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html),
and credentials for it on your machine. With IAM Identity Center (SSO):

```bash
aws configure sso                 # once; creates a profile with a default region
export AWS_PROFILE=<that profile> # or pass --profile to each command
aws sso login
```

Pick one region for the sandbox and the Amplify app. The app's placeholder config and examples
assume `us-east-1`, but nothing depends on it.

Gen 2 deploys through CDK, so the account and region need the CDK bootstrap stack once. The
first `sandbox` run tells you when it's missing; bootstrap with admin credentials:

```bash
npx cdk bootstrap aws://$(aws sts get-caller-identity --query Account --output text)/<region>
```

Then, in two terminals:

```bash
yarn workspace @app/backend sandbox           # terminal 1: deploys your sandbox, keeps watching
yarn workspace @app/mobile start              # terminal 2, once the deploy finishes
```

The sandbox writes `packages/backend/amplify_outputs.json`, which `apps/mobile/app.config.js`
reads; restart Expo after the first deploy so it picks it up. (`yarn workspace @app/backend
generate:outputs` writes the same file into `apps/mobile/`, if you want a copy that outlives the
sandbox's working directory.) Both files are gitignored. Sign up in the app: Cognito emails the
verification code from its default sender, which is fine for development.

## 3. Amplify Hosting: `main` and PR previews

1. In the Amplify console, in the region you picked, create an app from this GitHub repository
   and branch `main` (install the Amplify GitHub App when asked). It picks up
   [`amplify.yml`](../amplify.yml).
2. Attach `AmplifyBackendDeployFullAccess` to the app's service role
   ([details](../packages/backend/README.md#2-iam-service-role-for-backend--pipeline-deploy)).
3. Let the first `main` build finish. It deploys `main`'s backend and publishes its
   `amplify_outputs.json` on `https://main.<id>.amplifyapp.com/`, which every PR that doesn't
   have its own backend uses.
4. Turn on **Previews** for pull requests in the app's settings (private repositories only;
   see section 0).
5. Put the app id (the `d…` in `https://main.<id>.amplifyapp.com`) in `AMPLIFY_APP_ID` in
   [`scripts/repo-config.sh`](../scripts/repo-config.sh) and commit it.

`main` deploys with the production config (`Stage=prod`,
`packages/backend/amplify/cdk/config/environments/production.ts`), even while it's effectively
your staging environment. Every environment starts with `destroyOnDelete: true`; turn it off for
production before real users have data in it ([D-010](decisions.md)).

## 4. Expo: Expo Go previews on every PR

1. Create an [Expo](https://expo.dev) account (or an organization for the project).
2. In `apps/mobile`, run `npx eas-cli login`, then `npx eas-cli init` and
   `npx eas-cli update:configure`. They add `owner`, `extra.eas.projectId`, and `updates.url` to
   `app.json`; commit those. The next `main` build then publishes `expo-go.html`, the page the
   phone links in preview comments go through, so PR links work only after it.
3. Create an Expo access token and add it as the `EXPO_TOKEN` repository secret.
4. In the EAS project, keep the backend keys (`EXPO_PUBLIC_APP_*`) out of the `preview`
   environment: env wins over `amplify_outputs.json`, so they'd point every preview at one backend.
5. On your phone, install Expo Go for SDK 58 and sign in to the Expo account that owns the
   project: Expo Go only opens a private project's updates for accounts with access to it.

With `AMPLIFY_APP_ID` and `EXPO_TOKEN` set, [`app-preview.yml`](../.github/workflows/app-preview.yml)
comments a QR code on each PR that opens it in Expo Go. Previews are published for **iOS only**
(`--platform ios` in that workflow); add `android` there if you test on Android.

## 5. Storybook site

The site is served from a `storybook` branch that CI publishes, so the branch only exists after
CI has run with a URL set:

1. Put the site's URL in `STORYBOOK_URL` in `scripts/repo-config.sh`. Serving it from the same
   Amplify app, the URL is predictable: `https://storybook.<AMPLIFY_APP_ID>.amplifyapp.com`.
2. Commit and push to `main`. CI's `storybook-preview` job creates the `storybook` branch, with
   its own `amplify.yml`.
3. In the Amplify app, **connect branch** `storybook` (or create a second Amplify app for it, and
   use that app's URL in step 1). Leave previews off for that branch.

CI then publishes `main`'s Storybooks to the site root, each PR's to `/pr-<N>/`, and comments
before/after screenshots of the stories a PR changes.

## 6. GitHub: labels, project board, and agents

1. `bash scripts/setup-labels.sh` creates the `type/*`, `area/*`, `status/*`, `blocked`, and
   `backend-preview` labels. The issue forms and skills use them even without a board.
2. Create a GitHub Projects (v2) board with a **Status** field (Backlog, Agent Ready,
   In Progress, Needs Review, In Review, Done) and a number field named **Estimate**. Turn on
   its auto-add workflow for this repository's issues. Put its owner, owner type, and number in
   `PROJECT_*` in `scripts/repo-config.sh`.
3. Add a classic personal access token with the `project` scope as the `PROJECT_TOKEN`
   repository secret. [`board-status.yml`](../.github/workflows/board-status.yml) uses it to move
   cards when agents add `status/*` labels, and to mark finished PRs ready for review.
4. Create milestones for your release stages, each with its exit bar in the description.
5. Optional, so agents can read build logs and stack events (needed in cloud sessions, where
   there are no AWS credentials): connect the
   [AWS MCP Server](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/getting-started-aws-mcp-server.html)
   to your Claude account as a connector (`https://aws-mcp.us-east-1.api.aws/mcp`), and sign
   in with a **read-only** role, e.g. one with `ReadOnlyAccess` plus a deny on data reads
   (`dynamodb:GetItem`/`Query`/`Scan`, `s3:GetObject`, `secretsmanager:GetSecretValue`,
   `ssm:GetParameter*`, `cognito-idp:ListUsers`/`AdminGetUser`). Attach the
   `AWSMCPSignInOAuthAccessPolicy` managed policy to that role too, so it can complete the OAuth
   sign-in. The repo
   ships no MCP config, so this stays per user. See "Cloud sessions" in
   [`.claude/rules/claude.md`](../.claude/rules/claude.md).

Then the agent loop works: `/new-issue` to write an issue, move it to **Agent Ready**, and
`/work-issue <N>` to build it on a draft PR.

## Checklist

- [ ] Repository created from the template; private if you want PR previews
- [ ] `yarn init-app` run and committed, `yarn.lock` included
- [ ] `docs/product.md`, `as-built.mdc`, `product-context.mdc` filled in
- [ ] AWS CLI signed in, region chosen, CDK bootstrapped
- [ ] Sandbox deploys; the app signs up, signs in, and saves a note
- [ ] Amplify app builds `main`; previews on; `AMPLIFY_APP_ID` set
- [ ] EAS project linked and committed; `EXPO_TOKEN` secret set; Expo Go signed in; a PR gets an
      Expo preview
- [ ] `STORYBOOK_URL` set, `storybook` branch published and connected in Amplify
- [ ] Labels created; project board, `PROJECT_*`, and `PROJECT_TOKEN` set
- [ ] Optional: AWS MCP Server connector signed in with a read-only role
