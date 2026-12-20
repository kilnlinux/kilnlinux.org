// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Public domain (the homepage listed on github.com/kilnlinux). SITE_URL overrides it, e.g. for preview deploys.
const site = process.env.SITE_URL || 'https://www.kilnlinux.org';

export default defineConfig({
  site,
  base: process.env.BASE_PATH || '/',
  output: 'static',
  // One small stylesheet: inlining it removes a render-blocking request.
  // features.html served at /features: one URL per page, matching every internal link and the canonical tags.
  build: { inlineStylesheets: 'always', format: 'file' },
  trailingSlash: 'never',
  integrations: [react(), sitemap({ filter: (page) => !page.endsWith('/404') })],
  vite: { plugins: [tailwindcss()] },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
