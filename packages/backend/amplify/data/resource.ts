import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

import { note } from './models/note/index.js';

/**
 * AppSync schema: spread one module per model (the model plus its colocated custom operations)
 * from `./models/<model>/index.ts`. Custom operations are AppSync JS pipeline resolvers under
 * `./models/<model>/resolvers/appsync/`, not GraphQL → Lambda. CDK extensions: `amplify/cdk/`.
 *
 * `schema` is exported for `scripts/codegen.ts`, which generates `packages/api/src/generated/`
 * from it offline (`yarn codegen`).
 *
 * Note: Amplify-generated `list*` connections type `items` as arrays that may include null
 * elements at the GraphQL layer (transformer default), not `[Model!]`. See packages/backend/README.md.
 */
export const schema = a.schema({
  ...note,
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
