# Mobile agent quick reference

Expo Go app: Expo Router, NativeWind, workspace `@app/*` packages.

## Coding rules

Path-scoped Cursor rules:

- [`.cursor/rules/mobile-architecture.mdc`](../../.cursor/rules/mobile-architecture.mdc) — layers, providers, imports
- [`.cursor/rules/mobile-routes.mdc`](../../.cursor/rules/mobile-routes.mdc) — `(public)` / `(app)`, thin routes
- [`.cursor/rules/mobile-storybook.mdc`](../../.cursor/rules/mobile-storybook.mdc) — props-only stories, fixtures
- [`.cursor/rules/ui-design-system.mdc`](../../.cursor/rules/ui-design-system.mdc) — `@app/ui` primitives
- [`.cursor/rules/monorepo.mdc`](../../.cursor/rules/monorepo.mdc) — no `aws-amplify` in app (D-003)
- [`.cursor/rules/as-built.mdc`](../../.cursor/rules/as-built.mdc) — what is shipped vs deferred

## Layout (short)

| Path | Role |
| --- | --- |
| `app/` | Routes, layouts, parse params, mount providers, render `*Screen` |
| `src/components/` | Presentational screen bodies (`*Screen`, `*Content`) |
| `src/services/` | Auth, query client, API bridge, domain stores, navigation hooks |
| `src/libs/` | Infra-only utilities |

## Provider stack (`app/_layout.tsx`)

```
AuthProvider → AppQueryProvider → SignedOutCacheReset → AppApiBridge → (app-wide domain providers)
```

Do not reorder without checking token + cache behavior.

## Data wiring patterns

- Import hooks from `@app/api/react/<domain>` in **`app/`** or **`services/`** only.
- App-wide domain stores (mounted in `app/_layout.tsx`) may embed React Query—do not duplicate their queries in routes.
- **Feature-scoped stores** wrap React Query for a screen flow. Expose **data**, **metadata** (loading/error), and **`onX` callbacks**—not raw `mutate` / `mutateAsync`.
- **Navigation stack rules** live in `services/navigation/use*Navigation.ts`; stores call pure helpers with an injected `router` from the route when post-mutation navigation is orchestrated in the store.
- **Do not** add screen controller hooks in `services/` that bundle data fetching, navigation, `Alert`, and presentation `useState`.
- Components consume stores via context hooks or props; own ephemeral UI state (`responding`, wizard fields) and `Alert.alert`.
- Enable queries only when signed in (`status === 'signed_in'`), plus any required ids.
- Map **`AppApiError`** to strings for UI: `e instanceof AppApiError ? e.message : '…'`.
- Focus refresh: `AppQueryProvider` wires TanStack `focusManager` to React Native `AppState` with `refetchOnWindowFocus: true` (respects `staleTime`). Avoid per-screen `useFocusEffect` + broad `invalidateQueries`.
- AppSync uses Cognito **ID token** via `AppApiBridge`.

## Tab route pattern matrix

Each tab page: **parse params** (if any) → **mount Provider** (with `router` when needed) → **render `*Screen`**. No `@app/api/react`, no `router.push` handlers, no business JSX in routes.

| Route | Provider | Screen | Navigation hook |
| --- | --- | --- | --- |
| `home/index` | `NotesProvider` | `NotesScreen` | — |
| `settings/index` | — | `SettingsScreen` | `useSettingsNavigation` |

Add a row for each new route.

## Reference implementations

| Pattern | Follow |
| --- | --- |
| Thin tab route | `app/(app)/(tabs)/home/index.tsx` |
| Feature store + screen | `NotesProvider` (`services/notes/notesStore.tsx`) + `NotesScreen` |
| Pure mappers + tests | `services/notes/notes.ts` + `notes.test.ts` |
| Navigation hook | `useSettingsNavigation` + `SettingsScreen` |
| Auth screen | `app/(public)/sign-in.tsx` + `SignInContent` |
| Storybook | `NotesContent.stories.tsx` + `src/testing/fixtures/notes.ts` |

## Verification

From repo root after tab-route changes:

```bash
yarn turbo run typecheck lint test --filter=@app/mobile
yarn format:check
```

## Commands

See [`README.md`](README.md) — `yarn start`, Storybook (6007), typecheck/lint/test.

Full monorepo index: [`../../AGENTS.md`](../../AGENTS.md).
