import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField, fontProviders } from 'astro/config';
import type { AstroIntegration } from 'astro';

/**
 * Pages that exist only in `pnpm dev` (never in dist/): the design lab with
 * the measure plan of every piece and the base components.
 */
function devOnlyPages(): AstroIntegration {
  return {
    name: 'formon:dev-only-pages',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        if (command !== 'dev') return;
        injectRoute({
          pattern: '/_lab',
          entrypoint: './src/dev/lab.astro',
          prerender: true,
        });
      },
    },
  };
}

/**
 * The public address of the site (D-86), from the SITE_URL environment
 * variable (set in Workers Builds), so the domain can change (P-06) without
 * touching the code. Canonical links, link previews, the sitemap and
 * robots.txt come from it. `new URL` stops the build if it is not a URL.
 */
const site = new URL(
  process.env.SITE_URL || 'https://demo-formon.andeancode.workers.dev',
).origin;

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site,
  // 100 % static: every page is HTML generated at build time (D-05).
  output: 'static',
  // Two pages with the same URL (or two catalog entries with the same id)
  // fail the build instead of only logging a warning.
  prerenderConflictBehavior: 'error',
  integrations: [preact(), sitemap(), devOnlyPages()],
  // Content-Security-Policy as a <meta> in every page (D-85). Astro adds the
  // hashes of the scripts and styles it processes; `is:inline` ones add their
  // own with cspHash(). The headers a <meta> cannot set are in public/_headers.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        // Cloudflare Web Analytics sends its beacon here (D-87).
        "connect-src 'self' https://cloudflareinsights.com",
        "object-src 'none'",
        "base-uri 'self'",
        // The quote form never submits: WhatsApp opens from a link.
        "form-action 'none'",
      ],
      scriptDirective: {
        resources: ["'self'", 'https://static.cloudflareinsights.com'],
      },
      styleDirective: {
        resources: [
          { resource: "'self'", kind: 'element' },
          // style="" attributes (Preact and Astro); they cannot run code.
          { resource: "'unsafe-inline'", kind: 'attribute' },
        ],
      },
    },
  },
  // Archivo is downloaded at build time and served from this site: visitors
  // never contact Google (RNF-05). Only the width and weight ranges the design
  // uses are requested, so the file is smaller (DISENO.md §4).
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Archivo',
      cssVariable: '--font-archivo',
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        experimental: { variableAxis: { wdth: [[72, 125]] } },
      },
    },
  ],
  env: {
    schema: {
      // Set by Cloudflare Workers Builds to the branch being built. The
      // analytics beacon is only added to the build of `main` (production),
      // not to previews, CI or local builds.
      WORKERS_CI_BRANCH: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
      }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
