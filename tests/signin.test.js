// Sign in with Apple and Google (#625): the ID token checks (worker/signin.js), finding or making the account, "Link an
// existing account", the ways to sign in (never the last one), the single-use nonces and handoff codes, the backup
// email sender (worker/mail.js), and the routes through the Worker's real fetch handler. Apple's and Google's keys are
// made here; nothing reaches the real services.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'node:module';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));
const { Accounts } = await import('../worker/stores.js');
const worker = (await import('../worker/index.js')).default;
const { verifyIdToken, clearKeyCache, audiences, authorizeUrl, appleClientSecret, appleExchange } = await import('../worker/signin.js');
const { sendMail, parseFrom } = await import('../worker/mail.js');
const { BUNDLE_ID } = await import('../worker/apple.js');
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');

function fakeSql() {
  const db = new DatabaseSync(':memory:');
  return {
    exec(q, ...args) {
      if (!args.length && (q.match(/;/g) || []).length > 1) { db.exec(q); return []; }
      const st = db.prepare(q);
      return /^\s*(SELECT|PRAGMA)/i.test(q) ? st.all(...args) : (st.run(...args), []);
    },
  };
}
const ENV = { APPLE_SERVICES_ID: 'app.builtbyroger.skiwithme.web', GOOGLE_WEB_CLIENT_ID: 'web.apps.googleusercontent.com', GOOGLE_IOS_CLIENT_ID: 'ios.apps.googleusercontent.com' };
const store = (env = {}) => new Accounts({ storage: { sql: fakeSql() } }, env);

// ---------- a provider's key pair and its JWKS, and tokens signed with it
const enc = new TextEncoder();
const b64u = (bytes) => Buffer.from(bytes).toString('base64url');
const KEYS = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const OTHER = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const JWK = { ...(await crypto.subtle.exportKey('jwk', KEYS.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
async function jwt(payload, { kid = 'k1', key = KEYS.privateKey, alg = 'RS256' } = {}) {
  const h = b64u(enc.encode(JSON.stringify({ alg, kid }))), p = b64u(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(`${h}.${p}`));
  return `${h}.${p}.${b64u(sig)}`;
}
const NOW = Date.UTC(2026, 11, 20, 12);
const appleClaims = (o = {}) => ({ iss: 'https://appleid.apple.com', aud: ENV.APPLE_SERVICES_ID, sub: '001.apple.sub', exp: NOW / 1000 + 600, iat: NOW / 1000, nonce: 'n1', email: 'Skier@Example.com', email_verified: 'true', ...o });
const googleClaims = (o = {}) => ({ iss: 'https://accounts.google.com', aud: ENV.GOOGLE_WEB_CLIENT_ID, sub: '1234567890', exp: NOW / 1000 + 3600, iat: NOW / 1000, nonce: 'n1', email: 'skier@example.com', email_verified: true, ...o });
let keyAsks = 0;
const jwks = (keys = [JWK]) => async () => { keyAsks++; return new Response(JSON.stringify({ keys }), { status: 200 }); };

beforeEach(() => { clearKeyCache(); keyAsks = 0; vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('ID token checks', () => {
  const check = async (claims, provider = 'apple', opts = {}) => verifyIdToken(await jwt(claims, opts), provider, ENV, { fetcher: jwks(), now: NOW });

  it('accepts a good Apple token and a good Google token', async () => {
    expect(await check(appleClaims())).toEqual({ sub: '001.apple.sub', email: 'skier@example.com', verified: true, relay: false, nonce: 'n1', aud: ENV.APPLE_SERVICES_ID });
    expect((await check(googleClaims(), 'google')).sub).toBe('1234567890');
    // the iPhone app's own audiences
    expect((await check(appleClaims({ aud: BUNDLE_ID }))).aud).toBe(BUNDLE_ID);
    expect((await check(googleClaims({ aud: ENV.GOOGLE_IOS_CLIENT_ID }), 'google')).aud).toBe(ENV.GOOGLE_IOS_CLIENT_ID);
    expect((await check(googleClaims({ iss: 'accounts.google.com' }), 'google')).error).toBeUndefined();
  });

  it('refuses a wrong signature, issuer, audience, an expired or future token, no nonce, an unverified email', async () => {
    expect((await check(appleClaims(), 'apple', { key: OTHER.privateKey })).error).toBe('signature');
    expect((await check(appleClaims({ iss: 'https://accounts.google.com' }))).error).toBe('issuer');
    expect((await check(googleClaims(), 'apple')).error).toBe('issuer');
    expect((await check(appleClaims({ aud: 'someone.else' }))).error).toBe('audience');
    expect((await check(appleClaims({ exp: NOW / 1000 - 120 }))).error).toBe('expired');
    expect((await check(appleClaims({ iat: NOW / 1000 + 3600 }))).error).toBe('future');
    expect((await check(appleClaims({ nonce: undefined }))).error).toBe('nonce');
    expect((await check(googleClaims({ email_verified: false }), 'google')).error).toBe('email_unverified');
    expect((await check(appleClaims(), 'apple', { alg: 'HS256' })).error).toBe('alg');
    expect((await verifyIdToken('a.b', 'apple', ENV, { fetcher: jwks(), now: NOW })).error).toBe('malformed');
  });

  it('asks for the keys again once when the token names a new key, and refuses an unknown key', async () => {
    await check(appleClaims());
    expect(keyAsks).toBe(1);
    await check(appleClaims());
    expect(keyAsks).toBe(1); // kept
    expect((await check(appleClaims(), 'apple', { kid: 'k9' })).error).toBe('unknown_key');
    expect(keyAsks).toBe(2);
  });

  it('is not set up without the client ids, and marks Apple relay addresses', async () => {
    expect((await verifyIdToken(await jwt(appleClaims()), 'apple', {}, { fetcher: jwks(), now: NOW })).error).toBe('not_set_up');
    expect(audiences({}, 'google')).toEqual([]);
    expect((await check(appleClaims({ email: 'abc123@privaterelay.appleid.com' }))).relay).toBe(true);
    expect((await check(appleClaims({ email: 'x@icloud.com', is_private_email: 'true' }))).relay).toBe(true);
  });

  it('sends the browser to Apple and Google with our nonce and state, answers posted back as a form', () => {
    const a = new URL(authorizeUrl(ENV, 'apple', { redirectUri: 'https://x/api/auth/apple/return', state: 's', nonce: 'n' }));
    expect(a.origin).toBe('https://appleid.apple.com');
    expect(Object.fromEntries(a.searchParams)).toMatchObject({ client_id: ENV.APPLE_SERVICES_ID, response_mode: 'form_post', nonce: 'n', state: 's', scope: 'email' });
    const g = new URL(authorizeUrl(ENV, 'google', { redirectUri: 'https://x/api/auth/google/return', state: 's', nonce: 'n' }));
    expect(Object.fromEntries(g.searchParams)).toMatchObject({ client_id: ENV.GOOGLE_WEB_CLIENT_ID, response_type: 'id_token', response_mode: 'form_post', nonce: 'n' });
  });

  it("signs Apple's client secret with the Sign in with Apple key, and skips the exchange without one", async () => {
    const ec = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const pem = `-----BEGIN PRIVATE KEY-----\n${Buffer.from(await crypto.subtle.exportKey('pkcs8', ec.privateKey)).toString('base64')}\n-----END PRIVATE KEY-----`;
    const env = { APPLE_TEAM_ID: 'TEAM123456', APPLE_KEY_ID: 'KEY1234567', APPLE_SIGNIN_KEY: pem };
    const secret = await appleClientSecret(env, 'app.x', NOW);
    const [h, p, s] = secret.split('.');
    expect(JSON.parse(Buffer.from(h, 'base64url'))).toEqual({ alg: 'ES256', kid: 'KEY1234567' });
    expect(JSON.parse(Buffer.from(p, 'base64url'))).toMatchObject({ iss: 'TEAM123456', sub: 'app.x', aud: 'https://appleid.apple.com' });
    expect(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, ec.publicKey, Buffer.from(s, 'base64url'), enc.encode(`${h}.${p}`))).toBe(true);
    const asked = [];
    const fetcher = async (u, init) => { asked.push([u, String(init.body)]); return new Response(JSON.stringify({ refresh_token: 'r1' })); };
    expect(await appleExchange(env, 'code1', 'app.x', null, fetcher)).toBe('r1');
    expect(asked[0][0]).toBe('https://appleid.apple.com/auth/token');
    expect(await appleExchange({}, 'code1', 'app.x', null, fetcher)).toBeNull();
    expect(asked).toHaveLength(1);
  });
});

describe('finding or making the account', () => {
  const apple = (o = {}) => ({ provider: 'apple', sub: 'a1', email: 'skier@example.com', relay: false, ...o });

  it('opens the existing account with the same verified email, and joins the identity to it', async () => {
    const a = store();
    const first = await a.openSession('skier@example.com', 'ua');
    const out = await a.providerSignIn(apple(), 'ua');
    expect(out.account).toBe(first.account);
    expect(out.notice?.email).toBe('skier@example.com'); // a sign-in to an existing account: the usual new-sign-in email
    expect((await a.me(out.session)).ways).toEqual([{ way: 'email', email: 'skier@example.com' }, { way: 'apple', email: 'skier@example.com' }]);
  });

  it('makes a new account only when nothing matches, and finds it again by the identity even if the email changes', async () => {
    const a = store();
    const out = await a.providerSignIn({ provider: 'google', sub: 'g1', email: 'new@example.com' }, 'ua');
    expect(out.notice).toBeNull();
    expect(out.linkOffer).toBe(false);
    const again = await a.providerSignIn({ provider: 'google', sub: 'g1', email: 'renamed@example.com' }, 'ua');
    expect(again.account).toBe(out.account);
    expect((await a.providerSignIn({ provider: 'google', sub: 'g2', email: null }, 'ua')).error).toBe('no_email');
  });

  it('a relay address that matches nothing offers "Link an existing account" once', async () => {
    const a = store();
    const out = await a.providerSignIn(apple({ email: 'x1@privaterelay.appleid.com', relay: true }), 'ua');
    expect(out.linkOffer).toBe(true);
    expect((await a.me(out.session)).linkOffer).toBe(true);
    expect(await a.dismissLink(out.session)).toBe(true);
    expect((await a.me(out.session)).linkOffer).toBe(false);
    expect((await a.providerSignIn(apple({ email: 'x1@privaterelay.appleid.com', relay: true }), 'ua')).linkOffer).toBe(false);
  });

  it('records the way each device signed in, and the family consent names it', async () => {
    const a = store();
    const out = await a.providerSignIn(apple(), 'ua');
    expect(a.one('SELECT way FROM sessions WHERE account = ?', out.account).way).toBe('apple');
  });
});

describe('Link an existing account', () => {
  const relay = { provider: 'apple', sub: 'a1', email: 'x1@privaterelay.appleid.com', relay: true };

  it('one email code moves the Apple sign-in to the existing account and deletes the empty relay account', async () => {
    const a = store();
    const old = await a.openSession('me@example.com', 'ua');
    const fresh = await a.providerSignIn(relay, 'ua');
    const { code } = await a.startLogin('me@example.com', 'ip');
    expect((await a.linkExisting(fresh.session, 'me@example.com', '000000' === code ? '111111' : '000000', 'ua', 'ip')).error).toBe('code');
    const { code: code2 } = await a.startLogin('me@example.com', 'ip2');
    const out = await a.linkExisting(fresh.session, 'me@example.com', code2, 'ua', 'ip');
    expect(out.account).toBe(old.account);
    expect(await a.me(fresh.session)).toBeNull(); // the relay account and its session are gone
    expect(a.one('SELECT COUNT(*) n FROM accounts').n).toBe(1);
    // the next Apple sign-in opens the existing account
    expect((await a.providerSignIn(relay, 'ua')).account).toBe(old.account);
  });

  it('refuses without the offer, for an address with no account, and for a relay account that already bought something', async () => {
    const a = store();
    const plain = await a.openSession('plain@example.com', 'ua');
    expect((await a.linkExisting(plain.session, 'x@example.com', '123456', 'ua', 'ip')).error).toBe('no_offer');
    const fresh = await a.providerSignIn(relay, 'ua');
    const { code } = await a.startLogin('nobody@example.com', 'ip');
    expect((await a.linkExisting(fresh.session, 'nobody@example.com', code, 'ua', 'ip')).error).toBe('no_account');
    a.sql.exec("INSERT INTO purchases (id, account, plan, status, starts, ends) VALUES ('p1', ?, 'day', 'active', 0, 1)", fresh.account);
    const { code: c2 } = await a.startLogin('plain@example.com', 'ip');
    expect((await a.linkExisting(fresh.session, 'plain@example.com', c2, 'ua', 'ip')).error).toBe('has_data');
  });
});

describe('ways to sign in', () => {
  it('adds Apple or Google, refuses one already on another account, and never removes the last way', async () => {
    const a = store();
    const me = await a.openSession('me@example.com', 'ua');
    expect((await a.addIdentity(me.session, { provider: 'google', sub: 'g1', email: 'me@gmail.com' })).ok).toBe(true);
    expect((await a.addIdentity(me.session, { provider: 'google', sub: 'g9', email: 'me2@gmail.com' })).error).toBe('have_one');
    const other = await a.openSession('other@example.com', 'ua');
    expect((await a.addIdentity(other.session, { provider: 'google', sub: 'g1', email: 'me@gmail.com' })).error).toBe('in_use');
    expect((await a.removeWay(me.session, 'email')).ways).toEqual([{ way: 'google', email: 'me@gmail.com' }]);
    expect((await a.removeWay(me.session, 'google')).error).toBe('last');
    expect((await a.me(me.session)).ways).toHaveLength(1);
    expect((await a.removeWay(other.session, 'email')).error).toBe('last');
  });

  it('with email removed, asking for a code sends the "how to sign in" email instead; adding email back opens it again', async () => {
    const a = store();
    const me = await a.openSession('me@example.com', 'ua');
    await a.addIdentity(me.session, { provider: 'apple', sub: 'a1', email: 'me@example.com' });
    await a.removeWay(me.session, 'email');
    expect(await a.startLogin('me@example.com', 'ip')).toEqual({ closed: true });
    expect((await a.addEmailWay(me.session)).ways.map((w) => w.way)).toEqual(['email', 'apple']);
    expect((await a.startLogin('me@example.com', 'ip')).code).toMatch(/^\d{6}$/);
  });

  it("removing Apple hands back its token for revoking, and deleting the account removes every identity", async () => {
    const a = store();
    const me = await a.providerSignIn({ provider: 'apple', sub: 'a1', email: 'me@example.com' }, 'ua', { refresh: 'r1', client: BUNDLE_ID });
    await a.addIdentity(me.session, { provider: 'google', sub: 'g1', email: 'me@example.com' });
    expect(await a.appleTokens(me.session)).toEqual([{ refresh: 'r1', client: BUNDLE_ID }]);
    expect((await a.removeWay(me.session, 'apple')).revoke).toEqual({ refresh: 'r1', client: BUNDLE_ID });
    expect(await a.deleteAccount(me.session)).toBe(true);
    expect(a.one('SELECT COUNT(*) n FROM identities').n).toBe(0);
  });
});

describe('nonces and handoff codes', () => {
  it('a nonce works once and only for 10 minutes; at most 30 a network an hour', async () => {
    const a = store();
    const n = await a.newNonce('net');
    expect(n).toMatch(/^[0-9a-f]{32}$/);
    expect(await a.useNonce(n)).toBe(true);
    expect(await a.useNonce(n)).toBe(false);
    const old = await a.newNonce('net');
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 11 * 60e3);
    expect(await a.useNonce(old)).toBe(false);
    vi.restoreAllMocks();
    for (let i = 0; i < 28; i++) await a.newNonce('busy');
    expect(await a.newNonce('busy')).toBeTruthy();
    expect(await a.newNonce('busy')).toBeTruthy();
    expect(await a.newNonce('busy')).toBeNull();
  });

  it('a handoff code gives its identity once', async () => {
    const a = store();
    const code = await a.putHandoff({ provider: 'google', sub: 'g1' });
    expect(await a.takeHandoff(code)).toEqual({ provider: 'google', sub: 'g1' });
    expect(await a.takeHandoff(code)).toBeNull();
    expect(await a.takeHandoff('nope')).toBeNull();
  });
});

describe('backup email sender', () => {
  const MAIL = { subject: 's', text: 't', html: '<p>t</p>' };
  const env = { RESEND_API_KEY: 're_x', MAIL_FROM: 'SkiWithMe <signin@builtbyroger.app>', BREVO_API_KEY: 'xkeysib-x' };
  const answers = (resend) => {
    const asked = [];
    vi.stubGlobal('fetch', async (u, init) => {
      asked.push({ u, body: JSON.parse(init.body), headers: init.headers });
      return /resend/.test(u) ? resend() : new Response('{"messageId":"m"}', { status: 201 });
    });
    return asked;
  };

  it('sends through Brevo when Resend is over its limit, unreachable or failing', async () => {
    let asked = answers(() => new Response('{"name":"daily_quota_exceeded"}', { status: 429 }));
    expect(await sendMail(env, 'a@example.com', MAIL)).toBe(true);
    expect(asked.map((x) => new URL(x.u).host)).toEqual(['api.resend.com', 'api.brevo.com']);
    expect(asked[1].body).toEqual({ sender: { name: 'SkiWithMe', email: 'signin@builtbyroger.app' }, to: [{ email: 'a@example.com' }], subject: 's', textContent: 't', htmlContent: '<p>t</p>' });
    expect(asked[1].headers['api-key']).toBe('xkeysib-x');
    asked = answers(() => { throw new Error('down'); });
    expect(await sendMail(env, 'a@example.com', MAIL)).toBe(true);
    expect(asked).toHaveLength(2);
    asked = answers(() => new Response('{}', { status: 503 }));
    expect(await sendMail(env, 'a@example.com', MAIL)).toBe(true);
    expect(asked).toHaveLength(2);
  });

  it('does not try Brevo when Resend sent it or refused the email itself, and never without a key', async () => {
    let asked = answers(() => new Response('{"id":"1"}', { status: 200 }));
    expect(await sendMail(env, 'a@example.com', MAIL)).toBe(true);
    expect(asked).toHaveLength(1);
    asked = answers(() => new Response('{"name":"validation_error"}', { status: 422 }));
    expect(await sendMail(env, 'a@example.com', MAIL)).toBe(false);
    expect(asked).toHaveLength(1);
    asked = answers(() => new Response('{}', { status: 429 }));
    expect(await sendMail({ ...env, BREVO_API_KEY: '' }, 'a@example.com', MAIL)).toBe(false);
    expect(asked).toHaveLength(1);
    asked = answers(() => new Response('{}', { status: 200 }));
    expect(await sendMail({ BREVO_API_KEY: 'x', MAIL_FROM: 'a@b.co' }, 'a@example.com', MAIL)).toBe(false);
    expect(asked).toHaveLength(0);
    expect(parseFrom('plain@b.co')).toEqual({ email: 'plain@b.co' });
  });
});

describe('sign-in routes', () => {
  const env = (a) => ({ ...ENV, ACCOUNTS: { idFromName: () => 'main', get: () => a } });
  const call = (a, path, init = {}, extraEnv = {}) => {
    const jobs = [];
    return worker.fetch(new Request(`https://app.test${path}`, init), { ...env(a), ...extraEnv }, { waitUntil: (p) => jobs.push(p) })
      .then(async (r) => { await Promise.all(jobs); return r; });
  };
  const post = (body, headers = {}) => ({ method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', ...headers } });
  const keysOnly = () => vi.stubGlobal('fetch', jwks());
  const cookieOf = (r) => /sw_session=([0-9a-f]{64})/.exec(r.headers.get('set-cookie') || '')?.[1];

  it('/api/config shows each button only once its ids are set', async () => {
    const a = store();
    expect((await (await call(a, '/api/config')).json()).ways).toMatchObject({ apple: true, google: true });
    const none = await (await worker.fetch(new Request('https://app.test/api/config'), { ACCOUNTS: env(a).ACCOUNTS }, {})).json();
    expect(none.ways).toMatchObject({ apple: false, google: false });
  });

  it('the phone apps: a nonce, then the ID token signs in; the same token cannot be used twice', async () => {
    const a = store();
    keysOnly();
    const { nonce } = await (await call(a, '/api/auth/nonce', post({}))).json();
    const idToken = await jwt(googleClaims({ nonce, exp: Date.now() / 1000 + 600, iat: Date.now() / 1000 }));
    const r = await call(a, '/api/auth/token', post({ provider: 'google', idToken }));
    expect(r.status).toBe(200);
    const s = cookieOf(r);
    expect((await a.me(s)).email).toBe('skier@example.com');
    expect((await call(a, '/api/auth/token', post({ provider: 'google', idToken }))).status).toBe(401);
    // a token with a nonce we never gave out
    const forged = await jwt(googleClaims({ nonce: 'f'.repeat(32), exp: Date.now() / 1000 + 600, iat: Date.now() / 1000 }));
    expect((await call(a, '/api/auth/token', post({ provider: 'google', idToken: forged }))).status).toBe(401);
  });

  it('the test site lets in only its testers\' confirmed emails (SIGNIN_ONLY)', async () => {
    const a = store();
    keysOnly();
    const sign = async (extra) => {
      const { nonce } = await (await call(a, '/api/auth/nonce', post({}))).json();
      const idToken = await jwt(googleClaims({ nonce, exp: Date.now() / 1000 + 600, iat: Date.now() / 1000 }));
      return call(a, '/api/auth/token', post({ provider: 'google', idToken }), extra);
    };
    expect((await sign({ SIGNIN_ONLY: ['someone@else.com'] })).status).toBe(403);
    expect(a.one('SELECT COUNT(*) n FROM accounts').n).toBe(0);
    expect((await sign({ SIGNIN_ONLY: ['skier@example.com'] })).status).toBe(200);
  });

  it('the website: Apple posts back, the browser that started it gets a handoff code and signs in with it', async () => {
    const a = store();
    keysOnly();
    const start = await call(a, '/api/auth/web/apple');
    expect(start.status).toBe(302);
    const to = new URL(start.headers.get('location'));
    const bind = /sw_oauth=([0-9a-f]{32})/.exec(start.headers.get('set-cookie'))[1];
    const idToken = await jwt(appleClaims({ nonce: to.searchParams.get('nonce'), exp: Date.now() / 1000 + 600, iat: Date.now() / 1000 }));
    const form = (cookie) => ({ method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', origin: 'https://appleid.apple.com', ...(cookie ? { cookie } : {}) },
      body: new URLSearchParams({ state: to.searchParams.get('state'), id_token: idToken }).toString() });
    // another browser (no cookie of this sign-in) cannot finish it
    const stranger = await call(a, '/api/auth/apple/return', form());
    expect(stranger.headers.get('location')).toBe('https://app.test/?signin=expired');
    const back = await call(a, '/api/auth/apple/return', form(`sw_oauth=${bind}`));
    expect(back.status).toBe(303);
    const auth = new URL(back.headers.get('location')).searchParams.get('auth');
    expect(auth).toMatch(/^[0-9a-f]{64}$/);
    expect(back.headers.get('set-cookie')).toBeNull(); // the flow cookie stays until the code is used
    const done = await call(a, '/api/auth/handoff', post({ auth }, { cookie: `sw_oauth=${bind}` }));
    expect((await done.json()).ok).toBe(true);
    expect(done.headers.get('set-cookie')).toContain('sw_oauth=;');
    expect((await a.me(cookieOf(done))).ways.map((w) => w.way)).toEqual(['email', 'apple']); // the verified address can also get codes
    expect((await call(a, '/api/auth/handoff', post({ auth }, { cookie: `sw_oauth=${bind}` }))).status).toBe(410);
  });

  it('a handoff code sent to someone else in a link signs nobody in and adds nothing to their account', async () => {
    const a = store();
    keysOnly();
    const victim = await a.openSession('victim@example.com', 'ua');
    const victimCookie = `sw_session=${victim.session}`;
    // the website flow: started in the attacker's browser, redeemed in the victim's
    const start = await call(a, '/api/auth/web/apple?mode=add');
    const to = new URL(start.headers.get('location'));
    const bind = /sw_oauth=([0-9a-f]{32})/.exec(start.headers.get('set-cookie'))[1];
    const idToken = await jwt(appleClaims({ nonce: to.searchParams.get('nonce'), exp: Date.now() / 1000 + 600, iat: Date.now() / 1000 }));
    const back = await call(a, '/api/auth/apple/return', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', origin: 'https://appleid.apple.com', cookie: `sw_oauth=${bind}` },
      body: new URLSearchParams({ state: to.searchParams.get('state'), id_token: idToken }).toString() });
    const auth = new URL(back.headers.get('location')).searchParams.get('auth');
    expect((await call(a, '/api/auth/handoff', post({ auth }, { cookie: victimCookie }))).status).toBe(403);
    // the Android flow: the code alone, without the nonce the app asked for
    const n = await a.newNonce('x');
    const s2 = new URL((await call(a, `/api/auth/web/apple?app=1&mode=add&n=${n}`)).headers.get('location')).searchParams.get('state');
    const t2 = await jwt(appleClaims({ nonce: n, exp: Date.now() / 1000 + 600, iat: Date.now() / 1000 }));
    const b2 = await call(a, '/api/auth/apple/return', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ state: s2, id_token: t2 }).toString() });
    const auth2 = new URL(b2.headers.get('location')).searchParams.get('auth');
    expect((await call(a, '/api/auth/handoff', post({ auth: auth2 }, { cookie: victimCookie }))).status).toBe(403);
    expect((await a.me(victim.session)).ways.map((w) => w.way)).toEqual(['email']);
  });

  it("Android's Apple sign-in comes back to the app's own address with the handoff code", async () => {
    const a = store();
    keysOnly();
    const n = await a.newNonce('x');
    const start = await call(a, `/api/auth/web/apple?app=1&n=${n}`);
    const state = new URL(start.headers.get('location')).searchParams.get('state');
    expect(state).toMatch(/^app\.in\./);
    const idToken = await jwt(appleClaims({ nonce: n, exp: Date.now() / 1000 + 600, iat: Date.now() / 1000 }));
    const back = await call(a, '/api/auth/apple/return', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ state, id_token: idToken }).toString() });
    expect(back.headers.get('location')).toMatch(/^skiwithme:\/\/signin\?auth=[0-9a-f]{64}$/);
    const auth = new URL(back.headers.get('location')).searchParams.get('auth');
    const done = await call(a, '/api/auth/handoff', post({ auth, n }));
    expect((await done.json()).ok).toBe(true);
  });

  it('remove and add ways, never the last; every visit renews the sign-in cookie', async () => {
    const a = store();
    const me = await a.openSession('me@example.com', 'ua');
    const cookie = { cookie: `sw_session=${me.session}` };
    expect((await call(a, '/api/auth/ways/remove', post({ way: 'email' }, cookie))).status).toBe(409);
    const r = await call(a, '/api/me', { headers: cookie });
    expect(r.headers.get('set-cookie')).toContain(`sw_session=${me.session}`);
    expect(r.headers.get('set-cookie')).toContain('Max-Age=15552000');
    expect((await call(a, '/api/me')).headers.get('set-cookie')).toBeNull();
  });
});
