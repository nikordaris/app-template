<!-- Generated from .cursor/rules/testing-ci.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# Testing and CI

## Test runner

- **Vitest** everywhere (`yarn test` / `vitest run`)—**not Jest** as the project runner.
- Describe blocks: `@app/<package>` naming in test files.
- **No** React Query, auth, or `@app/api/react` in Storybook stories (mobile or UI).

| Package | Test style |
| --- | --- |
| `packages/auth`, `packages/domain`, `packages/api` | Unit tests; `vi` mocks for `fetch` |
| `packages/ui` | Vitest + `@testing-library/react` + jsdom + `react-native-web` alias |
| `apps/mobile` | Vitest on `services/` and `testing/fixtures/`; minimal config, `@/` alias |
| `packages/backend` | No automated tests yet (`test` script is a placeholder) |

## CI (`.github/workflows/ci.yml`)

On PR and push to `main`: `yarn install --immutable` → `typecheck`, `lint`, `format-check`, `test`, `build-storybook`, optional `codegen-drift` (needs AWS secrets).

## Local verify (before claiming done)

From repo root: `yarn turbo run typecheck lint test` and `yarn format:check`. See [`monorepo.mdc`](../../.cursor/rules/monorepo.mdc).
