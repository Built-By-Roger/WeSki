// Sending a ski day to Strava (#1056): the real worker and the real account store (Node's SQLite), with a stand-in for Strava.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'node:module';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));
const { Accounts } = await import('../worker/stores.js');
const worker = (await import('../worker/index.js')).default;
const { uploadState, UNUSED_MS } = await import('../worker/strava.js');
const { ownRoute, testEnv } = await import('../tools/preview/testsite.js');
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');

const SECRETS = { STRAVA_CLIENT_ID: '123', STRAVA_CLIENT_SECRET: 'test-secret' };
const GPX = '<?xml version="1.0"?><gpx><trk><trkseg><trkpt lat="1" lon="2"></trkpt></trkseg></trk></gpx>';
const DAY = { day: 's1700000000000', sport: 'board', name: 'Jay Peak', gpx: GPX };

let store, env, sent, strava;
beforeEach(() => {
  const db = new DatabaseSync(':memory:');
  const sql = { exec(q, ...a) { if (!a.length && (q.match(/;/g) || []).length > 1) { db.exec(q); return []; } const s = db.prepare(q); return /^\s*(SELECT|PRAGMA)/i.test(q) ? s.all(...a) : (s.run(...a), []); } };
  store = new Accounts({ storage: { sql } }, {});
  // as from another machine: every call answers with a promise
  const remote = new Proxy(store, { get: (o, k) => (typeof o[k] === 'function' ? async (...a) => o[k](...a) : undefined) });
  env = { ACCOUNTS: { idFromName: (n) => n, get: () => remote }, ...SECRETS };
  sent = [];
  strava = {
    token: () => Response.json({ access_token: 'a1', refresh_token: 'r1', expires_at: Date.now() / 1000 + 21600, scope: 'read,activity:write', athlete: { firstname: 'Sam' } }),
    upload: () => Response.json({ id_str: '77', activity_id: null, error: null }, { status: 201 }),
    state: () => Response.json({ id_str: '77', activity_id: 4242, error: null }),
  };
  vi.stubGlobal('fetch', async (u, init = {}) => {
    const path = new URL(u).pathname;
    sent.push({ path, ...init });
    if (path === '/oauth/token') return strava.token(init.body);
    if (path === '/oauth/revoke') return new Response(null, { status: 200 });
    return path.endsWith('/uploads') ? strava.upload() : strava.state();
  });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

async function signIn(email) {
  const { token } = await store.startLogin(email, '1.1.1.1');
  return (await store.finishLogin(token)).session;
}
const call = async (session, path, body, method = 'POST') => {
  const jobs = [];
  const res = await worker.fetch(new Request(`https://app.test${path}`, { method, headers: session ? { cookie: `sw_session=${session}` } : {}, ...(method === 'POST' ? { body: JSON.stringify(body || {}) } : {}) }), env, { waitUntil: (p) => jobs.push(p) });
  await Promise.all(jobs);
  return res;
};
const start = async (session, body) => new URL((await (await call(session, '/api/strava/connect', body)).json()).url);
const stateOf = (url) => url.searchParams.get('state').split('.')[1];
async function connect(session) { return call(session, '/api/strava/finish', { code: 'c1', state: stateOf(await start(session)) }); }
const paths = () => sent.map((s) => s.path);

describe('hidden without the secrets', () => {
  it('the settings say no, and every address but "disconnect" is closed', async () => {
    const s = await signIn('a@example.com');
    expect((await (await call(null, '/api/config', null, 'GET')).json()).strava).toBe(true);
    delete env.STRAVA_CLIENT_SECRET;
    expect((await (await call(null, '/api/config', null, 'GET')).json()).strava).toBe(false);
    for (const p of ['connect', 'finish', 'send']) expect((await call(s, `/api/strava/${p}`, DAY)).status).toBe(404);
    expect((await call(s, '/api/strava/return', null, 'GET')).status).toBe(404);
    expect((await call(s, '/api/strava/disconnect')).status).toBe(200);
    expect(sent).toEqual([]);
  });
  it('the test site has the routes and passes its own secrets on', () => {
    expect(ownRoute('/api/strava/send')).toBe(true);
    expect(testEnv(SECRETS)).toMatchObject(SECRETS);
  });
});

describe('connecting', () => {
  it('asks only for the permission to add activities', async () => {
    const s = await signIn('a@example.com'), url = await start(s);
    expect(url.origin + url.pathname).toBe('https://www.strava.com/oauth/authorize');
    expect(url.searchParams.get('scope')).toBe('activity:write');
    expect(url.searchParams.get('redirect_uri')).toBe('https://app.test/api/strava/return');
    expect(url.href).not.toContain('test-secret');
    expect((await start(s, { app: true })).pathname).toBe('/oauth/mobile/authorize');
    expect((await call(null, '/api/strava/connect')).status).toBe(401);
  });
  it('the way back only carries the answer to where it started, and never to another site', async () => {
    const st = 'f'.repeat(64), back = async (q) => (await call(null, `/api/strava/return?${q}`, null, 'GET')).headers.get('location');
    expect(await back(`code=abc&state=w.${st}`)).toBe(`https://app.test/?strava=abc&st=${st}`);
    expect(await back(`code=abc&state=app.${st}`)).toBe(`skiwithme://signin?strava=abc&st=${st}`);
    expect(await back(`error=access_denied&state=app.${st}`)).toBe('skiwithme://signin?strava=no');
    expect(await back('code=abc&state=https://evil.example')).toBe('https://app.test/?strava=no');
    expect(sent).toEqual([]);
  });
  it('the state works once, for the account that started, and not for ever', async () => {
    const a = await signIn('a@example.com'), b = await signIn('b@example.com');
    const st = stateOf(await start(a));
    expect((await call(b, '/api/strava/finish', { code: 'c1', state: st })).status).toBe(403);
    expect((await call(a, '/api/strava/finish', { code: 'c1', state: st })).status).toBe(403);   // used up by that try
    expect((await call(a, '/api/strava/finish', { code: 'c1', state: 'f'.repeat(64) })).status).toBe(403);
    const late = stateOf(await start(a));
    vi.useFakeTimers({ now: Date.now() + 11 * 60e3, toFake: ['Date'] });
    expect((await call(a, '/api/strava/finish', { code: 'c1', state: late })).status).toBe(403);
    expect(sent).toEqual([]);
    vi.useRealTimers();
    expect((await connect(a)).status).toBe(200);
    expect((await store.me(a)).strava).toBe(true);
    expect((await store.me(b)).strava).toBe(false);
  });
  it('a skier who took the permission away is told, and nothing is kept', async () => {
    const s = await signIn('a@example.com');
    strava.token = () => Response.json({ access_token: 'a1', refresh_token: 'r1', expires_at: 9e9, scope: 'read' });
    expect((await connect(s)).status).toBe(409);
    expect((await store.me(s)).strava).toBe(false);
    expect(paths()).toContain('/oauth/revoke');
  });
});

describe('sending a day', () => {
  let s;
  beforeEach(async () => { s = await signIn('a@example.com'); await connect(s); sent.length = 0; });
  const send = (over) => call(s, '/api/strava/send', { ...DAY, ...over });

  it('goes up as the chosen sport, and the answer can be asked for', async () => {
    expect(await (await send()).json()).toEqual({ state: 'wait', id: '77' });
    const { body, headers } = sent[0];
    expect(headers.authorization).toBe('Bearer a1');
    expect([body.get('sport_type'), body.get('data_type'), body.get('external_id'), body.get('name')]).toEqual(['Snowboard', 'gpx', 'skiwithme-s1700000000000', 'Jay Peak']);
    expect(await body.get('file').text()).toBe(GPX);
    expect(await (await call(s, '/api/strava/upload/77', null, 'GET')).json()).toEqual({ state: 'done', activity: '4242' });
    await send({ day: 's1700000000001', sport: 'ski' });
    expect(sent.at(-1).body.get('sport_type')).toBe('AlpineSki');
  });
  it('two taps send it once', async () => {
    const both = await Promise.all([send(), send()]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 429]);
    expect(paths()).toEqual(['/api/v3/uploads']);
  });
  it('a refused upload may be tried again; one without an answer may not at once', async () => {
    strava.upload = () => Response.json({ message: 'x' }, { status: 500 });
    expect((await send()).status).toBe(502);
    strava.upload = () => { throw new Error('timeout'); };
    expect((await send()).status).toBe(504);
    expect((await send()).status).toBe(429);
  });
  it('refuses what is not one of our days', async () => {
    for (const bad of [{ day: '../x' }, { sport: 'Run' }, { sport: 'constructor' }, { gpx: 'hello' }, { gpx: null }]) expect((await send(bad)).status).toBe(400);
    expect((await call(null, '/api/strava/send', DAY)).status).toBe(409);
    expect(sent).toEqual([]);
  });
  it('reads nothing of the day from someone without a sign-in or a connection', async () => {
    for (const session of [null, 'f'.repeat(64), await signIn('b@example.com')]) {
      const request = new Request('https://app.test/api/strava/send', { method: 'POST', headers: session ? { cookie: `sw_session=${session}` } : {}, body: JSON.stringify(DAY) });
      expect((await worker.fetch(request, env, { waitUntil() {} })).status).toBe(409);
      expect(request.bodyUsed).toBe(false);
    }
  });
  it('renews a key that ran out and keeps the new one', async () => {
    vi.useFakeTimers({ now: Date.now() + 7 * 3600e3, toFake: ['Date'] });
    strava.token = (form) => { expect(form.get('refresh_token')).toBe('r1'); return Response.json({ access_token: 'a2', refresh_token: 'r2', expires_at: Date.now() / 1000 + 21600 }); };
    expect((await send()).status).toBe(200);
    expect(sent.at(-1).headers.authorization).toBe('Bearer a2');
    expect((await store.stravaKeys(s)).refresh).toBe('r2');
  });
  it('a key ended on Strava\'s side is deleted, on renewing and on sending', async () => {
    strava.upload = () => Response.json({}, { status: 401 });
    expect(await (await send()).json()).toEqual({ error: 'link' });
    expect((await store.me(s)).strava).toBe(false);
    await connect(s);
    vi.useFakeTimers({ now: Date.now() + 7 * 3600e3, toFake: ['Date'] });
    strava.token = () => Response.json({}, { status: 400 });
    expect((await send()).status).toBe(409);
    expect((await store.me(s)).strava).toBe(false);
  });
  it('Strava being down does not delete the key', async () => {
    vi.useFakeTimers({ now: Date.now() + 7 * 3600e3, toFake: ['Date'] });
    strava.token = () => new Response('', { status: 503 });
    expect((await send()).status).toBe(503);
    expect((await store.me(s)).strava).toBe(true);
  });
});

describe('deleting the key', () => {
  it('disconnecting deletes ours and ends it at Strava', async () => {
    const s = await signIn('a@example.com');
    await connect(s);
    expect((await call(s, '/api/strava/disconnect')).status).toBe(200);
    expect((await store.me(s)).strava).toBe(false);
    expect(sent.at(-1)).toMatchObject({ path: '/oauth/revoke' });
    expect(sent.at(-1).body.get('token')).toBe('r1');
    expect((await call(null, '/api/strava/disconnect')).status).toBe(401);
  });
  it('deleting the account does the same', async () => {
    const s = await signIn('a@example.com');
    await connect(s);
    expect((await call(s, '/api/account/delete')).status).toBe(200);
    expect(store.rows('SELECT * FROM strava')).toEqual([]);
    expect(paths().at(-1)).toBe('/oauth/revoke');
  });
  it('a key nobody used for 29 days goes by itself', async () => {
    const s = await signIn('a@example.com');
    await connect(s);
    store.stravaTidy(Date.now() + UNUSED_MS - 60e3);
    expect(store.rows('SELECT * FROM strava')).toHaveLength(1);
    store.stravaTidy(Date.now() + UNUSED_MS + 60e3);
    expect(store.rows('SELECT * FROM strava')).toEqual([]);
  });
});

it('reads what Strava says about an upload', () => {
  expect(uploadState({ error: 'x.gpx duplicate of activity 21234316' })).toEqual({ state: 'twice', activity: '21234316' });
  expect(uploadState({ error: "duplicate of <a href='/activities/99'>x</a>" })).toEqual({ state: 'twice', activity: '99' });
  expect(uploadState({ error: 'The file is empty' })).toEqual({ state: 'failed' });
  expect(uploadState({ activity_id: '"><script>' })).toEqual({ state: 'wait' });
});
