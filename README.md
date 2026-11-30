# my-app

Monorepo template: **Yarn workspaces**, **Turborepo**, **Expo SDK 58** (mobile, Expo Go first), **Amplify Gen 2** (backend), and shared TypeScript packages under `@app/*`. It ships with CI, PR previews, Storybook, and a Claude Code agent workflow, and no product code: an example owner-scoped `Note` feature shows the change flow end to end.

<!-- Template: replace the paragraph above with what your app does. -->

**Starting a new app?** Click **Use this template** (make the new repo private if you want PR previews: Amplify won't run them for a public repo with a backend), then follow [docs/template-setup.md](docs/template-setup.md): `yarn init-app` renames the placeholders, and each later step (AWS, Expo, Storybook, project board) turns on another part of the pipeline. Until then those steps skip, so CI passes on a fresh copy.

Product intent, domain rules, and architecture live in **[docs/README.md](docs/README.md)**. Repo-wide conventions for tools and agents are in **[AGENTS.md](AGENTS.md)**.

## What you get

- **Mobile** (`apps/mobile`): Expo Router with owned sign-in / sign-up / confirm screens, a signed-in tab shell, TanStack Query, NativeWind, and a Storybook of screen bodies.
- **Backend** (`packages/backend`): Cognito email + password auth (pre-token claims, password flows), AppSync on DynamoDB, CDK extensions with per-environment config, tags, and delete-on-destroy.
- **Clients**: `@app/auth` (Cognito over `fetch`) and `@app/api` (AppSync over `fetch`, generated operations, React Query hooks). No Amplify frontend SDK.
- **CI** (`.github/workflows/ci.yml`): Prettier, ESLint, typecheck, GraphQL codegen drift, Vitest, and Storybook builds, with cached installs and per-task turbo caches.
- **Previews**: every PR gets an Amplify preview, an Expo Go preview for iOS (QR comment), and a Storybook preview with before/after screenshots. `preview/*` branches get their own backend.
- **Agents**: issue forms, a PR template, Dependabot, Claude Code skills (`/new-issue`, `/work-issue`, `/verify`, `/review-pr`, `/fix-pr`, `/qa-pr`), an independent reviewer agent, Cursor rules mirrored into `.claude/rules/`, and a board-status workflow driven by `status/*` labels.

## Storybook

Once `STORYBOOK_URL` is set in [`scripts/repo-config.sh`](scripts/repo-config.sh), the design system (`/ui/`) and mobile screen bodies (`/mobile/`) are published there on every push to `main`. Each PR that affects either Storybook (directly or through a package it renders) also gets its own copy under `/pr-<N>/` and a comment with before/after screenshots of the stories it changes. Setup and local equivalents: [apps/mobile/README.md](apps/mobile/README.md#ui-preview-storybook).

## Workspaces

| Workspace | Role | Local dev |
| --- | --- | --- |
| [@app/mobile](apps/mobile/README.md) | Expo app, routes, EAS, runtime config | [apps/mobile/README.md](apps/mobile/README.md) |
| [@app/backend](packages/backend/README.md) | Amplify Gen 2 (auth, data, functions) | [packages/backend/README.md](packages/backend/README.md) |
| [@app/api](packages/api/README.md) | AppSync HTTP client, generated GraphQL | [packages/api/README.md](packages/api/README.md) |
| [@app/auth](packages/auth/README.md) | Cognito client surface, token storage contract | [packages/auth/README.md](packages/auth/README.md) |
| [@app/ui](packages/ui/README.md) | Design tokens, primitives, RN styling | [packages/ui/README.md](packages/ui/README.md) |
| [@app/domain](packages/domain/README.md) | Pure TS types and enums shared everywhere | [packages/domain/README.md](packages/domain/README.md) |
| [@app/config](packages/config/README.md) | Shared ESLint, Prettier, tsconfig presets | [packages/config/README.md](packages/config/README.md) |

Install once from the repo root (`yarn install`). Each README lists the scripts you run from that package directory or via `yarn workspace @app/<name> <script>`.

## Local development

**Prerequisites:** Node **22**, the exact version in `.node-version` (nodenv, fnm, mise) and `.nvmrc` (nvm); CI and Amplify Hosting ([`amplify.yml`](amplify.yml)) read the same file. Node 20.18+ also satisfies `engines`, but 23 and later don't. Bump both files together; CI fails if they differ. [Corepack](https://nodejs.org/api/corepack.html) enabled so Yarn 4 matches `packageManager` in `package.json`.

```bash
corepack enable
yarn install
```

**Mobile app (Expo Go):**

```bash
cd apps/mobile
yarn start
```

Equivalent from the repo root: `yarn workspace @app/mobile start`. After `yarn workspace @app/backend generate:outputs`, restart Expo so `app.config.js` picks up `amplify_outputs.json`; without it the app runs against placeholder config. Use `apps/mobile/.env` / `EXPO_PUBLIC_APP_*` only when you need overrides or EAS-injected values (see [apps/mobile/README.md](apps/mobile/README.md)).

**Repo-wide checks (matches CI):**

```bash
yarn typecheck
yarn lint
yarn test
yarn format:check
```

These run through Turborepo. For a single package: `yarn workspace @app/<package> <script>` (for example `yarn workspace @app/domain test`).

**Building `packages/` (and keeping consumers in sync):**

The app resolves `@app/*` through Yarn workspaces, so it consumes **source** from `packages/*` over symlinks—edits usually show up in Expo on save. When Metro or Babel caches get confused, restart the dev server or clear its cache:

```bash
cd apps/mobile
yarn start --clear
```

From the repo root, run every workspace `build` script (via Turborepo) before a release or when you want the same compile checks CI will run:

```bash
yarn build
```

To scope that to one package and its dependents:

```bash
yarn turbo run build --filter=@app/mobile...
```

**Amplify backend** (from root; requires AWS credentials when you deploy a sandbox):

```bash
yarn workspace @app/backend sandbox
```

See [packages/backend/README.md](packages/backend/README.md) for outputs, codegen, and what not to commit. Personal `amplify_outputs.json` is gitignored. GraphQL client codegen: `yarn codegen` (offline, from the schema source; documented in [docs/architecture.md](docs/architecture.md) and [packages/backend/README.md](packages/backend/README.md)).

**Pre-commit:** Husky runs `lint-staged` (ESLint + Prettier on staged files) on commit.
