// Web push without an outside account (docs/POWDER_ALERTS.md): a message encrypted for one browser (RFC 8291, aes128gcm) and signed
// with our own key (VAPID, RFC 8292), sent to that browser maker's push service.
const enc = new TextEncoder();
const toB64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64 = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const join = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
};
const P256 = { name: 'ECDH', namedCurve: 'P-256' };
const RECORD_SIZE = 4096;
const SEND_MS = 10e3;

/** The secret VAPID_KEYS, "public.private" in base64url (tools/push_key.mjs), as {pub, d}; null when missing or malformed. */
export function pushKeys(env) {
  const m = /^(B[\w-]{86})\.([\w-]{43})$/.exec(String(env?.VAPID_KEYS || '').trim());
  return m ? { pub: m[1], d: m[2] } : null;
}

/** The only places a message is ever sent to: the push services of Google, Mozilla, Apple and Microsoft. */
export function pushHost(endpoint) {
  try {
    const u = new URL(endpoint);
    if (u.protocol !== 'https:' || u.port || u.username || u.password) return null;
    const ok = u.hostname === 'fcm.googleapis.com' || /^([a-z0-9-]+\.)+(push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(u.hostname);
    return ok ? u.hostname : null;
  } catch { return null; }
}

/** What a browser's subscription may look like: {endpoint, p256dh, auth}, or null. */
export function cleanSub(sub) {
  const endpoint = sub?.endpoint, p256dh = sub?.keys?.p256dh, auth = sub?.keys?.auth;
  if (typeof endpoint !== 'string' || endpoint.length > 1000 || !pushHost(endpoint)) return null;
  if (!/^B[\w-]{86}$/.test(p256dh || '') || !/^[\w-]{22}$/.test(auth || '')) return null;
  return { endpoint, p256dh, auth };
}

/** Can a message be encrypted with this subscription's key? A key of the right shape may still not be one. */
export async function usableKey(sub) {
  try { await crypto.subtle.importKey('raw', fromB64(sub.p256dh), P256, false, []); return true; } catch { return false; }
}

async function hkdf(salt, secret, info, length) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}

/** The encrypted body. `pair` and `salt` are made fresh for every message; tests pass the standard's own. */
export async function encrypt(text, sub, pair = null, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const own = pair ?? await crypto.subtle.generateKey(P256, true, ['deriveBits']);
  const theirs = fromB64(sub.p256dh), mine = new Uint8Array(await crypto.subtle.exportKey('raw', own.publicKey));
  const theirKey = await crypto.subtle.importKey('raw', theirs, P256, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: theirKey }, own.privateKey, 256));
  const ikm = await hkdf(fromB64(sub.auth), shared, join(enc.encode('WebPush: info\0'), theirs, mine), 32);
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const iv = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, join(enc.encode(text), new Uint8Array([2]))));
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, RECORD_SIZE);
  return join(salt, size, new Uint8Array([mine.length]), mine, sealed);
}

/** The Authorization header for one push service: signed with our key, good for 12 hours. `site` says who is sending. */
export async function vapid(keys, origin, site, now = Date.now()) {
  const raw = fromB64(keys.pub);
  const jwk = { kty: 'EC', crv: 'P-256', x: toB64(raw.slice(1, 33)), y: toB64(raw.slice(33)), d: keys.d };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const part = (o) => toB64(enc.encode(JSON.stringify(o)));
  const body = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: site })}`;
  return `vapid t=${body}.${toB64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(body)))}, k=${keys.pub}`;
}

/** Send one message: 'sent'; 'gone' when the browser's address no longer exists or its key cannot be used; 'later' when it may work in a while;
 *  'refused' for anything else. Never throws. */
export async function sendPush(keys, sub, data, { site, ttlS, now = Date.now(), fetchFn = fetch }) {
  try {
    if (!pushHost(sub.endpoint) || !(await usableKey(sub))) return 'gone';
    const res = await fetchFn(sub.endpoint, {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(SEND_MS),
      headers: { authorization: await vapid(keys, new URL(sub.endpoint).origin, site, now), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: String(ttlS), 'user-agent': 'weski-build' },
      body: await encrypt(JSON.stringify(data), sub),
    });
    await res.body?.cancel?.();
    if (res.ok) return 'sent';
    if (res.status === 404 || res.status === 410) return 'gone';
    return res.status === 429 || res.status >= 500 ? 'later' : 'refused';
  } catch { return 'later'; }
}
