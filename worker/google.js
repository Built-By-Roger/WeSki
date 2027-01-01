// Google Play purchases (the Android app): asking Google about a purchase and turning the answer into a pass record.
//
// Unlike Apple, Google signs nothing the phone can hand us that proves a purchase by itself: the phone sends the
// purchase token, and this server asks the Google Play Developer API what that token is worth. The answer is the
// only thing trusted. The API needs a Google service account (the Cloudflare secret GOOGLE_PLAY_KEY: the account's
// JSON key file as text) that the owner has given "View financial data" and "Manage orders and subscriptions" in the
// Play Console.
//
// After a purchase is on the account, this server tells Google it was delivered: a Day or Week Pass is "consumed"
// (so the next one can be bought), a Season or Crew Pass is "acknowledged". Google refunds a purchase nobody
// confirmed within three days, so a purchase we could not record is never kept.
//
// Renewals: Google is asked again each day for every Play subscription near its end (refreshGoogle in
// worker/index.js, on the daily timer), and whenever the app sends its purchases (opening the pass screen's Restore).
// Google's push messages (Pub/Sub) are not used: they need a Google Cloud topic the owner would have to set up.
import { PLANS, ONE_OFF, sha256 } from './accounts.js';
import { SANDBOX_PASS_MS } from './apple.js';

export const PACKAGE = 'app.builtbyroger.skiwithme';
/** Product ids in the Play Console. Day and Week are one-time products; Season and Crew are subscriptions. */
export const GOOGLE_PRODUCT = { day: 'day_pass', week: 'week_pass', season: 'season_pass', crew: 'crew_season_pass' };
const API = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}`;
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
export const CONFIRM_WINDOW_MS = 3 * 864e5;
const GRACE_MS = 6 * 3600e3; // as for Apple: the daily check can come a little after the period ends

export const planOfGoogle = (productId) => Object.keys(GOOGLE_PRODUCT).find((k) => GOOGLE_PRODUCT[k] === productId) || null;
/** A purchase token as the phone sends it: Google's are long strings of these characters. */
export const validToken = (t) => typeof t === 'string' && /^[A-Za-z0-9._-]{20,1000}$/.test(t);

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = new TextEncoder();

/** The signed request Google exchanges for an access token (RS256 JWT, valid 10 minutes). key: the parsed JSON key. */
export async function serviceJwt(key, nowMs = Date.now(), scope = SCOPE) {
  const pem = String(key.private_key || '').replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const k = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const iat = Math.floor(nowMs / 1000);
  const head = b64url(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const body = b64url(enc.encode(JSON.stringify({ iss: key.client_email, scope, aud: 'https://oauth2.googleapis.com/token', iat, exp: iat + 600 })));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, enc.encode(`${head}.${body}`));
  return `${head}.${body}.${b64url(sig)}`;
}

const cached = new Map(); // scope → {token, until}: an access token lasts an hour; kept for this Worker instance only
/** A service account's JSON key file, parsed; null when missing or not one. */
export function serviceKey(text) {
  try { const key = JSON.parse(text || ''); return key?.client_email && key?.private_key ? key : null; } catch { return null; }
}
/** An access token for the Play Developer API, or null when the key is missing or Google refuses it. */
export const accessToken = (env, fetcher = fetch, nowMs = Date.now()) => googleToken(env.GOOGLE_PLAY_KEY, SCOPE, fetcher, nowMs);
/** The same for any service account key and scope (notifications: worker/apppush.js). */
export async function googleToken(keyText, scope, fetcher = fetch, nowMs = Date.now()) {
  const had = cached.get(scope);
  if (had && had.until > nowMs + 60e3) return had.token;
  const key = serviceKey(keyText);
  if (!key) return null;
  const r = await fetcher('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${await serviceJwt(key, nowMs, scope)}` });
  if (!r.ok) return null;
  const j = await r.json();
  if (!j.access_token) return null;
  cached.set(scope, { token: j.access_token, until: nowMs + (Number(j.expires_in) || 3600) * 1000 });
  return j.access_token;
}
export const forgetToken = () => cached.clear();

async function call(env, fetcher, path, method = 'GET') {
  const token = await accessToken(env, fetcher);
  if (!token) return { status: 503 };
  const r = await fetcher(`${API}/${path}`, { method, headers: { authorization: `Bearer ${token}`, ...(method === 'POST' ? { 'content-type': 'application/json' } : {}) }, ...(method === 'POST' ? { body: '{}' } : {}) });
  let data = null;
  try { data = await r.json(); } catch { /* an empty answer (consume, acknowledge) */ }
  return { status: r.status, data };
}

/** A short stable name for a purchase token (tokens are long, and are the key to the purchase: not stored whole in ids). */
export const tokenId = async (token) => (await sha256(token)).slice(0, 32);

/**
 * What Google says about a one-time purchase (Day or Week Pass) as a pass record, or null when it is not a paid
 * purchase of that product for this app. Record: {id, plan, status, starts, ends, sub: null, account, sandbox?, done}
 * where account is the id the app passed when buying (our App Store token) and done says it was already consumed.
 */
export function productRecord(plan, token8, p, opts = {}) {
  if (!ONE_OFF.includes(plan) || !p || p.purchaseState !== 0) return null; // 0 purchased, 1 cancelled, 2 pending
  const starts = Number(p.purchaseTimeMillis) || Date.now();
  let ends = starts + PLANS[plan].days * 86400000;
  const sandbox = p.purchaseType === 0 && !opts.allowSandbox; // 0 = a licence tester's free test purchase
  if (sandbox) ends = Math.min(ends, starts + SANDBOX_PASS_MS);
  return { id: `google:${p.orderId || token8}`, plan, status: 'active', starts, ends, sub: null,
    account: p.obfuscatedExternalAccountId || null, done: p.consumptionState === 1, ...(sandbox ? { sandbox: true } : {}) };
}

/**
 * What Google says about a subscription (Season or Crew Pass) as a pass record, or null. One record for the
 * subscription's whole life (its purchase token), so each renewal moves its end. `sub` keeps the token itself: the
 * daily check needs it to ask Google again. replaces: the record id of the subscription this one took over (an
 * upgrade to Crew), which then ends.
 */
export async function subscriptionRecord(token, s, opts = {}) {
  const item = s?.lineItems?.[0];
  const plan = planOfGoogle(item?.productId);
  if (!plan || ONE_OFF.includes(plan)) return null;
  const id = `google:${await tokenId(token)}`;
  const starts = Date.parse(s.startTime) || Date.now();
  const expires = Date.parse(item.expiryTime) || 0;
  const account = s.externalAccountIdentifiers?.obfuscatedExternalAccountId || null;
  const state = String(s.subscriptionState || '').replace('SUBSCRIPTION_STATE_', '');
  const base = { id, plan, starts, sub: `gplay:${token}`, account, done: s.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED',
    replaces: s.linkedPurchaseToken ? `google:${await tokenId(s.linkedPurchaseToken)}` : null };
  // PENDING: not paid yet. ON_HOLD / PAUSED: no access until Google collects. EXPIRED: over (a refund ends it early).
  if (state === 'PENDING' || !expires) return null;
  if (state === 'ON_HOLD' || state === 'PAUSED') return { ...base, status: 'expired', ends: Math.min(expires, Date.now()), revoked: true };
  if (state === 'EXPIRED') return { ...base, status: 'expired', ends: Math.min(expires, Date.now()), revoked: true };
  // ACTIVE, IN_GRACE_PERIOD (Google is retrying the card: expiryTime already includes the grace), CANCELED (runs to its end)
  let ends = expires + GRACE_MS;
  const sandbox = !!s.testPurchase && !opts.allowSandbox;
  if (sandbox) ends = Math.min(ends, starts + SANDBOX_PASS_MS);
  return { ...base, status: ends > Date.now() ? 'active' : 'expired', ends, ...(sandbox ? { sandbox: true } : {}) };
}

/**
 * Ask Google about one purchase. plan: what the app says it bought (decides which question to ask; Google's answer
 * decides the rest). Returns {record} | {error: 'not_configured' | 'not_google' | 'google'}.
 */
export async function lookUp(env, plan, token, fetcher = fetch) {
  if (!PLANS[plan] || !validToken(token)) return { error: 'not_google' };
  const opts = { allowSandbox: env.APPLE_ALLOW_SANDBOX === 'on' };
  const sub = !ONE_OFF.includes(plan);
  const r = await call(env, fetcher, sub ? `purchases/subscriptionsv2/tokens/${token}` : `purchases/products/${GOOGLE_PRODUCT[plan]}/tokens/${token}`);
  if (r.status === 503) return { error: 'not_configured' };
  if (r.status === 400 || r.status === 404 || r.status === 410) return { error: 'not_google' };
  if (r.status !== 200 || !r.data) return { error: 'google' };
  const record = sub ? await subscriptionRecord(token, r.data, opts) : productRecord(plan, await tokenId(token), r.data, opts);
  return record ? { record } : { error: 'not_google' };
}

/** Tell Google the purchase was delivered (see the top of this file). A failure is retried by the daily job
 *  (retryGoogleConfirm in worker/index.js) until Google's three days are over. Returns true when Google accepted it,
 *  false when there was nothing to confirm, else Google's HTTP status (503: no access token). */
export async function confirm(env, record, token, fetcher = fetch) {
  if (!record || record.done || record.revoked) return false;
  const path = record.sub ? `purchases/subscriptions/${GOOGLE_PRODUCT[record.plan]}/tokens/${token}:acknowledge`
    : `purchases/products/${GOOGLE_PRODUCT[record.plan]}/tokens/${token}:consume`;
  const r = await call(env, fetcher, path, 'POST');
  return r.status === 200 || r.status === 204 || r.status;
}

/** A name for this state of a purchase, so the same answer from Google is applied once and a changed one again. */
export const eventId = (record) => `google-ev:${record.id}:${record.status}:${record.ends}`;
