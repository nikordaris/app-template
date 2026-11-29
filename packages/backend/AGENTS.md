# Backend agent quick reference

Amplify Gen 2 backend: Auth, AppSync (Amplify Data), Lambdas, CDK in `amplify/`.

## Coding rules

Path-scoped Cursor rules (also apply in CLI when editing these files):

- [`.cursor/rules/backend-amplify-appsync.mdc`](../../.cursor/rules/backend-amplify-appsync.mdc) — no GraphQL → Lambda; JS pipelines; stream/SQS async; `TransactWriteItems`
- [`.cursor/rules/monorepo.mdc`](../../.cursor/rules/monorepo.mdc) — workspace boundaries

## Resolver layout

Custom AppSync mutations/queries:

```
amplify/data/models/<model>/resolvers/appsync/<operationName>/01-….js
```

Wire in `amplify/data/models/<model>/index.ts` with `a.handler.custom({ dataSource, entry })`.

**Canonical patterns:** final-step `TransactWriteItems` under `amplify/data/models/contact/resolvers/appsync/` and `contact-request/resolvers/appsync/`.

**AppSync JS:** custom ops in `amplify/data/models/<model>/index.ts` + `resolvers/appsync/`. **Async:** stream/SQS workers in `amplify/functions/`, wired from `amplify/cdk/`—no GraphQL → Lambda.

## Commands and ops

See [`README.md`](README.md) — sandbox, `generate:outputs`, `generate:graphql`, owner field conventions.

**AppSync JS resolvers:** CI runs `@aws-appsync/eslint-plugin` via `yarn test` / `yarn lint:appsync` (APPSYNC_JS runtime rules—catch deploy-time syntax errors locally).

## Product and architecture

- [`docs/architecture.md`](../../docs/architecture.md) — as-built MVP mapping
- [`docs/product-model.md`](../../docs/product-model.md) — domain concepts

Full monorepo index: [`../../AGENTS.md`](../../AGENTS.md).
