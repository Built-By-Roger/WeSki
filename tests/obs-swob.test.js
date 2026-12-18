import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { swob, swobUrl } from '../worker/obs/swob.js';
import { historyWindow, pickStation } from '../worker/obs/common.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/${name}.json`, import.meta.url), 'utf8')).body;
const NOW = Date.parse('2026-12-17T03:40:00Z'); // the fixtures were recorded then
const H = 3600e3;

function stubIo(bodyFor) {
  const urls = [];
  return {
    urls,
    env: {},
    json: async (url) => { urls.push(url); const b = bodyFor(url); if (b instanceof Error) throw b; return b; },
    text: async (url) => { urls.push(url); return JSON.stringify(bodyFor(url)); },
  };
}

const listed = fixture('swob-stations');
async function stations() {
  const io = stubIo((url) => (url.includes('/swob-stations/') ? listed.stations : listed.hour));
  const list = await swob.listStations(io, NOW);
  return { list, io };
}
const byId = (list, id) => list.find((s) => s.id === id);

describe('swob (Environment and Climate Change Canada)', () => {
  it('lists the MSC stations with coordinates, height and what they report, in 5 requests', async () => {
    const { list, io } = await stations();
    expect(io.urls).toHaveLength(5);
    expect(list.every((s) => /^[A-Za-z0-9:_.-]{1,40}$/.test(s.id))).toBe(true);
    expect(byId(list, '1100875')).toMatchObject({ name: 'WHISTLER - NESTERS', alt: 662, hourly: true, depth: true });
    expect(byId(list, '11790J1')).toMatchObject({ name: 'YOHO PARK', alt: 1603, hourly: true, depth: true });
    expect(byId(list, '1086081')).toMatchObject({ depth: false }); // Pemberton Airport (winds) has no depth sensor
    expect(byId(list, '1048899')).toBeUndefined(); // NAV CANADA's Whistler station: not ECCC's own, left out
  });

  it('picks Nesters for the Whistler village and nothing for the Roundhouse (no station within 400 m of 1,835 m)', async () => {
    const { list } = await stations();
    const base = pickStation(list, { lat: 50.115, lon: -122.955, alt: 675 }, swob.window);
    expect(base).toMatchObject({ id: '1100875', gap: -13 });
    expect(base.km).toBeLessThan(2);
    expect(pickStation(list, { lat: 50.068, lon: -122.947, alt: 1835 }, swob.window)).toBeNull();
    expect(pickStation(list, { lat: 51.44, lon: -116.16, alt: 1650 }, { ...swob.window, want: 'depth' })).toMatchObject({ id: '11790J1' });
  });

  it('asks one URL for the window of hourly records, and reads Nesters hour by hour', async () => {
    const { from, to } = historyWindow(NOW);
    const io = stubIo(() => fixture('swob-1100875'));
    const site = { lat: 50.115, lon: -122.955, alt: 675 };
    const station = { id: '1100875', lat: 50.1289, lon: -122.9546, alt: 662, km: 1.5, gap: -13 };
    const rows = await swob.hourly(station, site, NOW, io);
    expect(io.urls).toEqual([swobUrl('1100875', from, to)]);
    expect(io.urls[0]).toContain('datetime=2026-12-13T04%3A00%3A00Z%2F2026-12-17T03%3A00%3A00Z');
    expect(rows).toHaveLength(96);
    expect(rows[0].ms).toBe(from);
    expect(rows.at(-1).ms).toBe(to);
    expect(rows.every((r, i) => i === 0 || r.ms === rows[i - 1].ms + H)).toBe(true);
    const at = (iso) => rows.find((r) => r.ms === Date.parse(iso));
    // the record stamped 2026-12-16T22:00Z (the hour before it): mean −0.3 °C, 0.9 mm → 0.9 cm of snow
    expect(at('2026-12-16T21:00:00Z')).toMatchObject({ snow: 0.9, rain: 0, depth: 0, src: 'swob', model: 'obs:1100875', km: 1.5, gap: -13 });
    // 2026-12-15T07:00Z record: +3.8 °C, 2.2 mm → rain; height corrected 662 → 675 m (−0.08 °C)
    expect(at('2026-12-15T06:00:00Z')).toMatchObject({ t: 3.7, snow: 0, rain: 2.2 });
    // Nesters has no 10 m wind and no visibility: they stay null, never 0
    expect(rows.every((r) => r.wind === null && r.gust === null && r.vis === null)).toBe(true);
    // the sensor's −1 on bare ground is 0 cm
    expect(at('2026-12-13T03:00:00Z').depth).toBe(0);
  });

  it('converts wind from km/h and corrects the temperature to the site (Yoho Park for Lake Louise)', async () => {
    const io = stubIo(() => fixture('swob-11790J1'));
    const station = { id: '11790J1', lat: 51.4429, lon: -116.3445, alt: 1603 };
    const rows = await swob.hourly(station, { lat: 51.44, lon: -116.16, alt: 1650 }, NOW, io);
    const last = rows.at(-1); // record 2026-12-17T03:00Z: −10.6 °C mean, 15.9 km/h, highest 39.3 km/h, 48 cm
    expect(last.ms).toBe(Date.parse('2026-12-17T02:00:00Z'));
    expect(last).toMatchObject({ t: -10.9, wind: 4.4, gust: 10.9, depth: 48, snow: 0, rain: 0 });
    expect(last.feels).toBeLessThan(last.t);
  });

  it('gives the latest depth and its 24-hour change from the same URL', async () => {
    const io = stubIo(() => fixture('swob-11790J1'));
    const station = { id: '11790J1', lat: 51.4429, lon: -116.3445, alt: 1603 };
    expect(await swob.depth(station, NOW, io)).toEqual({ cm: 48, at: Date.parse('2026-12-17T03:00:00Z'), change24h: -2 });
    expect(io.urls).toHaveLength(1);
    await swob.hourly(station, { alt: 1603 }, NOW, io);
    expect(new Set(io.urls).size).toBe(1); // hourly() and depth() share one cached URL
  });

  it('leaves precipitation null when the hour has none, and returns nothing when the source fails', async () => {
    const body = structuredClone(fixture('swob-11790J1'));
    for (const f of body.features) delete f.properties.pcpn_amt_pst1hr;
    const rows = await swob.hourly({ id: '11790J1', alt: 1603 }, { alt: 1603 }, NOW, stubIo(() => body));
    expect(rows.length).toBe(96);
    expect(rows.every((r) => r.snow === null && r.rain === null)).toBe(true);
    expect(await swob.hourly({ id: '11790J1', alt: 1603 }, { alt: 1603 }, NOW, stubIo(() => new Error('down')))).toEqual([]);
    expect(await swob.depth({ id: '11790J1', alt: 1603 }, NOW, stubIo(() => ({ unexpected: true })))).toBeNull();
  });

  it('follows a next page at most twice (3 requests in all)', async () => {
    const page = { ...fixture('swob-11790J1'), numberMatched: 10000, links: [{ rel: 'next', href: 'https://api.weather.gc.ca/collections/swob-realtime/items?offset=150' }] };
    const io = stubIo(() => page);
    await swob.hourly({ id: '11790J1', alt: 1603 }, { alt: 1603 }, NOW, io);
    expect(io.urls).toHaveLength(3);
  });

  it('covers Canada only and needs no key', () => {
    expect(swob.covers(50.07, -122.95)).toBe(true);
    expect(swob.covers(42.87, 140.69)).toBe(false);
    expect(swob.needsSecret).toBeNull();
    expect(swob.window).toEqual({ maxKm: 20, maxGapM: 400 });
  });
});
