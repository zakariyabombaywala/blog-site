/**
 * /favicon-48x48.png — a 48px PNG icon (Google asks for favicons in multiples of 48px),
 * rasterized from the brand mark at build time.
 */
import type { APIRoute } from 'astro';
import { brandMarkPng } from '@/lib/brand';

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await brandMarkPng(48, { detail: 'simple' })), {
    headers: { 'Content-Type': 'image/png' },
  });
