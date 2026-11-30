/**
 * XML sitemap for search engines, served at /sitemaps.xml in dev and in builds.
 * Pages are discovered automatically (src/lib/routes.ts), so new pages appear here
 * without any registration.
 */
import type { APIRoute } from 'astro';
import { getXmlSitemapRoutes, requireSite } from '@/lib/routes';

export const meta = {
  title: 'XML sitemap',
  description: 'Every indexable URL with its last-modified date, for search engines.',
};

const escapeXml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch]!,
  );

export const GET: APIRoute = async ({ site }) => {
  const base = requireSite(site);
  const routes = await getXmlSitemapRoutes();

  const urls = routes
    .map(({ path, lastModified }) => {
      const loc = `<loc>${escapeXml(new URL(path, base).href)}</loc>`;
      // Search engines use <lastmod>; <changefreq> and <priority> are ignored, so they're omitted.
      const lastmod = lastModified ? `<lastmod>${lastModified.toISOString()}</lastmod>` : '';
      return `  <url>${loc}${lastmod}</url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
