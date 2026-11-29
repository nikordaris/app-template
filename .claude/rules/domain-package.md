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
- Enums as **`const` objects** + derived union types, one file per domain area.
- **UI copy co-located with domain enums** is fine (labels next to the enum they describe)—do not duplicate labels in mobile.
- Consumers map server shapes in `@app/api` or mobile `services/` (e.g. `services/notes/notes.ts`).

## Tests

Vitest tests lock enum string values and helpers (`src/__tests__/`). `yarn test:watch` while editing types.

## Docs

[`packages/domain/README.md`](../../packages/domain/README.md)
