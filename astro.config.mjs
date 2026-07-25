// @ts-check
import { defineConfig, envField } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { CANONICAL_SITE_ORIGIN } from './src/features/seo/canonical-site.mjs';
import { sitemapFilter, sitemapSerialize } from './src/features/seo/sitemap-config.mjs';

export default defineConfig({
  site: CANONICAL_SITE_ORIGIN,

  // Canonical tags and internal links are all written without a trailing
  // slash. Directory output (about/index.html) makes Cloudflare Pages 308
  // every one of those URLs to the slashed form, so emit about.html instead
  // and let the redirect run the other way. This also aligns the sitemap,
  // which follows `trailingSlash`.
  trailingSlash: 'never',
  build: { format: 'file' },

  i18n: {
    defaultLocale: 'en',
    locales: ['en', { path: 'pt', codes: ['pt-BR', 'pt'] }],
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },

  env: {
    schema: {
      PUBLIC_ADSENSE_CLIENT: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      PUBLIC_GSC_VERIFICATION: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
      // Where ffmpeg-core.js/.wasm are fetched from, without a trailing slash.
      // Left empty the client probes this origin first and falls back to the
      // CDN; hosts that cannot serve the 30 MB core (Cloudflare Pages) set it.
      PUBLIC_FFMPEG_CORE_BASE: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
    },
  },

  integrations: [
    react(),
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en', pt: 'pt-BR' },
      },
      xslURL: '/sitemap.xsl',
      filter: sitemapFilter,
      serialize: sitemapSerialize,
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util'],
    },
  },
});
