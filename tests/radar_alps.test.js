// The Swiss and Austrian mountains' own radar (#561): worker/radar_alps.js, src/radar_alps.js and their hooks.
import { describe as group, it, expect, vi, afterEach } from 'vitest';
import { alpsPlan, alpsKey, alpsIndex, forgetAlps } from '../worker/radar_alps.js';
import { alpsPick, alpsApply, alpsCoverage, dbzOfAlps, swissSees, germanSees, insideArea, wholeBox } from '../src/radar_alps.js';
import { radarResponse } from '../worker/radar.js';
import { toGrid, dbzOfDe, dbzOfEuModel } from '../src/radar.js';

const coverage = (p) => alpsCoverage(p);
import INDEX from '../public/data/index.json';

const NOW = Date.parse('2026-12-17T05:02:00Z');
const MS = { bb: [356222, 5411438, 1330622, 6335438], area: [43.65, 3.2, 49.35, 11.95] };
const GS = { bb: [902801, 5702171, 1973801, 6355971], area: [45.51, 8.11, 49.47, 17.73] };
const msTimes = (from, n) => Array.from({ length: n }, (_, k) => new Date(Date.parse(from) + k * 5 * 60e3).toISOString().replace('.000', ''));
const gsTimes = (run, n = 12) => Array.from({ length: n }, (_, k) => new Date(Date.parse(run) + (k + 1) * 15 * 60e3).toISOString().replace('.000', ''));
const INDEXFILE = { made: '2026-12-17T05:00:00Z', ms: { ...MS, frames: msTimes('2026-12-17T03:00:00Z', 25) }, gs: { ...GS, run: '2026-12-17T04:45:00Z', frames: gsTimes('2026-12-17T04:45:00Z') } };
const place = (id) => INDEX.find((r) => r.id === id);

afterEach(() => { vi.unstubAllGlobals(); forgetAlps(); });

group('the Alps\' radar from R2: what the server offers', () => {
  it('offers the newest MeteoSwiss picture and those 20 and 40 minutes before it, and the nowcast from now on', () => {
    const p = alpsPlan(INDEXFILE, NOW);
    expect(p.ms.live.map((f) => f.time)).toEqual(['2026-12-17T04:20:00Z', '2026-12-17T04:40:00Z', '2026-12-17T05:00:00Z']);
    expect(p.ms.live[2].q).toBe('l=a&k=ms&t=2026-12-17T05:00:00Z');
    expect(p.gs.frames.length).toBe(12);
    expect(p.gs.frames[0]).toEqual({ time: '2026-12-17T05:00:00Z', q: 'l=a&k=gs&r=2026-12-17T04:45:00Z&t=2026-12-17T05:00:00Z' });
    expect(p.sig).toBe('2026-12-17T05:00:00Z|2026-12-17T04:45:00Z');
  });
  it('leaves out what is missing, too old or not well formed, and offers nothing when nothing is left', () => {
    expect(alpsPlan(null, NOW)).toBe(null);
    expect(alpsPlan({}, NOW)).toBe(null);
    expect(alpsPlan(INDEXFILE, NOW + 5 * 3600e3)).toBe(null);                  // everything over 3 hours old
    const oldRun = alpsPlan({ ...INDEXFILE, gs: { ...INDEXFILE.gs, run: '2026-12-17T02:45:00Z', frames: gsTimes('2026-12-17T02:45:00Z') } }, NOW);
    expect(oldRun.gs).toBeUndefined();                                         // a nowcast over 90 minutes old
    expect(oldRun.ms.live.length).toBe(3);
    expect(alpsPlan({ ms: { ...MS, bb: [1, 2, 3], frames: INDEXFILE.ms.frames } }, NOW)).toBe(null);
    expect(alpsPlan({ ms: { ...MS, frames: ['2026-12-17T05:01:00Z', '../x', 7] } }, NOW)).toBe(null);
  });
  it('turns a picture request into an R2 key only for pictures it keeps', () => {
    expect(alpsKey({ l: 'a', k: 'ms', t: '2026-12-17T05:00:00Z' }, 'radar/alps', NOW)).toBe('radar/alps/ms/202612170500.png');
    expect(alpsKey({ l: 'a', k: 'gs', r: '2026-12-17T04:45:00Z', t: '2026-12-17T07:45:00Z' }, 'preview/radar/alps', NOW)).toBe('preview/radar/alps/gs/202612170445/202612170745.png');
    expect(alpsKey({ l: 'a', k: 'gs', r: '2026-12-17T04:45:00Z', t: '2026-12-17T08:00:00Z' }, 'radar/alps', NOW)).toBe(null);   // past the run's 3 hours
    expect(alpsKey({ l: 'a', k: 'gs', r: '2026-12-17T04:50:00Z', t: '2026-12-17T05:00:00Z' }, 'radar/alps', NOW)).toBe(null);   // not a quarter hour
    expect(alpsKey({ l: 'a', k: 'ms', t: '2026-12-17T01:00:00Z' }, 'radar/alps', NOW)).toBe(null);   // too old
    expect(alpsKey({ l: 'a', k: 'ms', t: '2026-12-17T05:00:00Z/../../x' }, 'radar/alps', NOW)).toBe(null);
    expect(alpsKey({ l: 'a', k: 'xx', t: '2026-12-17T05:00:00Z' }, 'radar/alps', NOW)).toBe(null);
    expect(alpsKey({ l: 'a', k: 'ms', t: '2026-12-17T05:00:00Z' }, 'data/x', NOW)).toBe(null);       // only the radar's own prefixes
  });
});

/** A stand-in for the R2 bucket: keys -> text or bytes. */
const bucket = (files) => ({ get: async (k) => (Object.hasOwn(files, k) ? { text: async () => files[k], arrayBuffer: async () => new TextEncoder().encode(files[k]).buffer } : null) });

group('the Alps\' radar through /api/radar', () => {
  const DWD_CAPS = '<Dimension name="REFERENCE_TIME" default="2026-12-17T04:55:00Z">2026-12-17T04:55:00Z</Dimension>';
  const dwd = () => vi.stubGlobal('fetch', async (u) => new Response(String(u).includes('GetCapabilities') ? DWD_CAPS : 'png', { headers: { 'content-type': String(u).includes('GetCapabilities') ? 'text/xml' : 'image/png' } }));
  it('adds `alps` to the Alps\' answer from the prefix it is given, and is as before without it', async () => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
    dwd();
    const env = { MAPS: bucket({ 'preview/radar/alps/index.json': JSON.stringify(INDEXFILE) }) };
    const a = await (await radarResponse(new URL('https://x/api/radar?src=eu'), { env: { ...env, RADAR_ALPS_PREFIX: 'preview/radar/alps' } })).json();
    expect(a.alps.ms.live.length).toBe(3);
    expect(a.alps.gs.frames.length).toBe(12);
    forgetAlps();
    const live = await (await radarResponse(new URL('https://x/api/radar?src=eu'), { env })).json();   // the live prefix is empty
    expect(live.alps).toBeUndefined();
    expect(live.live.length).toBeGreaterThan(0);
    forgetAlps();
    const none = await (await radarResponse(new URL('https://x/api/radar?src=eu'))).json();            // no bucket at all
    expect(none.alps).toBeUndefined();
    forgetAlps();
    const broken = await (await radarResponse(new URL('https://x/api/radar?src=eu'), { env: { MAPS: bucket({ 'radar/alps/index.json': '{not json' }) } })).json();
    expect(broken.alps).toBeUndefined();
    vi.useRealTimers();
  });
  it('serves a kept picture from R2 and answers 404 for one it does not have', async () => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
    const env = { MAPS: bucket({ 'radar/alps/ms/202612170500.png': 'PNG' }) };
    const ok = await radarResponse(new URL('https://x/api/radar/img?src=eu&l=a&k=ms&t=2026-12-17T05:00:00Z'), { env });
    expect(ok.status).toBe(200);
    expect(ok.headers.get('content-type')).toBe('image/png');
    expect(await ok.text()).toBe('PNG');
    expect((await radarResponse(new URL('https://x/api/radar/img?src=eu&l=a&k=ms&t=2026-12-17T04:55:00Z'), { env })).status).toBe(404);
    expect((await radarResponse(new URL('https://x/api/radar/img?src=eu&l=a&k=ms&t=bad'), { env })).status).toBe(404);
    expect((await radarResponse(new URL('https://x/api/radar/img?src=eu&l=a&k=ms&t=2026-12-17T05:00:00Z'), { env, allow: async () => false })).status).toBe(429);
    vi.useRealTimers();
  });
  it('reads the index once a minute at most', async () => {
    let reads = 0;
    const env = { MAPS: { get: async () => { reads++; return { text: async () => JSON.stringify(INDEXFILE) }; } } };
    await alpsIndex(env, 'radar/alps', NOW);
    await alpsIndex(env, 'radar/alps', NOW + 30e3);
    expect(reads).toBe(1);
    await alpsIndex(env, 'radar/alps', NOW + 61e3);
    expect(reads).toBe(2);
    expect(await alpsIndex(env, '../secret', NOW)).toBe(null);
  });
});

group('how well a radar sees the Swiss and Austrian mountains', () => {
  it('counts MeteoSwiss\'s radars there: the lower beam wins, never above limited', () => {
    expect(alpsCoverage(place('zermatt'))).toMatchObject({ tier: 'limited', site: 'Monte Lema', swissOnly: true });
    expect(alpsCoverage(place('4-vallees-verbier-la-tzoumaz-nendaz-veys'))).toMatchObject({ tier: 'limited', swissOnly: true });
    expect(alpsCoverage(place('pizol'))).toMatchObject({ tier: 'limited', site: 'Albis', swissOnly: false });
    expect(alpsCoverage(place('st-anton-st-christoph-stuben'))).toMatchObject({ tier: 'limited', site: 'Memmingen', swissOnly: false });
    expect(alpsCoverage(place('hochkar')).tier).toBe('poor');                       // eastern Austria: no radar within reach
    expect(alpsCoverage(place('brevent-flegere-chamonix')).tier).toBe('poor');      // France: as before
    expect(alpsCoverage(place('brevent-flegere-chamonix')).swissOnly).toBeUndefined();
    for (const r of INDEX) if (/Switzerland|Austria/.test(r.region || '')) expect(['limited', 'poor']).toContain(alpsCoverage(r).tier);
  });
  it('tells the Alps\' own pixels from the German radar\'s and ICON-EU\'s colours', () => {
    expect(dbzOfDe(40, 0, 0)).toBe(40);
    expect(dbzOfEuModel(40, 0, 0)).toBe(40);
    expect(dbzOfDe(0xfe, 0, 0)).toBeGreaterThan(40);         // DWD's own 30 to 45 mm/h red, read as before
    expect(dbzOfEuModel(0xa0, 0, 0)).toBeGreaterThan(40);
    expect(dbzOfDe(0x33, 0xff, 0xff)).toBeLessThan(15);      // its lightest step
  });
  it('reads a picture\'s box only from an Alps picture address', () => {
    expect(wholeBox('/api/radar/img?src=eu&l=a&k=ms&t=x&bb=1,2,3,4')).toEqual([1, 2, 3, 4]);
    expect(wholeBox('/api/radar/img?src=eu&l=b&t=x&bb=1,2,3,4')).toBe(null);
    expect(wholeBox('/api/radar/img?src=eu&l=a&k=ms&t=x&bb=3,2,1,4')).toBe(null);
    expect(wholeBox('/api/radar/img?src=eu&l=a&k=ms&t=x')).toBe(null);
  });
});

group('which pictures a mountain shows (src/radar_alps.js)', () => {
  const alps = alpsPlan(INDEXFILE, NOW);
  const dwdLive = [{ time: '2026-12-17T04:55:00Z', q: 'l=b&t=2026-12-17T04:55:00Z' }];
  const icon = ['05', '06', '07', '08', '09'].map((h) => ({ time: `2026-12-17T${h}:00:00Z`, q: `l=f&t=${h}`, soft: 6 }));
  it('St. Anton: MeteoSwiss live, the Austrian nowcast for 3 hours, then ICON-EU', () => {
    const p = place('st-anton-st-christoph-stuben'), cov = coverage(p);
    expect(swissSees(p) && germanSees(p)).toBe(true);
    const r = alpsPick(alps, p, cov, dwdLive, icon, NOW);
    expect(r.past.map((f) => f.q)).toEqual(alps.ms.live.map((f) => `${f.q}&bb=${MS.bb.join(',')}`));
    expect(wholeBox(`/api/radar/img?src=eu&lat=47.16&lon=10.21&${r.past[0].q}`)).toEqual(MS.bb);
    expect(r.past[0].bb).toEqual(MS.bb);
    expect(r.nowcast).toBe(true);
    // 05:15 to 07:45: the 05:00 picture would repeat the newest live one's time
    expect(r.next.slice(0, 11).every((f) => f.bb === GS.bb)).toBe(true);
    expect(r.next[0].time).toBe('2026-12-17T05:15:00Z');
    expect(r.next.slice(11).map((f) => f.time)).toEqual(['2026-12-17T08:00:00Z', '2026-12-17T09:00:00Z']);   // the nowcast ends 07:45
  });
  it('Zermatt: MeteoSwiss live (no German radar reaches it), no nowcast (outside its area), ICON-EU after', () => {
    const p = place('zermatt'), cov = coverage(p);
    expect(germanSees(p)).toBe(false);
    expect(insideArea(GS.area, p, 0.3)).toBe(false);
    const r = alpsPick(alps, p, cov, dwdLive, icon, NOW);
    expect(r.past.map((f) => f.time)).toEqual(alps.ms.live.map((f) => f.time));
    expect(r.nowcast).toBe(false);
    expect(r.next).toBe(icon);
    // without MeteoSwiss's pictures it has no live picture at all (the German composite is empty there), as before #561
    expect(alpsPick(null, p, cov, dwdLive, icon, NOW).past).toEqual([]);
    expect(alpsPick({ gs: alps.gs }, p, cov, dwdLive, icon, NOW).past).toEqual([]);
  });
  it('Kitzbuehel (no Swiss radar within reach) keeps the German radar; the far east of Austria gets the nowcast only', () => {
    const k = place('kitzski');
    expect(alpsPick(alps, k, coverage(k), dwdLive, icon, NOW).past).toBe(dwdLive);
    const h = place('hochkar'), cov = coverage(h);
    expect(cov.tier).toBe('poor');
    const r = alpsPick(alps, h, cov, [], icon, NOW);
    expect(r.past).toEqual([]);
    expect(r.nowcast).toBe(true);
  });
  it('changes nothing outside Switzerland and Austria', () => {
    for (const id of ['brevent-flegere-chamonix', 'alta-badia', 'garmisch-classic']) {
      const p = place(id);
      expect(alpsPick(alps, p, coverage(p), dwdLive, icon, NOW)).toEqual({ past: dwdLive, next: icon, nowcast: false });
    }
  });
  it('never puts a nowcast picture before the newest live one', () => {
    const p = place('st-anton-st-christoph-stuben');
    const late = { ...alps, ms: { ...alps.ms, live: [{ time: '2026-12-17T05:20:00Z', q: 'x' }] } };
    const r = alpsPick(late, p, coverage(p), [], icon, NOW);
    expect(Date.parse(r.next[0].time)).toBeGreaterThan(Date.parse('2026-12-17T05:20:00Z'));
  });
  it('puts them into the answer the card reads, and keeps what the answer was for the refresh', () => {
    const p = place('zermatt'), plan = { src: 'eu', live: [{ time: '2026-12-17T04:55:00Z', q: 'l=b&t=2026-12-17T04:55:00Z' }], future: icon, made: '2026-12-17T00:00:00Z', alps };
    const sig = `2026-12-17T04:55:00Z|2026-12-17T00:00:00Z|${icon.at(-1).q}|${alps.sig}`;
    expect(alpsApply(plan, p, coverage(p), NOW)).toEqual({ nowcast: false });
    expect(plan.live.every((f) => f.bb === MS.bb)).toBe(true);
    expect(plan.alpsSig).toBe(sig);
    expect(alpsApply({ live: [], future: [] }, place('brevent-flegere-chamonix'), alpsCoverage(place('brevent-flegere-chamonix')), NOW)).toBe(null);
  });
  it('reads a picture\'s strength from its red value', () => {
    expect(dbzOfAlps(30, 0, 0)).toBe(30);
    expect(dbzOfAlps(3, 0, 0)).toBe(-99);
    expect(dbzOfAlps(30, 1, 0)).toBe(-99);
    const img = new Uint8ClampedArray(4 * 4 * 4);
    img.set([24, 0, 0, 255], 4 * 5);
    const g = toGrid(img, null, 4, true, dbzOfAlps);
    expect(g.dbz[5]).toBe(24);
    expect(g.snow[5]).toBe(1);
  });
});
