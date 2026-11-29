# @app/auth

Forming-owned **Cognito User Pools** surface (HTTPS / `fetch`) and a **token storage** interface. No `aws-amplify` dependency. The mobile app supplies `expo-secure-store` as the storage implementation.

## Local development

Install from the **repo root**. From here:

```bash
cd packages/auth

yarn typecheck
yarn build        # Same as typecheck today (strict tsc --noEmit)
yarn lint
yarn test         # Vitest
```

**Watch mode:** `yarn test` is one-shot; add `vitest` watch in `package.json` later if you want `yarn test:watch` like `@app/domain`.

## Consumers

`@app/mobile` wires `TokenStorage` in `src/services/auth/secureTokenStorage.ts`. Pass the Cognito **ID token** to `@app/api` for AppSync.

Agent quick reference: [`AGENTS.md`](AGENTS.md).
