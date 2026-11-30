module.exports = [
  {
    ignores: ['.amplify/**'],
  },
  ...require('@app/config/eslint/base'),
  ...require('./eslint.appsync.config.cjs'),
];
