import type { ITable } from 'aws-cdk-lib/aws-dynamodb';

import { applyCommonTags } from './tags.js';
import type { CommonTags } from './tags.js';
import type { AppBackend } from './types.js';

/** Looks up a model's table, for wiring Lambdas or IAM to it in CDK extensions. */
export function requireTable(backend: AppBackend, modelName: string): ITable {
  const table = backend.data.resources.tables[modelName];
  if (!table) {
    throw new Error(`Expected ${modelName} table in Amplify data resources.`);
  }
  return table;
}

/** Tags every data table. */
export function tagDataTables(backend: AppBackend, tags: CommonTags): void {
  for (const table of Object.values(backend.data.resources.tables)) {
    if (table) applyCommonTags(table, tags);
  }
}
