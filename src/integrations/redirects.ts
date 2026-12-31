/**
 * Static redirects from `public/_redirects`.
 *
 * In production Cloudflare reads `_redirects` from the build output and answers with real
 * HTTP redirects. This integration applies the same rules in `pnpm dev`, so a redirected URL
 * never shows a 404 locally either, and checks the file at build time.
 *
 * Supported lines: `<from> <to> [status]`, exact paths only (no `*` or `:placeholders`).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

interface Rule {
  from: string;
  to: string;
  status: number;
}

function readRules(file: string): Rule[] {
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [from = '', to = '', status = '301'] = line.split(/\s+/);
      return { from, to, status: Number(status) };
    });
}

export default function redirectsIntegration(): AstroIntegration {
  let file = '';

  return {
    name: 'site:redirects',
    hooks: {
      'astro:config:done': ({ config }) => {
        file = fileURLToPath(new URL('_redirects', config.publicDir));
      },

      'astro:server:setup': ({ server }) => {
        server.middlewares.use((req, res, next) => {
          const [path = '/', query] = (req.url ?? '/').split('?');
          const rule = readRules(file).find((r) => r.from === path);
          if (!rule) return next();
          res.statusCode = rule.status;
          res.setHeader('Location', query ? `${rule.to}?${query}` : rule.to);
          res.end();
        });
      },

      'astro:build:done': ({ dir, logger }) => {
        const rules = readRules(file);
        for (const rule of rules) {
          const invalid =
            !rule.from.startsWith('/') ||
            !rule.to ||
            ![301, 302, 303, 307, 308].includes(rule.status) ||
            /[*:]/.test(rule.from);
          if (invalid) {
            throw new Error(`Unsupported line in public/_redirects: ${JSON.stringify(rule)}`);
          }
        }

        // Cloudflare applies a redirect even when a page exists at that URL, so drop rules whose
        // source was built as a page (e.g. a retired tag that a second post now uses).
        const isBuilt = ({ from }: Rule) =>
          [`.${from}.html`, `.${from}/index.html`].some((path) => existsSync(new URL(path, dir)));
        const active = rules.filter((rule) => !isBuilt(rule));
        if (active.length < rules.length) {
          const lines = active.map(({ from, to, status }) => `${from} ${to} ${status}`);
          writeFileSync(new URL('_redirects', dir), `${lines.join('\n')}\n`);
        }
        logger.info(`${active.length} of ${rules.length} redirect(s) active in _redirects`);
      },
    },
  };
}
