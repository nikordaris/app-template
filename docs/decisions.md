# Decisions

Resolved decisions are numbered `D-###` and never renumbered; supersede one with a new entry
that says so. Open questions are `OD-###`. Rules and code cite these numbers.

The template ships with the engineering decisions below. Add your product decisions after them.

## Resolved decisions

### D-001: Yarn workspaces and Turborepo

Use Yarn workspaces for package management and Turborepo for cross-workspace tasks. Yarn is pinned through Corepack and configured with `nodeLinker: node-modules`, so Expo, React Native native modules, Amplify Gen 2, EAS, and CI tools see a familiar `node_modules` layout. Plug'n'Play and pnpm are deferred: predictable mobile builds matter more than install speed.

### D-002: NativeWind behind an owned component library

Style React Native with NativeWind v4 and Tailwind CSS v3, but compose screens from `@app/ui` rather than spreading utility classes through the app. `@app/ui` owns design tokens (CSS variables in `tokens/global.css`, hex mirrors in `tokens/colors.ts`), primitives, and shared components; `className` on a primitive is an escape hatch.

### D-003: Owned, Expo-Go-compatible clients

Expo Go is the primary local and preview runtime. The app does not use `aws-amplify`, `@aws-amplify/react-native`, Amplify Authenticator UI, or Cognito Hosted UI. Amplify still provisions Cognito, AppSync, DynamoDB, functions, outputs, and generated API types; the app calls Cognito User Pools and AppSync through `@app/auth` and `@app/api`, built on `fetch` and `expo-secure-store`.

### D-004: Native auth screens, no client secret

The app owns its sign-in, sign-up, and verification screens; Cognito is the identity provider, not the registration model. Product registration state lives in app records. The Cognito app client has no secret, and sign-in uses `USER_PASSWORD_AUTH` (no SRP, no native dependencies) until there is a product reason to change it.

### D-005: Refetch over client data sync

No Amplify Data client sync, `observeQuery`, DataStore offline sync, or conflict merging. The app fetches small, screen-shaped queries on open, focus, pull-to-refresh, and after mutations. Push notifications, when added, prompt a refetch rather than carrying state.

### D-006: AppSync JS resolvers; Lambdas only for async work

Queries and mutations the client waits on are Amplify model operations or AppSync JS pipeline resolvers (`a.handler.custom`), with coordinated writes in one final `TransactWriteItems` step. GraphQL never invokes a Lambda synchronously. Lambdas handle Cognito triggers and async workers.

### D-007: EventBridge Pipes first for stream routing

Route a DynamoDB stream to SQS with an EventBridge Pipe when it's one table to one queue with simple filtering. Add a router Lambda only for fan-out, custom filtering, or enrichment a Pipe can't express. SQS queues and DLQs own buffering and retries.

### D-008: GraphQL client generated offline

`packages/backend/scripts/codegen.ts` builds the AppSync schema from the schema source locally and runs the same generators as `ampx generate graphql-client-code`, so codegen needs no AWS account or deployed backend. Generated files are committed with the schema change, and CI fails when they drift.

### D-009: PR previews share `main`'s backend unless they need their own

Every PR gets an Amplify preview and an Expo Go preview. A PR from a `preview/*` branch deploys its own backend (Amplify branch `pr-<N>`, deleted with the PR); any other PR runs against `main`'s backend, which is fine while `main` is effectively staging. Issues whose work touches `packages/backend/amplify/` get the `backend-preview` label, and their branch the `preview/` prefix.

### D-010: Delete on destroy until data must survive

Every environment's config starts with `destroyOnDelete: true`, which deletes resources CDK would retain (user pool, log groups, buckets) when a stack goes away, so previews leave no orphans. Turn it off per environment once that environment's data must survive a stack replacement, and for production before launch.

## Open decisions

<!-- ### OD-001: <question>
Options, what each implies, and what would settle it. -->
