/**
 * /favicon-48x48.png — a 48px PNG icon (Google asks for favicons in multiples of 48px),
 * rasterized from the brand mark at build time.
 */
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { brandMarkSvg } from '@/lib/brand';

export const GET: APIRoute = async () => {
  const png = await sharp(Buffer.from(brandMarkSvg()), { density: 384 })
    .resize(48, 48)
    .png({ compressionLevel: 9 })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
