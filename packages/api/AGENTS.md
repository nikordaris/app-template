# API agent quick reference

Typed AppSync HTTP client, generated GraphQL, and React Query hooks.

## Coding rules

- [`.cursor/rules/api-client.mdc`](../../.cursor/rules/api-client.mdc) — hooks in `src/react/`, codegen
- [`.cursor/rules/monorepo.mdc`](../../.cursor/rules/monorepo.mdc) — package boundaries

## Layout

| Path | Role |
| --- | --- |
| `src/generated/` | Codegen output (committed; CI fails on drift) |
| `src/react/<domain>/` | Query keys + `use*Query` / `use*Mutation` |
| `src/appsyncClient.ts` | AppSync `fetch` client (ID token) |

## Workflow

1. Change schema in `packages/backend/amplify/data/`
2. `yarn codegen` from repo root (offline)
3. Add or update hooks under `src/react/`
4. Wire mobile in `app/` or `services/` (not `components/`)

## Commands

```bash
yarn typecheck
yarn lint
yarn test
yarn codegen           # from repo root
```

Full monorepo index: [`../../AGENTS.md`](../../AGENTS.md).
