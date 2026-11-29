/**
 * Pagefind search integration.
 *
 * - `pnpm build`: after Astro writes the site, index the HTML in the output dir
 *   and write the search bundle to `<outDir>/pagefind/`.
 * - `pnpm dev`: there is no built HTML to index, so serve the bundle from the last
 *   build. Run `pnpm build` once (and again after adding posts) to refresh it.
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import * as pagefind from 'pagefind';

const BUNDLE_DIR = 'pagefind';

const CONTENT_TYPES: Record<string, string> = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
};

export default function pagefindIntegration(): AstroIntegration {
  let outDir = '';

  return {
    name: 'inkwell:pagefind',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = fileURLToPath(config.outDir);
      },

      'astro:server:setup': ({ server, logger }) => {
        const bundleRoot = join(outDir, BUNDLE_DIR);
        if (!existsSync(bundleRoot)) {
          logger.warn('No search index yet. Run `pnpm build` once to enable search in dev.');
        }

        server.middlewares.use(`/${BUNDLE_DIR}`, (req, res, next) => {
          const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0]!);
          const filePath = normalize(join(bundleRoot, urlPath));
          // Refuse path traversal outside the bundle directory.
          if (!filePath.startsWith(bundleRoot + sep)) return next();
          if (!existsSync(filePath) || !statSync(filePath).isFile()) return next();

          res.setHeader(
            'Content-Type',
            CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream',
          );
          res.setHeader('Cache-Control', 'no-cache');
          createReadStream(filePath).pipe(res);
        });
      },

      'astro:build:done': async ({ dir, logger }) => {
        const siteDir = fileURLToPath(dir);
        const started = performance.now();

        try {
          const { index, errors } = await pagefind.createIndex({});
          if (!index) throw new Error(errors.join('\n'));

          const indexed = await index.addDirectory({ path: siteDir });
          if (indexed.errors.length) throw new Error(indexed.errors.join('\n'));

          const written = await index.writeFiles({ outputPath: join(siteDir, BUNDLE_DIR) });
          if (written.errors.length) throw new Error(written.errors.join('\n'));

          const ms = Math.round(performance.now() - started);
          logger.info(`Indexed ${indexed.page_count} pages for search in ${ms}ms.`);
        } finally {
          await pagefind.close();
        }
      },
    },
  };
}
