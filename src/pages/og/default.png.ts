/** Site-wide fallback social card, served at /og/default.png. */
import type { APIRoute } from 'astro';
import { renderDefaultOgImage } from '@/lib/og';

export const GET: APIRoute = async ({ site }) => {
  const png = await renderDefaultOgImage(site);
  return new Response(png, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' },
  });
};
