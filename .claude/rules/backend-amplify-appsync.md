---
paths:
  - "packages/backend/**"
---

<!-- Generated from .cursor/rules/backend-amplify-appsync.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# Backend (Amplify Gen 2 + AppSync)

## GraphQL must not invoke Lambda

Model **queries** and **mutations** must **never** synchronously call a Lambda (`a.handler.function`, VTL/function resolvers, or any GraphQL → Lambda path the client awaits).

| Need | Use |
| --- | --- |
| Client-facing read/write in one request | **AppSync JS pipeline** — `a.handler.custom` + `.js` under `amplify/data/models/<model>/resolvers/appsync/<operation>/` |
| Async side effect after a write | **DynamoDB Streams →** (optional pipe) **→ SQS → Lambda** |
| Fire-and-forget work not tied to a single item stream | **SQS → Lambda** (enqueue from CDK/stream handler, not from GraphQL) |

Custom ops declared in `amplify/data/models/<model>/index.ts` are **JS pipelines only**. Async materialization and workers live under `amplify/functions/` and are wired from `amplify/cdk/` (streams/SQS)—not from GraphQL handlers.

Reserve **new Lambdas** only for async workers outside the GraphQL request path—not for operations the mobile client calls and waits on.

## Prefer AppSync JS resolvers over new Lambdas

Use **`a.handler.custom`** with **`.js`** files under `amplify/data/models/<model>/resolvers/appsync/` when the work is:

- DynamoDB reads/writes on declared data sources
- Auth checks via `ctx.identity`
- Passing context through **`ctx.stash`** between pipeline steps
- Coordinated writes via **`TransactWriteItems`** in the final pipeline step

## Minimize pipeline steps

- Prefer **fewer** `a.handler.custom` entries in `.handler([...])`.
- Avoid extra pipeline functions whose only job is to copy stash → stash; **denormalize on write** in the model `index.ts` that declares the operation.
- Combine reads when possible; put **all coordinated writes in one final resolver** using `TransactWriteItems`.

Canonical multi-write patterns: final-step transact resolvers under `amplify/data/models/contact/resolvers/appsync/` and `amplify/data/models/contact-request/resolvers/appsync/`.

## Multi read or write → `TransactWriteItems`

When multiple rows must commit or fail together, use **`TransactWriteItems`** in the **last** pipeline function under `resolvers/appsync/<operation>/`. Map `ConditionCheckFailed` to `Forbidden` (follow existing transact resolvers in those directories).

## Resolver file conventions

- Export **`request`** and **`response`** from each `.js` resolver.
- Import **`util`** from `@aws-appsync/utils`.
- Resolve table names with an **`amplifyTable(ctx, modelName)`** helper that returns `` `${modelName}-${ctx.stash.awsAppsyncApiId}-NONE` ``: Gen 2 always names model tables with the `-NONE` suffix. **Never** use `ctx.stash.amplifyApiEnvironmentName`; on a deployed branch it holds the branch name (`main`, `pr-118`), so the table won't exist and IAM denies the call.
- Keep **TypeScript** for schema wiring in `amplify/data/models/<model>/index.ts` and `amplify/data/resource.ts`; keep resolver **implementations in `.js`** unless AppSync runtime requires otherwise.

## Schema conventions

- **Do not** expose generic `list` on models when a **GSI query** exists—use `disableOperations(['list', ...])` and named indexes (see existing models under `amplify/data/models/`).
- **`owner`** on AppSync owner auth must be `sub::<Cognito Username>`, not email—see [`packages/backend/README.md`](../../packages/backend/README.md).

## File layout for a new custom mutation

1. Add mutation + `.handler([...])` in `amplify/data/models/<model>/index.ts`.
2. Add numbered steps under `resolvers/appsync/<operation>/01-….js`, `02-….js`, …
3. Wire each step with `a.handler.custom({ dataSource: a.ref('…'), entry: './resolvers/…' })`.

## Custom operations and codegen

- **AppSync JS pipeline:** wire only in the model `index.ts` + resolver `.js` files under that model’s `resolvers/appsync/` tree.
- After schema or custom-op changes, run **`yarn codegen:amplify`** from repo root and commit `packages/api/src/generated/` when stable.
- **`owner`** field for owner auth: `sub::<Cognito Username>`—see [`packages/backend/README.md`](../../packages/backend/README.md).

## Product context

For domain rules (contacts, availability, events), see [`docs/product-model.md`](../../docs/product-model.md) and [`docs/architecture.md`](../../docs/architecture.md)—do not duplicate product essays in resolver comments.
