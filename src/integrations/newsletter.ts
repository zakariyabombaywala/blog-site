/**
 * Local stand-in for the Cloudflare Worker newsletter endpoint (`worker/index.js`).
 *
 * In production, `/api/subscribe` is handled by the Worker (see wrangler.jsonc).
 * `pnpm:dev` never runs that Worker, so without this middleware the form gets a 404.
 *
 * Prefer Buttondown when `BUTTONDOWN_API_KEY` is in the environment; otherwise store
 * signups in `.data/subscribers.json` (gitignored).
 *
 * Also stands in for `/api/lead` (the /lp/hire form): leads are validated the same way
 * as the Worker and saved to `.data/leads.json`.
 * And for `/api/feedback` (article feedback box), saved to `.data/feedback.json`.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import type { IncomingMessage, ServerResponse } from 'node:http';

const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i;
const BUTTONDOWN_URL = 'https://api.buttondown.com/v1/subscribers';

interface Subscriber {
  email: string;
  created_at: string;
  source: string | null;
}

function json(res: ServerResponse, body: unknown, status = 200) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(body));
}

/** Pull a text field out of a raw multipart body (browser `FormData` posts). */
function multipartField(raw: string, name: string): string {
  const re = new RegExp(
    `Content-Disposition:\\s*form-data;\\s*name="${name}"\\r?\\n\\r?\\n([^\\r\\n]*)`,
    'i',
  );
  return re.exec(raw)?.[1]?.trim() ?? '';
}

function readBody(req: IncomingMessage): Promise<{ email: string; honeypot: string }> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      const type = req.headers['content-type'] ?? '';
      try {
        if (type.includes('application/json')) {
          const data = JSON.parse(raw || '{}') as { email?: string; company?: string };
          resolve({ email: String(data.email ?? ''), honeypot: String(data.company ?? '') });
          return;
        }
        if (type.includes('multipart/form-data')) {
          resolve({
            email: multipartField(raw, 'email'),
            honeypot: multipartField(raw, 'company'),
          });
          return;
        }
        const params = new URLSearchParams(raw);
        resolve({
          email: String(params.get('email') ?? ''),
          honeypot: String(params.get('company') ?? ''),
        });
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function readRaw(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function loadSubscribers(file: string): Subscriber[] {
  if (!existsSync(file)) return [];
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as Subscriber[];
  } catch {
    return [];
  }
}

function saveSubscribers(file: string, rows: Subscriber[]) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
}

async function subscribeButtondown(
  apiKey: string,
  email: string,
  source: string | null,
): Promise<'subscribed' | 'already_subscribed'> {
  const response = await fetch(BUTTONDOWN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Token ${apiKey}`,
      'Content-Type': 'application/json',
      'X-Buttondown-Collision-Behavior': 'add',
    },
    body: JSON.stringify({
      email_address: email,
      ...(source ? { metadata: { source }, referrer_url: source } : {}),
    }),
  });

  // Mirror worker/index.js: only treat real collisions as already_subscribed.
  if (response.status === 201) return 'subscribed';
  if (response.status === 200 || response.status === 400) {
    const body = (await response.json().catch(() => ({}))) as {
      code?: string;
      detail?: string;
    };
    const code = String(body.code ?? body.detail ?? '');
    if (
      response.status === 200 ||
      /already|exists|collision|email/i.test(code + JSON.stringify(body))
    ) {
      return 'already_subscribed';
    }
    if (response.status === 400) {
      throw new Error(`Buttondown rejected: ${JSON.stringify(body)}`);
    }
    return 'already_subscribed';
  }
  const text = await response.text().catch(() => '');
  throw new Error(`Buttondown ${response.status}: ${text}`);
}

export default function newsletterIntegration(): AstroIntegration {
  let root = process.cwd();

  return {
    name: 'site:newsletter',
    hooks: {
      'astro:config:done': ({ config }) => {
        root = fileURLToPath(config.root);
      },

      'astro:server:setup': ({ server, logger }) => {
        const store = join(root, '.data', 'subscribers.json');

        const leadStore = join(root, '.data', 'leads.json');
        server.middlewares.use(async (req, res, next) => {
          const path = (req.url ?? '/').split('?')[0];
          if (path !== '/api/lead' && path !== '/api/lead/') return next();
          if (req.method !== 'POST') {
            return json(res, { ok: false, error: 'method_not_allowed' }, 405);
          }
          try {
            const raw = await readRaw(req);
            const data = JSON.parse(raw || '{}') as Record<string, unknown>;
            if (data.company) return json(res, { ok: true });
            // Same validation as production (worker/index.js).
            const { parseLead } = (await import('../../worker/lead.js')) as {
              parseLead: (d: unknown) => { lead?: Record<string, unknown>; error?: string };
            };
            const { lead, error } = parseLead(data);
            if (error) return json(res, { ok: false, error }, 400);
            const rows = existsSync(leadStore)
              ? (JSON.parse(readFileSync(leadStore, 'utf8')) as unknown[])
              : [];
            rows.push({ ...lead, created_at: new Date().toISOString() });
            mkdirSync(dirname(leadStore), { recursive: true });
            writeFileSync(leadStore, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
            logger.info(`New lead (local file): ${String(lead?.email)}`);
            return json(res, { ok: true });
          } catch (err) {
            logger.error(`Lead failed: ${err}`);
            return json(res, { ok: false, error: 'server_error' }, 500);
          }
        });

        const feedbackStore = join(root, '.data', 'feedback.json');
        server.middlewares.use(async (req, res, next) => {
          const path = (req.url ?? '/').split('?')[0];
          if (path !== '/api/feedback' && path !== '/api/feedback/') return next();
          if (req.method !== 'POST') {
            return json(res, { ok: false, error: 'method_not_allowed' }, 405);
          }
          try {
            const data = JSON.parse((await readRaw(req)) || '{}') as Record<string, unknown>;
            if (data.company) return json(res, { ok: true });
            // Same validation as production (worker/index.js).
            const { parseFeedback } = (await import('../../worker/feedback.js')) as {
              parseFeedback: (d: unknown) => { feedback?: { id: string }; error?: string };
            };
            const { feedback, error } = parseFeedback(data);
            if (error || !feedback) return json(res, { ok: false, error }, 400);
            const rows = existsSync(feedbackStore)
              ? (JSON.parse(readFileSync(feedbackStore, 'utf8')) as { id: string }[])
              : [];
            const others = rows.filter((row) => row.id !== feedback.id);
            mkdirSync(dirname(feedbackStore), { recursive: true });
            writeFileSync(
              feedbackStore,
              `${JSON.stringify([...others, { ...feedback, created_at: new Date().toISOString() }], null, 2)}\n`,
              'utf8',
            );
            return json(res, { ok: true });
          } catch (err) {
            logger.error(`Feedback failed: ${err}`);
            return json(res, { ok: false, error: 'server_error' }, 500);
          }
        });

        server.middlewares.use(async (req, res, next) => {
          const path = (req.url ?? '/').split('?')[0];
          if (path !== '/api/subscribe' && path !== '/api/subscribe/') return next();

          if (req.method !== 'POST') {
            return json(res, { ok: false, error: 'method_not_allowed' }, 405);
          }

          try {
            const { email: rawEmail, honeypot } = await readBody(req);
            if (honeypot) return json(res, { ok: true, status: 'subscribed' });

            const email = rawEmail.trim().toLowerCase();
            if (email.length > 254 || !EMAIL_RE.test(email)) {
              return json(res, { ok: false, error: 'invalid_email' }, 400);
            }

            const referer = req.headers.referer;
            let source: string | null = null;
            try {
              source = referer ? new URL(referer).pathname : null;
            } catch {
              source = null;
            }

            const apiKey = process.env.BUTTONDOWN_API_KEY?.trim();
            let status: 'subscribed' | 'already_subscribed' = 'subscribed';

            if (apiKey) {
              status = await subscribeButtondown(apiKey, email, source);
              logger.info(`Newsletter signup (Buttondown): ${email} → ${status}`);
            } else {
              const rows = loadSubscribers(store);
              if (rows.some((row) => row.email === email)) {
                status = 'already_subscribed';
              } else {
                rows.push({ email, created_at: new Date().toISOString(), source });
                saveSubscribers(store, rows);
                logger.info(`Newsletter signup (local file): ${email}`);
              }
            }

            // Always keep a local backup while developing. `pnpm dev` never talks to D1 —
            // that only happens on the deployed Worker (or `wrangler dev`).
            if (apiKey) {
              const rows = loadSubscribers(store);
              if (!rows.some((row) => row.email === email)) {
                rows.push({ email, created_at: new Date().toISOString(), source });
                saveSubscribers(store, rows);
              }
            }

            return json(res, { ok: true, status });
          } catch (err) {
            logger.error(`Newsletter signup failed: ${err}`);
            return json(res, { ok: false, error: 'server_error' }, 500);
          }
        });
      },
    },
  };
}
