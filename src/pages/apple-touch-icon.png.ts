/**
 * /apple-touch-icon.png — the 180×180 home-screen icon for iOS (which ignores SVG favicons),
 * rasterized from the brand mark at build time.
 */
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { brandMarkSvg } from '@/lib/brand';

export const GET: APIRoute = async () => {
  const png = await sharp(Buffer.from(brandMarkSvg()), { density: 384 })
    .resize(180, 180)
    .png({ compressionLevel: 9 })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
