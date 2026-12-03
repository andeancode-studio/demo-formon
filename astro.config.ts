import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Public URL; sitemap and canonical links need it.
  site: 'https://demo-formon.andeancode.workers.dev',
  // 100 % static: every page is HTML generated at build time (D-05).
  output: 'static',
  // Two pages with the same URL (or two catalog entries with the same id)
  // fail the build instead of only logging a warning.
  prerenderConflictBehavior: 'error',
  integrations: [preact(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
