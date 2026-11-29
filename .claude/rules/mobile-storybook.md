---
paths:
  - "apps/mobile/src/components/**"
---

<!-- Generated from .cursor/rules/mobile-storybook.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# Mobile Storybook (`src/components`)

## Stories are props-only

- Screen body stories live next to components (e.g. `AvailabilityHomeContent.stories.tsx`).
- Shared fixtures: [`src/testing/fixtures/`](../../apps/mobile/src/testing/fixtures/).
- **Do not** wire React Query, auth, stores, or `@app/api/react` in stories.

Routes in **`app/`** own data wiring; stories exercise presentational components in isolation.

## Commands

- Mobile screen bodies: `yarn workspace @app/mobile storybook` (port **6007**).
- Design system primitives: `yarn workspace @app/ui storybook` (port **6006**).
- CI: `yarn turbo run build-storybook`.

## UI primitives

Use **`@app/ui`** for primitives; see [`ui-design-system.mdc`](../../.cursor/rules/ui-design-system.mdc).
