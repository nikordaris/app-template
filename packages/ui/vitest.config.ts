import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const reactNativeWeb = path.resolve(rootDir, '../../node_modules/react-native-web');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [{ find: /^react-native$/, replacement: reactNativeWeb }],
  },
  ssr: {
    noExternal: ['lucide-react-native', 'react-native-svg'],
  },
  esbuild: {
    jsx: 'automatic',
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    server: {
      deps: {
        inline: ['react-native-web', 'nativewind', 'lucide-react-native', 'react-native-svg'],
      },
    },
  },
});
