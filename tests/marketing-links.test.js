// Marketing source links (worker/links.js, docs/MARKETING_LINKS.md): /get/<source> counts a tap per source and day
// in the usage totals, keeps nothing about the visitor, and sends iPhone, Android and computers to the right place.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { SOURCE_RE, storeFor, linkTarget } from '../worker/links.js';
import { flush, MAX_LINK_KEYS } from '../worker/usage.js';
import { linkTaps, fromWorker } from '../tools/usage/collect.mjs';
import { assessAll, report } from '../tools/usage/assess.mjs';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));
const worker = (await import('../worker/index.js')).default;
const { Accounts, MAX_LINK_SOURCES } = await import('../worker/stores.js');
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');

const UA = {
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 360.0',
  pinterestIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Pinterest/iOS',
  ipad: 'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
  android: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15',
  preview: 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
  pinterestBot: 'Pinterestbot/1.0 (+https://www.pinterest.com/bot.html)',
  slackBot: 'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)',
};

afterEach(async () => {
  flush({ ACCOUNTS: { idFromName: (n) => n, get: () => ({ addUsage: async () => {} }) } }, null, { force: true });
  await Promise.resolve();
});

/** Calls the Worker, then forces the counts out and returns what reached the usage store. */
async function tap(path, ua, more = {}) {
  const sent = [];
  const env = { ACCOUNTS: { idFromName: (n) => n, get: () => ({ addUsage: async (day, b) => { sent.push(b); } }) }, ...more };
  const res = await worker.fetch(new Request(`https://app.test${path}`, { headers: ua ? { 'user-agent': ua } : {} }), env, { waitUntil() {} });
  flush(env, null, { force: true });
  await Promise.resolve();
  return { res, sent: Object.assign({}, ...sent) };
}

describe('source names', () => {
  it('takes short lowercase names with digits and dashes only', () => {
    for (const ok of ['tiktok', 'ad-ig-stowe', 'creator-1', 'x', 'a'.repeat(32)]) expect(SOURCE_RE.test(ok), ok).toBe(true);
    for (const bad of ['', '-tiktok', 'tiktok-', 'tik_tok', 'tik tok', 'TikTok', 'a'.repeat(33), 'a/b', 'é']) expect(SOURCE_RE.test(bad), bad).toBe(false);
  });
});

describe('where a tap goes', () => {
  it('tells the phone apart by its browser name', () => {
    expect(storeFor(UA.iphone)).toBe('apple');
    expect(storeFor(UA.ipad)).toBe('apple');
    expect(storeFor(UA.android)).toBe('google');
    expect(storeFor(UA.mac)).toBe('web');
    expect(storeFor('')).toBe('web');
  });
  it('the App Store with Apple\'s campaign fields, pt only once it is set', () => {
    expect(linkTarget('apple', 'tiktok', {})).toBe('https://apps.apple.com/app/apple-store/id6837861984?ct=tiktok&mt=8');
    expect(linkTarget('apple', 'tiktok', { providerToken: '123456' })).toBe('https://apps.apple.com/app/apple-store/id6837861984?pt=123456&ct=tiktok&mt=8');
    expect(linkTarget('apple', 'tiktok', { providerToken: 'not a number' })).toBe('https://apps.apple.com/app/apple-store/id6837861984?ct=tiktok&mt=8');
    expect(linkTarget('apple', null, {})).toBe('https://apps.apple.com/app/apple-store/id6837861984');
    expect(linkTarget('apple', null, { providerToken: '123456' })).toBe('https://apps.apple.com/app/apple-store/id6837861984');
  });
  it('Google Play with the referrer encoded', () => {
    expect(linkTarget('google', 'ad-tiktok', {})).toBe('https://play.google.com/store/apps/details?id=app.builtbyroger.skiwithme&referrer=utm_source%3Dad-tiktok%26utm_medium%3Dsocial');
    expect(linkTarget('google', null, {})).toBe('https://play.google.com/store/apps/details?id=app.builtbyroger.skiwithme');
  });
  it('a computer to the about page\'s store links', () => {
    expect(linkTarget('web', 'reddit', { origin: 'https://app.test' })).toBe('https://app.test/about.html#get');
  });
});

describe('the route', () => {
  it('counts one tap for the source and redirects, keeping nothing about the visitor', async () => {
    const { res, sent } = await tap('/get/tiktok', UA.iphone, { APPLE_PROVIDER_TOKEN: '987' });
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('https://apps.apple.com/app/apple-store/id6837861984?pt=987&ct=tiktok&mt=8');
    expect(res.headers.get('set-cookie')).toBe(null);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('strict-transport-security')).toContain('max-age=');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(sent).toEqual({ 'get:tiktok': 1 });
  });
  it('Android, in-app browsers, and computers', async () => {
    const droid = await tap('/get/instagram', UA.android);
    expect(droid.res.status).toBe(302);
    expect(droid.res.headers.get('location')).toBe('https://play.google.com/store/apps/details?id=app.builtbyroger.skiwithme&referrer=utm_source%3Dinstagram%26utm_medium%3Dsocial');
    expect(droid.sent).toEqual({ 'get:instagram': 1 });
    const pin = await tap('/get/pinterest', UA.pinterestIos);
    expect(pin.res.status).toBe(302);
    expect(pin.sent).toEqual({ 'get:pinterest': 1 });
    const web = await tap('/get/Reddit/', UA.mac);
    expect(web.res.headers.get('location')).toBe('https://app.test/about.html#get');
    expect(web.sent).toEqual({ 'get:reddit': 1 });
  });
  it('a bad name still redirects, without campaign fields and uncounted', async () => {
    const { res, sent } = await tap('/get/<script>', UA.iphone, { APPLE_PROVIDER_TOKEN: '987' });
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('https://apps.apple.com/app/apple-store/id6837861984');
    expect(sent).toEqual({});
  });
  it('link previews, prefetches and HEAD requests are not taps; POST is refused', async () => {
    for (const bot of [UA.preview, UA.pinterestBot, UA.slackBot]) {
      const r = await tap('/get/facebook', bot);
      expect(r.res.status).toBe(302);
      expect(r.sent).toEqual({});
    }
    const sent = [];
    const env = { ACCOUNTS: { idFromName: (n) => n, get: () => ({ addUsage: async (day, b) => { sent.push(b); } }) } };
    const pre = await worker.fetch(new Request('https://app.test/get/facebook', { headers: { 'user-agent': UA.iphone, 'sec-purpose': 'prefetch' } }), env, { waitUntil() {} });
    expect(pre.status).toBe(302);
    const head = await worker.fetch(new Request('https://app.test/get/facebook', { method: 'HEAD', headers: { 'user-agent': UA.iphone } }), env, { waitUntil() {} });
    expect(head.status).toBe(302);
    const post = await worker.fetch(new Request('https://app.test/get/facebook', { method: 'POST', headers: { 'user-agent': UA.iphone } }), env, { waitUntil() {} });
    expect(post.status).toBe(405);
    expect(post.headers.get('allow')).toBe('GET, HEAD');
    flush(env, null, { force: true });
    await Promise.resolve();
    expect(sent).toEqual([]);
  });
  it('too many different names in memory count as get:other', async () => {
    const sent = [];
    const env = { ACCOUNTS: { idFromName: (n) => n, get: () => ({ addUsage: async (day, b) => { sent.push(b); } }) } };
    for (let i = 0; i < MAX_LINK_KEYS + 5; i++) await worker.fetch(new Request(`https://app.test/get/s${i}`, { headers: { 'user-agent': UA.mac } }), env, { waitUntil() {} });
    flush(env, null, { force: true });
    await Promise.resolve();
    const all = Object.assign({}, ...sent);
    expect(Object.keys(all).filter((k) => k.startsWith('get:s'))).toHaveLength(MAX_LINK_KEYS);
    expect(all['get:other']).toBe(5);
  });
});

describe('the store', () => {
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
  const day = new Date().toISOString().slice(0, 10);
  it('keeps taps per source and day, and caps how many sources a day', () => {
    const s = new Accounts({ storage: { sql: fakeSql() } }, {});
    s.addUsage(day, { 'get:other': 2, 'get:tiktok': 2, 'get:ad-ig-stowe': 1, 'req:map': 3 });
    s.addUsage(day, { 'get:tiktok': 1, 'get:BAD': 1, 'get:a/b': 1, 'get:-bad': 1, 'get:': 1 });
    expect(s.usage(day)[day]).toEqual({ 'get:other': 2, 'get:tiktok': 3, 'get:ad-ig-stowe': 1, 'req:map': 3 });
    const many = Object.fromEntries(Array.from({ length: 99 }, (_, i) => [`get:x${i}`, 1]));
    s.addUsage(day, many);
    s.addUsage(day, Object.fromEntries(Array.from({ length: 99 }, (_, i) => [`get:y${i}`, 1])));
    s.addUsage(day, { 'get:tiktok': 1, 'get:late': 4 });
    const got = s.usage(day)[day];
    expect(Object.keys(got).filter((k) => k.startsWith('get:') && k !== 'get:other')).toHaveLength(MAX_LINK_SOURCES);
    expect(got['get:tiktok']).toBe(4);   // a source already stored keeps counting
    expect(got['get:late']).toBe(undefined);
    expect(got['get:other']).toBe(6);
  });
});

describe('the owner\'s report', () => {
  const days = {
    '2026-12-10': { 'get:tiktok': 50 },
    '2026-12-14': { 'get:tiktok': 3, 'get:reddit': 1, 'req:map': 9 },
    '2026-12-18': { 'get:tiktok': 2, 'get:instagram': 7 },
    '2026-12-19': { 'get:tiktok': 100 },
  };
  it('adds up yesterday and the last 7 full days per source', () => {
    expect(linkTaps(days, '2026-12-19')).toEqual([['instagram', 7, 7], ['tiktok', 2, 5], ['reddit', 0, 1]]);
  });
  it('prints them as a table in the usage report, capped so large lists stay under GitHub limits', () => {
    const md = report(assessAll({ series: {}, links: linkTaps(days, '2026-12-19') }, { today: '2026-12-19' }));
    expect(md).toContain('### Marketing links: taps per source');
    expect(md).toContain('| instagram | 7 | 7 |');
    expect(report(assessAll({ series: {} }, { today: '2026-12-19' }))).not.toContain('Marketing links');
    const manyLinks = Array.from({ length: 45 }, (_, i) => [`s${i}`, 1, 50 - i]);
    const capped = report(assessAll({ series: {}, links: manyLinks }, { today: '2026-12-19' }));
    expect(capped).toContain('| s0 | 1 | 50 |');
    expect(capped).toContain('| s29 | 1 | 21 |');
    expect(capped).not.toContain('| s30 |');
    expect(capped).toContain('| other (15 more) | 15 | 195 |');
  });
  it('wires links through fromWorker()', async () => {
    const fetchFn = async () => new Response(JSON.stringify({ days }), { status: 200 });
    const out = await fromWorker({ today: '2026-12-19', app: 'https://app.test', secret: 'sec', fetchFn });
    expect(out.links).toEqual([['instagram', 7, 7], ['tiktok', 2, 5], ['reddit', 0, 1]]);
  });
});
