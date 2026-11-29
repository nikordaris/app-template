<!-- Generated from .cursor/rules/as-built.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# As built (read before implementing features)

<!-- Template: keep this rule short and current. Replace the tables below as the app grows; it
loads into every agent session, so it's where scope mistakes get caught. -->

## Product constraints (always)

List the few product rules every change must respect (privacy, what users must never see, flows
that must stay low-friction). Full product language: [`docs/product.md`](../../docs/product.md).
Spec vs shipped matrix: [`docs/as-built.md`](../../docs/as-built.md).

- _None yet: add them when the product brief defines them._

## Shipped today (implement against this)

| Area | In code |
| --- | --- |
| Auth | Cognito email + password via `@app/auth` and owned screens in `apps/mobile/app/(public)/`; pre-token-generation trigger adds email claims |
| Data | Example owner-scoped `Note` model (`amplify/data/models/note/`); replace with the product's models |
| Mobile | Expo Router: `(public)` auth flow, `(app)/(tabs)` with Home (notes) and Settings |

## Do not build yet (deferred)

Even if a spec in [`docs/`](../../docs/) describes these, they are **not** in the current stack:

- Amplify Data client / DataStore / `observeQuery` in mobile ([D-005](../../docs/decisions.md): **refetch** after mutation)
- GraphQL queries or mutations that call a Lambda synchronously ([D-006](../../docs/decisions.md))
