import { defineConfig } from 'vitest/config';
import { CANONICAL_SITE_ORIGIN } from './src/features/seo/canonical-site.mjs';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    exclude: ['tests/e2e/**', 'node_modules/**', 'dist/**'],
    env: {
      SITE: CANONICAL_SITE_ORIGIN,
    },
  },
  resolve: {
    alias: {
      '@': new URL('./src/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
    },
  },
});
