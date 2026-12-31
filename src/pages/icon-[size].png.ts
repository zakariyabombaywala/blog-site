/**
 * /icon-192x192.png, /icon-512x512.png and their maskable versions (/icon-192x192-maskable.png,
 * /icon-512x512-maskable.png) for /site.webmanifest, rasterized from the brand mark at build
 * time. Maskable icons are full-bleed squares with the mark inside Android's safe zone.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { brandMarkPng } from '@/lib/brand';

const ICON_SIZES = [192, 512] as const;

export const getStaticPaths: GetStaticPaths = () =>
  ICON_SIZES.flatMap((px) => [
    { params: { size: `${px}x${px}` }, props: { px, maskable: false } },
    { params: { size: `${px}x${px}-maskable` }, props: { px, maskable: true } },
  ]);

export const GET: APIRoute = async ({ props }) => {
  const { px, maskable } = props as { px: number; maskable: boolean };
  const png = await brandMarkPng(px, maskable ? { radius: 0, scale: 0.6 } : {});
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
