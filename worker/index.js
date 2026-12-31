/**
 * Quillyst Worker. Everything is served from the static `dist/` assets except `/api/*`,
 * which `run_worker_first` in wrangler.jsonc routes here.
 *
 * POST /api/subscribe  { email, company? }   (form-encoded or JSON)
 *   - creates the subscriber in Buttondown (BUTTONDOWN_API_KEY secret) with double opt-in
 *   - also stores the address in D1 (`DB`) as a local backup
 *   - emails a notice to NOTIFY_TO via the SEND_EMAIL binding (optional)
 *   - `company` is a hidden honeypot field: bots fill it, people never see it
 *
 * POST /api/lead  JSON from the /lp/hire form or hire popup { name, email, link?, needs[],
 *                 budget?, timeline?, message?, company (honeypot), utm_*, gclid }
 *   - stores the lead in D1 (`leads` table)
 *   - emails full details to NOTIFY_TO (Reply-To = submitter)
 *   - sends a short acknowledgment to the submitter
 *
 * POST /api/feedback  JSON from the article feedback box { id, page, vote, message?, company }
 *   - stores the anonymous vote in D1 (`feedback` table); a repeat `id` updates the same row
 *   - emails NOTIFY_TO only when the reader wrote a message
 */
import { EmailMessage } from 'cloudflare:email';
import { feedbackText, parseFeedback } from './feedback.js';
import { leadAckText, leadText, parseLead } from './lead.js';

const SITE = 'Quillyst';
/** Must match an Email Routing custom address (see dashboard → Routing rules). */
const FROM = 'contact@quillyst.com';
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

/**
 * Plain-text email in RFC 5322 form, which the send_email binding expects.
 * @param {string} to
 * @param {string} subject
 * @param {string} text
 * @param {{ replyTo?: string }} [opts]
 */
function buildMessage(to, subject, text, opts = {}) {
  const id = `${crypto.randomUUID()}@quillyst.com`;
  const encodedSubject = `=?UTF-8?B?${btoa(String.fromCharCode(...new TextEncoder().encode(subject)))}?=`;
  const headers = [`From: ${SITE} <${FROM}>`, `To: <${to}>`];
  if (opts.replyTo) headers.push(`Reply-To: <${opts.replyTo}>`);
  headers.push(
    `Subject: ${encodedSubject}`,
    `Message-ID: <${id}>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    text,
  );
  return headers.join('\r\n');
}

/** Owner notice + submitter acknowledgment for hire leads. Never fails the API response. */
async function notifyLead(env, lead, country) {
  if (!env.SEND_EMAIL) return;

  const tasks = [];

  if (env.NOTIFY_TO) {
    const ownerMail = buildMessage(
      env.NOTIFY_TO,
      `New lead: ${lead.name} (${lead.needs.join(', ')})`,
      leadText(lead, country),
      { replyTo: lead.email },
    );
    tasks.push(
      env.SEND_EMAIL.send(new EmailMessage(FROM, env.NOTIFY_TO, ownerMail)).catch((err) =>
        console.error('lead notify owner', err),
      ),
    );
  }

  const ackMail = buildMessage(
    lead.email,
    'Thank you for reaching out — we received your message',
    leadAckText(lead),
    { replyTo: env.NOTIFY_TO || FROM },
  );
  tasks.push(
    env.SEND_EMAIL.send(new EmailMessage(FROM, lead.email, ackMail)).catch((err) =>
      console.error('lead ack', err),
    ),
  );

  await Promise.all(tasks);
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

const LEAD_SCHEMA = `CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  link TEXT,
  needs TEXT,
  budget TEXT,
  timeline TEXT,
  message TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  gclid TEXT,
  country TEXT
)`;

async function createLead(request, env, ctx) {
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== 'object') return json({ ok: false, error: 'bad_request' }, 400);
  // Pretend success to bots so they don't retry.
  if (data.company) return json({ ok: true });

  const { lead, error } = parseLead(data);
  if (error) return json({ ok: false, error }, 400);
  if (!env.DB && !(env.SEND_EMAIL && env.NOTIFY_TO)) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  const country = request.cf?.country ?? null;
  if (env.DB) {
    await env.DB.prepare(LEAD_SCHEMA).run();
    await env.DB.prepare(
      `INSERT INTO leads (id, created_at, name, email, link, needs, budget, timeline, message,
        utm_source, utm_medium, utm_campaign, gclid, country)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        crypto.randomUUID(),
        new Date().toISOString(),
        lead.name,
        lead.email,
        lead.link,
        lead.needs.join(','),
        lead.budget,
        lead.timeline,
        lead.message,
        lead.utm_source,
        lead.utm_medium,
        lead.utm_campaign,
        lead.gclid,
        country,
      )
      .run();
  }
  if (env.SEND_EMAIL) {
    ctx.waitUntil(notifyLead(env, lead, country));
  }
  return json({ ok: true });
}

const FEEDBACK_SCHEMA = `CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  page TEXT NOT NULL,
  vote TEXT NOT NULL,
  message TEXT
)`;

async function saveFeedback(request, env, ctx) {
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== 'object') return json({ ok: false, error: 'bad_request' }, 400);
  // Pretend success to bots so they don't retry.
  if (data.company) return json({ ok: true });

  const { feedback, error } = parseFeedback(data);
  if (error) return json({ ok: false, error }, 400);
  if (!env.DB) return json({ ok: false, error: 'not_configured' }, 503);

  await env.DB.prepare(FEEDBACK_SCHEMA).run();
  await env.DB.prepare(
    `INSERT INTO feedback (id, created_at, page, vote, message) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET vote = excluded.vote,
       message = COALESCE(excluded.message, message)`,
  )
    .bind(
      feedback.id,
      new Date().toISOString(),
      feedback.page,
      feedback.vote,
      feedback.message || null,
    )
    .run();

  if (feedback.message && env.SEND_EMAIL && env.NOTIFY_TO) {
    const mail = buildMessage(
      env.NOTIFY_TO,
      `Article feedback: ${feedback.page}`,
      feedbackText(feedback),
    );
    ctx.waitUntil(
      env.SEND_EMAIL.send(new EmailMessage(FROM, env.NOTIFY_TO, mail)).catch((err) =>
        console.error('feedback notify', err),
      ),
    );
  }
  return json({ ok: true });
}

export default {
  /** @param {Request} request */
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    try {
      if (pathname === '/api/subscribe' || pathname === '/api/subscribe/') {
        return await subscribe(request, env, ctx);
      }
      if (pathname === '/api/lead' || pathname === '/api/lead/') {
        return await createLead(request, env, ctx);
      }
      if (pathname === '/api/feedback' || pathname === '/api/feedback/') {
        return await saveFeedback(request, env, ctx);
      }
      if (pathname.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404);
      // Pages live at slash-less URLs. The assets layer's own trailing-slash redirect is a 307,
      // which Google reads as temporary and keeps both URLs as duplicates; send a permanent 301.
      if (pathname.length > 1 && pathname.endsWith('/')) {
        const url = new URL(request.url);
        url.pathname = pathname.replace(/\/+$/, '') || '/';
        return Response.redirect(url.href, 301);
      }
      return env.ASSETS.fetch(request);
    } catch (err) {
      console.error(err);
      return json({ ok: false, error: 'server_error' }, 500);
    }
  },
};
