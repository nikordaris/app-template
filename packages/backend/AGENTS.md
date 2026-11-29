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

Multi-row writes commit in one final-step `TransactWriteItems` resolver.

**AppSync JS:** custom ops in `amplify/data/models/<model>/index.ts` + `resolvers/appsync/`. **Async:** stream/SQS workers in `amplify/functions/`, wired from `amplify/cdk/`—no GraphQL → Lambda.

## Commands and ops

See [`README.md`](README.md) — sandbox, `generate:outputs`, `generate:graphql`, owner field conventions.

**AppSync JS resolvers:** `yarn lint` (and `yarn lint:appsync`) runs `@aws-appsync/eslint-plugin` (APPSYNC_JS runtime rules—catch deploy-time syntax errors locally).

## Product and architecture

- [`docs/architecture.md`](../../docs/architecture.md) — as-built system and product mapping
- [`docs/product.md`](../../docs/product.md) — domain concepts

Full monorepo index: [`../../AGENTS.md`](../../AGENTS.md).
