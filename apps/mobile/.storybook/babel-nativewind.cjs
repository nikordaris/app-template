/** Babel plugins for Storybook web — css-interop without the native worklets plugin. */
module.exports = [
  require('react-native-css-interop/dist/babel-plugin').default,
  [
    '@babel/plugin-transform-react-jsx',
    {
      runtime: 'automatic',
      importSource: 'nativewind',
    },
  ],
];
