const reactNative = require('@app/config/eslint/react-native');
const storybook = require('eslint-plugin-storybook');

module.exports = [
  { ignores: ['storybook-static/**'] },
  ...reactNative,
  ...storybook.configs['flat/recommended'],
];
