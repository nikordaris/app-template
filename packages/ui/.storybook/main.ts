import type { StorybookConfig } from '@storybook/react-native-web-vite';

const config: StorybookConfig = {
  stories: ['../src/stories/**/*.mdx', '../src/stories/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs'],
  framework: {
    name: '@storybook/react-native-web-vite',
    options: {
      modulesToTranspile: ['nativewind'],
      pluginReactOptions: {
        jsxImportSource: 'nativewind',
      },
    },
  },
  async viteFinal(viteConfig) {
    // Root of the merged Storybook site (e.g. `/` or `/pr-12/`); this Storybook is served from
    // `<root>ui/` (see scripts/storybook-site.mjs). Absolute, because iframe.html resolves its
    // assets against it.
    const siteBase = process.env.STORYBOOK_SITE_BASE;
    if (siteBase) {
      viteConfig.base = `${siteBase}ui/`;
    }
    return viteConfig;
  },
};

export default config;
