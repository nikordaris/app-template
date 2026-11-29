# @app/ui

Design system for React Native: **NativeWind v4** + Tailwind CSS v3, tokens in CSS variables, and primitives (`Screen`, `Stack`, `Text`, `Button`, `IconButton`, `Input`, `Field`, `Avatar`, `Badge`, `Card`, `Tag`, `SegmentedControl`, `AppIcon`), and shared components (`AppTabBar`, `EmptyState`, `LoadingState`). Stories live in `src/stories/`.

## Local development

Install from the **repo root**. From here:

```bash
cd packages/ui

yarn typecheck
yarn build        # Same as typecheck today (strict tsc --noEmit)
yarn lint
yarn test         # Vitest + Testing Library (react-native-web)
yarn storybook    # Design-system catalog on port 6006
```

**Visual dev** happens in **@app/mobile**: run `yarn start` in `apps/mobile`. This package is linked as source; Metro watches `packages/ui/src/**` via the app’s Tailwind content paths and `metro.config.js`.

After changing tokens or Tailwind classes, reload the app or run `yarn start --clear` in `apps/mobile` if styles do not update.

## Exports

- `src/tokens/global.css` — imported by the app’s `global.css`.
- `tailwind.preset.cjs` — extended by `apps/mobile/tailwind.config.js`.
- `src/primitives/*` — product-oriented props; `className` is an escape hatch only.
