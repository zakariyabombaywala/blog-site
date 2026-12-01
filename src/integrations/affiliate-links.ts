/**
 * Rewrites Amazon links in the built HTML: adds the Associates tag where missing and marks
 * them rel="sponsored nofollow noopener". See src/lib/affiliate.mjs.
 *
 * It works on the final HTML rather than inside the Markdown pipeline, so it applies to every
 * page and doesn't depend on which Markdown processor Astro uses. `pnpm dev` shows the links
 * unmodified; every build (and the live site) has them rewritten.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { rewriteAffiliateLinks } from '../lib/affiliate.mjs';

async function* htmlFiles(dir: string): AsyncGenerator<string> {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

export default function affiliateLinks(options: { amazonTag: string }): AstroIntegration {
  return {
    name: 'site:affiliate-links',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        let links = 0;
        let pages = 0;
        for await (const file of htmlFiles(fileURLToPath(dir))) {
          const source = await readFile(file, 'utf8');
          const { html, count } = rewriteAffiliateLinks(source, options);
          if (count > 0) {
            await writeFile(file, html);
            links += count;
            pages++;
          }
        }
        logger.info(`Tagged ${links} Amazon link(s) on ${pages} page(s)`);
      },
    },
  };
}
