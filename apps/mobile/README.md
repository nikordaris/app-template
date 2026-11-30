# @app/mobile

Expo Go–compatible app (expo-router, NativeWind, workspace-linked `@app/*` packages).

## Local development

From the **repository root** (after `yarn install`):

```bash
yarn workspace @app/mobile start
```

Or from this directory:

```bash
cd apps/mobile
yarn start          # Expo dev server (QR for Expo Go)
yarn ios            # iOS Simulator
yarn android        # Android emulator
yarn web            # Web
yarn start --clear  # Same, but clear Metro cache if @app/* changes look stale
yarn expo start --tunnel   # Expo Go over tunnel (see scripts/expo-tunnel.sh)
```

**Quality checks** (run here or via `yarn workspace @app/mobile <script>` from root):

```bash
yarn typecheck
yarn lint
yarn test
```

## UI preview (Storybook)

**Published** (once `STORYBOOK_URL` is set in [`scripts/repo-config.sh`](../../scripts/repo-config.sh)): `<STORYBOOK_URL>/ui/` for the design system and `<STORYBOOK_URL>/mobile/` for mobile screen bodies.

| Command | Port | Use for |
|---------|------|---------|
| `yarn workspace @app/ui storybook` | 6006 | Design system primitives and product components |
| `yarn workspace @app/mobile storybook` | 6007 | Screen bodies under `src/components/` (props + fixtures, no auth/API) |
| `yarn dev` (repo root) | 6006 + Expo | UI Storybook and mobile app together via Turbo |

Stories for screen bodies live next to components (e.g. `NotesContent.stories.tsx`) and use fixtures under `src/testing/fixtures/`. Do not wire React Query, auth, or stores inside stories.

Static builds: `yarn turbo run build-storybook` (set `STORYBOOK_SITE_BASE`, e.g. `/pr-12/`, to build for a sub-path). Merged site: `node scripts/storybook-site.mjs` after both workspaces build, which writes `site/` (pass an output dir to override). Screenshots: `node scripts/storybook-shots.mjs --site site --base / --out shots` shoots every story in light and dark; add `--baseline <previous shots>` to diff.

Publishing is automatic once `STORYBOOK_URL` is configured, from the `storybook` and `storybook-preview` jobs in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml), via [`scripts/storybook-publish.sh`](../../scripts/storybook-publish.sh):

- **Push to `main`:** the site root (`/ui/`, `/mobile/`) plus `shots/`, the screenshot baseline.
- **PR that affects a Storybook:** `/pr-<N>/`, plus a sticky PR comment with before/after screenshots of changed stories (up to 10 inline, the rest in a contact sheet). Every story is re-shot and compared pixel by pixel with `main`, so a change to an app component, `@app/domain`, a theme token, or a dependency shows up in whichever stories render it. Whether a PR affects a Storybook comes from turbo's package graph: `ui` or `mobile` changed, or a package they depend on. PRs that affect neither get a comment saying so. Dependabot PRs are skipped because their token is read-only.
- **PR closed:** [`pr-cleanup.yml`](../../.github/workflows/pr-cleanup.yml) removes `/pr-<N>/` and the PR's EAS Update branch.

The `storybook` branch is always a single orphan commit, rewritten on each publish. AWS Amplify Hosting watches it and deploys it using [`.github/amplify-storybook.yml`](../../.github/amplify-storybook.yml) and [`.github/amplify-storybook-http.yml`](../../.github/amplify-storybook-http.yml) (a `noindex` header), copied in as `amplify.yml` and `customHttp.yml`. The site is unlisted but publicly readable, because GitHub fetches comment images without credentials. The branch holds only build output — never commit to it by hand, and don't branch off it.

### App previews in Expo Go

Every PR that affects the app gets a sticky **Expo preview** comment with a QR code. Scanning it opens that PR's build in Expo Go (iOS, SDK 58), with no laptop needed. On the phone itself, tap the comment's **Open in Expo Go** link (or the QR code). GitHub won't link to `exp://` URLs, so it goes through `expo-go.html` on `main`'s Amplify site, which forwards to Expo Go. How it works:

- **Amplify** builds every PR as preview environment `pr-<N>`. A PR from a `preview/*` branch deploys its own backend (tagged `Stage=preview`, sandbox config); any other PR uses `main`'s backend, reading the `amplify_outputs.json` that `main`'s build publishes on its own site. It falls back to `ampx`, which fails while `main` is deploying, so it's retried. [`scripts/amplify-preview.sh`](../../scripts/amplify-preview.sh) picks the mode and publishes the chosen `amplify_outputs.json`, plus `preview.json` (the commit), at `https://pr-<N>.<app>.amplifyapp.com/`. A PR build skips its work in about a minute when a newer job is already queued for `pr-<N>`, or when its commit says `[skip-cd]` (Amplify ignores that on the build it starts when a PR opens); a skipped `preview/*` build still republishes its backend's config.
- **On every push**, [`app-preview.yml`](../../.github/workflows/app-preview.yml) downloads a backend config and runs `eas update --branch pr-<N>` with `expo/expo-github-action/preview`, then posts the comment. It doesn't wait for the PR's Amplify build: the app only reads the backend's URL, region, and Cognito ids, which never change for a backend. Most PRs use `main`'s config. A `preview/*` PR uses its own, from its preview site, once its first Amplify build has deployed that backend; until then the status reads "Waiting for this PR's backend to deploy", and Amplify's check publishes it. That check also republishes a `preview/*` PR when its backend catches up, and reports a failed build. If a push changes backend code, the comment notes the backend may lag by about 10 minutes. [`scripts/app-preview-resolve.sh`](../../scripts/app-preview-resolve.sh) makes these decisions. Each preview is named `<APP_DISPLAY_NAME> #<N> · <branch>` (via `APP_NAME` in `app.config.js`) so Expo Go lists them apart. A PR that doesn't affect `@app/mobile` gets no preview, except a `preview/*` PR, which always gets one so its own backend can be QA'd on a phone. Progress shows as an **Expo preview** commit status on the PR. It needs `AMPLIFY_APP_ID` in `scripts/repo-config.sh`, the `EXPO_TOKEN` repository secret, and an EAS project (`eas init` and `eas update:configure` in `apps/mobile`, which write `extra.eas.projectId`, `owner`, and `updates.url` into `app.json`); until then the workflow skips. Dependabot and fork PRs get no preview.
- **Keep the backend keys (`EXPO_PUBLIC_APP_API_*`, `…_COGNITO_*`, `…_AUTH_MODE`) out of EAS's `preview` environment.** Env vars win over `amplify_outputs.json` in `app.config.js`, so setting them there would point every preview at one backend.
- **On close**, [`pr-cleanup.yml`](../../.github/workflows/pr-cleanup.yml) deletes the EAS branch. Amplify deletes the preview environment and any own backend itself.

**Backend URLs and Cognito:** `app.config.js` is the only place that reads `amplify_outputs.json` (from `yarn workspace @app/backend generate:outputs`, gitignored) and optional `EXPO_PUBLIC_APP_*` vars. It merges them into `expo.extra.app`; `src/libs/config/runtime.ts` reads that via `expo-constants`. For EAS builds without the outputs file, set the `EXPO_PUBLIC_*` values in the build environment. Copy `.env.example` to `.env` only when you want env-based overrides during local `expo start` (Expo loads `.env` into `process.env` before evaluating `app.config.js`).

## Code organization and imports

- **`app/`** — Expo Router routes: navigators, `Screen` / `ScrollView` shells, data wiring (`@app/api/react`), composing `src/components`.
- **`src/components/`** — Presentational screen bodies (and optional `components/<feature>/hooks/` for UI-only logic).
- **`src/services/`** — Session, query client, API bridge, domain stores and app-specific helpers (e.g. `services/notes/`, `services/auth/`).
- **`src/libs/`** — Small infra-only utilities (no imports from other `src/` layers).
- Path aliases: `@/*` → `src/*`, `@app/*` → `app/*`. Avoid long `../` chains from routes; prefer `@/`.

See [`AGENTS.md`](AGENTS.md) and [`.cursor/rules/mobile-architecture.mdc`](../../.cursor/rules/mobile-architecture.mdc) for layer boundaries and import rules.

## What this app does today

- Expo Router with `(public)` auth (sign in, sign up, confirm) and `(app)` signed-in tabs: Home (an example notes screen backed by the `Note` model) and Settings (sign out).
- `@app/auth` session + `expo-secure-store` token storage; `@app/api` AppSync client via `AppApiBridge`.
- React Query hooks from `@app/api/react/*`; screen bodies in `src/components/` with Storybook fixtures.
- Metro is configured for the monorepo (`watchFolders` + `nodeModulesPaths`).

Agent patterns: [`AGENTS.md`](AGENTS.md).

## What this app must NOT install

Per [D-003](../../docs/decisions.md): `aws-amplify`, `@aws-amplify/react-native`, Amplify Authenticator UI, Cognito Hosted UI. Use `@app/api` and `@app/auth` only.
