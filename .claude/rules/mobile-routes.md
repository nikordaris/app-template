---
paths:
  - "apps/mobile/app/**"
---

<!-- Generated from .cursor/rules/mobile-routes.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# Mobile routes (`apps/mobile/app`)

## Route groups

- **`(public)`** — sign-in, sign-up, confirm; unauthenticated flows.
- **`(app)`** — signed-in shell; groups do **not** appear in URLs.

**Auth gate:** [`(app)/_layout.tsx`](../../apps/mobile/app/(app)/_layout.tsx) gates session + token refresh for everything under `(app)` (including tabs) so deep links cannot skip auth.

**Public redirect:** [`(public)/_layout.tsx`](../../apps/mobile/app/(public)/_layout.tsx) sends authenticated users into the app.

Use path hrefs like `/sign-in` and `/events` (omit group segment names).

## Tab route checklist (signal-screen pattern)

1. **Route** — parse params; `useRouter()` when the provider or nav hook needs it; mount `*Provider`; render `*Screen` only.
2. **Store** (`services/`) — data, metadata, mutation **`onX`** callbacks. Post-mutation navigation may stay in the store when orchestrating a success path (e.g. create → replace).
3. **Navigation hook** (`services/navigation/use*Navigation.ts`) — `onBack`, `onOpenX`, stack rules via pure helpers. Not on the store API.
4. **Screen** (`components/`) — composes store + nav hooks; owns wizard steps, form fields, `Alert`, busy flags.

## Avoid in route files

- `@app/api/react` imports (use feature providers in `services/`).
- `router.push` / `router.back` handlers (use navigation hooks from screens).
- Large presentational JSX blocks (move to `src/components/`).
- Domain stores or pure helpers (move to `src/services/`).
- Reusable primitives (import from `@app/ui`).

## Layer rules

Full import boundaries: [`mobile-architecture.mdc`](../../.cursor/rules/mobile-architecture.mdc).

Tab route matrix and verification steps: [`apps/mobile/AGENTS.md`](../../apps/mobile/AGENTS.md).

## New screen checklist

1. Add route file under `app/` (or nested tab stack).
2. Add or extend a feature provider in `services/` if the screen needs React Query.
3. Add `use*Navigation` in `services/navigation/` for stack rules.
4. Add `*Screen` in `src/components/<feature>/` composing store + nav + local UI state.
5. Keep the route file to roughly: params → Provider → Screen.
