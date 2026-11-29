# @app/domain

Pure TypeScript: branded ids, enums, and small helpers shared by **mobile**, **api**, **auth**, and **backend**. No React, no AWS SDKs.

## Local development

Install from the **repo root**. From here:

```bash
cd packages/domain

yarn typecheck
yarn build        # Same as typecheck today (strict tsc --noEmit)
yarn lint
yarn test         # Vitest, one shot
yarn test:watch   # Vitest watch while editing types
```

## Consumers

Any `@app/*` package may depend on `@app/domain`. Changes are picked up by workspace symlinks; run `yarn typecheck` at the root or in dependents after API-breaking edits.
