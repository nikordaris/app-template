---
paths:
  - "packages/domain/**"
---

<!-- Generated from .cursor/rules/domain-package.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# `@app/domain`

## Role

Pure TypeScript: branded ids, enums, labels, and small helpers. **No React, no AWS SDKs.**

Any `@app/*` package may depend on this; run `yarn typecheck` at root after breaking changes.

## Conventions

- **Branded string IDs** (`UserId`, etc.) via `asUserId`-style helpers—no runtime validation yet (`ids.ts`).
- Enums as **`const` objects** + derived union types (`lifecycle.ts`, `availability.ts`).
- **UI copy co-located with domain enums** is intentional (e.g. `availabilityIntentLabels`, emoji in `availability.ts`)—do not duplicate labels in mobile.
- Pure helpers: `resolveTimeWindow`, `groupSizeBucketRanges`, connection-fit dimensions (`connectionFit.ts`).
- Consumers map server shapes in `@app/api` (`appViewMappers`) or mobile `services/` (`mapServerSignal.ts`).

## Tests

Vitest smoke tests lock enum string values (`src/__tests__/smoke.test.ts`). `yarn test:watch` while editing types.

## Docs

[`packages/domain/README.md`](../../packages/domain/README.md)
