import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/react-native-web-vite';

const require = createRequire(import.meta.url);
const storybookDir = path.dirname(fileURLToPath(import.meta.url));
const mobileRoot = path.resolve(storybookDir, '..');
const nativewindBabelPlugins = require('./babel-nativewind.cjs') as unknown[];

const storybookShims = {
  'react-native-reanimated': path.resolve(storybookDir, 'shims/reanimated.tsx'),
  'react-native-worklets': path.resolve(storybookDir, 'shims/worklets.ts'),
  'react-native-gesture-handler': path.resolve(storybookDir, 'shims/gesture-handler.tsx'),
} as const;

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs'],
  framework: {
    name: '@storybook/react-native-web-vite',
    options: {
      modulesToTranspile: ['nativewind', 'react-native-css-interop'],
      pluginReactOptions: {
        jsxImportSource: 'nativewind',
        babel: {
          plugins: nativewindBabelPlugins,
        },
      },
    },
  },
  async viteFinal(viteConfig) {
    // Root of the merged Storybook site (e.g. `/` or `/pr-12/`); this Storybook is served from
    // `<root>mobile/` (see scripts/storybook-site.mjs). Absolute, because iframe.html resolves its
    // assets against it.
    const siteBase = process.env.STORYBOOK_SITE_BASE;
    if (siteBase) {
      viteConfig.base = `${siteBase}mobile/`;
    }
    viteConfig.root = mobileRoot;
    viteConfig.css = {
      ...viteConfig.css,
      postcss: path.resolve(mobileRoot, 'postcss.config.cjs'),
    };
    viteConfig.resolve = {
      ...viteConfig.resolve,
      alias: {
        ...(typeof viteConfig.resolve?.alias === 'object' &&
        !Array.isArray(viteConfig.resolve.alias)
          ? viteConfig.resolve.alias
          : {}),
        '@': path.resolve(mobileRoot, 'src'),
        ...storybookShims,
      },
      tsconfigPaths: false,
    };
    viteConfig.optimizeDeps = {
      ...viteConfig.optimizeDeps,
      exclude: [
        ...(viteConfig.optimizeDeps?.exclude ?? []),
        'react-native-reanimated',
        'react-native-worklets',
      ],
    };
    return viteConfig;
  },
};

export default config;
