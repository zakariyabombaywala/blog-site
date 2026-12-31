/**
 * /favicon.ico — the root fallback that crawlers and older browsers request. It holds 16, 32
 * and 48 px PNGs in one ICO container, rasterized from the brand mark at build time. The 16 px
 * image uses the simplified "tiny" mark so it stays sharp in a browser tab.
 */
import type { APIRoute } from 'astro';
import { brandMarkPng } from '@/lib/brand';

export const GET: APIRoute = async () => {
  const images = await Promise.all([
    brandMarkPng(16, { detail: 'tiny' }).then((png) => ({ size: 16, png })),
    brandMarkPng(32, { detail: 'simple' }).then((png) => ({ size: 32, png })),
    brandMarkPng(48, { detail: 'simple' }).then((png) => ({ size: 48, png })),
  ]);
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  const entries: Buffer[] = [];
  let offset = 6 + 16 * images.length;
  for (const { size, png } of images) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size, 0); // width
    e.writeUInt8(size, 1); // height
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(png.length, 8); // image size
    e.writeUInt32LE(offset, 12); // image offset
    offset += png.length;
    entries.push(e);
  }
  const body = Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
  return new Response(new Uint8Array(body), { headers: { 'Content-Type': 'image/x-icon' } });
};
