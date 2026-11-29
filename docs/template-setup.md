# Setting up a new app from the template

The template works out of the box for local development and CI: `yarn install`, then
`yarn turbo run typecheck lint test` and `yarn format:check` pass, and Expo Go runs the app
against placeholder config. Everything that needs an account (AWS, Expo, the project board) is
off until you configure it, and the workflows skip those steps with a notice instead of failing.

Work through the sections in order; each one turns on more of the pipeline.

## 1. Name the app

```bash
corepack enable
yarn install
yarn init-app --name "Acme Notes" --slug acme-notes --bundle-id com.acme.notes
```

That renames the Expo app (`apps/mobile/app.json`), the root package, AWS tags, the display name
in `scripts/repo-config.sh`, and the docs link in the issue forms. Then fill in:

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

Needs an AWS account with credentials on your machine (e.g. AWS SSO).

```bash
yarn workspace @app/backend sandbox           # deploys your sandbox and watches for changes
yarn workspace @app/backend generate:outputs  # writes apps/mobile/amplify_outputs.json
yarn workspace @app/mobile start              # restart so app.config.js reads the outputs
```

If the deploy fails on CDK bootstrap, see [`packages/backend/README.md`](../packages/backend/README.md).

## 3. Amplify Hosting: `main` and PR previews

1. In the Amplify console, create an app from this GitHub repository and branch `main`. It picks
   up [`amplify.yml`](../amplify.yml).
2. Attach `AmplifyBackendDeployFullAccess` to the app's service role
   ([details](../packages/backend/README.md#2-iam-service-role-for-backend--pipeline-deploy)).
3. Turn on **Previews** for pull requests in the app's settings.
4. Put the app id (the `d…` in `https://main.<id>.amplifyapp.com`) in `AMPLIFY_APP_ID` in
   [`scripts/repo-config.sh`](../scripts/repo-config.sh).

## 4. Expo: Expo Go previews on every PR

1. In `apps/mobile`, run `npx eas-cli init` and `npx eas-cli update:configure`. They add
   `owner`, `extra.eas.projectId`, and `updates.url` to `app.json`; commit those.
2. Create an Expo access token and add it as the `EXPO_TOKEN` repository secret.
3. In the EAS project, keep the backend keys (`EXPO_PUBLIC_APP_*`) out of the `preview`
   environment: env wins over `amplify_outputs.json`, so they'd point every preview at one backend.

With `AMPLIFY_APP_ID` and `EXPO_TOKEN` set, [`app-preview.yml`](../.github/workflows/app-preview.yml)
comments a QR code on each PR that opens it in Expo Go.

## 5. Storybook site

1. Create a second Amplify Hosting app (or a second branch of the first) that deploys the
   `storybook` branch. CI creates the branch on the first push to `main`; it carries its own
   `amplify.yml`.
2. Put its URL in `STORYBOOK_URL` in `scripts/repo-config.sh`.

CI then publishes `main`'s Storybooks to the site root, each PR's to `/pr-<N>/`, and comments
before/after screenshots of the stories a PR changes.

## 6. GitHub: labels, project board, and agents

1. `bash scripts/setup-labels.sh` creates the `type/*`, `area/*`, `status/*`, `blocked`, and
   `backend-preview` labels.
2. Create a GitHub Projects (v2) board with a **Status** field (Backlog, Agent Ready,
   In Progress, Needs Review, In Review, Done) and a number field named **Estimate**. Turn on
   its auto-add workflow for this repository's issues. Put its owner, owner type, and number in
   `PROJECT_*` in `scripts/repo-config.sh`.
3. Add a classic personal access token with the `project` scope as the `PROJECT_TOKEN`
   repository secret. [`board-status.yml`](../.github/workflows/board-status.yml) uses it to move
   cards when agents add `status/*` labels, and to mark finished PRs ready for review.
4. Create milestones for your release stages, each with its exit bar in the description.
5. Optional, for cloud agent sessions: an IAM user with read-only access for the `aws-api` MCP
   server ([`.mcp.json`](../.mcp.json)); put its key in the cloud environment's variables. See
   "Cloud sessions" in [`.claude/rules/claude.md`](../.claude/rules/claude.md).

Then the agent loop works: `/new-issue` to write an issue, move it to **Agent Ready**, and
`/work-issue <N>` to build it on a draft PR.

## Checklist

- [ ] `yarn init-app` run and committed
- [ ] `docs/product.md`, `as-built.mdc`, `product-context.mdc` filled in
- [ ] Sandbox deploys; the app signs up, signs in, and saves a note
- [ ] Amplify app builds `main`; `AMPLIFY_APP_ID` set
- [ ] EAS project linked; `EXPO_TOKEN` secret set; a PR gets an Expo preview
- [ ] Storybook site deploys; `STORYBOOK_URL` set
- [ ] Labels created; project board, `PROJECT_*`, and `PROJECT_TOKEN` set
