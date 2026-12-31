// The preview as a test site (#426): sign-in, groups and purchases run there with its own stores, Paddle's test account
// and email to testers only. These tests fail if its settings ever point at a live store or the live Paddle account.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { CSP, SECURITY_HEADERS } from '../worker/headers.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
// both manifests are written by the builds and are not in git (named both ways: they may or may not be on disk)
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it
vi.mock('./.build/manifest.js', () => ({ FILES: { '/index.html': ['<p>app</p>', 'text/html'] } }));
vi.mock('../tools/preview/.build/manifest.js', () => ({ FILES: { '/index.html': ['<p>app</p>', 'text/html'] } }));

const preview = await import('../tools/preview/worker.js');
const { markPage, ownRoute, testEnv, weatherEnv, weatherRoute } = await import('../tools/preview/testsite.js');

const jsonc = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/(^|\s)\/\/.*$/gm, '').replace(/,(\s*[}\]])/g, '$1'));
const site = jsonc('tools/preview/wrangler.jsonc'), live = jsonc('wrangler.assets.jsonc');
const ORIGIN = 'https://preview.test';

/** An environment with every secret set; `calls` lists what reached a store, `keys` what was read from the map bucket. */
const SIGNED = { headers: { cookie: `sw_session=${'a'.repeat(64)}` } };
/** Signed in after "Sign out": the tester pass is off for a day, so purchases and what a pass opens are the real thing. */
const BUYING = { headers: { cookie: `sw_session=${'a'.repeat(64)}; sw_preview_buy=1` } };
function setup(over = {}, answers = {}) {
  const calls = [], keys = [];
  const store = (binding) => ({
    idFromName: (n) => n,
    get: (name) => new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : async (...a) => { calls.push([binding, name, k, ...a]); return answers[k]; }) }),
  });
  const MAPS = new Proxy({}, {
    get: (_, k) => async (key) => {
      if (!['get', 'head'].includes(k)) throw new Error(`the preview tried to ${k} ${key} in the map bucket`);
      keys.push(key);
      return key.startsWith('data/') ? { body: 'map', etag: 'abc' } : null;
    },
  });
  const env = {
    ASSETS: { fetch: async (r) => new Response(`own ${new URL(r.url).pathname}`) },
    ACCOUNTS: store('ACCOUNTS'), GROUPS: store('GROUPS'), RESORTLOG: store('RESORTLOG'), MAPS, ...site.vars,
    TEST_EMAILS: 'Tester@Example.com, two@example.com', RESEND_API_KEY: 're_x', PADDLE_WEBHOOK_SECRET: 'whsec', PADDLE_API_KEY: 'pdl_sdbx_apikey_x', ...over,
  };
  const call = (path, init) => preview.default.fetch(new Request(ORIGIN + path, init), env, { waitUntil() {} });
  const post = (path, body) => call(path, { method: 'POST', body: JSON.stringify(body), headers: { origin: ORIGIN } });
  return { env, calls, keys, call, post };
}
const outside = () => { const f = vi.fn(async () => new Response('{"live":1}')); vi.stubGlobal('fetch', f); return f; };
const asked = (f) => f.mock.calls.map((c) => String(c[0]?.url || c[0]));
afterEach(() => vi.unstubAllGlobals());

describe('the test site\'s settings', () => {
  it('photos, app icons and Forecast data are packed with it, and the Worker still answers every request (#433)', () => {
    expect(site.assets).toEqual({ directory: '.build/site', binding: 'ASSETS', run_worker_first: true });
    const pack = readFileSync('tools/preview/deploy.mjs', 'utf8');
    expect(pack).toContain("const out = 'tools/preview/.build';");
    expect(pack).toContain("files.filter((p) => /^(photos|forecast|icons)\\//.test(relative('dist', p)))");
    expect(pack).toMatch(/for \(const p of big\) \{\n +const to = join\(out, 'site', relative\('dist', p\)\);\n.*\n +copyFileSync\(p, to\);/);
  });

  it('a build to try on your own computer (--local) stops before anything is uploaded, removed or deployed', () => {
    const code = readFileSync('tools/preview/deploy.mjs', 'utf8').replace(/^\s*\/\/.*$/gm, '');
    const stop = code.indexOf('\nif (LOCAL) process.exit(0);\n');
    expect(stop).toBeGreaterThan(0);
    for (const change of ["'PUT'", "'DELETE'", "'deploy'"]) expect(code.indexOf(change), change).toBeGreaterThan(stop);
  });

  it('its stores are its own, not the live app\'s', () => {
    expect(site.name).not.toBe(live.name);
    for (const b of site.durable_objects.bindings) {
      // without script_name a store belongs to the Worker that declares it
      expect(Object.keys(b).sort(), b.name).toEqual(['class_name', 'name']);
      expect(preview[b.class_name], b.class_name).toBeTypeOf('function');
    }
    expect(site.migrations.flatMap((m) => m.new_sqlite_classes).sort()).toEqual(site.durable_objects.bindings.map((b) => b.class_name).sort());
    for (const key of ['routes', 'route', 'services', 'kv_namespaces', 'd1_databases', 'env']) expect(site[key], key).toBeUndefined();
  });

  it('it uses Paddle\'s test account, with none of the live prices', () => {
    expect(site.vars.PADDLE_ENV).toBe('sandbox');
    expect(site.vars.PADDLE_CLIENT_TOKEN).toMatch(/^test_/);
    const prices = JSON.parse(site.vars.PADDLE_PRICES), livePrices = Object.keys(JSON.parse(live.vars.PADDLE_PRICES));
    expect(Object.values(prices).sort()).toEqual(['crew', 'day', 'season', 'week']);
    expect(Object.keys(prices).filter((id) => livePrices.includes(id))).toEqual([]);
  });

  it('it runs no scheduled jobs', () => {
    expect(site.triggers).toBeUndefined();
    expect(preview.default.scheduled).toBeUndefined();
  });
});

describe('what the live server\'s code gets on the test site', () => {
  it('offers Paddle\'s test checkout', async () => {
    const cfg = await (await setup().call('/api/config')).json();
    expect(cfg).toMatchObject({ paywall: true, signIn: true, paddle: { env: 'sandbox', token: site.vars.PADDLE_CLIENT_TOKEN } });
  });

  it.each([
    ['live environment', { PADDLE_ENV: 'production' }],
    ['live checkout token', { PADDLE_CLIENT_TOKEN: live.vars.PADDLE_CLIENT_TOKEN }],
    ['live API key', { PADDLE_API_KEY: 'pdl_live_apikey_x' }],
    ['API key of an unknown kind', { PADDLE_API_KEY: 'x' }],
  ])('starts no checkout with a %s', async (_, over) => {
    const s = setup(over);
    expect((await (await s.call('/api/config')).json()).paddle).toBeNull();
    expect(testEnv(s.env)).toMatchObject({ PADDLE_ENV: 'sandbox' });
    expect(testEnv(s.env).PADDLE_API_KEY).toBeUndefined();
    expect(testEnv(s.env).PADDLE_WEBHOOK_SECRET).toBeUndefined();
  });

  it('Sign in with Apple and Google (#625): its own addresses answer here, with the ids and the testers-only list', () => {
    for (const p of ['/api/auth/nonce', '/api/auth/token', '/api/auth/handoff', '/api/auth/web/apple', '/api/auth/google/return', '/api/auth/link/dismiss', '/api/auth/ways/remove']) expect(ownRoute(p)).toBe(true);
    const e = testEnv({ TEST_EMAILS: 'Tester@Example.com', APPLE_SERVICES_ID: 'svc', GOOGLE_WEB_CLIENT_ID: 'web', BREVO_API_KEY: 'xkeysib' });
    expect(e).toMatchObject({ APPLE_SERVICES_ID: 'svc', GOOGLE_WEB_CLIENT_ID: 'web', BREVO_API_KEY: 'xkeysib', SIGNIN_ONLY: ['tester@example.com'] });
    expect(testEnv({ BREVO_API_KEY: 'xkeysib' }).BREVO_API_KEY).toBeUndefined(); // no testers, no email at all
    expect(testEnv({}).SIGNIN_ONLY).toEqual([]);
  });

  it('never the map bucket, the Studio key or the owner list, even if they are set', () => {
    const env = testEnv(setup({ STUDIO_GITHUB_TOKEN: 'x', COMP_EMAILS: 'x@example.com', GOOGLE_PLAY_KEY: 'x', USAGE_SECRET: 'x' }).env);
    for (const key of ['MAPS', 'STUDIO_GITHUB_TOKEN', 'COMP_EMAILS', 'GOOGLE_PLAY_KEY', 'USAGE_SECRET']) expect(env[key], key).toBeUndefined();
  });

  it('its groups cannot send email: reports about a member would reach our real inbox', () => {
    const { env } = setup();
    expect(testEnv(env).RESEND_API_KEY).toBe('re_x');
    const ctx = { storage: { sql: { exec: () => [] } } };
    for (const C of [preview.GroupRoom, preview.Accounts, preview.ResortLog]) expect(new C(ctx, env).env.RESEND_API_KEY, C.name).toBeUndefined();
  });
});

describe('sign-in emails', () => {
  const login = { startLogin: { token: 'a'.repeat(64), code: '123456' } };

  it('go to a tester', async () => {
    const s = setup({}, login), f = outside();
    expect((await s.post('/api/auth/start', { email: 'tester@example.com' })).status).toBe(200);
    expect(asked(f)).toEqual(['https://api.resend.com/emails']);
    expect(JSON.parse(f.mock.calls[0][1].body)).toMatchObject({ to: ['tester@example.com'], from: site.vars.MAIL_FROM });
  });

  it('go to nobody else', async () => {
    const s = setup({}, login), f = outside();
    const res = await s.post('/api/auth/start', { email: 'someone@example.com' });
    expect(res.status).toBe(403);
    expect((await res.json()).error).toMatch(/test site/);
    expect(f).not.toHaveBeenCalled();
    expect(s.calls).toEqual([]);
  });

  it.each([undefined, '', ' , ', 'not-an-address'])('are off without a list of testers (%j)', async (TEST_EMAILS) => {
    const s = setup({ TEST_EMAILS }, login), f = outside();
    expect((await (await s.call('/api/config')).json()).signIn).toBe(false);
    for (const email of ['tester@example.com', '', 'not-an-address']) expect((await s.post('/api/auth/start', { email })).ok, email).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
});

describe('which server answers', () => {
  it('sign-in, groups and purchases: the test site itself', async () => {
    const s = setup({}, { me: null, signedIn: true, netAllow: true, groupStart: { at: 1, until: 2 }, create: true }), f = outside();
    expect(await (await s.call('/api/me', BUYING)).json()).toEqual({ signedIn: false, paywall: true });
    expect((await (await s.post('/api/groups', {})).json()).code).toMatch(/^[A-Z2-9]{6}$/);
    expect(s.calls.map((c) => c[0])).toContain('GROUPS');
    expect(f).not.toHaveBeenCalled();
  });

  it('a test purchase: Paddle\'s signed message reaches the test site\'s own accounts', async () => {
    const s = setup();
    vi.stubGlobal('fetch', vi.fn(async (u) => {
      expect(String(u)).toBe('https://sandbox-api.paddle.com/ips');
      return Response.json({ data: { ipv4_cidrs: ['1.2.3.4/32'] } });
    }));
    const price = Object.entries(JSON.parse(site.vars.PADDLE_PRICES)).find(([, plan]) => plan === 'day')[0], at = new Date().toISOString();
    const body = JSON.stringify({ event_id: 'evt_1', event_type: 'transaction.completed', occurred_at: at,
      data: { id: 'txn_1', custom_data: { account: 'acc1' }, billed_at: at, items: [{ price: { id: price } }] } });
    const send = (secret) => {
      const ts = Math.floor(Date.now() / 1000), h1 = createHmac('sha256', secret).update(`${ts}:${body}`).digest('hex');
      return s.call('/api/paddle/webhook', { method: 'POST', body, headers: { 'paddle-signature': `ts=${ts};h1=${h1}`, 'cf-connecting-ip': '1.2.3.4' } });
    };
    expect((await send('another secret')).status).toBe(401);
    expect(s.calls.filter((c) => c[2] === 'applyPurchase')).toEqual([]);
    expect((await send('whsec')).status).toBe(200);
    expect(s.calls.find((c) => c[2] === 'applyPurchase')).toMatchObject(['ACCOUNTS', expect.anything(), 'applyPurchase', 'evt_1', { plan: 'day' }]);
  });

  it('a group connection is handed over as it is', async () => {
    const socket = { status: 101, webSocket: {} };
    expect(await setup({}, { groupTry: true, info: {}, fetch: socket }).call('/api/groups/ABCDEF/ws', { headers: { upgrade: 'websocket' } })).toBe(socket);
  });

  it('photos, app icons and Forecast data: its own copies, so a mountain that is merged but not released has its picture (#433)', async () => {
    const f = outside();
    for (const path of ['/icons/icon-192.png', '/photos/new-mountain.jpg', '/forecast/catalog-index.json']) expect(await (await setup().call(path)).text()).toBe(`own ${path}`);
    expect(f).not.toHaveBeenCalled();
  });

  it('creating a group needs an account, not a pass', async () => {
    const out = setup({}, { signedIn: false }), free = setup({}, { signedIn: true, hasPass: false, netAllow: true, groupStart: { at: 1, until: 0 }, create: true });
    expect((await out.call('/api/groups', { method: 'POST', body: '{}', headers: { origin: ORIGIN, cookie: 'sw_preview_buy=1' } })).status).toBe(401);   // after Sign out
    expect((await free.post('/api/groups', {})).status).toBe(200);
  });

  it('other reads: the live site, without the visitor\'s sign-in', async () => {
    const f = outside();
    expect(await (await setup().call('/api/resort-status?id=x', { headers: { cookie: 'sw_session=x' } })).json()).toEqual({ live: 1 });
    expect(asked(f)).toEqual(['https://skiwithme.builtbyroger.app/api/resort-status?id=x']);
    expect(JSON.stringify(f.mock.calls[0][1])).not.toContain('sw_session');
  });

  it('weather and history (#555): the branch\'s own code, with the preview models and no stores', async () => {
    const f = outside();
    expect(weatherRoute('GET', '/api/weather')).toBe(true);
    expect(weatherRoute('GET', '/api/history/stowe')).toBe(true);
    expect(weatherRoute('POST', '/api/weather')).toBe(false);
    expect(weatherRoute('GET', '/api/resort-status')).toBe(false);
    expect(weatherRoute('GET', '/api/lift-status/stratton')).toBe(true);   // #656: the resort's public feed only
    expect(weatherRoute('GET', '/api/avalanche/zermatt')).toBe(true);   // #1055
    expect((await setup().call('/api/weather?lat=1')).status).toBe(400);
    expect(asked(f).some((u) => new URL(u).hostname === 'skiwithme.builtbyroger.app')).toBe(false);
    const env = weatherEnv({ MAPS: 1, ASSETS: 2, RESORTLOG: 3, IP_SALT: 'x', FORECASTHIST: 4, ACCOUNTS: 5 });
    expect(env).toEqual({ MAPS: 1, ASSETS: 2, RESORTLOG: 3, IP_SALT: 'x', MODELS_PREFIX: 'preview/forecast/models', SNOW_PREFIX: 'preview/forecast/snow' });
  });

  it('settings that follow the account (#488): the test site\'s own accounts, never the live site', () => {
    expect(ownRoute('/api/settings')).toBe(true);
  });

  it('map help, reports, the Studio and store purchases: nothing is sent or stored', async () => {
    const s = setup(), f = outside();
    for (const path of ['/api/contrib', '/api/reports', '/api/waits/now', '/api/studio/publish', '/api/admin/usage/mail', '/api/apple/transaction', '/api/google/purchase']) {
      expect(ownRoute(path), path).toBe(false);
      expect(await (await s.post(path, {})).text(), path).toBe('{}');
    }
    expect(f).not.toHaveBeenCalled();
    expect(s.calls).toEqual([]);
  });
});

describe('everyone on the test site is a tester with a pass (owner, 2026-12-13 and 2026-12-29)', () => {
  it('/api/me says signed in with a pass, without asking the accounts', async () => {
    const s = setup();
    const me = await (await s.call('/api/me')).json();
    expect(me.signedIn && me.pass.active && me.paywall).toBe(true);
    expect(s.calls).toEqual([]);
  });

  it('after Sign out the phone is signed out for real, so a tester can sign in', async () => {
    const s = setup({}, { signOut: true });
    const res = await s.post('/api/auth/signout', {});
    expect(res.headers.get('set-cookie')).toContain('sw_preview_buy=1');
    const me = await (await s.call('/api/me', { headers: { cookie: 'sw_preview_buy=1' } })).json();
    expect(me.signedIn).toBe(false);
    expect((await s.call('/data/stowe/graph.json', { headers: { cookie: 'sw_preview_buy=1' } })).status).toBe(402);
  });

  it('signed in without a pass, or with a session that ended, still has the tester pass; a real pass is shown as it is', async () => {
    const me = async (answer) => (await setup({}, { me: answer }).call('/api/me', SIGNED)).json();
    expect(await me({ signedIn: true, email: 'tester@example.com', pass: null })).toMatchObject({ email: 'tester@example.com', pass: { active: true, comp: true } });
    expect(await me({ signedIn: true, email: 'tester@example.com', pass: { active: true, plan: 'crew' } })).toMatchObject({ pass: { plan: 'crew' } });
    expect(await me(null)).toMatchObject({ signedIn: true, pass: { active: true } });
    expect(await (await setup({}, { hasPass: false }).call('/data/stowe/graph.json', SIGNED)).text()).toBe('map');
    const buying = await (await setup({}, { me: { signedIn: true, email: 'tester@example.com', pass: null } }).call('/api/me', BUYING)).json();
    expect(buying.pass).toBe(null);
  });

  it('a group can be created without a sign-in', async () => {
    const res = await setup({}, { netAllow: true, signedIn: false, groupStart: { at: 1, until: 0 }, create: true }).post('/api/groups', {});
    expect(res.status).toBe(200);
    expect((await res.json()).code).toMatch(/^[A-Z0-9]{6}$/);
  });

  it('directions open without a sign-in', async () => {
    const s = setup({}, { hasPass: false });
    expect(await (await s.call('/data/stowe/graph.json')).text()).toBe('map');
  });
});

describe('maps on the test site', () => {
  it('come from the preview copy first, then the live one', async () => {
    const s = setup();
    expect(await (await s.call('/data/stowe/resort.json')).text()).toBe('map');
    expect(s.keys).toEqual(['preview/data/stowe/resort.json', 'data/stowe/resort.json']);
  });

  it('directions need a pass for a tester who is trying purchases', async () => {
    const none = setup({}, { hasPass: false });
    expect((await none.call('/data/stowe/graph.json', BUYING)).status).toBe(402);
    expect(none.keys).toEqual([]);
    const some = setup({}, { hasPass: true });
    expect(await (await some.call('/data/stowe/graph.json', BUYING)).text()).toBe('map');
    expect(some.keys).toEqual(['preview/data/stowe/graph.json', 'data/stowe/graph.json']);
  });
});

describe('the page says it is the test site', () => {
  it('every answer asks search engines to stay away', async () => {
    outside();
    for (const path of ['/', '/api/config', '/api/weather', '/data/stowe/resort.json']) expect((await setup().call(path)).headers.get('x-robots-tag'), path).toBe('noindex');
  });

  it('every page of the app can be marked', () => {
    for (const f of ['index.html', 'studio/index.html', 'public/about.html', ...['terms', 'privacy', 'refunds', 'credits'].map((p) => `public/legal/${p}.html`)]) {
      const out = markPage(readFileSync(f, 'utf8'));
      expect(out, f).toMatch(/<title>TEST: /);
      expect(out, f).toMatch(/<body[^>]*><div[^>]*>TEST SITE<\/div>/);
    }
    expect(markPage(readFileSync('index.html', 'utf8'))).toContain('name="apple-mobile-web-app-title" content="TEST SkiWithMe"');
    expect(() => markPage('<p>no head</p>')).toThrow(/cannot be marked/);
  });
});

describe('security headers (#323): the live site\'s, with the full policy enforced', () => {
  const REPORT = 'content-security-policy-report-only';
  /** Every live header with its live value, but the full policy under the enforcing name; `over`: a page's own values. */
  const expectHeaders = (res, what, over = {}) => {
    const enforced = res.headers.get('content-security-policy');
    expect(enforced, what).toContain("connect-src 'self' wss://preview.test ");   // the group connection here
    expect(enforced.replace(' wss://preview.test', ''), what).toBe(CSP);          // and nothing else differs
    expect(res.headers.has(REPORT), what).toBe(false);                            // the same policy twice would report twice
    for (const [k, v] of Object.entries({ ...SECURITY_HEADERS, ...over })) if (k !== REPORT && k !== 'content-security-policy') expect(res.headers.get(k), `${what}: ${k}`).toBe(v);
  };

  it('on every page and file, also one that is not found', async () => {
    for (const path of ['/', '/stowe', '/photos/stowe.jpg', '/icons/icon-192.png', '/data/stowe/resort.json', '/missing.js']) expectHeaders(await setup().call(path), path);
  });

  it('on directions refused without a pass, and on a file the browser already has', async () => {
    const refused = await setup({}, { hasPass: false }).call('/data/stowe/graph.json', BUYING);
    expect(refused.status).toBe(402);
    expectHeaders(refused, '402');
    const kept = await setup({ ASSETS: { fetch: async () => new Response(null, { status: 304 }) } }).call('/photos/stowe.jpg');
    expect(kept.status).toBe(304);
    expectHeaders(kept, '304');
  });

  it('on the server\'s own small pages, which keep their own referrer policy: their form needs it', async () => {
    for (const path of ['finish', 'revoke']) {
      const res = await setup({}, { loginEmail: 'tester@example.com', revokeValid: true }).call(`/api/auth/${path}?t=${'ab'.repeat(32)}`);
      expect(await res.text(), path).toContain('<form method="post"');
      expectHeaders(res, path, { 'referrer-policy': 'same-origin' });
    }
  });

  it('not on other answers from /api/, as on the live site', async () => {
    outside();
    for (const path of ['/api/config', '/api/weather']) expect((await setup().call(path)).headers.has('content-security-policy'), path).toBe(false);
  });

  it('a mountain\'s public page (#1022) is made here, from the preview copy of the map first, and says TEST SITE', async () => {
    const s = setup(), f = outside(), resort = JSON.stringify({ sources: {}, trails: [], lifts: [{ name: 'Preview Chair', kind: 'chair' }] });
    s.env.MAPS = { get: async (key) => (key === 'preview/data/stowe/resort.json' ? { body: resort } : null) };
    const res = await s.call('/mountains/stowe');
    expectHeaders(res, '/mountains/stowe');
    expect(res.headers.get('x-robots-tag')).toBe('noindex');
    const html = await res.text();
    expect(html).toContain('Preview Chair');
    expect(html).toContain('TEST SITE');
    expect((await s.call('/mountains/not-a-mountain')).status).toBe(404);
    expect(f).not.toHaveBeenCalled();
  });

  it('marketing links (/get/*) run on the test site with no provider token and no live fetch', async () => {
    const f = outside(), s = setup({ APPLE_PROVIDER_TOKEN: '999999' });
    const res = await s.call('/get/tiktok', { headers: { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)' } });
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('https://apps.apple.com/app/apple-store/id6837861984?ct=tiktok&mt=8');
    expect(res.headers.get('x-robots-tag')).toBe('noindex');
    expect(f).not.toHaveBeenCalled();
  });
});
