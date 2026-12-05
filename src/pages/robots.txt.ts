/**
 * robots.txt, generated from ROBOTS in src/config/site.ts and the configured `site`.
 * Individual pages opt out of search with `noindex` (a meta tag), not here: blocking a
 * URL in robots.txt would stop crawlers from ever seeing that tag.
 */
import type { APIRoute } from 'astro';
import { ROBOTS } from '@/config/site';
import { requireSite } from '@/lib/routes';

export const meta = {
  title: 'robots.txt',
  description: 'Crawler rules and the location of the XML sitemap.',
};

export const GET: APIRoute = ({ site }) => {
  const base = requireSite(site);

  const groups = ROBOTS.rules.map(({ userAgent, comment, allow = [], disallow = [] }) =>
    [
      ...(comment ? [`# ${comment}`] : []),
      ...[userAgent].flat().map((agent) => `User-agent: ${agent}`),
      ...allow.map((path) => `Allow: ${path}`),
      ...disallow.map((path) => `Disallow: ${path}`),
    ].join('\n'),
  );

  const body = [
    ...groups,
    `Sitemap: ${new URL('/sitemaps.xml', base).href}`,
    `# LLM-friendly site summary: ${new URL('/llms.txt', base).href}`,
    '',
  ].join('\n\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
