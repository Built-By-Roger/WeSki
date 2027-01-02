// The mountains' public pages (worker/mountainpage.js, #1022): made from the map as it is now, only for mountains in the
// app's list, with the counts of the mountain's card and nothing that is hidden or part of the pass.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { mountainFacts, parseLight } from '../worker/mountainpage.js';
import { SECURITY_HEADERS } from '../worker/headers.js';
import { GONE } from '../src/resorts.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));
const worker = (await import('../worker/index.js')).default;

const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const INDEX = json('public/data/index.json'), CARDS = json('public/photos/cards.json'), JAY = readFileSync('public/data/jay-peak/resort.json', 'utf8');
const SITE = 'https://skiwithme.builtbyroger.app';
const run = (name, d, more = {}) => ({ name, d, pts: [1, 2, 3, 4], ...more });
const map = (more = {}) => ({
  sources: { terrain: 'Survey', map: '© OpenStreetMap contributors (ODbL)', surround: 'Tiles' },
  trails: [run('Main', 0)], lifts: [{ name: 'Big Chair', kind: 'chair', pts: [1, 2], towers: [3, 4] }], graph: { secret: 'way-to-ski' }, ...more,
});

/** Asks the Worker for a page, with these maps in the map storage ({ id: { map, etag } }). */
async function ask(path, maps = {}, init) {
  const waits = [], reads = [];
  const env = {
    ASSETS: { fetch: async () => new Response(JAY, { headers: { etag: '"jay"' } }) },
    MAPS: { get: async (key) => {
      reads.push(key);
      const m = maps[key.match(/^data\/(.+)\/resort\.json$/)?.[1]];
      return m ? { body: new Response(typeof m.map === 'string' ? m.map : JSON.stringify(m.map)).body, httpEtag: m.etag || '"1"' } : null;
    } },
  };
  const res = await worker.fetch(new Request(`https://app.test${path}`, init), env, { waitUntil: (p) => waits.push(p) });
  const html = await res.text();
  await Promise.all(waits);
  return { res, html, reads };
}
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('a mountain\'s page', () => {
  it('Jay Peak: its facts, picture, links, credits and the security headers', async () => {
    const { res, html } = await ask('/mountains/jay-peak');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('text/html; charset=utf-8');
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) expect(res.headers.get(k), k).toBe(v);
    expect(html).toContain('<title>Jay Peak trail map in 3D: runs and lifts | SkiWithMe</title>');
    expect(html).toMatch(/<meta name="description" content="Jay Peak, Vermont, USA, as a 3D ski map: 91 named runs and 9 lifts, 1,988 ft \/ 606 m of vertical/);
    expect(html).toContain(`<link rel="canonical" href="${SITE}/mountains/jay-peak" />`);
    expect(html).toContain('3,825 ft<small>1,166 m</small>');
    expect(html).toContain('<span translate="no">Aerial Tram</span>');
    expect(html).toContain('src="/photos/jay-peak.jpg"');
    expect(html).toContain('href="/?skip=jay-peak"');
    expect(html).toContain('href="/?skip=jay-peak&amp;forecast=1"');
    expect(html).toContain('not an official product of the resort');
    expect(html).toContain('© OpenStreetMap contributors (ODbL)');
    expect(html).toContain('USGS 3DEP 1 m LiDAR DEM');
    expect(html).not.toMatch(/<script|graph/i);
  });

  it('counts runs and lifts as the mountain\'s card does', () => {
    const f = mountainFacts(JSON.parse(JAY));
    expect({ runs: f.runs, lifts: f.lifts.length }).toEqual({ runs: CARDS['jay-peak'].runs, lifts: CARDS['jay-peak'].lifts });
    expect(f.split.reduce((a, b) => a + b, f.guesses)).toBe(f.runs);
  });

  it('leaves out what is hidden, counts a name once at its hardest part, and calls a run without a rating a guess', () => {
    const f = mountainFacts(map({
      trails: [run('Main', 0), run('Main', 2), run('Half', 1, { u: 1 }), run('Half', 1), run('Unknown', 1, { u: 1 }), run('Closed', 3, { hide: 'closed' }), run(null, 1)],
      lifts: [{ name: 'Big Chair', kind: 'chair' }, { name: 'Old Chair', kind: 'chair', hide: 'gone' }],
    }));
    expect(f).toMatchObject({ split: [0, 1, 1, 0], guesses: 1, runs: 3, lifts: [['Big Chair', 'chair']] });
  });

  it('says how many counted runs are not on the resort\'s trail map (a name with one listed piece is on it)', async () => {
    const off = { unof: true }, trails = [run('Main', 0), run('Both', 1, off), run('Both', 1), run('Trees', 2, off), run('Trees', 2, off), run('Gone', 2, { ...off, hide: 'x' })];
    const page = async (more) => (await ask('/mountains/stowe', { stowe: { map: map({ trails: [...trails, ...more] }) } })).html;
    const one = await page([]);
    expect(one).toContain('Runs by rating (3)');
    expect(one).toContain('1 of these is not on the resort’s trail map: its rating is unconfirmed.');
    expect(await page([run('Chute', 3, off)])).toContain('2 of these are not on the resort’s trail map: their ratings are unconfirmed.');
    expect((await ask('/mountains/stowe', { stowe: { map: map() } })).html).not.toContain('unconfirmed');
  });

  it('gets the same facts from the light reading of a map file as from all of it', () => {
    const light = parseLight(JAY);
    expect(light.buildings).toBeUndefined();
    expect(mountainFacts(light)).toEqual(mountainFacts(JSON.parse(JAY)));
  });

  it('shows the resort\'s own colours, the guess wording and the "not checked" note', async () => {
    const place = INDEX.find((p) => p.checked === false && /[A-Z]{2}$/.test(p.region) && !/USA$/.test(p.region));
    const { html } = await ask(`/mountains/${place.id}`, { [place.id]: { map: map({ scheme: 'eu', trails: [run('Rossa', 1, { c: 2 }), run('Boh', 1, { c: 1, u: 1 })] }) } });
    expect(html).toContain('</span>Red: <b>1</b>');
    expect(html).toContain('Rating not in the map data, shown as a guess: <b>1</b>');
    expect(html).toContain('Trail ratings not yet checked against the resort’s own list');
    expect(html).toContain(new Intl.DisplayNames(['en'], { type: 'region' }).of(place.region.slice(-2)));
  });

  it('says when the ski area does not run this winter, and has no page for a mountain that was taken out', async () => {
    const off = INDEX.find((p) => p.notRunning);
    expect((await ask(`/mountains/${off.id}`, { [off.id]: { map: map() } })).html).toContain(`This ski area does not run this winter (${off.notRunning}).`);
    expect((await ask('/mountains/stowe', { stowe: { map: map() } })).html).not.toContain('does not run this winter');
    expect((await ask(`/mountains/${GONE[0].id}`, { [GONE[0].id]: { map: map() } })).res.status).toBe(404);
  });

  it('says why there is no count when the map has no run names', async () => {
    const { html } = await ask('/mountains/stowe', { stowe: { map: map({ trails: [run(null, 1)] }) } });
    expect(html).toContain('no run names for this mountain');
    expect(html).not.toContain('named run');
  });

  it('escapes every text of the map data', async () => {
    const evil = '<img src=x onerror=alert(1)>"\'&';
    const { html } = await ask('/mountains/stowe', { stowe: { map: map({ lifts: [{ name: evil, kind: evil }], sources: { terrain: evil, map: evil, surround: evil } }) } });
    expect(html).not.toContain('<img src=x');
    expect(html.match(/&lt;img src=x onerror=alert\(1\)&gt;&quot;&#39;&amp;/g)).toHaveLength(4);
  });

  it('answers HEAD without a body and refuses other methods', async () => {
    const head = await ask('/mountains/jay-peak', {}, { method: 'HEAD' });
    expect([head.res.status, head.html]).toEqual([200, '']);
    expect((await ask('/mountains/jay-peak', {}, { method: 'POST' })).res.status).toBe(405);
  });
});

describe('mountains without a page', () => {
  it.each(['not-a-mountain', '..%2Fjay-peak', 'constructor'])('404 for %s, and no map file is read', async (id) => {
    const { res, html, reads } = await ask(`/mountains/${id}`);
    expect(res.status).toBe(404);
    expect(res.headers.get('content-security-policy')).toBe(SECURITY_HEADERS['content-security-policy']);
    expect(html).toContain('content="noindex"');
    expect(reads).toEqual([]);
  });

  it('404 for every mountain in the map storage that the app\'s list leaves out', async () => {
    const listed = new Set(INDEX.map((p) => p.id)), held = json('public/data/r2.json').ids.filter((id) => !listed.has(id));
    expect(held.length).toBeGreaterThan(0);
    for (const id of held) {
      const { res, reads } = await ask(`/mountains/${id}`, { [id]: { map: map() } });
      expect([id, res.status, reads]).toEqual([id, 404, []]);
    }
  });

  it('503, not an empty page, when the map file is missing or broken', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const maps of [{}, { stowe: { map: '<!doctype html>' } }]) {
      const { res } = await ask('/mountains/stowe', maps);
      expect(res.status).toBe(503);
      expect(res.headers.get('cache-control')).toBe('no-store');
    }
    expect(log).toHaveBeenCalledTimes(2);
  });
});

describe('what is kept in the cache', () => {
  it('the facts are read once per map version, and a pushed map shows at once', async () => {
    const kept = new Map();
    vi.stubGlobal('caches', { default: { match: async (r) => kept.get(r.url)?.clone(), put: async (r, res) => { kept.set(r.url, res); } } });
    const first = map(), second = map({ lifts: [{ name: 'New Gondola', kind: 'gondola' }] });
    expect((await ask('/mountains/stowe', { stowe: { map: first, etag: '"a"' } })).html).toContain('Big Chair');
    expect(kept.size).toBe(1);
    expect(await [...kept.values()][0].clone().text()).not.toMatch(/secret|pts/);
    // the same version: answered from the cache, so the file itself is not parsed again
    expect((await ask('/mountains/stowe', { stowe: { map: 'not read', etag: '"a"' } })).html).toContain('Big Chair');
    const pushed = (await ask('/mountains/stowe', { stowe: { map: second, etag: '"b"' } })).html;
    expect(pushed).toContain('New Gondola');
    expect(pushed).not.toContain('Big Chair');
  });
});

describe('a broken map file', () => {
  it('is read once, not on every visit, and its repair shows at once', async () => {
    const kept = new Map(), log = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('caches', { default: { match: async (r) => kept.get(r.url)?.clone(), put: async (r, res) => { kept.set(r.url, res); } } });
    expect((await ask('/mountains/stowe', { stowe: { map: '{broken', etag: '"a"' } })).res.status).toBe(503);
    expect((await ask('/mountains/stowe', { stowe: { map: map(), etag: '"a"' } })).res.status).toBe(503);
    expect(log.mock.calls[1].join(' ')).toContain('known from before');
    expect((await ask('/mountains/stowe', { stowe: { map: map(), etag: '"b"' } })).res.status).toBe(200);
  });
});

describe('finding the pages', () => {
  it('the sitemap lists every mountain once, and robots.txt points to it', async () => {
    const { res, html } = await ask('/sitemap.xml');
    expect(res.headers.get('content-type')).toContain('application/xml');
    const urls = [...html.matchAll(/<loc>(.+?)<\/loc>/g)].map((m) => m[1]);
    expect(urls.filter((u) => u.includes('/mountains/'))).toEqual(INDEX.map((p) => `${SITE}/mountains/${p.id}`));
    const robots = readFileSync('public/robots.txt', 'utf8');
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    expect(robots.match(/^Disallow:.*$/gm)).toEqual(['Disallow: /*?skip=', 'Disallow: /get/']);   // the pages themselves stay open
  });

  it('every mountain has the picture its page shows', () => {
    expect(INDEX.filter((p) => !existsSync(`public/photos/${p.id}.jpg`)).map((p) => p.id)).toEqual([]);
  });

  it('the live site sends these addresses to the Worker', () => {
    const first = readFileSync('wrangler.assets.jsonc', 'utf8').match(/"run_worker_first": (\[.*\])/)[1];
    expect(JSON.parse(first)).toEqual(expect.arrayContaining(['/mountains/*', '/sitemap.xml']));
  });
});
