# @app/api

Typed **AppSync over `fetch`** client, generated GraphQL operations, and React Query hooks (`@app/api/react/<domain>`). The app imports `@app/api`, never raw `packages/backend` Amplify files.

## Local development

Install from the **repo root**. From here:

```bash
cd packages/api

yarn typecheck
yarn build        # Same as typecheck today (strict tsc --noEmit)
yarn lint
yarn test
yarn codegen      # Regenerates src/generated/ from the backend schema (offline; see below)
```

**Codegen (Amplify schema):** runs offline, with no AWS credentials or deployed backend. From the repo root:

```bash
yarn codegen
```

This runs `@app/backend`'s `scripts/codegen.ts`, which synthesizes the AppSync schema from `amplify/data/resource.ts` the way `defineData` does, then runs the same generators as `ampx generate graphql-client-code`, writing into `src/generated/`. CI's lint job runs `yarn workspace @app/api codegen` and fails if `src/generated/` changes.

Artifacts land under `src/generated/`; see `src/generated/README.md`.

## Consumers

`@app/mobile` constructs the client in `src/services/api/AppApiBridge.tsx`. React Query hooks live under `src/react/`. After changing this package, reload the Expo app or use `yarn start --clear` in `apps/mobile` if Metro misses updates.

Agent quick reference: [`AGENTS.md`](AGENTS.md).
