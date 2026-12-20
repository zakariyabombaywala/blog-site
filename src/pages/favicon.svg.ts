/** /favicon.svg — generated from the brand mark in src/lib/brand.ts so it never drifts. */
import type { APIRoute } from 'astro';
import { brandMarkSvg } from '@/lib/brand';

export const GET: APIRoute = () =>
  new Response(brandMarkSvg({ detail: 'simple' }), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
