<!-- Generated from .cursor/rules/monorepo.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# Monorepo

## Agent conduct (Cursor rules)

- **Do not edit** `.cursor/rules/**` unless the user **explicitly** asks you to create or update a rule.
- If implementation diverges from a rule, **change the code** (or ask the user)—do not rewrite rules to match what you built.
- Rules state intended architecture and conventions; they are not a session changelog.

## Layout

- **Yarn workspaces** + **Turborepo** at the repo root; `nodeLinker: node-modules`; single lockfile.
- **Node** `>=20.18.0 <23` (CI uses 22); enable Corepack for Yarn 4.
- Run `yarn install` from the **repository root**, not from individual packages (unless running a workspace script).
- Orchestrate cross-package work with `yarn turbo run <task>`.

## Package boundaries

| Package | Consumers | Must not |
| --- | --- | --- |
| `packages/backend` | CI, sandbox, codegen | Be imported by `apps/mobile` or `packages/api` as runtime code |
| `packages/api` | `apps/mobile` | Import Amplify backend sources directly |
| `packages/auth` | `apps/mobile` | Use Amplify React Native SDKs |
| `packages/domain` | api, auth, mobile, backend | Import React, AWS SDKs, or app routes |
| `packages/ui` | `apps/mobile` | Import app routes or services |
| `apps/mobile` | End users | Import `packages/backend/amplify/**` |

Mobile uses **`@app/api`** and **`@app/auth`** only—not `aws-amplify`, `@aws-amplify/react-native`, Amplify Authenticator, or Cognito Hosted UI ([D-003](../../docs/decisions.md)).

## Codegen and outputs

- Schema source: `packages/backend/amplify/data/resource.ts`.
- Regenerate client: `yarn codegen` from repo root. It builds the AppSync schema locally from the schema source (no AWS, no deployed stack).
- Generated GraphQL artifacts: `packages/api/src/generated/`, committed with the schema change; CI fails on drift.
- Do **not** commit personal `amplify_outputs.json` or `.amplify/` sandboxes.

## Before finishing a change

From **repo root** (after `yarn install`):

- `yarn turbo run typecheck lint test`
- `yarn format:check` (or `yarn format` to fix)
- After schema/backend API changes: `yarn codegen` and commit `packages/api/src/generated/`
- If you touched `*.stories.tsx`: `yarn turbo run build-storybook`

Pre-commit (husky): eslint + prettier on staged files via lint-staged.

## Shared tooling

- ESLint/Prettier/TS bases: `packages/config/` — extend presets; do not invent one-off configs.
- ESLint ignores `**/generated/**`.

## Where to read more

- Agent index: [`AGENTS.md`](../../AGENTS.md)
- As-built scope: [`as-built.mdc`](../../.cursor/rules/as-built.mdc) (always on)
- Architecture: [`docs/architecture.md`](../../docs/architecture.md)
- Backend ops: [`packages/backend/README.md`](../../packages/backend/README.md)
