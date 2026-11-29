---
paths:
  - "apps/mobile/**"
---

<!-- Generated from .cursor/rules/mobile-architecture.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# Mobile architecture (`apps/mobile`)

Expo Router lives under **`app/`**. Shared code lives under **`src/`**.

## Layers

| Location | Owns | Avoid |
| --- | --- | --- |
| `app/` | Route tree (`Stack`, `Tabs`, `Redirect`), mount **feature providers**, optional nav-only effects, compose `src/components` | Large feature body JSX; domain logic (use `services/`) |
| `src/components/` | Presentational **body**: cards, forms, lists; ephemeral UI state and `Alert`. May import `libs` and `services` store hooks | `Screen` wrapper or stack layout; importing `app/` as a module; `@app/api/react` |
| `src/components/<feature>/hooks/` | UI-only behavior (focus, animation, local form wiring) | Fetching or mutating remote data directly |
| `src/services/` | Auth session, React Query provider, API bridge, **domain/feature stores** (may embed RQ; expose data + `onX` callbacks), **navigation helpers** (`services/navigation/`), pure mappers | Importing `components` or `app/`; screen controller hooks (data + nav + Alert + UI state) |
| `src/libs/` | **Infra-only** utilities (stdlib + published packages) | Imports from `app/`, `services`, or `components`; Forming domain rules |

## Import boundaries (strict)

- **`src/libs`** → no imports from `app/`, `src/services`, or `src/components`.
- **`src/services`** → may import `libs`; not `components` or `app/`.
- **`src/components`** → may import `libs` and `services`; not `app/`.
- **`app/`** → may import `components`, `services`, and `libs`.

## Provider stack (order matters)

In `app/_layout.tsx`:

```
AuthProvider → AppQueryProvider → SignedOutCacheReset → AppApiBridge → AvailabilityProvider
```

- `AppApiBridge` supplies `AppApiProvider` with Cognito **ID token** from auth.
- `SignedOutCacheReset` clears React Query cache on sign-out.
- Domain stores (e.g. `AvailabilityProvider` in `services/availability/store.tsx`) may call `@app/api/react` hooks—valid pattern; do not duplicate the same queries in routes.
- Feature-scoped providers (e.g. `AvailabilitySignalDeckProvider`, `AppEventViewProvider`) wrap queries/mutations for one screen flow. Expose **data**, **metadata**, and **`onX`** handlers—not raw `mutate` / `mutateAsync`. Use `mutation.mutate(vars, { onSuccess, onError, onSettled })` inside the store.
- Tab/stack navigation rules belong in `services/navigation/`; stores receive `router` from the route.

## API and data

- Import hooks from **`@app/api/react/<domain>`** in **`app/`** or **`services/`** only.
- Query `enabled` pattern: `signedIn && ownerUserId.length > 0` (see tab routes).
- Map **`AppApiError`** to user-facing strings in stores or routes before passing to components (`e instanceof AppApiError ? e.message : '…'`).
- Refetch on focus: `AppQueryProvider` wires TanStack `focusManager` to React Native `AppState` with `refetchOnWindowFocus: true` (respects `staleTime`). Avoid per-screen `useFocusEffect` + broad `invalidateQueries`.
- **`components`** consume stores via context hooks or props—no `@app/api/react` in presentational bodies.

## Path aliases

- `@/*` → `src/*` (used in practice)
- `@app/*` → `app/*` (defined but rarely used; `@/` is fine for shared code)

Avoid long `../` chains from routes; prefer `@/`.

## Conventions

- **New tab route:** mount providers in `app/` if needed, render `src/components/<feature>/XxxScreen` or `*Content` for the body.
- **New infra helper:** `src/libs/` only if generic with no Forming domain meaning.
- **New forming-specific pure helper:** `src/services/<domain>/` (not `libs/` by default).

## Backend config

- **`app.config.js`** is the only place that reads `amplify_outputs.json` and `EXPO_PUBLIC_APP_*`.
- Runtime reads **`src/libs/config/runtime.ts`** via `expo-constants` / `expo.extra.app`.

## More detail

- Routes: [`mobile-routes.mdc`](../../.cursor/rules/mobile-routes.mdc) when editing `app/**`
- Storybook: [`mobile-storybook.mdc`](../../.cursor/rules/mobile-storybook.mdc) when editing `src/components/**`
- Reference routes and pitfalls: [`apps/mobile/AGENTS.md`](../../apps/mobile/AGENTS.md)
