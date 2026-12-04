// Usage: node scripts/check-links.mjs <article.md ...>  (run after `pnpm build`)
// Fails on internal links with no built page and on external links that return 404/410/5xx or fail to connect.
// 401/403/429 are treated as bot-blocking and only warned about.
import { readFileSync, existsSync } from 'node:fs';

let bad = 0;
for (const file of process.argv.slice(2)) {
  const text = readFileSync(file, 'utf8');
  const links = new Set(
    [...text.matchAll(/\]\(<?([^()\s>]*(?:\([^()\s>]*\)[^()\s>]*)*)>?\)/g)].map((m) => m[1]),
  );
  for (const link of links) {
    if (link.startsWith('/')) {
      const p = link.split('#')[0].replace(/\/$/, '');
      if (!existsSync(`dist${p}/index.html`) && !existsSync(`dist${p}.html`)) {
        console.error(`BROKEN internal ${file}: ${link}`);
        bad++;
      }
    } else if (/^https?:/.test(link)) {
      let status = 0;
      try {
        const r = await fetch(link, {
          redirect: 'follow',
          signal: AbortSignal.timeout(20000),
          headers: { 'user-agent': 'Mozilla/5.0 (compatible; QuillystLinkCheck)' },
        });
        status = r.status;
      } catch {
        status = 0;
      }
      if ([401, 403, 429].includes(status))
        console.warn(`WARN ${status} (bot-blocked?) ${file}: ${link}`);
      else if (status < 200 || status >= 400) {
        console.error(`BROKEN external ${file}: ${link} (${status || 'no response'})`);
        bad++;
      }
    }
  }
}
if (bad) process.exit(1);
console.log('All links OK');
