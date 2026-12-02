/**
 * Quillyst Worker. Everything is served from the static `dist/` assets except `/api/*`,
 * which `run_worker_first` in wrangler.jsonc routes here.
 *
 * POST /api/subscribe  { email, company? }   (form-encoded or JSON)
 *   - creates the subscriber in Buttondown (BUTTONDOWN_API_KEY secret) with double opt-in
 *   - also stores the address in D1 (`DB`) as a local backup
 *   - emails a notice to NOTIFY_TO via the SEND_EMAIL binding (optional)
 *   - `company` is a hidden honeypot field: bots fill it, people never see it
 */
import { EmailMessage } from 'cloudflare:email';

const SITE = 'Quillyst';
const FROM = 'newsletter@quillyst.com';
const BUTTONDOWN_URL = 'https://api.buttondown.com/v1/subscribers';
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
  let total = '?';
  try {
    if (env.DB) total = await env.DB.prepare('SELECT COUNT(*) AS n FROM subscribers').first('n');
  } catch {
    /* D1 optional for the notice body */
  }
  const text = [
    `New newsletter signup on ${SITE}:`,
    '',
    `  Email:   ${email}`,
    `  Page:    ${source || 'unknown'}`,
    `  Country: ${country || 'unknown'}`,
    `  Time:    ${new Date().toISOString()}`,
    '',
    `Total in D1 backup: ${total}`,
    'List + sends: Buttondown',
  ].join('\n');
  const raw = buildMessage(env.NOTIFY_TO, `New subscriber: ${email}`, text);
  await env.SEND_EMAIL.send(new EmailMessage(FROM, env.NOTIFY_TO, raw));
}

/**
 * Create (or merge) a Buttondown subscriber. Double opt-in by default: Buttondown emails
 * a confirmation link and the address stays `unactivated` until they click it.
 * @returns {'subscribed' | 'already_subscribed'}
 */
async function subscribeButtondown(apiKey, email, source) {
  const response = await fetch(BUTTONDOWN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Token ${apiKey}`,
      'Content-Type': 'application/json',
      // Merge tags / resubscribe instead of failing when the address already exists.
      'X-Buttondown-Collision-Behavior': 'add',
    },
    body: JSON.stringify({
      email_address: email,
      ...(source ? { metadata: { source }, referrer_url: source } : {}),
    }),
  });

  if (response.status === 201) return 'subscribed';
  if (response.status === 200 || response.status === 400) {
    // Collision / already on the list (add header may still return 200 on merge).
    const body = await response.json().catch(() => ({}));
    const code = String(body?.code ?? body?.detail ?? '');
    if (
      response.status === 200 ||
      /already|exists|collision|email/i.test(code + JSON.stringify(body))
    ) {
      return 'already_subscribed';
    }
    if (response.status === 400) {
      console.error('buttondown', response.status, body);
      throw new Error('buttondown_rejected');
    }
    return 'already_subscribed';
  }

  const text = await response.text().catch(() => '');
  console.error('buttondown', response.status, text);
  throw new Error('buttondown_failed');
}

/** Best-effort D1 backup; never fails the signup if Buttondown succeeded. */
async function storeLocal(env, email, source, country) {
  if (!env.DB) return { isNew: true };
  await env.DB.prepare(SCHEMA).run();
  const result = await env.DB.prepare(
    'INSERT OR IGNORE INTO subscribers (email, created_at, source, country) VALUES (?, ?, ?, ?)',
  )
    .bind(email, new Date().toISOString(), source, country)
    .run();
  return { isNew: result.meta.changes > 0 };
}

async function subscribe(request, env, ctx) {
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);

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

  const apiKey = env.BUTTONDOWN_API_KEY?.trim();
  if (!apiKey) {
    // Fallback: D1-only until the Buttondown secret is set.
    if (!env.DB) return json({ ok: false, error: 'not_configured' }, 503);
    const { isNew } = await storeLocal(env, email, source, country);
    if (!isNew) return json({ ok: true, status: 'already_subscribed' });
    ctx.waitUntil(notify(env, email, source, country).catch((err) => console.error('notify', err)));
    return json({ ok: true, status: 'subscribed' });
  }

  try {
    const status = await subscribeButtondown(apiKey, email, source);
    ctx.waitUntil(storeLocal(env, email, source, country).catch((err) => console.error('d1', err)));
    if (status === 'subscribed') {
      ctx.waitUntil(
        notify(env, email, source, country).catch((err) => console.error('notify', err)),
      );
    }
    return json({ ok: true, status });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'server_error' }, 500);
  }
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
