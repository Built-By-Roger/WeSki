// The official avalanche level (#1055): only what the bulletin says, only while it holds, never a guess.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { readCaaml, readNve, pick, feedOf, avalancheResponse } from '../worker/avalanche.js';
import { regionsOf } from '../tools/avalanche_regions.mjs';
import { avalancheCard, avalancheSlot, validBulletins, officialSite, writerOf, asks } from '../src/avalanche.js';
import { webcamLink } from '../src/webcams.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const REGIONS = read('worker/avalanche-regions.json'), INDEX = read('public/data/index.json'), WEBCAMS = read('src/webcams.json');
const NOW = Date.UTC(2026, 11, 30, 12), H = 3600e3;
const iso = (ms) => new Date(ms).toISOString();
const bulletin = (over = {}) => ({
  publicationTime: iso(NOW - 4 * H), validTime: { startTime: iso(NOW - 3 * H), endTime: iso(NOW + 5 * H) },
  regions: [{ regionID: 'CH-1111', name: 'Test valley' }],
  dangerRatings: [{ mainValue: 'considerable', elevation: { lowerBound: '2200' } }, { mainValue: 'moderate', elevation: { upperBound: '2200' }, validTimePeriod: 'later' }], ...over,
});
const file = (...b) => ({ bulletins: b });

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('reading a bulletin', () => {
  it('takes the levels, heights and times as they are', () => {
    expect(readCaaml(file(bulletin()))).toEqual([{ region: 'CH-1111', name: 'Test valley', from: NOW - 3 * H, to: NOW + 5 * H, published: NOW - 4 * H,
      ratings: [{ level: 3, above: 2200, below: null, part: 'all_day' }, { level: 2, above: null, below: 2200, part: 'later' }] }]);
    expect(readCaaml(file(bulletin({ dangerRatings: [{ mainValue: 'no_rating', elevation: { lowerBound: 'treeline' } }] })))[0].ratings).toEqual([{ level: 0, above: 'treeline', below: null, part: 'all_day' }]);
  });
  it('drops a whole bulletin with anything unknown in it, and keeps the others', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const bad = [
      { dangerRatings: [{ mainValue: 'considerable' }, { mainValue: 'extreme' }] }, { dangerRatings: [{ mainValue: 'constructor' }] }, { dangerRatings: [] }, { dangerRatings: undefined },
      { dangerRatings: [{ mainValue: 'low', elevation: { lowerBound: '<b>' } }] }, { dangerRatings: [{ mainValue: 'low', validTimePeriod: 'night' }] },
      { validTime: {} }, { validTime: { startTime: iso(NOW), endTime: iso(NOW - H) } }, { validTime: { startTime: iso(NOW), endTime: iso(NOW + 900 * H) } },
      { regions: [{ regionID: 'x', name: 'y' }] }, { regions: [{ regionID: 'CH-1', name: {} }] }, { regions: undefined },
    ];
    for (const b of bad) expect(readCaaml(file(bulletin(b), bulletin()))).toHaveLength(1);
    expect(() => readCaaml({})).toThrow();
  });
  it('reads Norway\'s warnings in Norwegian time, summer and winter, without the tendency', () => {
    const w = (o) => ({ RegionId: 3028, RegionName: 'Jotunheimen', DangerLevel: '3', ValidFrom: '2026-12-30T00:00:00', ValidTo: '2026-12-30T23:59:59', PublishTime: '2026-12-29T15:00:00.123', IsTendency: false, ...o });
    const [a] = readNve([w(), w({ IsTendency: true })]);
    expect(iso(a.from)).toBe('2026-12-29T23:00:00.000Z');
    expect(a).toMatchObject({ region: 'NO-3028', ratings: [{ level: 3, above: null, below: null, part: 'all_day' }] });
    expect(iso(readNve([w({ ValidFrom: '2026-05-01T00:00:00', ValidTo: '2026-05-01T23:59:59' })])[0].from)).toBe('2026-04-30T22:00:00.000Z');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(readNve([w({ DangerLevel: '6' }), w({ DangerLevel: null })])).toEqual([]);
  });
  it('picks the bulletin that holds now, the newest one, else the next if it starts soon', () => {
    const e = (from, to, published = from) => ({ region: 'CH-1', from: NOW + from * H, to: NOW + to * H, published });
    const old = e(-30, -1), cur = e(-3, 5), corrected = e(-3, 5, NOW), next = e(5, 29), far = e(20, 44);
    expect(pick([old, next, cur, corrected], 'CH-1', NOW)).toBe(corrected);
    expect(pick([old, next], 'CH-1', NOW)).toBe(next);
    expect(pick([old, far], 'CH-1', NOW)).toBeNull();
    expect(pick([cur], 'CH-2', NOW)).toBeNull();
    expect(pick(null, 'CH-1', NOW)).toBeNull();
  });
});

describe('/api/avalanche/<id>', () => {
  const places = { one: 'CH-1111', two: 'CH-1111 IT-23-AO-01', gone: 'CH-9999' };
  const stub = (answer) => {
    const store = new Map();
    vi.stubGlobal('caches', { default: { match: async (k) => store.get(k.url)?.clone(), put: async (k, v) => { store.set(k.url, v.clone()); } } });
    const f = vi.fn(answer); vi.stubGlobal('fetch', f); return f;
  };
  const ask = async (id, now = NOW) => { const r = await avalancheResponse(id, now, places); return { body: await r.json(), age: r.headers.get('cache-control') }; };

  it('shares one copy of the file and names itself', async () => {
    const f = stub(async () => Response.json(file(bulletin())));
    const { body, age } = await ask('one');
    expect(body.bulletins[0]).toMatchObject({ region: 'CH-1111', provider: 'slf', name: 'Test valley', to: NOW + 5 * H });
    expect(age).toBe('public, max-age=300');
    await ask('gone');
    expect(f).toHaveBeenCalledTimes(1);
    expect(f.mock.calls[0][1].headers['user-agent']).toMatch(/weski-build/);
    expect((await ask('one', NOW + 5 * H - 20e3)).age).toBe('public, max-age=20');   // never kept past its end
    expect((await ask('one', NOW + 5 * H)).body.bulletins).toEqual([{ region: 'CH-1111', provider: 'slf' }]);   // over: no old level
  });
  it('gives no level when a service fails, and leaves the other service alone', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const f = stub(async (url) => (String(url).includes('slf') ? new Response('no', { status: 503 }) : Response.json(file(bulletin({ regions: [{ regionID: 'IT-23-AO-01', name: 'Aosta' }] })))));
    const { body } = await ask('two');
    expect(body.bulletins[0]).toEqual({ region: 'CH-1111', provider: 'slf' });
    expect(body.bulletins[1]).toMatchObject({ provider: 'aineva', name: 'Aosta' });
    await ask('one');
    expect(f).toHaveBeenCalledTimes(2);   // the failure is remembered for a minute
  });
  it('asks nobody about a mountain with no service', async () => {
    const f = stub();
    for (const id of ['nowhere', 'constructor']) expect((await ask(id)).body).toEqual({ bulletins: [] });
    expect(f).not.toHaveBeenCalled();
  });
});

describe('the region of each mountain', () => {
  const box = (id, x, closed) => ({ id, closed, polygons: [[[[x, 0], [x + 1, 0], [x + 1, 1], [x, 1]]]] });
  const regions = [box('XX-1', 5, true), box('CH-1', 0), box('CH-2', 1)];
  it('comes from the outline the summit and base lie in, never from the nearest one', () => {
    const at = (lon, baseLon) => regionsOf({ lat: 0.5, lon, baseLat: 0.5, baseLon }, regions);
    expect([at(0.5, 0.6), at(0.5, 1.5), at(3, 1.5), at(3, 3), at(5.5, 0.5)]).toEqual(['CH-1', 'CH-1 CH-2', 'CH-2', '', '']);
  });
  it('is one of a service we may show, credited, and its mountain has an official link too', () => {
    const cat = read('public/forecast/catalog-index.json'), countries = { CH: 'Switzerland', NO: 'Norway', AT: 'Austria', IT: 'Italy', LI: 'Liechtenstein', FR: 'France' };
    const rows = cat.rows.map((row) => Object.fromEntries(cat.fields.map((f, i) => [f, row[i]])));
    const byId = new Map([...rows.map((r) => [r.id, { ...r, country: countries[r.cc] }]), ...INDEX.map((r) => [r.id, r])]);
    for (const [id, list] of Object.entries(REGIONS)) {
      expect(id).toMatch(/^[a-z0-9-]{2,40}$/);
      expect(list.split(' ').length).toBeLessThanOrEqual(2);
      for (const region of list.split(' ')) { expect(feedOf(region), region).toBeTruthy(); expect(writerOf(region), region).toBeTruthy(); }
      const p = byId.get(id);
      // the catalog has no country for one Norwegian lift, and Slovenia for Sella Nevea in Italy
      if (p && p.cc !== 'SI' && p.region !== '' && p.region !== null) { expect(asks(p), id).toBe(true); expect(officialSite(p), `${id}: ${p.region}`).toBeTruthy(); }
    }
  });
});

describe('the card', () => {
  const place = { id: 'one', region: 'Valais, Switzerland', lat: 46, lon: 7.7, tz: 'Europe/Zurich' };
  const opts = { height: (m) => `${m} m`, locale: 'en' };
  const good = { region: 'CH-1111', name: 'Test <valley>', from: NOW - 3 * H, to: NOW + 5 * H, ratings: [{ level: 3, above: 2200, below: null, part: 'later' }, { level: 2, above: null, below: 2200, part: 'all_day' }] };
  const card = (b, o = opts, now = NOW) => avalancheCard(place, { bulletins: validBulletins({ bulletins: [b] }) }, o, now);

  it('shows level, word, heights, area, validity, credit and link', () => {
    const html = card(good);
    for (const s of ['Level 3 of 5: considerable', 'Above 2200 m · later in the day', 'Level 2 of 5: moderate', 'Below 2200 m', 'Test &lt;valley&gt;', 'Valid from', '6:00', 'SLF', 'CC BY 4.0', 'https://whiterisk.ch/en/conditions', 'href="https://www.slf.ch"', '/legal/credits#avalanche', 'outside the marked runs', 'ski patrol decide']) expect(html).toContain(s);
    expect(html).not.toContain('<valley>');
  });
  it('shows no level once the bulletin is over, or when anything in it is odd', () => {
    const odd = [{ ...good, ratings: [{ ...good.ratings[0], level: 6 }] }, { ...good, ratings: [{ ...good.ratings[0], above: '<img>' }] }, { ...good, ratings: undefined }, { ...good, name: 5 }];
    for (const html of [card(good, opts, good.to), ...odd.map((b) => card(b))]) { expect(html).toContain('not available right now'); expect(html).not.toMatch(/Level \d|<img/); }
    expect(validBulletins({})).toBeNull();
    expect(validBulletins({ bulletins: [{ ...good, region: 'FR-1' }] })).toEqual([]);
  });
  it('says that no level does not mean safe', () => {
    expect(card({ ...good, ratings: [{ level: 0, above: null, below: null, part: 'all_day' }] })).toContain('does not mean it is safe');
  });
  it('is on another day only when a bulletin reaches into it', () => {
    const on = (date, to) => card({ ...good, to }, { ...opts, date });
    expect(on('2026-12-30', good.to)).toContain('Level 3');
    expect(on('2026-12-31', good.to)).toBe('');
    expect(on('2026-12-31', NOW + 20 * H)).toContain('Level 3');
    expect(on('2026-12-29', good.to)).toBe('');
  });
  it('is only a link where we may not show the level, and nothing where we know no site', () => {
    const vail = { id: 'vail', region: 'Colorado, USA', lat: 39.6, lon: -106.4, tz: 'America/Denver' };
    const html = avalancheSlot(vail, opts);
    expect(html).toContain('We do not show the level');
    expect(html).toContain('https://avalanche.org/');
    expect(html).not.toMatch(/Level \d/);
    expect(avalancheCard({ id: 'x', region: 'Vermont, USA' }, undefined, opts, NOW)).toBe('');
    expect(avalancheSlot({ id: 'pin-1', pin: true }, opts)).toBe('');
    expect(officialSite({ region: 'Colorado', country: 'United States' })).toEqual(officialSite(vail));
    expect(officialSite({ region: 'Bavaria, Germany', lat: 49 })).toBeNull();
  });
  it('drops the level it had when a new look fails', async () => {
    vi.useFakeTimers({ now: NOW });
    const slot = { dataset: { av: 'one' }, innerHTML: '' };
    vi.stubGlobal('document', { querySelectorAll: () => [slot] });
    vi.stubGlobal('fetch', async () => Response.json({ bulletins: [good] }));
    expect(avalancheSlot(place, opts)).toContain('Loading');
    await vi.waitFor(() => expect(slot.innerHTML).toContain('Level 3'));
    vi.setSystemTime(NOW + H);
    vi.stubGlobal('fetch', async () => { throw new Error('offline'); });
    avalancheSlot(place, opts);
    await vi.waitFor(() => expect(slot.innerHTML).toContain('not available right now'));
    expect(slot.innerHTML).not.toMatch(/Level \d/);
    vi.useRealTimers();
  });
});

describe('webcams', () => {
  it('are https pages, one for each mountain that has a map, never a picture', () => {
    const ids = new Set(INDEX.map((r) => r.id)), all = Object.entries(WEBCAMS);
    expect(all.length).toBeGreaterThanOrEqual(40);
    expect(new Set(Object.values(WEBCAMS)).size).toBe(all.length);
    for (const [id, url] of all) {
      expect(ids.has(id), id).toBe(true);
      expect(new URL(url).protocol, id).toBe('https:');
      expect(url).not.toMatch(/\.(jpe?g|png|gif|webp|mp4|m3u8)|[<>"'\s]/i);
    }
  });
  it('open outside the app, and there is no link for the others', () => {
    expect(webcamLink('zermatt')).toMatch(/target="_blank" rel="noopener noreferrer"/);
    expect([webcamLink('nowhere'), webcamLink('constructor'), webcamLink(undefined)]).toEqual(['', '', '']);
  });
});
