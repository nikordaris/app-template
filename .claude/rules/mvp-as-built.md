<!-- Generated from .cursor/rules/mvp-as-built.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# MVP as-built (read before implementing features)

## Product constraints (always)

- **Availability-first** — events emerge from overlap and intent; not static invites or managed groups.
- **Connection-safe formation** — include users in events only when at least one first-degree connection is also in the set.
- **Private fit signals** — asymmetric, never shown to the connection; not public relationship labels.
- **No judgment on bail** — users can leave without required explanations.
- **Do not expose** raw availability of non-contacts, private fit reasons, or non-member event existence.

Full product language: [`docs/product-model.md`](../../docs/product-model.md). PRD ↔ code mapping: [`docs/architecture.md`](../../docs/architecture.md). Spec vs shipped matrix: [`docs/as-built-mvp.md`](../../docs/as-built-mvp.md).

## Shipped today (implement against this)

| Area | In code |
| --- | --- |
| Auth / profile | Cognito via `@app/auth`; `UserProfile` model; async bootstrap via `amplify/functions/` + SQS |
| Contacts | `Contact`, `ContactRequest` models; AppSync JS under `amplify/data/models/contact/` and `contact-request/` |
| Availability | `AvailabilitySignal` model; AppSync JS under `availability-signal/` |
| Matching | Materialized `AvailabilityMatch` written by `amplify/functions/availability-match-consumer/` (signal stream → EventBridge Pipe → SQS, wired in `amplify/cdk/`); read via AppSync JS under `availability-match/` — **time overlap only** |
| Events | `Event`, `EventMember` models; AppSync JS under `event/` and `event-member/` — user-initiated from matches; proposed → active → locked via member responses |

## Do not build yet (deferred — see decisions D-014–D-026)

Even if [`docs/mvp-spec.md`](../../docs/mvp-spec.md) or [`docs/decisions.md`](../../docs/decisions.md) describe these as resolved **architecture**, they are **not** in the current stack:

- Formation **pools**, algorithmic **event options**, derived cluster/option tables
- Further DynamoDB Streams → EventBridge Pipes / SQS **formation workers** beyond the match consumer
- Per-item EventBridge Scheduler timers, lock-quorum workers, personalized formation **view** tables on AppSync
- Amplify Data client / DataStore / `observeQuery` in mobile ([D-019](docs/decisions.md): **refetch** after mutation)

Current async pipelines: **profile bootstrap** and **availability match materialization** via `amplify/functions/` + SQS/streams—not deferred formation recomputation workers.

Allowed exception ([D-027](../../docs/decisions.md)): one periodic lifecycle sweep (EventBridge rule → Lambda, ~15 min) that persists signal expiry, event expiry, and completion; resolvers still derive those states from the clock at read time.
