// Quillyst Stats: a private dashboard for quillyst.com.
// A daily cron pulls Google Search Console and PostHog data into D1; the page reads it through /api/*.
// Every request must carry a valid Cloudflare Access token (see verifyAccess). Without Access configured,
// the app refuses all requests, so it can never be public by accident.
import UI from './ui.html';

const DAY = 86400000;
const iso = (d) => new Date(d).toISOString().slice(0, 10);
const addDays = (s, n) => iso(Date.parse(s + 'T00:00:00Z') + n * DAY);
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/health') return new Response('ok');

    const who = await verifyAccess(request, env);
    if (!who.ok)
      return new Response(who.reason, { status: 403, headers: { 'content-type': 'text/plain' } });

    try {
      if (url.pathname === '/' || url.pathname === '/index.html') {
        return new Response(UI, {
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'no-store',
            'x-frame-options': 'DENY',
            'referrer-policy': 'no-referrer',
          },
        });
      }
      if (url.pathname === '/auth/google/start') return googleStart(request, env);
      if (url.pathname === '/auth/google/callback') return googleCallback(request, env, ctx);
      if (url.pathname === '/auth/google/disconnect' && request.method === 'POST') {
        await ensureAuthTable(env);
        await env.STATS.prepare('DELETE FROM google_auth').run();
        return json({ ok: true });
      }
      if (url.pathname === '/api/data') return json(await readData(env, url.searchParams));
      if (url.pathname === '/api/live') return json(await liveVisitors(env));
      if (url.pathname === '/api/status') return json(await status(env));
      if (url.pathname === '/api/sync' && request.method === 'POST') {
        const recent = await env.STATS.prepare(
          'SELECT at FROM sync_log WHERE at > ? ORDER BY id DESC LIMIT 1',
        )
          .bind(new Date(Date.now() - 10 * 60000).toISOString())
          .first();
        if (recent)
          return json(
            { ok: false, error: 'A sync ran in the last 10 minutes. Try again shortly.' },
            429,
          );
        ctx.waitUntil(syncAll(env, { days: 5 }));
        return json({ ok: true, started: true });
      }
      return new Response('Not found', { status: 404 });
    } catch (err) {
      console.error(err);
      return json({ ok: false, error: String(err.message || err) }, 500);
    }
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(syncAll(env, { days: 5 }));
  },
};

// ---------------------------------------------------------------- Access

let certCache = { at: 0, keys: null };

async function verifyAccess(request, env) {
  if (env.DEV_BYPASS === 'true') return { ok: true, email: 'dev' };
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD)
    return {
      ok: false,
      reason: 'Locked: Cloudflare Access is not configured for this dashboard yet.',
    };
  const token =
    request.headers.get('cf-access-jwt-assertion') ||
    (request.headers.get('cookie') || '').match(/CF_Authorization=([^;]+)/)?.[1];
  if (!token) return { ok: false, reason: 'Sign in through Cloudflare Access.' };
  try {
    const [h, p, s] = token.split('.');
    const header = JSON.parse(b64urlText(h));
    const payload = JSON.parse(b64urlText(p));
    if (
      !Array.isArray(payload.aud)
        ? payload.aud !== env.ACCESS_AUD
        : !payload.aud.includes(env.ACCESS_AUD)
    )
      return { ok: false, reason: 'Wrong Access application.' };
    if (payload.exp * 1000 < Date.now())
      return { ok: false, reason: 'Access session expired. Reload to sign in.' };
    if (payload.iss !== `https://${env.ACCESS_TEAM_DOMAIN}`)
      return { ok: false, reason: 'Wrong Access issuer.' };
    if (!certCache.keys || Date.now() - certCache.at > 3600000) {
      const r = await fetch(`https://${env.ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`);
      certCache = { at: Date.now(), keys: (await r.json()).keys };
    }
    const jwk = certCache.keys.find((k) => k.kid === header.kid);
    if (!jwk) return { ok: false, reason: 'Unknown Access key.' };
    const key = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const valid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      key,
      b64urlBytes(s),
      new TextEncoder().encode(`${h}.${p}`),
    );
    return valid
      ? { ok: true, email: payload.email }
      : { ok: false, reason: 'Invalid Access token.' };
  } catch (e) {
    return { ok: false, reason: 'Invalid Access token.' };
  }
}

function b64urlBytes(s) {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}
const b64urlText = (s) => new TextDecoder().decode(b64urlBytes(s));
const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

// ---------------------------------------------------------------- Sync

async function syncAll(env, { days }) {
  const end = iso(Date.now() - DAY);
  // First run backfills 16 months of Search Console and 90 days of PostHog; later runs refresh the last few days
  // (Search Console keeps revising the most recent 2–3 days).
  const hasGsc = await env.STATS.prepare('SELECT 1 FROM gsc_daily LIMIT 1').first();
  const hasPh = await env.STATS.prepare('SELECT 1 FROM ph_daily LIMIT 1').first();
  await logged(env, 'gsc', () => syncGsc(env, addDays(end, hasGsc ? -days : -480), end));
  await logged(env, 'posthog', () =>
    syncPostHog(env, addDays(end, hasPh ? -days : -90), iso(Date.now())),
  );
}

async function logged(env, source, fn) {
  const at = new Date().toISOString();
  try {
    const res = await fn();
    await env.STATS.prepare(
      'INSERT INTO sync_log (at, source, status, rows, message) VALUES (?, ?, ?, ?, ?)',
    )
      .bind(at, source, res.skipped ? 'skipped' : 'ok', res.rows || 0, res.message || null)
      .run();
  } catch (e) {
    console.error(source, e);
    await env.STATS.prepare(
      'INSERT INTO sync_log (at, source, status, rows, message) VALUES (?, ?, ?, 0, ?)',
    )
      .bind(at, source, 'error', String(e.message || e).slice(0, 500))
      .run();
  }
}

// ------------------------------------------------- "Connect Google" (OAuth) for Search Console
// Alternative to a service-account key: the owner signs in with Google once and we keep a
// read-only refresh token (webmasters.readonly) in D1. Needs GOOGLE_CLIENT_ID and
// GOOGLE_CLIENT_SECRET from a Google Cloud OAuth client (Web application) whose redirect URI is
// https://<this host>/auth/google/callback.
const GSC_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';

async function ensureAuthTable(env) {
  await env.STATS.prepare(
    'CREATE TABLE IF NOT EXISTS google_auth (id INTEGER PRIMARY KEY CHECK (id = 1), refresh_token TEXT NOT NULL, email TEXT, site TEXT, connected_at TEXT NOT NULL)',
  ).run();
}
async function googleAuth(env) {
  await ensureAuthTable(env);
  return env.STATS.prepare(
    'SELECT refresh_token, email, site, connected_at FROM google_auth WHERE id = 1',
  ).first();
}
const oauthReady = (env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
const redirectUri = (request) => new URL('/auth/google/callback', request.url).toString();

function googleStart(request, env) {
  if (!oauthReady(env))
    return new Response('Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to this Worker first.', {
      status: 400,
    });
  const state = b64url(crypto.getRandomValues(new Uint8Array(24)));
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri(request),
    response_type: 'code',
    scope: `openid email ${GSC_SCOPE}`,
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state,
  });
  return new Response(null, {
    status: 302,
    headers: {
      location: 'https://accounts.google.com/o/oauth2/v2/auth?' + q,
      'set-cookie': `g_state=${state}; Path=/auth/google; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
    },
  });
}

async function googleCallback(request, env, ctx) {
  const url = new URL(request.url);
  const page = (title, msg) =>
    new Response(
      `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><body style="font:16px system-ui;background:#0f1713;color:#e8efe9;display:grid;place-items:center;min-height:100vh;margin:0"><div style="max-width:520px;padding:28px;border:1px solid #2a3a31;border-radius:18px;background:#16221b"><h2 style="margin:0 0 8px">${title}</h2><p style="color:#a8b8ad">${msg}</p><a href="/" style="color:#9fd8b4">Back to the dashboard</a></div>`,
      {
        status: 200,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'set-cookie': 'g_state=; Path=/auth/google; Max-Age=0; HttpOnly; Secure; SameSite=Lax',
        },
      },
    );
  const cookieState = (request.headers.get('cookie') || '').match(/(?:^|;\s*)g_state=([^;]+)/)?.[1];
  if (url.searchParams.get('error'))
    return page('Google sign-in was cancelled', 'Nothing was changed. You can try again any time.');
  if (!cookieState || cookieState !== url.searchParams.get('state'))
    return page('Sign-in expired', 'Please press Connect Google again.');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code: url.searchParams.get('code') || '',
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri(request),
      grant_type: 'authorization_code',
    }),
  });
  const tok = await r.json();
  if (!tok.refresh_token)
    return page(
      'Google did not grant offline access',
      escapeText(tok.error_description || tok.error || 'No refresh token returned. Try again.'),
    );
  if (!String(tok.scope || '').includes(GSC_SCOPE))
    return page(
      'Search Console access was not ticked',
      'On the Google screen, tick the box that allows viewing Search Console data, then try again.',
    );
  let email = null;
  try {
    email = JSON.parse(b64urlText(tok.id_token.split('.')[1])).email;
  } catch {}
  // Pick the Search Console property this Google account can actually read.
  const sites = await fetch('https://searchconsole.googleapis.com/webmasters/v3/sites', {
    headers: { authorization: 'Bearer ' + tok.access_token },
  }).then((x) => x.json());
  const list = (sites.siteEntry || []).filter((x) => x.permissionLevel !== 'siteUnverifiedUser');
  const wanted = env.GSC_SITE_URL || 'sc-domain:quillyst.com';
  const site =
    list.find((x) => x.siteUrl === wanted)?.siteUrl ||
    list.find((x) => /quillyst\.com/.test(x.siteUrl))?.siteUrl;
  if (!site)
    return page(
      'No access to quillyst.com in Search Console',
      `The Google account ${escapeText(email || '')} can't see a quillyst.com property. Sign in with the Google account that owns it.`,
    );
  await ensureAuthTable(env);
  await env.STATS.prepare(
    'INSERT OR REPLACE INTO google_auth (id, refresh_token, email, site, connected_at) VALUES (1, ?, ?, ?, ?)',
  )
    .bind(tok.refresh_token, email, site, new Date().toISOString())
    .run();
  ctx.waitUntil(syncAll(env, { days: 5 }));
  return page(
    'Search Console connected',
    `Connected as ${escapeText(email || 'your Google account')} for ${escapeText(site)}. The first sync has started and loads up to 16 months of history; refresh the dashboard in a minute.`,
  );
}
function escapeText(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

async function googleToken(env) {
  if (!env.GSC_SERVICE_ACCOUNT) {
    const auth = await googleAuth(env);
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        refresh_token: auth.refresh_token,
        grant_type: 'refresh_token',
      }),
    });
    const data = await r.json();
    if (!data.access_token)
      throw new Error(
        'Google sign-in expired or was revoked. Press Connect Google again. (' +
          (data.error_description || data.error) +
          ')',
      );
    return data.access_token;
  }
  const sa = JSON.parse(env.GSC_SERVICE_ACCOUNT);
  const now = Math.floor(Date.now() / 1000);
  const enc = (o) => b64url(new TextEncoder().encode(JSON.stringify(o)));
  const unsigned =
    enc({ alg: 'RS256', typ: 'JWT' }) +
    '.' +
    enc({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    });
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey(
    'pkcs8',
    Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(unsigned),
  );
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${unsigned}.${b64url(sig)}`,
  });
  const data = await r.json();
  if (!data.access_token)
    throw new Error('Google token error: ' + (data.error_description || data.error));
  return data.access_token;
}

async function syncGsc(env, start, end) {
  const auth = env.GSC_SERVICE_ACCOUNT ? null : await googleAuth(env);
  if (!env.GSC_SERVICE_ACCOUNT && !(auth && oauthReady(env)))
    return { skipped: true, message: 'Search Console is not connected yet' };
  const token = await googleToken(env);
  const site = encodeURIComponent(
    (auth && auth.site) || env.GSC_SITE_URL || 'sc-domain:quillyst.com',
  );
  const query = async (dimensions) => {
    const rows = [];
    for (let startRow = 0; ; startRow += 25000) {
      const r = await fetch(
        `https://searchconsole.googleapis.com/webmasters/v3/sites/${site}/searchAnalytics/query`,
        {
          method: 'POST',
          headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
          body: JSON.stringify({
            startDate: start,
            endDate: end,
            dimensions,
            type: 'web',
            dataState: 'all',
            rowLimit: 25000,
            startRow,
          }),
        },
      );
      const data = await r.json();
      if (data.error) throw new Error('Search Console: ' + data.error.message);
      rows.push(...(data.rows || []));
      if (!data.rows || data.rows.length < 25000) break;
    }
    return rows;
  };

  const daily = await query(['date']);
  const stmts = [
    env.STATS.prepare('DELETE FROM gsc_daily WHERE date BETWEEN ? AND ?').bind(start, end),
    env.STATS.prepare('DELETE FROM gsc_dim WHERE date BETWEEN ? AND ?').bind(start, end),
  ];
  for (const r of daily)
    stmts.push(
      env.STATS.prepare('INSERT INTO gsc_daily VALUES (?, ?, ?, ?)').bind(
        r.keys[0],
        r.clicks,
        r.impressions,
        r.position * r.impressions,
      ),
    );
  let count = daily.length;
  for (const dim of ['page', 'query', 'country', 'device']) {
    const rows = await query(['date', dim]);
    count += rows.length;
    for (const r of rows)
      stmts.push(
        env.STATS.prepare('INSERT INTO gsc_dim VALUES (?, ?, ?, ?, ?, ?)').bind(
          r.keys[0],
          dim,
          r.keys[1],
          r.clicks,
          r.impressions,
          r.position * r.impressions,
        ),
      );
  }
  await batch(env, stmts);
  return { rows: count, message: `${start} to ${end}` };
}

async function hogql(env, sql) {
  const host = env.POSTHOG_HOST || 'https://us.posthog.com';
  const r = await fetch(`${host}/api/projects/${env.POSTHOG_PROJECT_ID}/query/`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.POSTHOG_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: { kind: 'HogQLQuery', query: sql } }),
  });
  const data = await r.json();
  if (!r.ok || data.error) throw new Error('PostHog: ' + (data.detail || data.error || r.status));
  return data.results || [];
}

async function syncPostHog(env, start, end) {
  if (!env.POSTHOG_API_KEY || !env.POSTHOG_PROJECT_ID)
    return { skipped: true, message: 'POSTHOG_API_KEY or POSTHOG_PROJECT_ID not set' };
  const range = `timestamp >= toDateTime('${start} 00:00:00') AND timestamp < toDateTime('${addDays(end, 1)} 00:00:00')`;
  const srange = range.replace(/timestamp/g, '$start_timestamp');
  const [views, sessions, pages, channels, refs, countries, devices, events] = await Promise.all([
    hogql(
      env,
      `SELECT toString(toDate(timestamp)), count(), uniq(distinct_id) FROM events
      WHERE event = '$pageview' AND ${range} GROUP BY 1 LIMIT 10000`,
    ),
    hogql(
      env,
      `SELECT toString(toDate($start_timestamp)), count(), sum($session_duration), countIf($is_bounce) FROM sessions
      WHERE ${srange} GROUP BY 1 LIMIT 10000`,
    ),
    hogql(
      env,
      `SELECT toString(toDate(timestamp)), properties.$pathname, count(), uniq(distinct_id) FROM events
      WHERE event = '$pageview' AND ${range} GROUP BY 1, 2 LIMIT 50000`,
    ),
    hogql(
      env,
      `SELECT toString(toDate($start_timestamp)), $channel_type, count() FROM sessions
      WHERE ${srange} GROUP BY 1, 2 LIMIT 10000`,
    ),
    hogql(
      env,
      `SELECT toString(toDate($start_timestamp)), $entry_referring_domain, count() FROM sessions
      WHERE ${srange} AND $entry_referring_domain != '' AND $entry_referring_domain != '$direct' GROUP BY 1, 2 LIMIT 20000`,
    ),
    hogql(
      env,
      `SELECT toString(toDate(timestamp)), properties.$geoip_country_name, uniq(distinct_id) FROM events
      WHERE event = '$pageview' AND ${range} GROUP BY 1, 2 LIMIT 20000`,
    ),
    hogql(
      env,
      `SELECT toString(toDate(timestamp)), properties.$device_type, uniq(distinct_id) FROM events
      WHERE event = '$pageview' AND ${range} GROUP BY 1, 2 LIMIT 10000`,
    ),
    hogql(
      env,
      `SELECT toString(toDate(timestamp)), event, count() FROM events
      WHERE ${range} AND event NOT IN ('$pageview', '$pageleave', '$autocapture', '$rageclick', '$dead_click', '$web_vitals', '$snapshot', '$set', '$identify', '$feature_flag_called', '$exception', '$opt_in')
      GROUP BY 1, 2 LIMIT 10000`,
    ),
  ]);
  const sess = new Map(sessions.map((r) => [r[0], r]));
  const stmts = [
    env.STATS.prepare('DELETE FROM ph_daily WHERE date BETWEEN ? AND ?').bind(start, end),
    env.STATS.prepare('DELETE FROM ph_dim WHERE date BETWEEN ? AND ?').bind(start, end),
  ];
  for (const [d, pv, vis] of views) {
    const s = sess.get(d) || [d, 0, 0, 0];
    stmts.push(
      env.STATS.prepare('INSERT INTO ph_daily VALUES (?, ?, ?, ?, ?, ?)').bind(
        d,
        pv,
        vis,
        s[1] || 0,
        s[2] || 0,
        s[3] || 0,
      ),
    );
  }
  const dim = (name, rows, withB) => {
    for (const r of rows)
      stmts.push(
        env.STATS.prepare('INSERT OR REPLACE INTO ph_dim VALUES (?, ?, ?, ?, ?)').bind(
          r[0],
          name,
          String(r[1] ?? 'Unknown') || 'Unknown',
          r[2] || 0,
          withB ? r[3] || 0 : 0,
        ),
      );
  };
  dim('page', pages, true);
  dim('channel', channels);
  dim('referrer', refs);
  dim('country', countries);
  dim('device', devices);
  dim('event', events);
  await batch(env, stmts);
  return {
    rows:
      views.length +
      pages.length +
      channels.length +
      refs.length +
      countries.length +
      devices.length +
      events.length,
    message: `${start} to ${end}`,
  };
}

async function batch(env, stmts) {
  for (let i = 0; i < stmts.length; i += 500) await env.STATS.batch(stmts.slice(i, i + 500));
}

// ---------------------------------------------------------------- Read API

const normPath = (u) => {
  let p = String(u || '').replace(/^https?:\/\/(www\.)?quillyst\.com/i, '') || '/';
  p = p.split('?')[0].split('#')[0];
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return p || '/';
};

async function readData(env, params) {
  const end = params.get('end') || iso(Date.now() - DAY);
  const start = params.get('start') || addDays(end, -27);
  const span = Math.round((Date.parse(end) - Date.parse(start)) / DAY) + 1;
  const pend = addDays(start, -1);
  const pstart = addDays(pend, -(span - 1));
  const DB = env.STATS;
  const all = async (sql, ...b) =>
    (
      await DB.prepare(sql)
        .bind(...b)
        .all()
    ).results;

  const kpi = async (s, e) => {
    const g = await DB.prepare(
      'SELECT SUM(clicks) c, SUM(impressions) i, SUM(pos_weighted) pw FROM gsc_daily WHERE date BETWEEN ? AND ?',
    )
      .bind(s, e)
      .first();
    const p = await DB.prepare(
      'SELECT SUM(pageviews) pv, SUM(visitors) v, SUM(sessions) s, SUM(session_seconds) ss, SUM(bounces) b FROM ph_daily WHERE date BETWEEN ? AND ?',
    )
      .bind(s, e)
      .first();
    const ev = await DB.prepare(
      "SELECT SUM(a) n FROM ph_dim WHERE dim = 'event' AND date BETWEEN ? AND ?",
    )
      .bind(s, e)
      .first();
    const c = g?.c || 0,
      i = g?.i || 0;
    return {
      clicks: c,
      impressions: i,
      ctr: i ? c / i : null,
      position: i ? g.pw / i : null,
      pageviews: p?.pv || 0,
      visitors: p?.v || 0,
      sessions: p?.s || 0,
      avgSession: p?.s ? p.ss / p.s : null,
      bounceRate: p?.s ? p.b / p.s : null,
      events: ev?.n || 0,
    };
  };

  const [cur, prev, gscDaily, phDaily] = await Promise.all([
    kpi(start, end),
    kpi(pstart, pend),
    all(
      'SELECT date, clicks, impressions, pos_weighted FROM gsc_daily WHERE date BETWEEN ? AND ? ORDER BY date',
      start,
      end,
    ),
    all(
      'SELECT date, pageviews, visitors, sessions FROM ph_daily WHERE date BETWEEN ? AND ? ORDER BY date',
      start,
      end,
    ),
  ]);

  const gdim = (dim, limit) =>
    all(
      `SELECT key, SUM(clicks) clicks, SUM(impressions) impressions, SUM(pos_weighted) pw FROM gsc_dim
       WHERE dim = ? AND date BETWEEN ? AND ? GROUP BY key ORDER BY impressions DESC LIMIT ?`,
      dim,
      start,
      end,
      limit,
    );
  const pdim = (dim, limit) =>
    all(
      `SELECT key, SUM(a) a, SUM(b) b FROM ph_dim WHERE dim = ? AND date BETWEEN ? AND ? GROUP BY key ORDER BY a DESC LIMIT ?`,
      dim,
      start,
      end,
      limit,
    );
  const prevQueries = all(
    `SELECT key, SUM(impressions) impressions, SUM(pos_weighted) pw FROM gsc_dim
     WHERE dim = 'query' AND date BETWEEN ? AND ? GROUP BY key`,
    pstart,
    pend,
  );

  const [
    gPages,
    gQueries,
    gCountries,
    gDevices,
    pPages,
    channels,
    refs,
    pCountries,
    pDevices,
    events,
    pq,
  ] = await Promise.all([
    gdim('page', 2000),
    gdim('query', 1000),
    gdim('country', 30),
    gdim('device', 5),
    pdim('page', 2000),
    pdim('channel', 20),
    pdim('referrer', 30),
    pdim('country', 30),
    pdim('device', 5),
    pdim('event', 30),
    prevQueries,
  ]);

  // Merge pages by normalized path; flag paths Google reports under more than one address.
  const pages = new Map();
  const get = (p) => {
    if (!pages.has(p))
      pages.set(p, {
        path: p,
        clicks: 0,
        impressions: 0,
        pw: 0,
        urls: new Set(),
        views: 0,
        visitors: 0,
      });
    return pages.get(p);
  };
  for (const r of gPages) {
    const e = get(normPath(r.key));
    e.clicks += r.clicks;
    e.impressions += r.impressions;
    e.pw += r.pw;
    e.urls.add(r.key);
  }
  for (const r of pPages) {
    const e = get(normPath(r.key));
    e.views += r.a;
    e.visitors += r.b;
  }
  const pageList = [...pages.values()].map((e) => ({
    path: e.path,
    category: e.path.split('/')[1] || 'home',
    clicks: e.clicks,
    impressions: e.impressions,
    ctr: e.impressions ? e.clicks / e.impressions : null,
    position: e.impressions ? e.pw / e.impressions : null,
    views: e.views,
    visitors: e.visitors,
    urls: [...e.urls],
  }));

  const prevQ = new Map(pq.map((r) => [r.key, r.impressions ? r.pw / r.impressions : null]));
  const queries = gQueries.map((r) => ({
    query: r.key,
    clicks: r.clicks,
    impressions: r.impressions,
    ctr: r.impressions ? r.clicks / r.impressions : 0,
    position: r.impressions ? r.pw / r.impressions : null,
    prevPosition: prevQ.get(r.key) ?? null,
  }));

  const categories = {};
  for (const p of pageList) {
    if (p.path.split('/').length < 3 || p.category === 'tags') continue;
    const c = (categories[p.category] ||= {
      category: p.category,
      views: 0,
      clicks: 0,
      impressions: 0,
      articles: 0,
    });
    c.views += p.views;
    c.clicks += p.clicks;
    c.impressions += p.impressions;
    c.articles += 1;
  }

  return {
    range: { start, end, pstart, pend, days: span },
    kpis: { current: cur, previous: prev },
    daily: mergeDaily(start, end, gscDaily, phDaily),
    pages: pageList.sort((a, b) => b.impressions + b.views - (a.impressions + a.views)),
    queries,
    striking: pageList
      .filter(
        (p) =>
          p.position >= 4 &&
          p.position <= 20 &&
          p.impressions >= 10 &&
          p.path.split('/').length > 2,
      )
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 12),
    duplicates: pageList.filter((p) => p.urls.length > 1),
    categories: Object.values(categories).sort(
      (a, b) => b.views + b.impressions - (a.views + a.impressions),
    ),
    gscCountries: gCountries.map((r) => ({
      key: r.key,
      clicks: r.clicks,
      impressions: r.impressions,
    })),
    gscDevices: gDevices.map((r) => ({ key: r.key, clicks: r.clicks, impressions: r.impressions })),
    channels: channels.map((r) => ({ key: r.key, sessions: r.a })),
    referrers: refs.map((r) => ({ key: r.key, sessions: r.a })),
    phCountries: pCountries.map((r) => ({ key: r.key, visitors: r.a })),
    phDevices: pDevices.map((r) => ({ key: r.key, visitors: r.a })),
    events: events.map((r) => ({ key: r.key, count: r.a })),
    status: await status(env),
  };
}

function mergeDaily(start, end, g, p) {
  const gm = new Map(g.map((r) => [r.date, r]));
  const pm = new Map(p.map((r) => [r.date, r]));
  const out = [];
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const a = gm.get(d),
      b = pm.get(d);
    out.push({
      date: d,
      clicks: a?.clicks ?? null,
      impressions: a?.impressions ?? null,
      position: a && a.impressions ? a.pos_weighted / a.impressions : null,
      pageviews: b?.pageviews ?? null,
      visitors: b?.visitors ?? null,
      sessions: b?.sessions ?? null,
    });
  }
  return out;
}

async function status(env) {
  const last = async (src) =>
    env.STATS.prepare(
      'SELECT at, status, rows, message FROM sync_log WHERE source = ? ORDER BY id DESC LIMIT 1',
    )
      .bind(src)
      .first();
  const range = async (t) =>
    env.STATS.prepare(`SELECT MIN(date) first, MAX(date) last FROM ${t}`).first();
  const auth = env.GSC_SERVICE_ACCOUNT ? null : await googleAuth(env);
  return {
    gsc: {
      configured: !!env.GSC_SERVICE_ACCOUNT || !!(auth && oauthReady(env)),
      method: env.GSC_SERVICE_ACCOUNT ? 'service_account' : auth ? 'google' : null,
      oauthReady: oauthReady(env),
      email: auth?.email || null,
      site: auth?.site || null,
      last: await last('gsc'),
      data: await range('gsc_daily'),
    },
    posthog: {
      configured: !!(env.POSTHOG_API_KEY && env.POSTHOG_PROJECT_ID),
      last: await last('posthog'),
      data: await range('ph_daily'),
    },
  };
}

let liveCache = { at: 0, data: null };
async function liveVisitors(env) {
  if (!env.POSTHOG_API_KEY || !env.POSTHOG_PROJECT_ID) return { configured: false };
  if (liveCache.data && Date.now() - liveCache.at < 60000) return liveCache.data;
  const [now, pages] = await Promise.all([
    hogql(
      env,
      "SELECT uniq(distinct_id) FROM events WHERE event = '$pageview' AND timestamp > now() - INTERVAL 30 MINUTE",
    ),
    hogql(
      env,
      "SELECT properties.$pathname, uniq(distinct_id) v FROM events WHERE event = '$pageview' AND timestamp > now() - INTERVAL 30 MINUTE GROUP BY 1 ORDER BY v DESC LIMIT 5",
    ),
  ]);
  liveCache = {
    at: Date.now(),
    data: {
      configured: true,
      visitors: now[0]?.[0] || 0,
      pages: pages.map((r) => ({ path: r[0], visitors: r[1] })),
    },
  };
  return liveCache.data;
}
