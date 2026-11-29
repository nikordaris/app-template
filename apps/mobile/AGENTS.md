# Mobile agent quick reference

Expo Go app: Expo Router, NativeWind, workspace `@app/*` packages.

## Coding rules

Path-scoped Cursor rules:

- [`.cursor/rules/mobile-architecture.mdc`](../../.cursor/rules/mobile-architecture.mdc) — layers, providers, imports
- [`.cursor/rules/mobile-routes.mdc`](../../.cursor/rules/mobile-routes.mdc) — `(public)` / `(app)`, thin routes
- [`.cursor/rules/mobile-storybook.mdc`](../../.cursor/rules/mobile-storybook.mdc) — props-only stories, fixtures
- [`.cursor/rules/ui-design-system.mdc`](../../.cursor/rules/ui-design-system.mdc) — `@app/ui` primitives
- [`.cursor/rules/monorepo.mdc`](../../.cursor/rules/monorepo.mdc) — no `aws-amplify` in app (D-017)
- [`.cursor/rules/mvp-as-built.mdc`](../../.cursor/rules/mvp-as-built.mdc) — what is shipped vs deferred

## Layout (short)

| Path | Role |
| --- | --- |
| `app/` | Routes, layouts, parse params, mount providers, render `*Screen` |
| `src/components/` | Presentational screen bodies (`*Screen`, `*Content`) |
| `src/services/` | Auth, query client, API bridge, domain stores, navigation hooks |
| `src/libs/` | Infra-only utilities |

## Provider stack (`app/_layout.tsx`)

```
AuthProvider → AppQueryProvider → SignedOutCacheReset → AppApiBridge → AvailabilityProvider
```

Do not reorder without checking token + cache behavior.

## Data wiring patterns

- Import hooks from `@app/api/react/<domain>` in **`app/`** or **`services/`** only.
- **`AvailabilityProvider`** (`services/availability/store.tsx`) may embed React Query—do not duplicate list queries in routes.
- **Feature-scoped stores** wrap React Query for a screen flow. Expose **data**, **metadata** (loading/error), and **`onX` callbacks**—not raw `mutate` / `mutateAsync`.
- **Navigation stack rules** live in `services/navigation/use*Navigation.ts`; stores call pure helpers with an injected `router` from the route when post-mutation navigation is orchestrated in the store.
- **Do not** add screen controller hooks in `services/` that bundle data fetching, navigation, `Alert`, and presentation `useState`.
- Components consume stores via context hooks or props; own ephemeral UI state (`responding`, wizard fields) and `Alert.alert`.
- Enable queries when: `signedIn && ownerUserId.length > 0` (or `userId != null` on profile routes).
- Map **`AppApiError`** to strings for UI: `e instanceof AppApiError ? e.message : '…'`.
- Focus refresh: `AppQueryProvider` wires TanStack `focusManager` to React Native `AppState` with `refetchOnWindowFocus: true` (respects `staleTime`). Avoid per-screen `useFocusEffect` + broad `invalidateQueries`.
- AppSync uses Cognito **ID token** via `AppApiBridge`.

## Tab route pattern matrix

Each tab page: **parse params** (if any) → **mount Provider** (with `router` when needed) → **render `*Screen`**. No `@app/api/react`, no `router.push` handlers, no business JSX in routes.

| Route | Provider | Screen | Navigation hook |
| --- | --- | --- | --- |
| `availability/index` | — (global `AvailabilityProvider`) | `AvailabilityHomeScreen` | `useAvailabilityHomeNavigation` |
| `availability/new/time` | — | `WizardTimeScreen` | `useAvailabilityWizardNavigation` |
| `availability/new/specific-time` | — | `WizardSpecificTimeScreen` | `useAvailabilityWizardNavigation` |
| `availability/new/intent` | — | `WizardIntentScreen` | `useAvailabilityWizardNavigation` |
| `availability/pick-date` | — | `PickDateScreen` | `useAvailabilityWizardNavigation` |
| `availability/[signalId]/index` | `AvailabilitySignalDeckProvider` | `AvailabilitySignalScreen` | `useAvailabilitySignalDeckNavigation` |
| `availability/[signalId]/review` | `AvailabilitySignalDeckProvider` (`mode="review"`) | `AvailabilitySignalScreen` | `useAvailabilitySignalDeckNavigation` |
| `availability/[signalId]/forming-event` | `AppEventCreateProvider` | `AppEventCreateScreen` | `useAppEventCreateNavigation` |
| `availability/event/[eventId]` | `AppEventViewProvider` | `AppEventViewScreen` | `useAppEventViewNavigation` |
| `events/[eventId]/index` | `AppEventViewProvider` | `AppEventViewScreen` | `useAppEventViewNavigation` |
| `events/calendar/day` | `CalendarEventsProvider` (layout) | `EventsCalendarDayScreen` | `useEventsCalendarNavigation` |
| `events/calendar/week` | `CalendarEventsProvider` (layout) | `EventsCalendarWeekScreen` | `useEventsCalendarNavigation` |
| `events/calendar/month` | `CalendarEventsProvider` (layout) | `EventsCalendarMonthScreen` | `useEventsCalendarNavigation` |
| `profile/index` | `ProfileHomeProvider` | `ProfileHomeScreen` | `useProfileNavigation` |
| `profile/contacts` | `ContactsProvider` | `ContactsScreen` | `useContactsNavigation` |
| `profile/contact-requests` | `ContactRequestsProvider` | `ContactRequestsScreen` | `useContactRequestsNavigation` |
| `profile/contact/[contactId]` | `ContactDetailProvider` | `ContactDetailScreen` | `useContactDetailNavigation` |
| `profile/account-settings` | — | `AccountSettingsScreen` | `useAccountSettingsNavigation` |
| `(app)/dev-tools` (hidden; build setting + `DEVTOOLS` group) | `DevToolsProvider` | `DevToolsScreen` | `useDevToolsNavigation` |

Redirect-only routes (`events/index`, `events/calendar/index`) need no refactor.

## Reference implementations

| Pattern | Follow |
| --- | --- |
| Thin tab route | `availability/[signalId]/index.tsx` |
| Feature store + screen + nav | `AvailabilitySignalDeckProvider` + `AvailabilitySignalScreen` + `useAvailabilitySignalDeckNavigation` |
| Forming event view | `AppEventViewProvider` + `AppEventViewScreen` + `useAppEventViewNavigation` |
| Auth screen | `app/(public)/sign-in.tsx` + `SignInContent` |
| Storybook | `AvailabilitySignalDeckContent.stories.tsx` + `src/testing/fixtures/` |

## Verification

From repo root after tab-route changes:

```bash
yarn turbo run typecheck lint test --filter=@app/mobile
yarn format:check
```

## Commands

See [`README.md`](README.md) — `yarn start`, Storybook (6007), typecheck/lint/test.

Full monorepo index: [`../../AGENTS.md`](../../AGENTS.md).
