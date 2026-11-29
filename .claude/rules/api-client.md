---
paths:
  - "packages/api/**"
---

<!-- Generated from .cursor/rules/api-client.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# `@app/api`

## Role

Typed **AppSync over `fetch`** client, generated GraphQL operations, React Query hooks, and view mappers. Mobile imports **`@app/api`**—never raw `packages/backend/amplify` sources.

## Generated code

- Output directory: `src/generated/` (see `src/generated/README.md`).
- Regenerate from repo root: `yarn codegen:amplify` (runs `ampx generate graphql-client-code` in `@app/backend`; requires AWS).
- Commit generated artifacts when stable; CI should fail on unexpected drift.

## React Query hooks and keys

- Live in **`packages/api/src/react/<domain>/`** (`keys.ts`, `use*Query`, `use*Mutation`).
- Import from subpaths, e.g. `@app/api/react/availability`, `@app/api/react/contacts/keys`.
- **Do not** duplicate hooks in `apps/mobile`—wire consumers in mobile `app/` routes or `src/services/` stores.

## View layer

- Map GraphQL shapes to domain-branded types: `appViewTypes.ts`, `appViewMappers.ts`.
- Mobile may add thin mappers in `services/` (e.g. `mapServerSignal.ts`) on top of API views.

## AppSync auth

- `AppApiClient` expects the Cognito **ID token** from `getAuthToken` (see `src/appsyncClient.ts`).

## Conventions

1. Change schema in `packages/backend/amplify/data/`, then `yarn codegen:amplify`, then update `src/react/` if needed, then mobile.
2. Keep presentational `components/` free of `@app/api/react`—pass data via props or `services/` hooks from routes.

## Consumers

Mobile constructs the client in `apps/mobile/src/services/api/AppApiBridge.tsx`. After changing this package, reload Expo or `yarn start --clear` in `apps/mobile`.

## Docs

- [`packages/api/AGENTS.md`](../../packages/api/AGENTS.md)
- [`packages/api/README.md`](../../packages/api/README.md)
- [`docs/architecture.md`](../../docs/architecture.md) (codegen section)
