/**
 * Generates the AppSync client (`packages/api/src/generated/`) from the schema in
 * `amplify/data/resource.ts`, with no AWS account or deployed backend.
 *
 * `ampx generate graphql-client-code` introspects a deployed AppSync API. This builds the same
 * AppSync schema locally instead: it synthesizes the `AmplifyData` construct the way `defineData`
 * does (see `@aws-amplify/backend-data`), then sorts it the way AppSync introspection returns it
 * and runs the same generators `ampx` uses. The output matches `ampx` apart from the order of a
 * few custom mutations. CI runs this and fails when the committed files differ.
 *
 * Usage: `tsx scripts/codegen.ts [outDir]` (default `../api/src/generated`).
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { AmplifyData, AmplifyDataDefinition } from '@aws-amplify/data-construct';
import { generateStatements, generateTypes } from '@aws-amplify/graphql-generator';
import { App, Stack } from 'aws-cdk-lib';
import { UserPool } from 'aws-cdk-lib/aws-cognito';
import { type ASTNode, Source, parse, print, visit } from 'graphql';

import { schema } from '../amplify/data/resource.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..', process.argv[2] ?? '../api/src/generated');

/** The AppSync schema `defineData` would deploy, including the model transformer's output. */
function synthesizeAppSyncSchema(): string {
  const { schema: sdl, functionSlots } = schema.transform();
  const app = new App();
  const stack = new Stack(app, 'Codegen');
  const userPool = new UserPool(stack, 'UserPool');
  new AmplifyData(stack, 'Data', {
    definition: {
      ...AmplifyDataDefinition.fromString(sdl, {
        dbType: 'DYNAMODB',
        provisionStrategy: 'AMPLIFY_TABLE',
      }),
      functionSlots,
    },
    translationBehavior: { sandboxModeEnabled: false, allowDestructiveGraphqlSchemaUpdates: true },
    authorizationModes: {
      defaultAuthorizationMode: 'AMAZON_COGNITO_USER_POOLS',
      userPoolConfig: { userPool },
    },
  });
  const assembly = app.synth();
  // The deployed schema is the one `.graphql` asset that isn't the transformer's input copy.
  const assets = readdirSync(assembly.directory, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith('.graphql') && !file.endsWith('model-schema.graphql'));
  const [asset, ...extra] = assets;
  if (!asset || extra.length > 0) {
    throw new Error(
      `Expected one synthesized AppSync schema, found: ${assets.join(', ') || 'none'}`,
    );
  }
  return readFileSync(path.join(assembly.directory, asset), 'utf8');
}

type Named = { name: { value: string } };
const byName = (a: Named, b: Named) =>
  a.name.value < b.name.value ? -1 : a.name.value > b.name.value ? 1 : 0;
const sorted = <T extends Named>(nodes: readonly T[] | undefined) =>
  [...(nodes ?? [])].sort(byName);

/** Orders the schema like AppSync introspection (by code point), which is what `ampx` generates from. */
function sortLikeIntrospection(sdl: string): string {
  const ast: ASTNode = visit(parse(sdl), {
    Document: (node) => ({
      ...node,
      definitions: [...node.definitions].sort((a, b) =>
        'name' in a && a.name && 'name' in b && b.name ? byName(a as Named, b as Named) : 0,
      ),
    }),
    ObjectTypeDefinition: (node) => ({ ...node, fields: sorted(node.fields) }),
    InputObjectTypeDefinition: (node) => ({ ...node, fields: sorted(node.fields) }),
    InterfaceTypeDefinition: (node) => ({ ...node, fields: sorted(node.fields) }),
    FieldDefinition: (node) => ({ ...node, arguments: sorted(node.arguments) }),
    EnumTypeDefinition: (node) => ({ ...node, values: sorted(node.values) }),
  });
  return print(ast);
}

const appSyncSchema = sortLikeIntrospection(synthesizeAppSyncSchema());
const statements = generateStatements({
  schema: appSyncSchema,
  target: 'typescript',
  relativeTypesPath: './API',
});
const documents = Object.entries(
  generateStatements({ schema: appSyncSchema, target: 'graphql' }),
).map(([file, body]) => new Source(body, file));
const types = await generateTypes({
  schema: appSyncSchema,
  target: 'typescript',
  queries: documents,
  multipleSwiftFiles: false,
});

mkdirSync(outDir, { recursive: true });
for (const [file, body] of Object.entries({ ...statements, ...types })) {
  writeFileSync(path.join(outDir, file), body);
}
