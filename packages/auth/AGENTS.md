# Auth agent quick reference

Cognito User Pools over `fetch`; token storage interface for the mobile app.

## Coding rules

- [`.cursor/rules/auth-package.mdc`](../../.cursor/rules/auth-package.mdc) — tokens, storage, errors
- [`.cursor/rules/monorepo.mdc`](../../.cursor/rules/monorepo.mdc) — no Amplify RN (D-003)

## Layout

| Path | Role |
| --- | --- |
| `src/cognitoClient.ts` | High-level auth API |
| `src/cognitoIdp.ts` | IdP `fetch` + `X-Amz-Target` |
| `src/tokenStore.ts` | `TokenStorage` interface + key names |
| `src/tokenPersistence.ts` | Persist/load/clear helpers |
| `src/jwtPayload.ts` | Decode helpers (not authorization) |

## Mobile wiring

`apps/mobile/src/services/auth/secureTokenStorage.ts` implements `TokenStorage` with `expo-secure-store`.

Pass **ID token** to `@app/api` for AppSync.

## Commands

```bash
yarn typecheck
yarn lint
yarn test
```

Full monorepo index: [`../../AGENTS.md`](../../AGENTS.md).
