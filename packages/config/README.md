# @app/config

Shared **ESLint** flat configs, **Prettier** preset, and **TypeScript** JSON extends (`tsconfig/base`, `react-native`, `node`). Consumed via `extends` / `require('@app/config/...')` in other workspaces—not imported as runtime JS.

## Local development

There is no separate dev server. After editing presets:

```bash
cd packages/config   # optional; usually run from root

yarn lint            # No-op script (presets are not linted as a package)
yarn typecheck       # No-op
```

**Validate your change** from the repo root:

```bash
yarn lint
yarn typecheck
yarn format:check
```

Or open a consumer (e.g. `packages/domain`) and run `yarn lint` / `yarn typecheck` there.

## Layout

- `eslint/base.cjs`, `eslint/react-native.cjs`
- `prettier/index.cjs`
- `tsconfig/base.json`, `tsconfig/react-native.json`, `tsconfig/node.json`
