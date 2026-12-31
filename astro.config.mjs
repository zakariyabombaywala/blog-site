// @ts-check
import { defineConfig, envField } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import newsletter from './src/integrations/newsletter.ts';
import pagefind from './src/integrations/pagefind.ts';
import redirects from './src/integrations/redirects.ts';
import affiliateLinks from './src/integrations/affiliate-links.ts';
import { AFFILIATE } from './src/config/site.ts';

/**
 * The public URL of the site, used for canonical links, sitemaps.xml, RSS, robots.txt,
 * llms.txt and social images. Set SITE_URL in the hosting dashboard (or a local .env):
 *   SITE_URL=https://yourdomain.com
 * Changing domains is then a settings change, not a code change.
 */
try {
  process.loadEnvFile(); // reads ./.env if present (Node's built-in loader); never overrides real env vars
} catch {
  /* no .env file — rely on the environment (e.g. the hosting dashboard) */
}
const { SITE_URL } = process.env;
const isBuild = process.argv.includes('build');

/**
 * Only `main` is indexable. Cloudflare Workers Builds sets WORKERS_CI_BRANCH (Pages sets
 * CF_PAGES_BRANCH), so preview builds of `dev` or any other branch default to noindex.
 * An explicit ROBOTS_NOINDEX=true/false always wins.
 */
const ciBranch = process.env.WORKERS_CI_BRANCH || process.env.CF_PAGES_BRANCH;
const isPreviewBranch = Boolean(ciBranch) && ciBranch !== 'main';

if (isBuild && !SITE_URL) {
  console.warn(
    '\n[site] SITE_URL is not set — absolute URLs will point to http://localhost:4321.\n' +
      '       Set SITE_URL (e.g. https://yourdomain.com) for production builds.\n',
  );
}

// https://astro.build/config
export default defineConfig({
  site: SITE_URL || 'http://localhost:4321',
  // Canonical URLs omit the trailing slash; Cloudflare `drop-trailing-slash` redirects /path/ → /path.
  trailingSlash: 'never',
  env: {
    schema: {
      // Same flag as parkingmd-astro: true → every page gets `noindex, nofollow` and
      // robots.txt serves `Disallow: /` with no Sitemap line.
      ROBOTS_NOINDEX: envField.boolean({
        context: 'server',
        access: 'public',
        optional: true,
        default: isPreviewBranch,
      }),
      // GTM / PostHog — same pattern as parkingmd-astro. Set in Cloudflare Build variables.
      PUBLIC_GTM_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_GTM_HOST: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
        default: 'www.googletagmanager.com',
      }),
      PUBLIC_POSTHOG_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_POSTHOG_HOST: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
        default: 'https://us.i.posthog.com',
      }),
      // Google Search Console HTML-tag verification (Settings → Ownership verification).
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      // AdSense publisher id (ca-pub-…). Loads adsbygoogle.js so Privacy & Messaging CMP can run,
      // and fills in /ads.txt. Public by design (it's in every page's source); a build variable
      // of the same name overrides it.
      PUBLIC_ADSENSE_CLIENT: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
        default: 'ca-pub-4650106219586071',
      }),
    },
  },
  // pagefind runs last so it indexes the final HTML output.
  // The sitemap is a route (src/pages/sitemaps.xml.ts), so it also works in `pnpm dev`.
  // affiliateLinks rewrites Amazon links in the built HTML (tag + rel="sponsored").
  integrations: [
    newsletter(),
    affiliateLinks({ amazonTag: AFFILIATE.amazonTag }),
    pagefind(),
    redirects(),
  ],
  markdown: {
    shikiConfig: {
      // Dual themes: light is the default, `.dark` swaps to the dark palette (see global.css).
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      wrap: false,
    },
  },
  // ~20 KiB of CSS: inlining it saves phones a render-blocking round trip.
  build: { inlineStylesheets: 'always' },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
