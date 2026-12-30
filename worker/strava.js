// Sending a saved ski day to Strava (#1056, docs/STRAVA_AND_HEALTH.md). The phone hands over one day after a tap; this file
// passes it on to Strava with the skier's own key and keeps nothing of the day. Off until an owner adds the secrets
// STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET: then the app shows no Strava button and these addresses answer 404.
// The only permission asked for is "activity:write": it can add activities, and cannot read the skier's own.
import { sha256 } from './accounts.js';

const SITE = 'https://www.strava.com';
/** Strava has announced https://api-v3.strava.com as the new address from 4 January 2027, with no end date for this one. */
const API = `${SITE}/api/v3`;
export const SCOPE = 'activity:write';
export const MAX_GPX = 20e6;   // Strava takes files up to 25 MB
/** A key not used for this long is deleted: Strava does not tell us when someone ends the connection on its side, and its
 *  API policy (7.4) wants the key gone within 30 days of that. */
export const UNUSED_MS = 29 * 86400e3;
const DAY_RE = /^s\d{10,16}$/, STATE_RE = /^(w|app)\.([0-9a-f]{64})$/, CODE_RE = /^[\w-]{1,200}$/;
const SPORTS = { ski: 'AlpineSki', board: 'Snowboard' };

export const stravaReady = (env) => !!(env.STRAVA_CLIENT_ID && env.STRAVA_CLIENT_SECRET);
const ask = (url, init = {}) => fetch(url, { ...init, headers: { 'user-agent': 'weski-build', ...init.headers }, signal: AbortSignal.timeout(25000) });

export function authorizeUrl(env, origin, state) {
  const u = new URL(`${SITE}/oauth/${state.startsWith('app.') ? 'mobile/' : ''}authorize`);
  for (const [k, v] of Object.entries({ client_id: env.STRAVA_CLIENT_ID, redirect_uri: `${origin}/api/strava/return`, response_type: 'code', approval_prompt: 'auto', scope: SCOPE, state })) u.searchParams.set(k, v);
  return u.toString();
}

/** Strava's token address: {status, keys: {access, refresh, expires}, scope}. The skier's name in the answer is not kept. */
async function tokens(env, form) {
  try {
    const res = await ask(`${SITE}/oauth/token`, { method: 'POST', body: new URLSearchParams({ client_id: env.STRAVA_CLIENT_ID, client_secret: env.STRAVA_CLIENT_SECRET, ...form }) });
    if (!res.ok) return { status: res.status };
    const b = await res.json();
    if (typeof b?.access_token !== 'string' || typeof b.refresh_token !== 'string') return { status: 502 };
    return { status: 200, keys: { access: b.access_token, refresh: b.refresh_token, expires: Number(b.expires_at) * 1000 || 0 }, scope: b.scope };
  } catch { return { status: 0 }; }
}

/** Tell Strava to end the connection. A failure never stops our own deletion. */
export async function stravaRevoke(env, refresh) {
  if (!stravaReady(env) || !refresh) return false;
  try {
    const res = await ask(`${SITE}/oauth/revoke`, { method: 'POST', headers: { authorization: `Basic ${btoa(`${env.STRAVA_CLIENT_ID}:${env.STRAVA_CLIENT_SECRET}`)}` }, body: new URLSearchParams({ token: refresh, token_type_hint: 'refresh_token' }) });
    return res.ok;
  } catch { return false; }
}

/** The signed-in account's working key {access, refresh}, renewed when it is about to run out; {error} without one. */
async function workingKey(env, store, session) {
  const k = await store.stravaKeys(session);
  if (!k) return { error: 'link' };
  if (k.expires > Date.now() + 5 * 60e3) return k;
  const r = await tokens(env, { grant_type: 'refresh_token', refresh_token: k.refresh });
  if (r.keys) { await store.stravaRenew(k.refresh, r.keys); return r.keys; }
  if (r.status !== 400 && r.status !== 401) return { error: 'busy' };
  // refused: ended on Strava's side, unless another request has just renewed it (then the store holds a newer key)
  await store.stravaForget(k.refresh);
  return (await store.stravaKeys(session)) || { error: 'link' };
}

/** What Strava says about an upload: {state: 'done' | 'twice' | 'wait' | 'failed', activity}. Its texts are never passed on. */
export function uploadState(b) {
  const id = String(b?.activity_id ?? ''), activity = /^\d{1,20}$/.test(id) ? id : null;
  if (activity) return { state: 'done', activity };
  if (!b?.error) return { state: 'wait' };
  if (/duplicate/i.test(b.error)) return { state: 'twice', activity: /activit(?:y |ies\/)(\d{1,20})/.exec(b.error)?.[1] || null };
  return { state: 'failed' };
}

/** The addresses under /api/strava/. o: {store: the accounts store, session, json, readJson}. */
export async function stravaResponse(request, env, url, { store, session, json, readJson }) {
  const what = url.pathname.slice('/api/strava/'.length), post = request.method === 'POST';
  const no = (error, status) => json({ error }, status);
  // ending the connection works also when the secrets are gone
  if (what === 'disconnect' && post) {
    const gone = await store.stravaRemove(session);
    if (!gone) return no('signed_out', 401);
    if (gone.refresh) await stravaRevoke(env, gone.refresh);
    return json({ ok: true });
  }
  if (!stravaReady(env)) return no('off', 404);

  if (what === 'connect' && post) {
    const state = await store.stravaStart(session);
    if (!state) return no('signed_out', 401);
    if (state === 'limited') return no('busy', 429);
    return json({ url: authorizeUrl(env, url.origin, `${(await readJson(request, 200))?.app === true ? 'app' : 'w'}.${state}`) });
  }
  // Strava sends the browser back here. Nothing is accepted yet: the app finishes with its own sign-in (below), so a
  // return opened by anyone but the person who started it connects nothing.
  if (what === 'return' && request.method === 'GET') {
    const st = STATE_RE.exec(url.searchParams.get('state') || ''), code = url.searchParams.get('code') || '';
    const q = st && CODE_RE.test(code) && !url.searchParams.get('error') ? `strava=${code}&st=${st[2]}` : 'strava=no';
    return new Response(null, { status: 302, headers: { location: st?.[1] === 'app' ? `skiwithme://signin?${q}` : `${url.origin}/?${q}`, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
  }
  if (what === 'finish' && post) {
    const b = await readJson(request, 1000);
    // the state is single use, ten minutes old at most, and must have been given to this same account
    if (!CODE_RE.test(b?.code || '') || !(await store.stravaMine(session, String(b?.state || '')))) return no('expired', 403);
    const r = await tokens(env, { grant_type: 'authorization_code', code: b.code });
    if (!r.keys) { console.error('strava connect refused', r.status); return no('failed', 502); }
    if (r.scope != null && !String(r.scope).split(/[\s,]+/).includes(SCOPE)) { await stravaRevoke(env, r.keys.refresh); return no('scope', 409); }
    if (!(await store.stravaSave(session, r.keys))) { await stravaRevoke(env, r.keys.refresh); return no('signed_out', 401); }
    return json({ ok: true });
  }
  if (what === 'send' && post) {
    if (!(await store.stravaKeys(session))) return no('link', 409);   // before the large body is read
    const b = await readJson(request, MAX_GPX + 1000);
    if (!b) return no('big', 413);
    const sport = Object.hasOwn(SPORTS, b.sport) && SPORTS[b.sport];
    if (!DAY_RE.test(b.day || '') || !sport || typeof b.gpx !== 'string' || !b.gpx.startsWith('<?xml') || !b.gpx.includes('<trkpt ')) return no('bad', 400);
    const key = await workingKey(env, store, session);
    if (key.error) return no(key.error, key.error === 'link' ? 409 : 503);
    const day = (await sha256(b.day)).slice(0, 16), claim = await store.stravaClaim(session, day);
    if (claim !== 'ok') return no(claim, 429);   // 'twice': this day is being sent this minute; 'busy': too many days
    const form = new FormData();
    form.set('data_type', 'gpx'); form.set('sport_type', sport); form.set('external_id', `skiwithme-${b.day}`);
    if (typeof b.name === 'string' && b.name.trim()) form.set('name', b.name.trim().slice(0, 100));
    form.set('file', new Blob([b.gpx], { type: 'application/gpx+xml' }), `skiwithme-${b.day}.gpx`);
    let res, body;
    try {
      res = await ask(`${API}/uploads`, { method: 'POST', headers: { authorization: `Bearer ${key.access}` }, body: form });
      body = await res.json().catch(() => null);
    } catch { return no('unsure', 504); }   // it may have arrived: the claim stays, and Strava itself refuses a second copy
    const s = uploadState(body);
    if (res.ok || s.state === 'twice') return json({ ...s, id: /^\d{1,20}$/.test(body?.id_str || '') ? body.id_str : null });
    await store.stravaRelease(session, day);
    if (res.status === 401) { await store.stravaForget(key.refresh); return no('link', 409); }
    console.error('strava upload refused', res.status);
    return no(res.status === 429 ? 'busy' : 'failed', res.status === 429 ? 503 : 502);
  }
  const id = request.method === 'GET' && /^upload\/(\d{1,20})$/.exec(what)?.[1];
  if (id) {
    const key = await workingKey(env, store, session);
    if (key.error) return no(key.error, key.error === 'link' ? 409 : 503);
    try {
      const res = await ask(`${API}/uploads/${id}`, { headers: { authorization: `Bearer ${key.access}` } });
      return res.ok ? json(uploadState(await res.json())) : no('busy', 503);
    } catch { return no('busy', 503); }
  }
  return no('not_found', 404);
}
