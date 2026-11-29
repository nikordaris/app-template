# API agent quick reference

Typed AppSync HTTP client, generated GraphQL, React Query hooks, and view mappers.

## Coding rules

- [`.cursor/rules/api-client.mdc`](../../.cursor/rules/api-client.mdc) — hooks in `src/react/`, codegen, view mappers
- [`.cursor/rules/monorepo.mdc`](../../.cursor/rules/monorepo.mdc) — package boundaries

## Layout

| Path | Role |
| --- | --- |
| `src/generated/` | Codegen output (commit when stable) |
| `src/react/<domain>/` | Query keys + `use*Query` / `use*Mutation` |
| `src/appViewMappers.ts` | GQL → `@app/domain` types |
| `src/appsyncClient.ts` | AppSync `fetch` client (ID token) |

## Workflow

1. Change schema in `packages/backend/amplify/data/`
2. `yarn codegen:amplify` from repo root
3. Add or update hooks under `src/react/`
4. Wire mobile in `app/` or `services/` (not `components/`)

## Commands

```bash
yarn typecheck
yarn lint
yarn test
yarn codegen:amplify   # from repo root
```

Full monorepo index: [`../../AGENTS.md`](../../AGENTS.md).
