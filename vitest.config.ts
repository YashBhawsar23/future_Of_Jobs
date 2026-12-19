import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@schemas': resolve(__dirname, 'data/schemas'),
      '@design': resolve(__dirname, 'data/design'),
    },
  },
  test: {
    globals: true,
    setupFiles: ['./src/tests/setup.ts'],
    exclude: ['**/node_modules/**', 'src/tests/e2e/**'],
    environmentMatchGlobs: [
      ['src/**', 'jsdom'],
      ['scripts/**', 'node'],
    ],
  },
});
