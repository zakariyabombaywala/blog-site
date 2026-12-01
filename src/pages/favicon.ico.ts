/**
 * /favicon.ico — the root fallback that crawlers and older browsers request. It is a single
 * 48×48 PNG wrapped in an ICO container, rasterized from the brand mark at build time.
 */
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { brandMarkSvg } from '@/lib/brand';

export const GET: APIRoute = async () => {
  const png = await sharp(Buffer.from(brandMarkSvg()), { density: 384 })
    .resize(48, 48)
    .png({ compressionLevel: 9 })
    .toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image
  header.writeUInt8(48, 6); // width
  header.writeUInt8(48, 7); // height
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14); // image size
  header.writeUInt32LE(22, 18); // image offset
  return new Response(new Uint8Array(Buffer.concat([header, png])), {
    headers: { 'Content-Type': 'image/x-icon' },
  });
};
