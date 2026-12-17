// Sign-in, Apple and Google purchase routes through the Worker's real fetch handler (#322). The account store is a
// stand-in that records what it was asked; Apple's signature check and Google's look-up are stand-ins too.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it
vi.mock('../worker/apple.js', async (orig) => ({
  ...(await orig()),
  verifyAppleJws: vi.fn(async (jws) => SIGNED[jws] || null),
  readNotification: vi.fn(async (body, opts) => (body?.signedPayload === 'note' ? { ...NOTE, opts } : null)),
}));
vi.mock('../worker/google.js', async (orig) => ({ ...(await orig()), lookUp: vi.fn(), confirm: vi.fn(async () => true) }));

const SIGNED = {};
const NOTE = { id: 'apple-n:uuid-1', type: 'DID_RENEW', token: 'acct-token', record: { id: 'apple:1000', plan: 'season', status: 'active' } };
const worker = (await import('../worker/index.js')).default;
const google = await import('../worker/google.js');
const apple = await import('../worker/apple.js');
const { SANDBOX_PASS_MS } = apple;

const SESSION = 'c'.repeat(64);
const TOKEN = 'd'.repeat(64);
const COOKIE = `sw_session=${SESSION}`;

function fakeEnv(answers = {}, env = {}) {
  const calls = [];
  const store = new Proxy({}, {
    get: (t, k) => (k === 'then' ? undefined : async (...a) => {
      calls.push([k, ...a]);
      const out = answers[k];
      if (!(k in answers)) return { ok: true };
      return typeof out === 'function' ? out(...a) : out;
    }),
  });
  return { calls, asked: () => calls.map((c) => c[0]), env: { ACCOUNTS: { idFromName: (n) => n, get: () => store }, ...env } };
}
const call = (f, path, init = {}) => {
  const jobs = [];
  const res = worker.fetch(new Request(`https://app.test${path}`, init), f.env, { waitUntil: (p) => jobs.push(p) });
  return res.then(async (r) => { await Promise.all(jobs); return r; });
};
const post = (body, headers = {}) => ({ method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers });

let mails;
beforeEach(() => {
  mails = [];
  vi.stubGlobal('fetch', async (u, init) => { mails.push(JSON.parse(init.body)); return new Response('{}', { status: 200 }); });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('sign-in routes (#322)', () => {
  const MAIL = { RESEND_API_KEY: 're_test', MAIL_FROM: 'SkiWithMe <signin@builtbyroger.app>' };
  const start = (f, email = ' Ski@Example.com ', headers) => call(f, '/api/auth/start', post({ email }, headers));

  it('asking for a code with something that is not an email address is answered 400 and asks the store nothing', async () => {
    const f = fakeEnv({}, MAIL);
    expect((await start(f, 'not-an-email')).status).toBe(400);
    expect((await call(f, '/api/auth/start', post('{broken'))).status).toBe(400);
    expect(f.calls).toEqual([]);
  });

  it('without the mail settings sign-in is not open: 503', async () => {
    const f = fakeEnv();
    expect((await start(f)).status).toBe(503);
    expect(f.calls).toEqual([]);
  });

  it('an address that asked for too many emails gets 429 and no email', async () => {
    const f = fakeEnv({ startLogin: null }, MAIL);
    const res = await start(f);
    expect(res.status).toBe(429);
    expect(mails).toEqual([]);
  });

  it('a code is emailed to the address in lower case, with the code and a link back to this site', async () => {
    const f = fakeEnv({ startLogin: { token: TOKEN, code: '048213' } }, MAIL);
    const res = await start(f);
    expect(res.status).toBe(200);
    expect(f.calls[0].slice(0, 2)).toEqual(['startLogin', 'ski@example.com']);
    expect(mails).toHaveLength(1);
    expect(mails[0].to).toEqual(['ski@example.com']);
    expect(mails[0].subject).toContain('048213');
    expect(mails[0].text).toContain(`https://app.test/api/auth/finish?t=${TOKEN}`);
  });

  it('the store reviewers\' account is answered 200 without any email', async () => {
    const f = fakeEnv({ startLogin: { token: TOKEN, code: '482913', review: true } }, MAIL);
    expect((await start(f)).status).toBe(200);
    expect(mails).toEqual([]);
  });

  it('a request from another site\'s page is refused before anything is sent', async () => {
    const f = fakeEnv({ startLogin: { token: TOKEN, code: '048213' } }, MAIL);
    expect((await start(f, 'ski@example.com', { origin: 'https://evil.test' })).status).toBe(403);
    expect(f.calls).toEqual([]);
    expect(mails).toEqual([]);
  });

  it('a code that is not 6 digits is answered 400; spaces typed in a code are ignored', async () => {
    const f = fakeEnv({ finishCode: null });
    expect((await call(f, '/api/auth/code', post({ email: 'ski@example.com', code: '12345' }))).status).toBe(400);
    expect(f.calls).toEqual([]);
    expect((await call(f, '/api/auth/code', post({ email: 'ski@example.com', code: '123 456' }))).status).toBe(401);
    expect(f.calls[0].slice(0, 3)).toEqual(['finishCode', 'ski@example.com', '123456']);
  });

  it('a right code on an account that already existed signs in and emails the owner a sign-out-everywhere link', async () => {
    const f = fakeEnv({ finishCode: { session: SESSION, notice: { email: 'ski@example.com', device: 'iPhone', token: TOKEN } } }, MAIL);
    const res = await call(f, '/api/auth/code', post({ email: 'ski@example.com', code: '123456' }));
    expect(res.status).toBe(200);
    expect(res.headers.get('set-cookie')).toContain(`sw_session=${SESSION}`);
    expect(mails.map((m) => m.to)).toEqual([['ski@example.com']]);
    expect(mails[0].text).toContain(`https://app.test/api/auth/revoke?t=${TOKEN}`);
  });

  it('/api/me says signed out without a cookie, and gives the account with one', async () => {
    const f = fakeEnv({ me: (s) => (s === SESSION ? { email: 'ski@example.com', pass: { active: false } } : null) }, { PAYWALL: 'on' });
    expect(await (await call(f, '/api/me')).json()).toEqual({ signedIn: false, paywall: true });
    expect(await (await call(f, '/api/me', { headers: { cookie: COOKIE } })).json())
      .toEqual({ signedIn: true, email: 'ski@example.com', pass: { active: false }, paywall: true });
  });

  it('signing out ends that session and clears the cookie; signing out everywhere without a session is 401', async () => {
    const f = fakeEnv({ signOutAll: false });
    const out = await call(f, '/api/auth/signout', post('', { cookie: COOKIE }));
    expect(out.status).toBe(200);
    expect(out.headers.get('set-cookie')).toMatch(/sw_session=;.*Max-Age=0/i);
    expect(f.calls[0]).toEqual(['signOut', SESSION]);
    const all = await call(f, '/api/auth/signout-all', post(''));
    expect(all.status).toBe(401);
    expect(all.headers.get('set-cookie')).toMatch(/Max-Age=0/i);
  });

  it('the sign-out-everywhere link asks first, acts only on the tap, and a used or made-up link says it has expired', async () => {
    const f = fakeEnv({ revokeValid: (t) => t === TOKEN, revokeAll: (t) => t === TOKEN });
    const ask = await call(f, `/api/auth/revoke?t=${TOKEN}`);
    expect(ask.status).toBe(200);
    expect(await ask.text()).toContain('Sign out everywhere?');
    expect(f.asked()).toEqual(['revokeValid']);
    const done = await call(f, '/api/auth/revoke', { method: 'POST', body: new URLSearchParams({ t: TOKEN }) });
    expect(done.status).toBe(200);
    expect(await done.text()).toContain('Signed out everywhere');
    expect((await call(f, `/api/auth/revoke?t=${'e'.repeat(64)}`)).status).toBe(410);
    expect((await call(f, '/api/auth/revoke', { method: 'POST', body: new URLSearchParams({ t: 'e'.repeat(64) }) })).status).toBe(410);
    const before = f.calls.length;
    expect((await call(f, '/api/auth/revoke?t=../../x')).status).toBe(410);
    expect(f.calls.length).toBe(before);
  });

  for (const [answer, status] of [[{ ok: true }, 200], [{ error: 'signed_out' }, 401], [{ error: 'used' }, 409], [{ error: 'network' }, 409]]) {
    it(`the free day: the store's ${JSON.stringify(answer)} is answered ${status}`, async () => {
      const f = fakeEnv({ startTrial: answer });
      const res = await call(f, '/api/trial', post('', { cookie: COOKIE, 'cf-connecting-ip': '203.0.113.7' }));
      expect(res.status).toBe(status);
      expect(f.calls[0][0]).toBe('startTrial');
      expect(f.calls[0][1]).toBe(SESSION);
      expect(f.calls[0][2]).toMatch(/^[0-9a-f]{16}$/);
    });
  }
});

describe('Apple purchases from the iPhone app (#322)', () => {
  const NOW = Date.now();
  const tx = (over = {}) => ({
    bundleId: 'app.builtbyroger.skiwithme', productId: 'app.builtbyroger.skiwithme.day', environment: 'Production',
    transactionId: '1000', originalTransactionId: '1000', purchaseDate: NOW, appAccountToken: 'acct-token', ...over,
  });
  const send = (f, jws, cookie = COOKIE) => call(f, '/api/apple/transaction', post({ jws }, { cookie }));

  it('a transaction Apple did not sign is answered 400 and never reaches the account', async () => {
    const f = fakeEnv();
    expect((await send(f, 'forged')).status).toBe(400);
    expect(f.calls).toEqual([]);
  });

  it('a signed transaction for another app is answered 400 too', async () => {
    SIGNED.other = tx({ bundleId: 'com.example.other' });
    const f = fakeEnv();
    expect((await send(f, 'other')).status).toBe(400);
    expect(f.calls).toEqual([]);
  });

  it('a signed Day Pass is given to the signed-in account for one day', async () => {
    SIGNED.day = tx();
    const f = fakeEnv();
    expect((await send(f, 'day')).status).toBe(200);
    expect(f.calls).toEqual([['appleFromApp', SESSION, 'apple-tx:1000', 'acct-token',
      { id: 'apple:1000', plan: 'day', status: 'active', starts: NOW, ends: NOW + 864e5, sub: null }]]);
  });

  it('a refunded transaction is sent as its own event, so it is not taken for the purchase already recorded', async () => {
    SIGNED.refunded = tx({ revocationDate: NOW + 1000 });
    const f = fakeEnv();
    expect((await send(f, 'refunded')).status).toBe(200);
    expect(f.calls[0][2]).toBe('apple-tx:1000:r');
    expect(f.calls[0][4]).toMatchObject({ status: 'revoked', revoked: true });
  });

  it('a test purchase lasts an hour unless APPLE_ALLOW_SANDBOX is on', async () => {
    SIGNED.sandbox = tx({ environment: 'Sandbox' });
    const short = fakeEnv();
    await send(short, 'sandbox');
    expect(short.calls[0][4]).toMatchObject({ ends: NOW + SANDBOX_PASS_MS, sandbox: true });
    const full = fakeEnv({}, { APPLE_ALLOW_SANDBOX: 'on' });
    await send(full, 'sandbox');
    expect(full.calls[0][4].ends).toBe(NOW + 864e5);
  });

  for (const [error, status] of [['signed_out', 401], ['other_account', 409]]) {
    it(`the store's "${error}" is answered ${status}`, async () => {
      SIGNED.day = tx();
      expect((await send(fakeEnv({ appleFromApp: { error } }), 'day')).status).toBe(status);
    });
  }

  it('Apple\'s own notifications: a bad signature is 401 and stores nothing; a signed one is stored by its id', async () => {
    const f = fakeEnv({}, { APPLE_ALLOW_SANDBOX: 'on' });
    const notify = (signedPayload) => call(f, '/api/apple/notifications', post({ signedPayload }, { origin: 'https://apple.example' }));
    expect((await notify('forged')).status).toBe(401);
    expect(f.calls).toEqual([]);
    expect((await notify('note')).status).toBe(200);
    expect(f.calls).toEqual([['appleFromApple', NOTE.id, NOTE.token, NOTE.record]]);
    expect(apple.readNotification).toHaveBeenLastCalledWith({ signedPayload: 'note' }, { allowSandbox: true });
  });
});

describe('Google Play purchases from the Android app (#322)', () => {
  const PLAY = 'abcdefghijklmnop.AO-J1Oz_0123456789';
  const record = { id: 'google:GPA.9', plan: 'day', status: 'active', starts: 1, ends: 2, sub: null, account: null, done: false };
  const send = (f) => call(f, '/api/google/purchase', post({ plan: 'day', token: PLAY }, { cookie: COOKIE }));
  afterEach(() => google.lookUp.mockReset());

  for (const [error, status] of [['not_google', 400], ['google', 503], ['not_configured', 503]]) {
    it(`Google's look-up answering "${error}" is ${status}, and nothing reaches the account`, async () => {
      google.lookUp.mockResolvedValueOnce({ error });
      const f = fakeEnv();
      expect((await send(f)).status).toBe(status);
      expect(f.calls).toEqual([]);
    });
  }

  for (const [error, status] of [['signed_out', 401], ['other_account', 409]]) {
    it(`the store's "${error}" is answered ${status} and the purchase is neither confirmed nor queued`, async () => {
      google.lookUp.mockResolvedValueOnce({ record });
      google.confirm.mockClear();
      const f = fakeEnv({ googleFromApp: { error } });
      expect((await send(f)).status).toBe(status);
      expect(google.confirm).not.toHaveBeenCalled();
      expect(f.asked()).toEqual(['googleFromApp']);
    });
  }

  it('a delivered purchase is recorded under Google\'s event id for the signed-in account', async () => {
    google.lookUp.mockResolvedValueOnce({ record });
    const f = fakeEnv();
    expect((await send(f)).status).toBe(200);
    expect(google.lookUp).toHaveBeenCalledWith(expect.anything(), 'day', PLAY);
    expect(f.calls[0]).toEqual(['googleFromApp', SESSION, google.eventId(record), record]);
  });
});
