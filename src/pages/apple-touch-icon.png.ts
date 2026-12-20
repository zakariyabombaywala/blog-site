/**
 * /apple-touch-icon.png — the 180×180 home-screen icon for iOS (which ignores SVG favicons),
 * rasterized from the brand mark at build time. Square: iOS rounds the corners itself.
 */
import type { APIRoute } from 'astro';
import { brandMarkPng } from '@/lib/brand';

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await brandMarkPng(180, { radius: 0 })), {
    headers: { 'Content-Type': 'image/png' },
  });
