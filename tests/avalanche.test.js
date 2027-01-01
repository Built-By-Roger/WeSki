// The official avalanche level (#1055): only what the bulletin says, only while it holds, never a guess.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { readCaaml, readNve, pick, feedOf, avalancheResponse } from '../worker/avalanche.js';
import { regionsOf, mapPoints } from '../tools/avalanche_regions.mjs';
import { avalancheCard, avalancheSlot, validBulletins, officialSite, writerOf, asks } from '../src/avalanche.js';
import { webcamLink } from '../src/webcams.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const { places: REGIONS, names: NAMES } = read('worker/avalanche-regions.json'), INDEX = read('public/data/index.json'), WEBCAMS = read('src/webcams.json');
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
  it('picks the bulletin that holds now, the newest one, and the next one after it', () => {
    const e = (from, to, published = from) => ({ region: 'CH-1', from: NOW + from * H, to: NOW + to * H, published });
    const old = e(-30, -1), cur = e(-3, 5), corrected = e(-3, 5, NOW), next = e(5, 29), later = e(29, 53), far = e(40, 64);
    expect(pick([old, later, next, cur, corrected], 'CH-1', NOW)).toEqual([corrected, next, later]);
    expect(pick([old, next, e(5, 29, NOW)], 'CH-1', NOW)).toEqual([e(5, 29, NOW)]);
    expect(pick([old, far], 'CH-1', NOW)).toEqual([]);
    expect(pick([cur], 'CH-2', NOW)).toEqual([]);
    expect(pick(null, 'CH-1', NOW)).toEqual([]);
  });
  it('sends every part of a split day, and hides a bulletin only behind one published later', () => {
    const e = (from, to, level, published = 1) => ({ region: 'CH-1', from: NOW + from * H, to: NOW + to * H, published, ratings: [{ level }] });
    const levels = (...list) => pick(list, 'CH-1', NOW).map((b) => b.ratings[0].level);
    expect(levels(e(12, 24, 2), e(24, 36, 4))).toEqual([2, 4]);
    expect(levels(e(-12, 12, 4), e(-4, 12, 2))).toEqual([4, 2]);               // published together: neither replaces the other
    expect(levels(e(-12, 12, 4, null), e(-4, 12, 2, 5))).toEqual([4, 2]);      // not known when: no proof
    expect(levels(e(-12, 12, 4), e(-4, 12, 2, 5))).toEqual([2]);               // a real update
    expect(levels(e(12, 36, 4), e(12, 36, 3, 5), e(24, 36, 2, 9))).toEqual([3, 2]);
    expect(levels(e(-12, 12, 4), e(-4, 20, 2, 5))).toEqual([2]);
    expect(levels(e(-12, 12, 4), e(-1, 3, 2, 5))).toEqual([4, 2]);             // the longer one holds again after the short one
    expect(levels(e(12, 36, 4), e(12, 24, 2, 5))).toEqual([2, 4]);
    expect(levels(e(-1, 5, 3), e(-1, 5, 3))).toEqual([3]);
    expect(levels(...[1, 2, 3, 4, 5, 6, 7].map((i) => e(i, 20, 2)))).toEqual([]);
    expect(readCaaml(file(bulletin({ publicationTime: undefined })))[0].published).toBeNull();
  });
});

describe('/api/avalanche/<id>', () => {
  const places = { places: { one: 'CH-1111', two: 'CH-1111 IT-23-AO-01', gone: 'CH-9999', border: 'CH-1111 AT-08-04' }, names: { 'CH-1111': 'Valley', 'IT-23-AO-01': 'Aosta', 'CH-9999': 'Gone', 'AT-08-04': 'Verwall' } };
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
    expect((await ask('one', NOW + 5 * H)).body.bulletins).toEqual([{ region: 'CH-1111', name: 'Valley', provider: 'slf' }]);   // over: no old level
  });
  it('gives no level when a service fails, and leaves the other service alone', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const f = stub(async (url) => (String(url).includes('slf') ? new Response('no', { status: 503 }) : Response.json(file(bulletin({ regions: [{ regionID: 'IT-23-AO-01', name: 'Aosta' }] })))));
    const { body } = await ask('two');
    expect(body.bulletins[0]).toEqual({ region: 'CH-1111', name: 'Valley', provider: 'slf' });
    expect(body.bulletins[1]).toMatchObject({ provider: 'aineva', name: 'Aosta' });
    await ask('one');
    expect(f).toHaveBeenCalledTimes(2);   // the failure is remembered for a minute
  });
  it('sends tomorrow\'s bulletin along with today\'s, and names a part whose level we may not show', async () => {
    stub(async () => Response.json(file(bulletin(), bulletin({ validTime: { startTime: iso(NOW + 11 * H), endTime: iso(NOW + 35 * H) }, dangerRatings: [{ mainValue: 'high' }] }))));
    const { body, age } = await ask('border');
    expect(body.bulletins.map((b) => [b.region, b.from ?? b.missing, b.ratings?.[0].level])).toEqual([['CH-1111', NOW - 3 * H, 3], ['CH-1111', NOW + 11 * H, 4], ['AT-08-04', true, undefined]]);
    expect(age).toBe('public, max-age=300');
  });
  it('stops reading an answer that is too long, also when it does not say how long it is', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let sent = 0;
    stub(async () => new Response(new ReadableStream({ pull(c) { if (sent >= 40) c.close(); else { sent++; c.enqueue(new Uint8Array(1e6).fill(32)); } } })));
    expect((await ask('one')).body.bulletins).toEqual([{ region: 'CH-1111', name: 'Valley', provider: 'slf' }]);
    expect(sent).toBeLessThan(12);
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
  it('comes from every outline a part lies in, never from the nearest one', () => {
    const at = (...lons) => regionsOf(lons.map((lon) => [0.5, lon]), regions);
    expect([at(0.5, 0.6), at(0.5, 1.5), at(1.5, 0.5, 0.6), at(3, 1.5), at(3, 3)]).toEqual(['CH-1', 'CH-1 CH-2', 'CH-2 CH-1', 'CH-2', '']);
    expect([at(5.5, 0.5), at(0.5, 5.5, 5.6, 5.7, 1.5), at(5.5)]).toEqual(['CH-1 XX-1', 'CH-1 CH-2 XX-1', '']);   // the part we may not show stays named
  });
  it('is looked for along every lift and run, also between the two ends of a lift', () => {
    const proj = { lat0: 0.5, lon0: 0.5, xm: 0, ym: 0, clat: [0, 0, 1e-5], clon: [0, 1e-5] };
    for (const p of ['clat', 'clon']) proj[p] = [...proj[p], ...Array(10 - proj[p].length).fill(0)];
    const resort = { proj, grid: { nx: 2, ny: 2, cell: 1 }, lifts: [{ pts: [0, 0, 300000, 0] }], trails: [{ pts: [0, 0, 100, 0] }] };
    const points = mapPoints(resort, 1000);
    expect(points).toHaveLength(303);
    expect(regionsOf(points, regions)).toBe('CH-1 CH-2');   // ends beyond both
  });
  it('has the other side of the border and of the province for the known mountains', () => {
    expect(REGIONS['silvretta-arena-ischgl-samnaun'].split(' ')).toEqual(expect.arrayContaining(['AT-07-12', 'CH-7121']));
    expect(REGIONS['st-anton-st-christoph-stuben'].split(' ')).toEqual(expect.arrayContaining(['AT-07-07', 'AT-08-04']));
  });
  it('is one of a service we may show, credited, and its mountain has an official link too', () => {
    const cat = read('public/forecast/catalog-index.json'), countries = { CH: 'Switzerland', NO: 'Norway', AT: 'Austria', IT: 'Italy', LI: 'Liechtenstein', FR: 'France' };
    const rows = cat.rows.map((row) => Object.fromEntries(cat.fields.map((f, i) => [f, row[i]])));
    const byId = new Map([...rows.map((r) => [r.id, { ...r, country: countries[r.cc] }]), ...INDEX.map((r) => [r.id, r])]);
    for (const [id, list] of Object.entries(REGIONS)) {
      expect(id).toMatch(/^[a-z0-9-]{2,40}$/);
      expect(list.split(' ').some((region) => feedOf(region)), id).toBe(true);
      for (const region of list.split(' ')) { expect(!!feedOf(region), region).toBe(!!writerOf(region)); expect(NAMES[region], region).toBeTruthy(); }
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
    expect(validBulletins({ bulletins: [{ ...good, region: 'FR-1' }] })).toEqual([{ region: 'FR-1', name: good.name, missing: true }]);   // never a level we may not show
    expect(validBulletins({ bulletins: [good, { region: '<img>' }] })).toBeNull();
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
    expect(on('2026-12-31', Date.UTC(2026, 11, 30, 23))).toBe('');   // ends at midnight in Zurich: not a bulletin for the next day
  });
  const MID = Date.UTC(2026, 11, 30, 23), level = (n) => [{ level: n, above: null, below: null, part: 'all_day' }];
  const all = (bulletins, o = opts) => avalancheCard(place, { bulletins: validBulletins({ bulletins }) }, o, NOW);
  it('shows today\'s and tomorrow\'s bulletin each on its own day', () => {
    const two = [{ ...good, to: MID, ratings: level(2) }, { ...good, from: MID, to: MID + 24 * H, ratings: level(4) }];
    for (const html of [all(two), all(two, { ...opts, date: '2026-12-30' })]) { expect(html).toContain('Level 2'); expect(html).not.toContain('Level 4'); }
    const next = all(two, { ...opts, date: '2026-12-31' });
    expect(next).toContain('Level 4'); expect(next).not.toContain('Level 2');
    expect(next).toMatch(/Not valid yet: this level holds from Thu, Dec 31, 12:00/);
    expect(all(two)).not.toContain('Not valid yet');
    const split = [{ ...good, from: MID, to: MID + 12 * H, ratings: level(2) }, { ...good, from: MID + 12 * H, to: MID + 24 * H, ratings: level(4) }];
    for (const html of [all(split), all(split, { ...opts, date: '2026-12-31' })]) { expect(html).toContain('Level 2'); expect(html).toContain('Level 4'); }
    const only = all(two.slice(1));   // nothing for today: the sheet shows the next one, and says so
    expect(only).toContain('Level 4'); expect(only).toContain('Not valid yet');
    expect(all(two.slice(1), { ...opts, date: '2026-12-30' })).not.toMatch(/Level \d/);
  });
  it('shows a 17:00 to 17:00 bulletin on both its days, and keeps to its day when the clocks change', () => {
    const on = (from, to, now) => (date) => avalancheCard(place, { bulletins: validBulletins({ bulletins: [{ ...good, from, to }] }) }, { ...opts, date }, now).includes('Level 3');
    const evening = on(Date.UTC(2026, 11, 30, 16), Date.UTC(2026, 11, 31, 16), NOW);
    expect(['2026-12-30', '2026-12-31', '2027-01-01'].map(evening)).toEqual([true, true, false]);
    const spring = on(Date.UTC(2027, 2, 27, 23), Date.UTC(2027, 2, 28, 22), Date.UTC(2027, 2, 27, 12));   // a day of 23 hours in Zurich
    expect(['2027-03-27', '2027-03-28', '2027-03-29'].map(spring)).toEqual([false, true, false]);
  });
  it('shows every area by name, and says which has no level right now', () => {
    const five = ['A', 'B', 'C', 'D', 'E'].map((name, i) => ({ ...good, region: `CH-111${i}`, name: `Area ${name}`, ratings: level(i + 1) }));
    const html = all([...five, { region: 'CH-1119', name: 'Area F' }]);
    for (const [i, x] of ['A', 'B', 'C', 'D', 'E'].entries()) { expect(html).toContain(`Area ${x}`); expect(html).toContain(`Level ${i + 1} of 5`); }
    expect(html).toMatch(/Area F<\/b><\/p><p>The official level is not available right now/);
    expect(html.match(/class="av-source"/g)).toHaveLength(1);
  });
  it('says when a part lies where we may not show the level, before any level, with that area\'s bulletin', () => {
    const html = all([good, { region: 'AT-08-04', name: 'Verwall <West>', missing: true }, { region: 'SI-1', name: 'Karawanks', missing: true }]);
    expect(html).toContain('Part of this mountain lies in another area: <b translate="no">Verwall &lt;West&gt;, Karawanks</b>');
    expect(html.indexOf('Part of this mountain')).toBeLessThan(html.indexOf('Level 3'));
    for (const url of ['https://warnung.vorarlberg.at/', 'https://www.avalanches.org/']) expect(html).toContain(url);
  });
  it('keeps a linked source line outside the closed credits, for every service', () => {
    for (const [region, home] of [['CH-1111', 'https://www.slf.ch'], ['NO-3015', 'https://www.varsom.no'], ['AT-07-12', 'https://avalanche.report'], ['IT-32-BZ-01', 'https://avalanche.report'], ['AT-02-01', 'https://lawinen.report'], ['IT-23-AO-01', 'https://bollettini.aineva.it']])
      expect(all([{ ...good, region }]).replace(/<p data-info[\s\S]*?<\/p>/g, ''), region).toContain(`<p class="av-source">Source: <a href="${home}"`);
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
