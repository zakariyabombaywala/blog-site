/** /site.webmanifest — lets browsers install the site and pick its 192 and 512 px icons. */
import type { APIRoute } from 'astro';
import { SITE, THEME } from '@/config/site';
import { BRAND_COLORS } from '@/lib/brand';

const icon = (px: number, maskable = false) => ({
  src: `/icon-${px}x${px}${maskable ? '-maskable' : ''}.png`,
  sizes: `${px}x${px}`,
  type: 'image/png',
  ...(maskable ? { purpose: 'maskable' } : {}),
});

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      {
        name: SITE.name,
        short_name: SITE.name,
        start_url: '/',
        display: 'standalone',
        theme_color: BRAND_COLORS.green,
        background_color: THEME.browserColors.light,
        icons: [icon(192), icon(512), icon(192, true), icon(512, true)],
      },
      null,
      2,
    ),
    { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } },
  );
