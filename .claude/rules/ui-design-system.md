---
paths:
  - "packages/ui/**"
  - "apps/mobile/src/components/**"
---

<!-- Generated from .cursor/rules/ui-design-system.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# Design system (`@app/ui`)

## Use primitives from the package

Import screen building blocks from **`@app/ui`** (`Screen`, `Stack`, `Text`, `Button`, `Input`, `Card`, etc.)—do not reimplement primitives in `apps/mobile`.

## Styling

- **NativeWind v4** + Tailwind v3; tokens in `packages/ui/src/tokens/global.css`.
- Hex mirrors for RN APIs that cannot use CSS variables: `packages/ui/src/tokens/colors.ts`.
- App extends preset via `apps/mobile/tailwind.config.js` → `packages/ui/tailwind.preset.cjs`.
- Prefer **product-oriented props** on primitives; use `className` as an escape hatch only.
- **Never** `shadow-*` on `Pressable` (or toggled on press)—use `StyleSheet` or a wrapper `View`. See [`nativewind-pressable-shadow.mdc`](../../.cursor/rules/nativewind-pressable-shadow.mdc).

## Where UI lives

| Location | Owns |
| --- | --- |
| `packages/ui/src/primitives/` | Low-level primitives (`Button`, `Text`, `Screen`, …) |
| `packages/ui/src/components/` | Shared widgets (`AppTabBar`, `EmptyState`, `LoadingState`, …) |
| `apps/mobile/src/components/` | App-specific screen bodies composing `@app/ui` |

## Storybook (UI package)

- Stories live under **`packages/ui/src/stories/`** (grouped by topic)—not co-located next to each component.
- Run: `yarn workspace @app/ui storybook` (port **6006**).
- Mobile screen-body stories are co-located in `apps/mobile/src/components/`—see [`mobile-storybook.mdc`](../../.cursor/rules/mobile-storybook.mdc).

## Tests

- Vitest + `@testing-library/react` + `react-native-web` alias; `renderWithProviders` in `src/testing/`.

## Docs

[`packages/ui/README.md`](../../packages/ui/README.md)
