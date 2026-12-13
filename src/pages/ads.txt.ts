/**
 * ads.txt, generated from PUBLIC_ADSENSE_CLIENT (ca-pub-…), so the publisher id lives in one
 * place (Cloudflare build variables) and this file can never drift from the AdSense script.
 * Until the id is set it serves a comment only, which declares no sellers.
 */
import type { APIRoute } from 'astro';
import { PUBLIC_ADSENSE_CLIENT } from 'astro:env/client';

export const meta = {
  title: 'ads.txt',
  description: 'Authorized digital sellers for ads on this site.',
};

/** Google's certification authority id for ads.txt (the same for every AdSense publisher). */
const GOOGLE_TAG_ID = 'f08c47fec0942fa0';

export const GET: APIRoute = () => {
  const pub = PUBLIC_ADSENSE_CLIENT?.trim().replace(/^ca-/, '') ?? '';
  const body = /^pub-\d{10,}$/.test(pub)
    ? `google.com, ${pub}, DIRECT, ${GOOGLE_TAG_ID}\n`
    : '# No authorized sellers yet. Set PUBLIC_ADSENSE_CLIENT to publish the AdSense line.\n';

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
