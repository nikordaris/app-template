# Generated AppSync client (Amplify Data)

This directory is generated from the Gen 2 schema in `packages/backend/amplify/data/resource.ts` by `packages/backend/scripts/codegen.ts`, which synthesizes the AppSync schema locally and runs the same generators as `ampx generate graphql-client-code`. It provides TypeScript types and GraphQL operation strings for the AppSync API.

## Regenerate

From repo root (or `packages/backend`):

```bash
yarn workspace @app/backend generate:graphql
```

Equivalent:

```bash
yarn workspace @app/api codegen
```

Runs offline: no AWS credentials or deployed backend. CI's lint job fails when the committed files drift from the schema.

## Consumption

- **Mobile and features:** use `@app/api/react` hooks — they call `createAppApiClient` with either generated or hand-written operation documents.
- **Types and enums:** `import type { … } from '@app/api/generated'` (or `@app/api/generated/API`).
- **Hand-written documents:** when a generated document selects the wrong fields for a custom resolver, write your own under `packages/api/src/queries/` or `src/mutations/`, and block the generated twin in `packages/api/eslint.config.cjs` with `no-restricted-imports`.

Commit updates here when the data schema changes so CI and offline clones stay aligned.

## Nullable entries in `list*` `items` arrays

If `API.ts` types `listNotes.items` (and similar) as `Array<… | null>`, that matches the **deployed AppSync schema** produced by Amplify’s model transformer, not a codegen bug. Stricter `[Model!]!` wiring depends on upstream Amplify / schema changes (`aws-amplify/amplify-category-api` issue 313). Until then, keep resolver and write-path invariants correct in the backend; use narrowings in app code only for TypeScript ergonomics if needed.
