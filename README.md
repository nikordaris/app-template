# forming-app

Monorepo for **Forming**: Yarn workspaces, Turborepo, Expo (mobile), Amplify Gen 2 (backend), and shared TypeScript packages.

## Product

Forming helps connected people signal availability, find overlap, and form events without static invites or a public friend graph. Product intent, domain rules, and architecture live in **[docs/README.md](docs/README.md)**. Repo-wide behavior constraints for tools and agents are in **[AGENTS.md](AGENTS.md)**.

## Published Storybook

**[storybook.dwfw4eyhwu66o.amplifyapp.com](https://storybook.dwfw4eyhwu66o.amplifyapp.com)** — the design system ([`/ui/`](https://storybook.dwfw4eyhwu66o.amplifyapp.com/ui/)) and mobile screen bodies ([`/mobile/`](https://storybook.dwfw4eyhwu66o.amplifyapp.com/mobile/)), rebuilt on every push to `main`. Each PR that affects either Storybook (directly or through a package it renders) also gets its own copy under `/pr-<N>/` and a comment with before/after screenshots of the stories it changes. The site is unlisted but not password protected, because PR comments embed its screenshots. Setup and local equivalents: [apps/mobile/README.md](apps/mobile/README.md#ui-preview-storybook).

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

**Prerequisites:** Node **22** (see `.nvmrc`, matches Amplify Hosting in [`amplify.yml`](amplify.yml)); Node 20.18+ also satisfies `engines` for local work. [Corepack](https://nodejs.org/api/corepack.html) enabled so Yarn 4 matches `packageManager` in `package.json`.

```bash
corepack enable
yarn install
```

**Mobile app (Expo Go):**

```bash
cd apps/mobile
yarn start
```

Equivalent from the repo root: `yarn workspace @app/mobile start`. After `yarn workspace @app/backend generate:outputs`, restart Expo so `app.config.js` picks up `amplify_outputs.json`; use `apps/mobile/.env` / `EXPO_PUBLIC_APP_*` only when you need overrides or EAS-injected values (see [apps/mobile/README.md](apps/mobile/README.md)).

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

See [packages/backend/README.md](packages/backend/README.md) for outputs, codegen, and what not to commit. Personal `amplify_outputs.json` is gitignored. GraphQL client codegen: `yarn codegen:amplify` (documented in [docs/architecture.md](docs/architecture.md) and [packages/backend/README.md](packages/backend/README.md)).

**Pre-commit:** Husky runs `lint-staged` (ESLint + Prettier on staged files) on commit.
