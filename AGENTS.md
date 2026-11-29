# AGENTS.md

This repo is an app built from a monorepo template: Expo (mobile), Amplify Gen 2 (backend), and shared TypeScript packages under `@app/*`. Product depth lives in [`docs/`](docs/); **coding rules** live in [`.cursor/rules/`](.cursor/rules/).

<!-- Template: replace the paragraph above with one or two sentences on what the app is and the product principle agents most need to respect. -->

## Quick playbook (start here)

1. **Scope** — Read [`.cursor/rules/as-built.mdc`](.cursor/rules/as-built.mdc) and [`docs/as-built.md`](docs/as-built.md) so you do not build deferred work.
2. **Mapping** — For new features, read [`docs/architecture.md`](docs/architecture.md) §Product ↔ system mapping.
3. **Change flow** — Backend schema → `yarn codegen` → `packages/api` (`src/react/`) → mobile `app/` or `services/` (not `components/`). The example `Note` feature follows it end to end.
4. **Mobile** — No `aws-amplify` / Amplify RN ([D-003](docs/decisions.md)); use `@app/api` + `@app/auth`.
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
| [`packages/config/`](packages/config/) | Shared ESLint, Prettier, and tsconfig presets. |
| [`scripts/`](scripts/) | CI, preview, board, and agent helper scripts; per-app settings in [`scripts/repo-config.sh`](scripts/repo-config.sh). |
| [`docs/`](docs/) | Product brief, architecture, as-built scope, decisions, template setup. |

Run `yarn install` from the **repository root**. Use Turborepo (`yarn turbo run …`) for cross-package tasks. Regenerate GraphQL client code with `yarn codegen` (offline, from the schema source; see [`packages/api/README.md`](packages/api/README.md)).

## Agent workflow

Claude Code skills in [`.claude/skills/`](.claude/skills/) run the issue → PR loop: `/new-issue`, `/work-issue`, `/verify`, `/review-pr`, `/fix-pr`, `/qa-pr`. GitHub (issue, draft PR body, comments) is the agents' memory; see [`.claude/rules/claude.md`](.claude/rules/claude.md).

## Agent coding rules

Path-scoped rules in [`.cursor/rules/`](.cursor/rules/) apply when you edit matching files (Cursor IDE and CLI both load them). [`scripts/claude-rules.mjs`](scripts/claude-rules.mjs) mirrors them into `.claude/rules/` for Claude Code; `yarn lint` fails if the copies drift.

**Do not edit `.cursor/rules/`** unless the user explicitly asks—if code and a rule disagree, fix the code or ask; do not rewrite rules to match an implementation choice.

| Rule file | When it applies |
| --- | --- |
| [`monorepo.mdc`](.cursor/rules/monorepo.mdc) | Always |
| [`as-built.mdc`](.cursor/rules/as-built.mdc) | Always |
| [`testing-ci.mdc`](.cursor/rules/testing-ci.mdc) | Always |
| [`backend-amplify-appsync.mdc`](.cursor/rules/backend-amplify-appsync.mdc) | `packages/backend/**` |
| [`mobile-architecture.mdc`](.cursor/rules/mobile-architecture.mdc) | `apps/mobile/**` |
| [`mobile-routes.mdc`](.cursor/rules/mobile-routes.mdc) | `apps/mobile/app/**` |
| [`mobile-storybook.mdc`](.cursor/rules/mobile-storybook.mdc) | `apps/mobile/src/components/**` |
| [`api-client.mdc`](.cursor/rules/api-client.mdc) | `packages/api/**` |
| [`auth-package.mdc`](.cursor/rules/auth-package.mdc) | `packages/auth/**` |
| [`domain-package.mdc`](.cursor/rules/domain-package.mdc) | `packages/domain/**` |
| [`ui-design-system.mdc`](.cursor/rules/ui-design-system.mdc) | `packages/ui/**`, mobile components |
| [`nativewind-pressable-shadow.mdc`](.cursor/rules/nativewind-pressable-shadow.mdc) | `apps/mobile/**`, `packages/ui/**` |
| [`product-context.mdc`](.cursor/rules/product-context.mdc) | Optional product constraints (agent-decides) |

Package-level stubs: [`packages/backend/AGENTS.md`](packages/backend/AGENTS.md), [`packages/api/AGENTS.md`](packages/api/AGENTS.md), [`packages/auth/AGENTS.md`](packages/auth/AGENTS.md), [`apps/mobile/AGENTS.md`](apps/mobile/AGENTS.md).

## Product and architecture docs

| Doc | Use for |
| --- | --- |
| [`docs/README.md`](docs/README.md) | Documentation index |
| [`docs/product.md`](docs/product.md) | Product brief: narrative, principles, domain concepts, non-goals |
| [`docs/as-built.md`](docs/as-built.md) | Spec vs shipped code matrix |
| [`docs/architecture.md`](docs/architecture.md) | Stack, as-built system, product ↔ code mapping |
| [`docs/decisions.md`](docs/decisions.md) | Resolved engineering decisions (e.g. D-003: no `aws-amplify` in mobile) |
| [`docs/template-setup.md`](docs/template-setup.md) | Turning a fresh copy of the template into a configured app |

Implementation belongs in source files, not in this index.
