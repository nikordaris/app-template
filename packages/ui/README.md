# @app/ui

Forming design system for React Native: **NativeWind v4** + Tailwind CSS v3, tokens in CSS variables, and primitives (`Screen`, `Stack`, `Text`, `Button`, `IconButton`, `Input`, `Avatar`, `Badge`, `Card`).

## Local development

Install from the **repo root**. From here:

```bash
cd packages/ui

yarn typecheck
yarn build        # Same as typecheck today (strict tsc --noEmit)
yarn lint
yarn test         # Placeholder until UI tests exist
```

**Visual dev** happens in **@app/mobile**: run `yarn start` in `apps/mobile`. This package is linked as source; Metro watches `packages/ui/src/**` via the app’s Tailwind content paths and `metro.config.js`.

After changing tokens or Tailwind classes, reload the app or run `yarn start --clear` in `apps/mobile` if styles do not update.

## Exports

- `src/tokens/global.css` — imported by the app’s `global.css`.
- `tailwind.preset.cjs` — extended by `apps/mobile/tailwind.config.js`.
- `src/primitives/*` — product-oriented props; `className` is an escape hatch only ([phase-00](../../docs/architecture/phase-00-foundation.md)).
