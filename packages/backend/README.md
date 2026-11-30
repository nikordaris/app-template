# @app/backend

Amplify Gen 2 backend: auth, AppSync data schema, functions, and CDK extensions. The **only** workspace that depends on `@aws-amplify/backend`. The mobile app uses `@app/api` and `@app/auth`, not Amplify frontend SDKs ([D-003](../../docs/decisions.md)).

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
yarn test         # Vitest: CDK config, tags, removal policy, deploy toolchain
```

**AWS sandbox** (needs credentials in the same account/region you bootstrapped):

```bash
yarn sandbox              # Watch mode
yarn sandbox:once         # Deploy once, then exit (no watch mode)
yarn sandbox:delete       # Tear down personal sandbox
```

**Owner field (`sub::<Cognito Username>`):** AppSync `allow.owner()` compares the DynamoDB `owner` attribute to the signed-in identity. The suffix must be the pool **Username** (from `AdminGetUser.Username` / Lambda `event.userName`), which for email sign-up is often a UUID, not the email string. Any Lambda that writes owner-scoped rows must write `owner` as `sub::<username>` so owner-scoped queries return them.

**After a successful deploy:**

```bash
yarn generate:outputs        # Writes ../../apps/mobile/amplify_outputs.json (gitignored)
```

**GraphQL client codegen** needs no deploy: `yarn generate:graphql` (or `yarn codegen` from the repo root) synthesizes the AppSync schema from `amplify/data/resource.ts` locally ([`scripts/codegen.ts`](scripts/codegen.ts)) and writes `../api/src/generated/`. Commit the result with the schema change; CI's lint job regenerates it and fails on drift.

### Mobile: which AppSync / Cognito a build uses

The Expo app never reads `process.env.EXPO_PUBLIC_*` directly for backend endpoints. Resolution is centralized in `apps/mobile/app.config.js` → `expo.extra.app` → `apps/mobile/src/libs/config/runtime.ts`.

| Goal | What to do |
| --- | --- |
| **Local Expo + personal sandbox** | Deploy sandbox from this package, then `yarn generate:outputs`. That refreshes the gitignored `apps/mobile/amplify_outputs.json` used when Metro evaluates `app.config.js`. |
| **EAS builds (preview/prod)** | Set `EXPO_PUBLIC_APP_API_ENDPOINT`, `EXPO_PUBLIC_APP_API_REGION`, `EXPO_PUBLIC_APP_COGNITO_USER_POOL_ID`, and `EXPO_PUBLIC_APP_COGNITO_CLIENT_ID` on the EAS project or profile. Non-empty env wins over the outputs file per key. |
| **Shared Amplify branch** | From CI or your machine: `yarn generate:outputs:remote` (requires `AWS_APP_ID`, `AWS_BRANCH`) to refresh `apps/mobile/amplify_outputs.json` before a local run. |

`appRuntimeMeta` in `runtime.ts` says which values came from the outputs file, env, or defaults.

**Cloud (Amplify Hosting) deploys** use the same workspace scripts via root [`amplify.yml`](../../amplify.yml) and [`scripts/amplify-preview.sh`](../../scripts/amplify-preview.sh):

```bash
yarn deploy:pipeline             # ampx pipeline-deploy with $AWS_BRANCH / $AWS_APP_ID
yarn generate:outputs:remote     # Pulls deployed outputs into ../../apps/mobile for the web build
```

PR previews: a PR from a `preview/*` branch deploys its own backend (Amplify branch `pr-<N>`, deleted with the PR); any other PR shares `main`'s backend. See "PR previews" in [`.claude/rules/claude.md`](../../.claude/rules/claude.md).

## Current shape

- `amplify/backend.ts` — `defineBackend({ auth, preTokenGeneration, data })`, then `wireCdkExtensions` from `amplify/cdk/`.
- `amplify/auth/resource.ts` — email + verification code, recovery via email, no client secret ([D-004](../../docs/decisions.md)). `amplify/cdk/auth.ts` enables `USER_PASSWORD_AUTH` for `@app/auth` and the V2 pre-token trigger (`amplify/auth/pre-token-generation/`) that puts email and name claims in access and ID tokens. V2 pre-token generation needs the Cognito **Essentials** tier, which the CDK sets.
- `amplify/data/resource.ts` — spreads one module per model from `amplify/data/models/<model>/`. The template ships an example owner-scoped `Note`; replace it with your models.
- `amplify/functions/` — async Lambdas (Cognito triggers, stream/SQS consumers), wired from `amplify/cdk/`. Empty in the template.
- `amplify/cdk/` — tags, per-environment config, removal policy, auth flows. `data-tables.ts` has `requireTable(backend, 'Model')` for wiring a Lambda or IAM policy to a model's table.

### GraphQL `list*` connections and nullable `items`

Amplify’s GraphQL transform for model `listX` operations exposes connection `items` as **arrays whose elements may be null at the type level** (e.g. `{ items: [Note] }` rather than `{ items: [Note!]! }`), even when Dynamo resolvers return a dense list in practice. That is how the **deployed AppSync schema** is shaped today; client codegen mirrors it. Tightening to **non-null elements** is an **upstream schema/transform** concern (see [aws-amplify/amplify-category-api#313](https://github.com/aws-amplify/amplify-category-api/issues/313)). Until the framework emits stricter types, UI or hooks may narrow `null` entries for TypeScript only — that does not replace enforcing invariants in resolvers and data writes on the backend.

## Environment configuration (GitOps)

Per-environment backend settings live in version-controlled TypeScript files under [`amplify/cdk/config/environments/`](amplify/cdk/config/environments/). CDK reads the active file at synth/deploy based on [`amplify/cdk/tags.ts`](amplify/cdk/tags.ts) `Stage` — there is **no** deploy-profile env var override.

| `Stage` | Config file | Deploy context |
| --- | --- | --- |
| `sandbox` | `sandbox.ts` | `yarn sandbox` (no `AWS_BRANCH`) |
| `preview` | `sandbox.ts` | Amplify PR previews (`AWS_PULL_REQUEST_ID` set) |
| `nonprod` | `staging.ts` | Other Amplify branches |
| `prod` | `production.ts` | `main` / production branch |

Each file exports an `AppEnvironmentConfig` (`amplify/cdk/config/types.ts`): `resourceTags` (extra AWS tags) and `destroyOnDelete`. When a CDK extension needs settings that differ per environment (queue sizes, alarm thresholds, a feature switch), add a section to the type, set it in each file, and validate it in [`assertValidConfig`](amplify/cdk/config/assertValidConfig.ts), which runs at synth. Lambda timeouts belong in this config, applied as a function property in the CDK wiring, not duplicated in `defineFunction`.

**`destroyOnDelete`** (on in every environment to start): deleting a stack also deletes resources whose CDK default is RETAIN (the Cognito user pool, log groups, buckets), so PR previews and branches leave no orphans. Turn it off for an environment once its data must survive a stack replacement, at the latest before launch.

## Resource tagging

`amplify/cdk/tags.ts` applies a shared tag set for discovery/filtering in AWS Console and for IAM/billing targeting.

Default tags:

- `Application=my-app`
- `Service=backend`
- `ManagedBy=amplify-gen2-cdk`
- `Repository=my-app`
- `Environment=<branch, pr-<N>, or sandbox-identifier>`
- `Stage=<prod|nonprod|preview|sandbox>`
- `DeploymentType=<branch|pr-preview|sandbox>`
- `Owner=<sandbox identifier or CI user>`

Environment differentiation:

- Branch deployments (`AWS_BRANCH` set): `Environment=<branch>`, `Stage=prod` for `main|master|prod*`, otherwise `nonprod`.
- PR previews (`AWS_PULL_REQUEST_ID` set): `Environment=pr-<N>`, `Stage=preview`.
- Local sandbox (`ampx sandbox`): `Environment=sandbox-<identifier>`, `Stage=sandbox`.

## What never lives here

Mobile UI or React Native deps. The app reaches this backend only through `@app/api` and `@app/auth`.
