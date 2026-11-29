# @app/backend

Amplify Gen 2 backend: auth, AppSync data schema, and (later) functions and CDK extensions. The **only** workspace that depends on `@aws-amplify/backend`. The mobile app uses `@app/api` and `@app/auth`, not Amplify frontend SDKs ([D-017](../../docs/decisions.md)).

## AWS setup for Amplify (Gen 2 + Hosting)

Typical path: connect this repo in **Amplify Hosting**, attach **`AmplifyBackendDeployFullAccess`** to the app’s **service role**, and keep root [`amplify.yml`](../../amplify.yml) in Git. Local sandboxes use the same account/region once credentials are configured.

### 1. Connect the GitHub repository (Amplify Console)

In **AWS Amplify Console**, create or open the app and connect this **GitHub** repository. Choose the **branch** Amplify should build (for example `main`). Each build clones the commit Amplify selects and runs **`amplify.yml` at the repository root**; you do not run a separate deploy from your laptop for Hosting-driven backend updates.

Pick the **AWS region** for the app; Cognito, AppSync, and the rest of the Gen 2 backend are created there.

### 2. IAM: service role for backend / `pipeline-deploy`

Amplify’s build must assume the CDK deployment and asset-publishing roles and read CDK bootstrap metadata in SSM. Attach the AWS managed policy **`AmplifyBackendDeployFullAccess`** to the **IAM role Amplify uses as the app service role** for backend builds (the role shown in **Amplify Console → App settings → General → Service role**), not a logging-only role.

- **Policy name:** `AmplifyBackendDeployFullAccess`
- **ARN:** `arn:aws:iam::aws:policy/service-role/AmplifyBackendDeployFullAccess`
- **Where to attach:** IAM → **Roles** → select that service role → **Add permissions** → **Attach policies** → search for `AmplifyBackendDeployFullAccess` → attach.

Details and JSON are in the [AWS managed policy reference for AmplifyBackendDeployFullAccess](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AmplifyBackendDeployFullAccess.html).

### 3. Monorepo build (`amplify.yml` in Git)

Hosting builds run from the **repository root** with Yarn 4. See root [`amplify.yml`](../../amplify.yml). Backend phase runs `yarn workspace @app/backend deploy:pipeline` (`ampx pipeline-deploy`); frontend preBuild runs `generate:outputs:remote` so `apps/mobile` picks up deployed config before `expo export`.

**Yarn 4 + CDK bundling:** Lambda asset bundling invokes `yarn run esbuild` from the repo root. The root `package.json` defines an `esbuild` script and depends on the `esbuild` package so that command exists in CI.

**CDK toolkit bootstrap (only if needed):** Gen 2 still uses the CDK toolkit stack in that account and region. Many accounts are already bootstrapped. If `pipeline-deploy` fails with bootstrap-related errors, run once from a machine with admin credentials (same account and region as the Amplify app):

```bash
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text --profile <profile>)
npx cdk bootstrap aws://$ACCOUNT_ID/<region> --profile <profile>
```

Do **not** commit personal `amplify_outputs.json` or `.amplify/`.

## Local development

Run installs from the **repo root**. From this directory or via workspace:

```bash
cd packages/backend

yarn typecheck    # Typecheck amplify/*.ts
yarn lint         # Includes AppSync JS resolvers (@aws-appsync/eslint-plugin)
yarn lint:appsync # Resolver-only lint (APPSYNC_JS runtime rules)
yarn test         # AppSync resolver lint (vitest) + admin API security script
```

**AWS sandbox** (needs credentials in the same account/region you bootstrapped):

```bash
yarn sandbox              # Watch mode
yarn sandbox:once         # Deploy once, then exit (no watch mode)
yarn sandbox:delete       # Tear down personal sandbox
```
Seed test data from the app's **Dev tools** screen (below), on a sandbox the same as on a preview.

**Owner field (`sub::<Cognito Username>`):** AppSync `allow.owner()` compares the DynamoDB `owner` attribute to the signed-in identity. The suffix must be the pool **Username** (from `AdminGetUser.Username` / Lambda `event.userName`), which for email sign-up is often a UUID, not the email string. The profile bootstrap SQS consumer writes `owner` as `sub::cognitoUsername` so owner-scoped queries return rows for the viewer.

### Dev tools: reset & seed (D-031)

Test scenarios load from the app, not from a laptop script. Sign in as the test user,
`test-user@forming.local` (password `Forming123!`), open **Profile → Account settings → Dev tools**, and pick a dataset. The backend resets and the
test user becomes that scenario's main persona (its name changes; its sign-in, email and `owner` don't).
The other people in the scenario are normal accounts with the dataset's test password, listed on the
screen when the job finishes.

- **Test user:** the `Custom::AppDevToolsTestUser` resource (`amplify/cdk/devtools.ts`) creates
  `test-user@forming.local` in the `DEVTOOLS` group on every deploy, with the shared password
  `DEV_TOOLS_PASSWORD` from `@app/domain` (no Amplify secret or SSM). Every seeded user joins
  `DEVTOOLS` too, so any of them can open Dev tools.
- **Datasets:** `packages/domain/src/devTools/datasets/` (`devToolsDatasetProblems` enforces the rules:
  every user is `@forming.local`, none is the test user).
- **Flow:** `requestDevToolsJob` (AppSync JS, `DEVTOOLS` group only) writes a `DevToolsJob` row →
  stream → EventBridge Pipe → SQS → `amplify/functions/devtools-worker/` (concurrency 1). The worker
  deletes `@forming.local` users except the test user, clears the app tables, waits for the match queue to
  drain, creates the dataset's users with `upsertUserProfile`, then seeds contacts, availability and
  events through the `admin*` operations, waiting for the expected matches before each window's events.
- **Gates:** `admin*` operations accept only IAM roles `forming-admin-<apiId>` and
  `forming-devtools-<apiId>` (the worker), checked by `_actor/admin.js`. The worker's policy is
  asserted in `amplify/cdk/devtools.test.ts`.
- **Production:** set `devTools: false` in `amplify/cdk/config/environments/production.ts` before
  launch.

### Forming admin role

`forming-admin-<appsync-api-id>` can call the `admin*` GraphQL fields (`amplify/cdk/admin-fields.ts`)
and nothing else. By default it only trusts AWS SSO roles matching
`arn:<partition>:iam::<account>:role/aws-reserved/sso.amazonaws.com/AWSReservedSSO_AppAdmin_*`
or
`arn:<partition>:iam::<account>:role/aws-reserved/sso.amazonaws.com/*/AWSReservedSSO_AppAdmin_*`.
Override the comma-separated trusted principal patterns at deploy time with
`FORMING_ADMIN_ASSUME_PRINCIPAL_ARN_PATTERN`.

### Actor entry steps

Every custom operation starts with `amplify/data/resolvers/appsync/_actor/user.js` (the signed-in
caller) or `_actor/admin.js` (`admin*` operations: IAM role check, then the actor loaded from
`effectiveUserId`). Both write `ctx.stash.actor` (`sub`, `owner`, `email`, `firstName`, `lastName`),
and every later step reads only that. `scripts/verifyAdminApiSecurity.mjs` (run by `yarn test`)
enforces it.

**After a successful deploy:**

```bash
yarn generate:outputs        # Writes ../../apps/mobile/amplify_outputs.json (gitignored)
yarn generate:graphql        # Writes ../api/src/generated from the schema source (offline)
```

From the repo root, `yarn codegen:amplify` runs the same GraphQL generation via Turborepo.

### Mobile: which AppSync / Cognito a build uses

The Expo app never reads `process.env.EXPO_PUBLIC_*` directly for backend endpoints ([phase-00](../../docs/architecture/phase-00-foundation.md)). Resolution is centralized in `apps/mobile/app.config.js` → `expo.extra.app` → `apps/mobile/src/libs/config/runtime.ts`.

| Goal | What to do |
| --- | --- |
| **Local Expo + personal sandbox** | Deploy sandbox from this package, then `yarn generate:outputs`. That refreshes the gitignored `apps/mobile/amplify_outputs.json` used when Metro evaluates `app.config.js`. |
| **EAS builds (preview/prod)** | Set `EXPO_PUBLIC_APP_API_ENDPOINT`, `EXPO_PUBLIC_APP_API_REGION`, `EXPO_PUBLIC_APP_COGNITO_USER_POOL_ID`, and `EXPO_PUBLIC_APP_COGNITO_CLIENT_ID` on the EAS project or profile. Non-empty env wins over the outputs file per key. |
| **Shared Amplify branch** | From CI or your machine: `yarn generate:outputs:remote` (requires `AWS_APP_ID`, `AWS_BRANCH`) to refresh `apps/mobile/amplify_outputs.json` before a local run. |

**Account settings (dev builds)** shows the resolved API endpoint and whether values came from the outputs file; see `appRuntimeMeta` in `runtime.ts`.

If AWS credentials are missing or expired, `ampx` may still exit zero while printing errors; confirm `packages/api/src/generated` actually changed after a schema edit.

**Cloud (Amplify Hosting) deploys** use the same workspace scripts via root [`amplify.yml`](../../amplify.yml):

```bash
yarn deploy:pipeline             # ampx pipeline-deploy with $AWS_BRANCH / $AWS_APP_ID
yarn generate:outputs:remote     # Pulls deployed outputs into ../../apps/mobile for the web build
```

## Current shape

- `amplify/backend.ts` — `defineBackend({ auth, data })` plus explicit `ALLOW_USER_PASSWORD_AUTH` on the app client for `@app/auth`.
- `amplify/auth/resource.ts` — email + verification code, recovery via email (no client secret per [D-018](../../docs/decisions.md)); admin tooling uses IAM/SigV4, not a password-capable Cognito admin user.
- `amplify/data/resource.ts` — AppSync MVP: `UserProfile`, private `Contact`, `AvailabilitySignal` per [phase-01](../../docs/architecture/phase-01-auth-and-source-models.md) “Current engineering MVP” (formation read models and more source types ship later; derived worker tables stay CDK).

### GraphQL `list*` connections and nullable `items`

Amplify’s GraphQL transform for model `listX` operations exposes connection `items` as **arrays whose elements may be null at the type level** (e.g. `{ items: [Contact] }` rather than `{ items: [Contact!]! }`), even when Dynamo resolvers return a dense list in practice. That is how the **deployed AppSync schema** is shaped today; client codegen mirrors it. Tightening to **non-null elements** is an **upstream schema/transform** concern (see [aws-amplify/amplify-category-api#313](https://github.com/aws-amplify/amplify-category-api/issues/313)). Until the framework emits stricter types, UI or hooks may narrow `null` entries for TypeScript only — that does not replace enforcing invariants in resolvers and data writes on the backend.

## Environment configuration (GitOps)

Per-environment backend tuning lives in version-controlled TypeScript files under [`amplify/cdk/config/environments/`](amplify/cdk/config/environments/). CDK reads the active file at synth/deploy based on [`amplify/cdk/tags.ts`](amplify/cdk/tags.ts) `Stage` — there is **no** deploy-profile env var override.

| `Stage` | Config file | Deploy context |
| --- | --- | --- |
| `sandbox` | `sandbox.ts` | `yarn sandbox` (no `AWS_BRANCH`) |
| `nonprod` | `staging.ts` | Amplify feature/preview branches |
| `prod` | `production.ts` | `main` / production branch |

Each file exports a `AppEnvironmentConfig` with sections for async pipelines (`matchPipeline`, `profileBootstrap`, …), `matchPipelineMonitoring` (CloudWatch alarms), and `resourceTags` (extra AWS tag key/value strings on config-wired queues and Lambdas). Edit the file for your target environment, commit, and redeploy.

**Lambda settings from config:**

- **Runtime behavior** (e.g. serial vs parallel match reconcile): Lambda **env vars** set at deploy (`MATCH_CONSUMER_SERIAL_RECONCILE`, `FORMING_ENV_CONFIG`).
- **Timeout**: Lambda **function property** applied from config in CDK wiring — not an env var. Do not duplicate timeouts in `defineFunction` for wired consumers; tune `consumer.timeoutSeconds` in the environment file only.

Synth runs [`assertValidConfig`](amplify/cdk/config/assertValidConfig.ts) (e.g. match-pipeline SQS visibility ≥ 6× consumer timeout when timeout is 60s → 360s visibility).

### Production incident throughput

In [`production.ts`](amplify/cdk/config/environments/production.ts), set `THROUGHPUT_MODE = true`, commit (PR title `[throughput]`), deploy `main`, then revert to `false` after the backlog clears. Both `matchPipeline` and `profileBootstrap` switch together.

Checklist:

- [ ] `THROUGHPUT_MODE = true`
- [ ] PR titled `[throughput]`
- [ ] SQS oldest-message age is dropping post-deploy
- [ ] Revert `THROUGHPUT_MODE = false` after incident

### Match pipeline monitoring

When `matchPipelineMonitoring.enabled` is true (staging and production), CDK creates CloudWatch alarms and an app-owned SNS topic (unless `snsTopicArn` imports an org topic). **Subscribers** (PagerDuty, Slack, email) are org-owned — wire them to the topic ARN outside this repo after deploy.

| Alarm | Signal | Typical response |
| --- | --- | --- |
| Queue oldest message age | Backlog / stall | Investigate lag; consider `THROUGHPUT_MODE = true` in [`production.ts`](amplify/cdk/config/environments/production.ts) |
| DLQ depth | Poison messages after retries | Fix root cause **before** raising concurrency |
| Lambda errors / throttles | Consumer failures | Check match consumer CloudWatch Logs |

Tune thresholds in [`matchPipelineMonitoringDefaults.ts`](amplify/cdk/config/environments/matchPipelineMonitoringDefaults.ts) (shared by staging/prod) or override per env file. Set `snsTopicArn` in env config to publish to an org shared topic instead of creating one.

Optional `emailSubscriptions` on a CDK-created topic only — each address must confirm AWS subscription once. Removing an address from config and redeploying deletes that CDK-managed subscription.

Sandbox sets `matchPipelineMonitoring.enabled: false` — no alarms or SNS topic.

## Resource tagging

`amplify/backend.ts` applies a shared tag set for discovery/filtering in AWS Console and for IAM/billing targeting.

Default tags:

- `Application=forming`
- `Service=backend`
- `ManagedBy=amplify-gen2-cdk`
- `Repository=forming-app`
- `Environment=<branch or sandbox-identifier>`
- `Stage=<prod|nonprod|sandbox>`
- `DeploymentType=<branch|sandbox>`
- `Owner=<sandbox identifier or CI user>`
- `CostCenter=forming-rnd`

Environment differentiation:

- Branch deployments (`AWS_BRANCH` set): `Environment=<branch>`, `Stage=prod` for `main|master|prod*`, otherwise `nonprod`.
- Local sandbox (`ampx sandbox`): `Environment=sandbox-<identifier>`, `Stage=sandbox`.

## What never lives here

Mobile UI, React Native deps, or derived worker tables as Amplify Data models ([D-020](../../docs/decisions.md)); those ship in later phases as CDK extensions.
