# As built

What the product spec asks for, what the code ships today, and what is deliberately deferred.
Agents check this before planning (`/new-issue`, `/work-issue`), so update it in the PR that
changes the answer.

## Shipped

| Area | Spec | In code |
| --- | --- | --- |
| Auth | Email + password accounts | Cognito via `@app/auth`; owned sign-in, sign-up, and confirm screens in `apps/mobile/app/(public)/` |
| Example data | — (template) | Owner-scoped `Note` model, `@app/api/react/notes` hooks, Home tab. Replace with the first real feature. |
| Settings | Sign out | Settings tab |

## Deferred

| Item | Why it waits | Decision |
| --- | --- | --- |
| Client data sync (DataStore, `observeQuery`) | Refetching after mutations is enough | [D-005](decisions.md) |

## Custom operations

| Operation | Model | Resolver | Notes |
| --- | --- | --- | --- |
| _None yet_ | | | |
