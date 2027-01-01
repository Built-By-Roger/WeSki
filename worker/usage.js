// The Worker's own rough daily count of what it serves and fetches, for the usage alerts (docs/USAGE_ALERTS.md).
// Counts are kept in memory and written to the Accounts Durable Object at most once a minute per Worker copy, so the
// count itself adds very few Durable Object requests. A write that fails is put back and sent with the next one. A copy
// that is shut down loses its last minute: the count is a
// guide next to Cloudflare's own analytics, not a bill.
import { sendMail } from './digest.js';
import { sameSecret } from './calibration.js';

export const FLUSH_MS = 60e3;
export const FLUSH_N = 500;
const ADMIN_HEADER = 'x-admin-key';
const counts = new Map();
let pending = 0, linkKeys = 0, last = Date.now();

export function count(key, n = 1) {
  if (!key) return;
  counts.set(key, (counts.get(key) || 0) + n);
  pending += n;
}

/** Different marketing sources (worker/links.js) waiting in memory at most; taps for more count as `get:other`. */
export const MAX_LINK_KEYS = 40;

/** One tap on a marketing link: the counter `get:<source>`. */
export function countLink(source, n = 1) {
  const key = `get:${source}`;
  if (key === 'get:other') return count('get:other', n);
  if (!counts.has(key)) {
    if (linkKeys >= MAX_LINK_KEYS) return count('get:other', n);
    linkKeys++;
  }
  count(key, n);
}

/** Which counter an incoming request belongs to (null: not counted). */
export function routeKey(path, method) {
  if (/^\/data\/[a-z0-9-]+\/graph\.json$/.test(path)) return 'req:graph';
  if (path.startsWith('/data/')) return 'req:map';
  if (path.startsWith('/api/admin/') || path.startsWith('/get/')) return null;
  if (path.startsWith('/mountains/') || path === '/sitemap.xml') return 'req:page';
  if (path === '/api/weather' || path.startsWith('/api/snowmap/')) return 'req:weather';
  if (path.startsWith('/api/resort-status/') || path.startsWith('/api/lift-status/')) return 'req:status';
  if (path === '/api/groups' && method === 'POST') return 'req:group-create';
  if (/^\/api\/groups\/[A-Za-z0-9]{6}\/ws$/.test(path)) return 'req:group-ws';
  if (path.startsWith('/api/')) return 'req:api';
  return null;
}

/** Write the counts to the Accounts Durable Object when a minute has passed or many are waiting. */
export function flush(env, ctx, { now = Date.now(), force = false } = {}) {
  if (!pending || !env?.ACCOUNTS) return null;
  if (!force && now - last < FLUSH_MS && pending < FLUSH_N) return null;
  const batch = Object.fromEntries(counts);
  counts.clear();
  pending = 0;
  linkKeys = 0;
  last = now;
  const day = new Date(now).toISOString().slice(0, 10);
  // a save that worked but whose reply was lost is put back and counted twice: an over-count beats a lost count
  const p = env.ACCOUNTS.get(env.ACCOUNTS.idFromName('main')).addUsage(day, batch).catch(() => {
    for (const [key, n] of Object.entries(batch)) {
      if (key.startsWith('get:')) countLink(key.slice(4), n);
      else count(key, n);
    }
  });
  ctx?.waitUntil?.(p);
  return batch;
}

const scrub = (v) => (typeof v === 'string' ? v.replace(/\S+@\S+/g, '[address]').slice(0, 200) : v);

export function reportError(env, ctx, kind, reason, detail = {}, { key = `err:${kind}`, force = true } = {}) {
  const safe = Object.fromEntries(Object.entries(detail || {}).map(([k, v]) => [k, scrub(v)]));
  console.error(`${kind} failed`, JSON.stringify({ reason, ...safe }));
  count(key);
  if (force) flush(env, ctx, { force: true });
}

const respond = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/** 404 while the owner has not set USAGE_SECRET (so the endpoints look absent), 401 for a wrong key, else null. */
async function guard(request, env) {
  if (!env.USAGE_SECRET) return respond({ error: 'Not found' }, 404);
  if (!(await sameSecret(request.headers.get(ADMIN_HEADER) || '', env.USAGE_SECRET))) return respond({ error: 'Not allowed' }, 401);
  return null;
}

/** GET /api/admin/usage?days=N: {days: {date: {counter: n}}} for the last N days (at most 60). */
export async function usageResponse(request, url, env) {
  const no = await guard(request, env);
  if (no) return no;
  const days = Math.min(60, Math.max(1, Number(url.searchParams.get('days')) || 35));
  const since = new Date(Date.now() - days * 86400e3).toISOString().slice(0, 10);
  return respond({ days: await env.ACCOUNTS.get(env.ACCOUNTS.idFromName('main')).usage(since) });
}

/**
 * POST /api/admin/usage/mail {subject, text}: emails the usage alert to the owner through the sign-in Resend account
 * (the same sender as the daily map-report email). Answers 404 until sign-in mail is set up (RESEND_API_KEY, MAIL_FROM).
 */
export async function mailResponse(request, env, fetchFn = fetch) {
  const no = await guard(request, env);
  if (no) return no;
  const to = env.USAGE_MAIL_TO || env.REPORT_DIGEST_TO;
  if (!env.RESEND_API_KEY || !env.MAIL_FROM || !to) return respond({ error: 'Email is not set up' }, 404);
  let b;
  try { b = JSON.parse(await request.text()); } catch { return respond({ error: 'Bad body' }, 400); }
  if (!b?.subject || !b?.text) return respond({ error: 'subject and text are needed' }, 400);
  try {
    await sendMail(env, { to, from: env.MAIL_FROM, key: env.RESEND_API_KEY }, { subject: String(b.subject).slice(0, 200), text: String(b.text).slice(0, 50000) }, Date.now(), fetchFn);
  } catch (e) {
    return respond({ error: `Not sent: ${e.message}` }, 502);
  }
  return respond({ ok: true });
}
