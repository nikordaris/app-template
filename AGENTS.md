# AGENTS.md

Forming is an **availability-first** social formation app: people signal when they are open, the system finds overlap and connection-safe groups, and events emerge from that coordination—not from static invites or managed groups. Product depth lives in [`docs/`](docs/); **coding rules** live in [`.cursor/rules/`](.cursor/rules/).

## Quick playbook (start here)

1. **Scope** — Read [`.cursor/rules/mvp-as-built.mdc`](.cursor/rules/mvp-as-built.mdc) and [`docs/as-built-mvp.md`](docs/as-built-mvp.md) so you do not build deferred pools/workers/sync.
2. **Mapping** — For new features, read [`docs/architecture.md`](docs/architecture.md) §Product ↔ system mapping.
3. **Change flow** — Backend schema → `yarn codegen:amplify` → `packages/api` (`src/react/`) → mobile `app/` or `services/` (not `components/`).
4. **Mobile** — No `aws-amplify` / Amplify RN ([D-017](docs/decisions.md)); use `@app/api` + `@app/auth`.
5. **Verify** — From repo root: `yarn turbo run typecheck lint test` and `yarn format:check` (see [`monorepo.mdc`](.cursor/rules/monorepo.mdc)).

## Repo map

| Path | Role |
| --- | --- |
| [`apps/mobile/`](apps/mobile/) | Expo app (Expo Router, NativeWind). See [`apps/mobile/AGENTS.md`](apps/mobile/AGENTS.md). |
| [`packages/backend/`](packages/backend/) | Amplify Gen 2: Auth, AppSync, Lambdas. See [`packages/backend/AGENTS.md`](packages/backend/AGENTS.md). |
| [`packages/api/`](packages/api/) | AppSync HTTP client + generated GraphQL + React Query hooks. See [`packages/api/AGENTS.md`](packages/api/AGENTS.md). |
| [`packages/auth/`](packages/auth/) | Cognito User Pools client (no Amplify RN SDK in the app). See [`packages/auth/AGENTS.md`](packages/auth/AGENTS.md). |
| [`packages/ui/`](packages/ui/) | Design system (NativeWind primitives). |
| [`packages/domain/`](packages/domain/) | Shared pure TypeScript types/helpers. |
| [`docs/`](docs/) | Product model, architecture, decisions, MVP specs. |

Run `yarn install` from the **repository root**. Use Turborepo (`yarn turbo run …`) for cross-package tasks. Regenerate GraphQL client code with `yarn codegen:amplify` (offline, from the schema source; see [`packages/api/README.md`](packages/api/README.md)).

## Agent coding rules

Path-scoped rules in [`.cursor/rules/`](.cursor/rules/) apply when you edit matching files (Cursor IDE and CLI both load them).

**Do not edit `.cursor/rules/`** unless the user explicitly asks—if code and a rule disagree, fix the code or ask; do not rewrite rules to match an implementation choice.

| Rule file | When it applies |
| --- | --- |
| [`monorepo.mdc`](.cursor/rules/monorepo.mdc) | Always |
| [`mvp-as-built.mdc`](.cursor/rules/mvp-as-built.mdc) | Always |
| [`testing-ci.mdc`](.cursor/rules/testing-ci.mdc) | Always |
| [`backend-amplify-appsync.mdc`](.cursor/rules/backend-amplify-appsync.mdc) | `packages/backend/**` |
| [`mobile-architecture.mdc`](.cursor/rules/mobile-architecture.mdc) | `apps/mobile/**` |
| [`mobile-routes.mdc`](.cursor/rules/mobile-routes.mdc) | `apps/mobile/app/**` |
| [`mobile-storybook.mdc`](.cursor/rules/mobile-storybook.mdc) | `apps/mobile/src/components/**` |
| [`api-client.mdc`](.cursor/rules/api-client.mdc) | `packages/api/**` |
| [`auth-package.mdc`](.cursor/rules/auth-package.mdc) | `packages/auth/**` |
| [`domain-package.mdc`](.cursor/rules/domain-package.mdc) | `packages/domain/**` |
| [`ui-design-system.mdc`](.cursor/rules/ui-design-system.mdc) | `packages/ui/**`, mobile components |
| [`product-context.mdc`](.cursor/rules/product-context.mdc) | Optional product constraints (agent-decides) |

Package-level stubs: [`packages/backend/AGENTS.md`](packages/backend/AGENTS.md), [`packages/api/AGENTS.md`](packages/api/AGENTS.md), [`packages/auth/AGENTS.md`](packages/auth/AGENTS.md), [`apps/mobile/AGENTS.md`](apps/mobile/AGENTS.md).

## Product and architecture docs

| Doc | Use for |
| --- | --- |
| [`docs/README.md`](docs/README.md) | Documentation index |
| [`docs/as-built-mvp.md`](docs/as-built-mvp.md) | Spec vs shipped code matrix |
| [`docs/product-brief.md`](docs/product-brief.md) | Narrative, principles, non-goals |
| [`docs/product-model.md`](docs/product-model.md) | Domain concepts, lifecycle, rules |
| [`docs/architecture.md`](docs/architecture.md) | Stack, as-built MVP, product ↔ code mapping |
| [`docs/decisions.md`](docs/decisions.md) | Resolved engineering decisions (e.g. D-017: no `aws-amplify` in mobile) |
| [`docs/mvp-spec.md`](docs/mvp-spec.md) | MVP scope and acceptance criteria |

Implementation belongs in source files, not in this index.
