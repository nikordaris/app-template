---
paths:
  - "packages/auth/**"
---

<!-- Generated from .cursor/rules/auth-package.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# `@app/auth`

## Role

Forming-owned **Cognito User Pools** over HTTPS (`fetch` + `X-Amz-Target`). No `aws-amplify`, no Amplify RN SDKs, no Hosted UI.

## Conventions

- **Unauthenticated** Cognito IdP calls use `fetch` (no SigV4 for those APIs).
- **`TokenStorage`** is an interface; the app implements it (`apps/mobile/src/services/auth/secureTokenStorage.ts` with `expo-secure-store`).
- Storage keys: `forming.auth.*` namespace (`TOKEN_KEYS` in `tokenStore.ts`).
- Helpers: `persistCognitoTokens`, `loadStoredTokenMeta`, `clearCognitoTokens`; `createAuthStateStore` for tests.
- JWT helpers: `cognitoSubFromIdToken`, `decodeJwtPayload` — display/bootstrap only; **AppSync authorizes server-side**.
- Errors: `AuthRequestError` (optional `cognitoErrorType`); Cognito `__type` in 200 bodies is treated as failure.
- Depends on `@app/domain` for branded `UserId` types.
- `type: "module"`; exports point at `src/*.ts` (no separate `dist` build).

## AppSync token

Mobile passes the Cognito **ID token** to `@app/api` (`AppApiClient.getAuthToken`)—not the access token.

## Tests

Vitest with `vi.fn()` fetch mocks; no Testing Library in this package.

## Docs

[`packages/auth/AGENTS.md`](../../packages/auth/AGENTS.md), [`packages/auth/README.md`](../../packages/auth/README.md)
