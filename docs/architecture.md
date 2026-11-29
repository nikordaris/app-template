# Architecture

How the app is built today. Product intent lives in [product.md](product.md); shipped vs
deferred in [as-built.md](as-built.md); the reasons in [decisions.md](decisions.md).

## Stack

- **Monorepo:** Yarn 4 workspaces (`nodeLinker: node-modules`) + Turborepo ([D-001](decisions.md)).
- **Mobile:** Expo SDK 58 (Expo Go first), Expo Router, NativeWind v4 behind `@app/ui` ([D-002](decisions.md)), TanStack Query.
- **Backend:** AWS Amplify Gen 2 in [`packages/backend/amplify/`](../packages/backend/amplify/): Cognito User Pools, AppSync (Amplify Data) on DynamoDB, Lambdas for async work, CDK extensions in `amplify/cdk/`.
- **Clients:** the app talks to Cognito and AppSync through owned packages, `@app/auth` and `@app/api`, over `fetch` ([D-003](decisions.md)). No Amplify frontend SDK.

## Request paths

```
mobile screen ─ store (services/) ─ @app/api/react hook ─ @app/api client ─▶ AppSync ─▶ DynamoDB
                                                         (Cognito ID token)       │
                                                                                  └─ stream ─▶ (Pipe) ─▶ SQS ─▶ Lambda
```

- **Synchronous:** every query and mutation the app waits on is an Amplify model operation or an AppSync JS pipeline resolver. GraphQL never calls a Lambda ([D-006](decisions.md)).
- **Asynchronous:** side effects after a write go DynamoDB stream → EventBridge Pipe → SQS → Lambda ([D-007](decisions.md)), wired in `amplify/cdk/`.
- **Freshness:** the app refetches on focus, pull-to-refresh, and after mutations ([D-005](decisions.md)).

## Auth

Email + password with verification codes. `@app/auth` calls Cognito's `USER_PASSWORD_AUTH` over `fetch` and stores tokens with `expo-secure-store`; the app client has no secret ([D-004](decisions.md)). A V2 pre-token-generation trigger adds email and name claims to access and ID tokens. AppSync gets the **ID token**.

## Codegen

`yarn codegen` synthesizes the AppSync schema from `packages/backend/amplify/data/resource.ts` locally and writes `packages/api/src/generated/` ([D-008](decisions.md)). It needs no AWS account, so it runs in CI (drift check) and in cloud agent sessions.

## Environments and previews

| Environment | Backend | App |
| --- | --- | --- |
| Personal sandbox | `yarn workspace @app/backend sandbox` | Expo Go against `amplify_outputs.json` |
| `main` | Amplify Hosting branch build (`amplify.yml`) | Web export on the Amplify site |
| PR | Shares `main`'s backend, or its own for `preview/*` branches ([D-009](decisions.md)) | EAS Update on branch `pr-<N>`, opened from the PR's "Expo preview" comment |

Backend settings per environment: `packages/backend/amplify/cdk/config/environments/`. Storybook for each PR: `/pr-<N>/` on the Storybook site, with before/after screenshots in a PR comment.

## Product ↔ system mapping

| Product concept | Implementation |
| --- | --- |
| Account | Cognito user; `owner` on owner-scoped rows is `sub::<username>` |
| _Example:_ note | `Note` model (owner auth), `services/notes/` store, Home tab |

<!-- Template: add a row per domain concept from product.md as it ships. -->
