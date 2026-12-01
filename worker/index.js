/**
 * Quillyst Worker. Everything is served from the static `dist/` assets except `/api/*`,
 * which `run_worker_first` in wrangler.jsonc routes here.
 *
 * POST /api/subscribe  { email, company? }   (form-encoded or JSON)
 *   - stores the address in the D1 database bound as `DB` (table created on first use)
 *   - emails a notice to the address in the `NOTIFY_TO` secret through the `SEND_EMAIL`
 *     binding (Cloudflare Email Routing; NOTIFY_TO must be a verified destination address)
 *   - `company` is a hidden honeypot field: bots fill it, people never see it
 */
import { EmailMessage } from 'cloudflare:email';

const SITE = 'Quillyst';
const FROM = 'newsletter@quillyst.com';
const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i;

const SCHEMA = `CREATE TABLE IF NOT EXISTS subscribers (
  email TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  source TEXT,
  country TEXT
)`;

/** @param {unknown} body @param {number} status */
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

/** Reads `email` and the honeypot from a form post or JSON body. */
async function readBody(request) {
  const type = request.headers.get('content-type') ?? '';
  if (type.includes('application/json')) {
    const data = await request.json().catch(() => ({}));
    return { email: String(data.email ?? ''), honeypot: String(data.company ?? '') };
  }
  const form = await request.formData().catch(() => new FormData());
  return { email: String(form.get('email') ?? ''), honeypot: String(form.get('company') ?? '') };
}

/** Plain-text email in RFC 5322 form, which the send_email binding expects. */
function buildMessage(to, subject, text) {
  const id = `${crypto.randomUUID()}@quillyst.com`;
  const encodedSubject = `=?UTF-8?B?${btoa(String.fromCharCode(...new TextEncoder().encode(subject)))}?=`;
  return [
    `From: ${SITE} <${FROM}>`,
    `To: <${to}>`,
    `Subject: ${encodedSubject}`,
    `Message-ID: <${id}>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    text,
  ].join('\r\n');
}

async function notify(env, email, source, country) {
  if (!env.SEND_EMAIL || !env.NOTIFY_TO) return;
  const total = await env.DB.prepare('SELECT COUNT(*) AS n FROM subscribers').first('n');
  const text = [
    `New newsletter signup on ${SITE}:`,
    '',
    `  Email:   ${email}`,
    `  Page:    ${source || 'unknown'}`,
    `  Country: ${country || 'unknown'}`,
    `  Time:    ${new Date().toISOString()}`,
    '',
    `Total subscribers: ${total}`,
  ].join('\n');
  const raw = buildMessage(env.NOTIFY_TO, `New subscriber: ${email}`, text);
  await env.SEND_EMAIL.send(new EmailMessage(FROM, env.NOTIFY_TO, raw));
}

async function subscribe(request, env, ctx) {
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
  if (!env.DB) return json({ ok: false, error: 'not_configured' }, 503);

  const { email: rawEmail, honeypot } = await readBody(request);
  // Pretend success to bots so they don't retry.
  if (honeypot) return json({ ok: true, status: 'subscribed' });

  const email = rawEmail.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return json({ ok: false, error: 'invalid_email' }, 400);
  }

  const referer = request.headers.get('referer');
  const source = referer ? new URL(referer).pathname : null;
  const country = request.cf?.country ?? null;

  await env.DB.prepare(SCHEMA).run();
  const result = await env.DB.prepare(
    'INSERT OR IGNORE INTO subscribers (email, created_at, source, country) VALUES (?, ?, ?, ?)',
  )
    .bind(email, new Date().toISOString(), source, country)
    .run();

  if (result.meta.changes === 0) return json({ ok: true, status: 'already_subscribed' });

  // Send the notice after responding, so the reader isn't kept waiting.
  ctx.waitUntil(notify(env, email, source, country).catch((err) => console.error('notify', err)));
  return json({ ok: true, status: 'subscribed' });
}

export default {
  /** @param {Request} request */
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    try {
      if (pathname === '/api/subscribe' || pathname === '/api/subscribe/') {
        return await subscribe(request, env, ctx);
      }
      if (pathname.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404);
      return env.ASSETS.fetch(request);
    } catch (err) {
      console.error(err);
      return json({ ok: false, error: 'server_error' }, 500);
    }
  },
};
