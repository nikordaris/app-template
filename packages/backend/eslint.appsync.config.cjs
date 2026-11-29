/**
 * ESLint config for AppSync JS pipeline resolvers (APPSYNC_JS runtime).
 * @see https://docs.aws.amazon.com/appsync/latest/devguide/utility-resolvers.html
 */
const appsync = require('@aws-appsync/eslint-plugin');

const resolverFiles = ['amplify/data/**/resolvers/appsync/**/*.js'];

/** @type {import('eslint').Linter.Config[]} */
module.exports = [
  {
    files: resolverFiles,
    ...appsync.configs.recommended,
  },
  {
    files: resolverFiles,
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.appsync-resolvers.json'],
        tsconfigRootDir: __dirname,
      },
    },
  },
];
