// Sign in with Apple and Google (#625): checking their signed ID tokens, and Apple's token exchange and revocation.
//
// An ID token is a JWT (header.payload.signature) signed by Apple or Google with RS256. It counts only when:
//   - the signature verifies with one of the provider's published keys (its JWKS, matched by `kid`),
//   - `iss` is the provider, `aud` is one of our client ids (the website's, the iPhone app's),
//   - it has not expired (`exp`, one minute of clock difference allowed) and was not issued in the future,
//   - its `nonce` is one this server handed out and has not been used (checked by the caller, the Accounts store),
//   - its email, when there is one, is marked verified by the provider.
// Works in the Worker with WebCrypto only. The client ids are not secret (wrangler vars); Apple's Sign in with Apple
// key (APPLE_SIGNIN_KEY, a secret) is only needed to exchange Apple's one-time code for a token that can later be
// revoked, as Apple asks when an account is deleted (App Review 5.1.1(v)). Without it sign-in still works.
import { BUNDLE_ID } from './apple.js';

export const PROVIDERS = {
  apple: { iss: ['https://appleid.apple.com'], jwks: 'https://appleid.apple.com/auth/keys', authorize: 'https://appleid.apple.com/auth/authorize' },
  google: { iss: ['https://accounts.google.com', 'accounts.google.com'], jwks: 'https://www.googleapis.com/oauth2/v3/certs', authorize: 'https://accounts.google.com/o/oauth2/v2/auth' },
};
const SKEW_S = 60;
const KEYS_TTL_MS = 3600e3;
/** Apple's "Hide my email" addresses: a relay that forwards to the person's real inbox. */
export const RELAY_RE = /@privaterelay\.appleid\.com$/i;

const enc = new TextEncoder();
function b64url(s) {
  const t = String(s).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(t + '='.repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
const toB64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const jsonPart = (s) => JSON.parse(new TextDecoder().decode(b64url(s)));

/** The client ids each provider's tokens may be made for (their `aud`). Apple: the Services ID (website, Android) and
 *  the iPhone app's bundle id. Google: the web client id (website, Android) and the iPhone client id. */
export function audiences(env, provider) {
  if (provider === 'apple') return env.APPLE_SERVICES_ID ? [env.APPLE_SERVICES_ID, BUNDLE_ID] : [];
  if (provider === 'google') return [env.GOOGLE_WEB_CLIENT_ID, env.GOOGLE_IOS_CLIENT_ID].filter(Boolean);
  return [];
}
/** Whether the website's flow for a provider is set up (its client id is in the settings). The phone apps need the
 *  same ids, so the buttons show only for providers that are ready (`/api/config`). */
export const providerReady = (env, provider) => provider === 'apple' ? !!env.APPLE_SERVICES_ID : provider === 'google' ? !!env.GOOGLE_WEB_CLIENT_ID : false;

// the providers' keys, kept for an hour per Worker copy; asked again once when a token names a key we do not have
const keyCache = new Map();
async function providerKeys(provider, fetcher, fresh = false) {
  const hit = keyCache.get(provider);
  if (hit && !fresh && Date.now() - hit.at < KEYS_TTL_MS) return hit.keys;
  const res = await fetcher(PROVIDERS[provider].jwks, { headers: { 'user-agent': 'weski-build' } });
  if (!res.ok) throw new Error(`${provider} keys: ${res.status}`);
  const keys = (await res.json())?.keys || [];
  keyCache.set(provider, { at: Date.now(), keys });
  return keys;
}
export const clearKeyCache = () => keyCache.clear();

/**
 * Check one ID token. Returns {sub, email, verified, relay, nonce, aud} or {error: reason}. `fetcher` is fetch (a stand-in in
 * the tests). The nonce is returned for the caller to match against the ones it handed out.
 */
export async function verifyIdToken(token, provider, env, { fetcher = fetch, now = Date.now() } = {}) {
  const p = PROVIDERS[provider];
  if (!p) return { error: 'provider' };
  const aud = audiences(env, provider);
  if (!aud.length) return { error: 'not_set_up' };
  const parts = String(token || '').split('.');
  if (parts.length !== 3 || token.length > 8000) return { error: 'malformed' };
  let header, payload;
  try { header = jsonPart(parts[0]); payload = jsonPart(parts[1]); } catch { return { error: 'malformed' }; }
  if (header.alg !== 'RS256' || !header.kid) return { error: 'alg' };
  let keys;
  try {
    keys = await providerKeys(provider, fetcher);
    if (!keys.some((k) => k.kid === header.kid)) keys = await providerKeys(provider, fetcher, true);
  } catch { return { error: 'keys_unreachable' }; }
  const jwk = keys.find((k) => k.kid === header.kid && k.kty === 'RSA');
  if (!jwk) return { error: 'unknown_key' };
  let ok;
  try {
    const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(parts[2]), enc.encode(`${parts[0]}.${parts[1]}`));
  } catch { ok = false; }
  if (!ok) return { error: 'signature' };
  if (!p.iss.includes(payload.iss)) return { error: 'issuer' };
  const tokenAud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  const hit = tokenAud.find((a) => aud.includes(a));
  if (!hit) return { error: 'audience' };
  const t = now / 1000;
  if (!(Number(payload.exp) > t - SKEW_S)) return { error: 'expired' };
  if (Number(payload.iat) > t + SKEW_S * 5) return { error: 'future' };
  if (!payload.sub || typeof payload.sub !== 'string' || payload.sub.length > 255) return { error: 'subject' };
  if (!payload.nonce) return { error: 'nonce' };
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const verified = payload.email_verified === true || payload.email_verified === 'true';
  if (email && !verified) return { error: 'email_unverified' };
  const relay = !!email && (RELAY_RE.test(email) || payload.is_private_email === true || payload.is_private_email === 'true');
  return { sub: payload.sub, email: email || null, verified, relay, nonce: String(payload.nonce), aud: hit };
}

/** Is Apple's token exchange set up (team id, key id and the private key)? */
export const appleKeyReady = (env) => !!(env.APPLE_TEAM_ID && env.APPLE_KEY_ID && env.APPLE_SIGNIN_KEY);

/** A token signed with one of our Apple keys (ES256). p8: the text of the .p8 file; also for notifications (worker/apppush.js). */
export async function appleJwt(p8, kid, claims) {
  const pem = String(p8 || '').replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', b64url(pem), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const head = toB64url(enc.encode(JSON.stringify({ alg: 'ES256', kid })));
  const body = toB64url(enc.encode(JSON.stringify(claims)));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(`${head}.${body}`));
  return `${head}.${body}.${toB64url(sig)}`;
}

/** The short-lived signed "client secret" Apple asks for in its token and revoke calls (our Sign in with Apple key). */
export function appleClientSecret(env, clientId, now = Date.now()) {
  const iat = Math.floor(now / 1000);
  return appleJwt(env.APPLE_SIGNIN_KEY, env.APPLE_KEY_ID, { iss: env.APPLE_TEAM_ID, iat, exp: iat + 300, aud: 'https://appleid.apple.com', sub: clientId });
}

/** Exchange Apple's one-time authorization code for a refresh token (kept only to revoke it later). Returns the token
 *  or null (no key set up, or Apple refused). `clientId` is the token's audience; `redirectUri` the website flow's. */
export async function appleExchange(env, code, clientId, redirectUri, fetcher = fetch) {
  if (!appleKeyReady(env) || !code || String(code).length > 1000) return null;
  try {
    const form = new URLSearchParams({ client_id: clientId, client_secret: await appleClientSecret(env, clientId), code: String(code), grant_type: 'authorization_code' });
    if (redirectUri) form.set('redirect_uri', redirectUri);
    const res = await fetcher('https://appleid.apple.com/auth/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'weski-build' }, body: form });
    if (!res.ok) return null;
    const out = await res.json();
    return typeof out?.refresh_token === 'string' ? out.refresh_token : null;
  } catch { return null; }
}

/** Tell Apple to end the app's access for this person (account deleted, or Apple removed as a way to sign in).
 *  Returns true when Apple accepted it; a failure never stops the deletion. */
export async function appleRevoke(env, refreshToken, clientId, fetcher = fetch) {
  if (!appleKeyReady(env) || !refreshToken) return false;
  try {
    const form = new URLSearchParams({ client_id: clientId, client_secret: await appleClientSecret(env, clientId), token: refreshToken, token_type_hint: 'refresh_token' });
    const res = await fetcher('https://appleid.apple.com/auth/revoke', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'weski-build' }, body: form });
    return res.ok;
  } catch { return false; }
}

/** The address of the provider's sign-in page for the website flow (Apple and Google both post the ID token back to
 *  `redirectUri` as a form, so no script of theirs runs on our pages). */
export function authorizeUrl(env, provider, { redirectUri, state, nonce }) {
  const u = new URL(PROVIDERS[provider].authorize);
  const q = provider === 'apple'
    ? { client_id: env.APPLE_SERVICES_ID, redirect_uri: redirectUri, response_type: 'code id_token', response_mode: 'form_post', scope: 'email', state, nonce }
    : { client_id: env.GOOGLE_WEB_CLIENT_ID, redirect_uri: redirectUri, response_type: 'id_token', response_mode: 'form_post', scope: 'openid email', state, nonce, prompt: 'select_account' };
  for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v);
  return u.toString();
}
