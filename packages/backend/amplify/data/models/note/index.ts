import { a } from '@aws-amplify/backend';

/**
 * Example owner-scoped model. It shows the change flow end to end (schema → `yarn codegen` →
 * `@app/api/react` hooks → mobile store → screen); replace it with your own models.
 *
 * `allow.owner()` stores `owner` as `sub::<Cognito Username>` and only returns the caller's rows.
 */
export const note = {
  Note: a
    .model({
      title: a.string().required(),
      body: a.string(),
      /** Declared so owners can't reassign it: readable, never writable by clients. */
      owner: a.string().authorization((allow) => [allow.owner().to(['read', 'delete'])]),
    })
    .authorization((allow) => [allow.owner()]),
};
