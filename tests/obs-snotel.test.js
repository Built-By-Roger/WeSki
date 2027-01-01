import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { snotel, dataUrl } from '../worker/obs/snotel.js';
import { pickStation, historyWindow, HOUR } from '../worker/obs/common.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/${name}.json`, import.meta.url), 'utf8')).body;
const NOW = 1797478432181; // 2026-12-17T03:33:52Z, when the data fixtures were recorded

function stubIo(answer) {
  const calls = [];
  return { calls, env: {}, json: async (url) => { calls.push(url); return answer(url); }, text: async () => { throw new Error('no text'); } };
}
const dataIo = (body) => stubIo((url) => {
  if (url.includes('/stations?')) return fixture('snotel-stations').filter((s) => url.includes(encodeURIComponent(s.stationTriplet)));
  return body;
});

async function stations() {
  return snotel.listStations(stubIo(() => fixture('snotel-stations')));
}

describe('snotel adapter', () => {
  it('lists SNOTEL and the SCAN stations with snow depth, heights in metres, with the data time zone', async () => {
    const list = await stations();
    expect(list).toHaveLength(11);
    expect(list.some((s) => s.id === '2057:AL:SCAN' || s.id === '2092:KS:SCAN')).toBe(false);
    const tc = list.find((s) => s.id === '814:UT:SNTL');
    expect(tc).toMatchObject({ name: 'Thaynes Canyon', alt: 2822, hourly: true, depth: true, tz: -8 });
    expect(list.find((s) => s.id === '2041:VT:SCAN')).toMatchObject({ alt: 704, tz: -5 });
    for (const s of list) expect(s.id).toMatch(/^[A-Za-z0-9:_.-]{1,40}$/);
  });

  it('picks Thaynes Canyon for Park City and the Mount Mansfield SCAN station for Stowe', async () => {
    const list = await stations();
    expect(pickStation(list, { lat: 40.651, lon: -111.508, alt: 2800 }, snotel.window).id).toBe('814:UT:SNTL');
    expect(pickStation(list, { lat: 44.53, lon: -72.78, alt: 470 }, { ...snotel.window, want: 'depth' }).id).toBe('2041:VT:SCAN');
    expect(pickStation(list, { lat: 44.53, lon: -72.78, alt: 1339 }, snotel.window)).toBe(null); // the summit is 635 m higher
    expect(snotel.covers(40.65, -111.5)).toBe(true);
    expect(snotel.covers(46.5, 7.9)).toBe(false);
  });

  it('asks for the window in the station local standard time', () => {
    const url = dataUrl({ id: '814:UT:SNTL' }, NOW, -8);
    expect(decodeURIComponent(url.replace(/\+/g, ' '))).toContain('beginDate=2026-12-12 19:00&endDate=2026-12-16 19:00');
  });

  it('turns the Thaynes Canyon hours into rows (°F → °C, in → cm, PREC increments), one request', async () => {
    const list = await stations();
    const station = { ...list.find((s) => s.id === '814:UT:SNTL'), km: 2.9, gap: 22 };
    const io = dataIo(fixture('snotel-thaynes'));
    const rows = await snotel.hourly(station, { lat: 40.651, lon: -111.508, alt: 2800 }, NOW, io);
    expect(io.calls).toHaveLength(1);
    const { from, to } = historyWindow(NOW);
    expect(rows).toHaveLength(96);
    expect(rows[0].ms).toBe(from);
    expect(rows.at(-1).ms).toBe(to);
    const last = rows.at(-1); // local 18:00–19:00 PST = 02:00–03:00 UTC: 23.5 °F, 28 in, PREC 14.5 → 14.6 (no new high)
    expect(last).toMatchObject({ ms: Date.UTC(2026, 11, 17, 2), t: -4.6, depth: 71.1, snow: 0, rain: 0, wind: null, gust: null, vis: null, code: null, src: 'snotel', model: 'obs:814:UT:SNTL', issued: Date.UTC(2026, 11, 17, 3), km: 2.9, gap: 22 });
    const at = (ms) => rows.find((r) => r.ms === ms);
    expect(at(Date.UTC(2026, 11, 17, 0))).toMatchObject({ snow: 2.54, rain: 0 }); // 14.5 → 14.6 in at 19 °F
    expect(at(Date.UTC(2026, 11, 17, 1))).toMatchObject({ snow: null, rain: null }); // 14.6 → 14.5: a fall is not 0
    expect(at(Date.UTC(2026, 11, 14, 6))).toMatchObject({ snow: 2.54 }); // 14.3 → 14.4 in
    expect(rows.every((r) => r.wind === null && r.gust === null)).toBe(true);
  });

  it('corrects the temperature to the site height', async () => {
    const station = (await stations()).find((s) => s.id === '814:UT:SNTL');
    const low = await snotel.hourly(station, { lat: 40.65, lon: -111.5, alt: 2322 }, NOW, dataIo(fixture('snotel-thaynes')));
    expect(low.at(-1).t).toBe(-1.5); // (23.5 °F = −4.72 °C) + 500 m × 0.65 °C per 100 m
  });

  it('leaves missing readings null and never makes precipitation from a gap or a reset', async () => {
    const body = structuredClone(fixture('snotel-thaynes'));
    const series = (code) => body[0].data.find((d) => d.stationElement.elementCode === code).values;
    series('TOBS').splice(series('TOBS').findIndex((v) => v.date === '2026-12-16 19:00'), 1);
    series('SNWD').splice(series('SNWD').findIndex((v) => v.date === '2026-12-16 19:00'), 1);
    const prec = series('PREC');
    prec.splice(prec.findIndex((v) => v.date === '2026-12-16 17:00'), 1); // gap
    prec.find((v) => v.date === '2026-12-14 00:00').value = 2.0; // emptied gauge
    prec.filter((v) => v.date > '2026-12-14 00:00').forEach((v) => { v.value -= 12.4; });
    const station = (await stations()).find((s) => s.id === '814:UT:SNTL');
    const rows = await snotel.hourly(station, { lat: 40.651, lon: -111.508, alt: 2800 }, NOW, dataIo(body));
    const at = (ms) => rows.find((r) => r.ms === ms);
    // Last hour: no end reading of TOBS or SNWD; the temperature at its start (19.0 °F) still sets the phase. Without the
    // 17:00 reading (14.6 in) the rise 14.5 → 14.6 is the first above the highest total read, so it counts.
    expect(at(Date.UTC(2026, 11, 17, 2))).toMatchObject({ t: null, feels: null, depth: null, snow: 2.54, rain: 0 });
    expect(at(Date.UTC(2026, 11, 17, 0))).toMatchObject({ snow: null, rain: null });
    expect(at(Date.UTC(2026, 11, 17, 1))).toMatchObject({ snow: null, rain: null });
    expect(at(Date.UTC(2026, 11, 14, 7))).toMatchObject({ snow: null, rain: null }); // 14.4 → 2.0
    expect(at(Date.UTC(2026, 11, 14, 8)).snow).toBe(0); // after the reset the gauge counts from its new level
  });

  // Thaynes Canyon, 2026-12-26: 15.1, 3.4, 15.1 in. The app showed 297 cm of new snow in one hour at Deer Valley and Park City.
  describe('a gauge reading that is wrong for a while', () => {
    const run = async (change) => {
      const body = structuredClone(fixture('snotel-thaynes'));
      const prec = body[0].data.find((d) => d.stationElement.elementCode === 'PREC').values;
      change((date, f) => { const v = prec.find((x) => x.date === date); v.value = f(v.value); });
      const station = (await stations()).find((s) => s.id === '814:UT:SNTL');
      const rows = await snotel.hourly(station, { lat: 40.651, lon: -111.508, alt: 2800 }, NOW, dataIo(body));
      return { at: (ms) => rows.find((r) => r.ms === ms), most: Math.max(...rows.map((r) => r.snow ?? 0)) };
    };
    const clean = 2.54; // the most the untouched fixture gives in an hour

    it('is not new snow when the gauge drops for one hour and comes back', async () => {
      const { at, most } = await run((set) => set('2026-12-14 00:00', () => 3.4));
      expect(at(Date.UTC(2026, 11, 14, 7))).toMatchObject({ snow: null, rain: null }); // the drop
      expect(at(Date.UTC(2026, 11, 14, 8)).snow).toBe(0); // the way back
      expect(most).toBe(clean);
    });

    it('is not new snow when the low readings last several hours, and those hours stay unknown', async () => {
      const { at, most } = await run((set) => ['00', '01', '02'].forEach((h, i) => set(`2026-12-14 ${h}:00`, () => 3.4 + i / 10)));
      expect(at(Date.UTC(2026, 11, 14, 8)).snow).toBe(null);
      expect(at(Date.UTC(2026, 11, 14, 9)).snow).toBe(null);
      expect(most).toBe(clean);
    });

    it('is not new snow when the gauge reads far too high for one hour, or at the newest reading', async () => {
      const spike = await run((set) => set('2026-12-14 00:00', () => 27));
      expect(spike.at(Date.UTC(2026, 11, 14, 7)).snow).toBe(null);
      expect(spike.most).toBe(clean);
      const newest = await run((set) => set('2026-12-16 19:00', () => 27));
      expect(newest.at(Date.UTC(2026, 11, 17, 2)).snow).toBe(null);
      expect(newest.most).toBe(clean);
    });
  });

  it('gives no precipitation at SCAN stations, whose PREC is daily, but keeps their temperature and depth', async () => {
    const station = (await stations()).find((s) => s.id === '2041:VT:SCAN');
    const rows = await snotel.hourly(station, { lat: 44.53, lon: -72.78, alt: 704 }, NOW, dataIo(fixture('snotel-mansfield')));
    expect(rows).toHaveLength(96);
    expect(rows.every((r) => r.snow === null && r.rain === null)).toBe(true);
    expect(rows.at(-1)).toMatchObject({ ms: Date.UTC(2026, 11, 17, 2), t: -7.2, depth: 15.2 }); // 22:00 EST: 19 °F, 6 in
  });

  it('reads the latest depth with its change over 24 hours, from the same request', async () => {
    const list = await stations();
    const io = dataIo(fixture('snotel-thaynes'));
    const station = list.find((s) => s.id === '814:UT:SNTL');
    await snotel.hourly(station, { lat: 40.651, lon: -111.508, alt: 2800 }, NOW, io);
    expect(await snotel.depth(station, NOW, io)).toEqual({ cm: 71.1, at: Date.UTC(2026, 11, 17, 3), change24h: -2.5, sweMm: 165 });
    expect(new Set(io.calls).size).toBe(1);
    const vt = await snotel.depth(list.find((s) => s.id === '2041:VT:SCAN'), NOW, dataIo(fixture('snotel-mansfield')));
    expect(vt).toEqual({ cm: 15.2, at: Date.UTC(2026, 11, 17, 3), change24h: 15.2, sweMm: null });
  });

  it('knows the SNOTEL time zone from the station id, and asks for a SCAN station\'s (two requests)', async () => {
    const list = await stations();
    const tc = { id: '814:UT:SNTL', lat: 40.6235, lon: -111.53322, alt: 2822 }; // as the Worker's station table has it
    const io = dataIo(fixture('snotel-thaynes'));
    expect((await snotel.depth(tc, NOW, io)).at).toBe(Date.UTC(2026, 11, 17, 3));
    expect(io.calls).toHaveLength(1);
    const vt = { ...list.find((s) => s.id === '2041:VT:SCAN') };
    delete vt.tz;
    const io2 = dataIo(fixture('snotel-mansfield'));
    expect((await snotel.depth(vt, NOW, io2)).at).toBe(Date.UTC(2026, 11, 17, 3));
    expect(io2.calls).toHaveLength(2);
    expect(io2.calls[0]).toContain('/stations?stationTriplets=2041%3AVT%3ASCAN');
    expect(await snotel.depth(vt, NOW, stubIo(() => []))).toBe(null);
  });

  it('has no change24h when the day-old reading is missing', async () => {
    const body = structuredClone(fixture('snotel-thaynes'));
    const snwd = body[0].data.find((d) => d.stationElement.elementCode === 'SNWD').values;
    snwd.splice(snwd.findIndex((v) => v.date === '2026-12-15 19:00'), 1);
    const station = (await stations()).find((s) => s.id === '814:UT:SNTL');
    expect((await snotel.depth(station, NOW, dataIo(body))).change24h).toBe(null);
    expect(HOUR).toBe(3600e3);
  });
});
