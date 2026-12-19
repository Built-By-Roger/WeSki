import { describe as group, it, expect, vi, afterEach } from 'vitest';
import { mfKey, piafCoverages, piafPlan, piafUrl, lonLatBox, readTiff, lzw, toMmPerHour, piafPixels, png, MF } from '../worker/radar_mf.js';
import { radarResponse } from '../worker/radar.js';
import { dbzOf, dbzOfRain, box, SIZE } from '../src/radar.js';

// Météo-France's PIAF nowcast (#558). Not yet tried against the real service: these tests check the reader against
// files made here in the shapes the service's description gives, and that anything unexpected falls back to the card as before.

const caps = (runs, name = 'TOTAL_PRECIPITATION_RATE__GROUND_OR_WATER_SURFACE') => `<?xml version="1.0"?><wcs:Capabilities><wcs:Contents>${
  runs.map((r) => `<wcs:CoverageSummary><wcs:CoverageId>${name}___${r.replace(/:/g, '.')}</wcs:CoverageId></wcs:CoverageSummary>`).join('')
}<wcs:CoverageSummary><wcs:CoverageId>TEMPERATURE__GROUND_OR_WATER_SURFACE___${runs[0].replace(/:/g, '.')}</wcs:CoverageId></wcs:CoverageSummary></wcs:Contents></wcs:Capabilities>`;
const runsTo = (endIso, n = 12) => Array.from({ length: n }, (_, k) => new Date(Date.parse(endIso) - (n - 1 - k) * 5 * 60e3).toISOString().replace(/\.\d+Z$/, 'Z'));

/** A GeoTIFF as Météo-France's WCS would send it: one band of 32-bit floats, in strips, with its place in degrees. */
async function tiff({ w, h, west, north, dx, dy, value, comp = 1, nodata = null }) {
  const raw = new Uint8Array(w * h * 4), dv = new DataView(raw.buffer);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) dv.setFloat32((y * w + x) * 4, value(x, y), true);
  let data = raw;
  if (comp === 8) data = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  if (comp === 5) data = lzwEncode(raw);
  const doubles = [[33550, [dx, dy, 0]], [33922, [0, 0, 0, west, north, 0]]];
  const tags = [[256, 4, [w]], [257, 4, [h]], [258, 3, [32]], [259, 3, [comp]], [262, 3, [1]], [273, 4, [0]], [277, 3, [1]], [278, 4, [h]], [279, 4, [data.length]], [339, 3, [3]]];
  if (nodata !== null) tags.push([42113, 2, [...`${nodata}\0`].map((c) => c.charCodeAt(0))]);
  const all = [...tags, ...doubles.map(([t, v]) => [t, 12, v])].sort((a, b) => a[0] - b[0]);
  const ifdAt = 8, ifdLen = 2 + all.length * 12 + 4;
  let extra = ifdAt + ifdLen;
  const extras = [], size = { 2: 1, 3: 2, 4: 4, 12: 8 };
  for (const t of all) if (t[2].length * size[t[1]] > 4) { t.off = extra; extra += t[2].length * size[t[1]]; extras.push(t); }
  const dataAt = extra, buf = new ArrayBuffer(dataAt + data.length), o = new DataView(buf);
  o.setUint16(0, 0x4949); o.setUint16(2, 42, true); o.setUint32(4, ifdAt, true); o.setUint16(ifdAt, all.length, true);
  all.forEach((t, k) => {
    const e = ifdAt + 2 + k * 12, vals = t[0] === 273 ? [dataAt] : t[2];
    o.setUint16(e, t[0], true); o.setUint16(e + 2, t[1], true); o.setUint32(e + 4, vals.length, true);
    const put = (at, v) => (t[1] === 3 ? o.setUint16(at, v, true) : t[1] === 4 ? o.setUint32(at, v, true) : t[1] === 12 ? o.setFloat64(at, v, true) : o.setUint8(at, v));
    if (t.off) { o.setUint32(e + 8, t.off, true); vals.forEach((v, i) => put(t.off + i * size[t[1]], v)); } else vals.forEach((v, i) => put(e + 8 + i * size[t[1]], v));
  });
  new Uint8Array(buf, dataAt).set(data);
  return buf;
}
/** TIFF LZW, to test the reader. */
function lzwEncode(bytes) {
  const out = [];
  let acc = 0, nbits = 0, width = 9, dict = new Map(), next = 258;
  const emit = (code) => { acc = (acc << width) | code; nbits += width; while (nbits >= 8) { out.push((acc >> (nbits - 8)) & 255); nbits -= 8; acc &= (1 << nbits) - 1; } };
  const reset = () => { dict = new Map(Array.from({ length: 256 }, (_, i) => [String.fromCharCode(i), i])); next = 258; width = 9; };
  reset(); emit(256);
  let w = '';
  for (const b of bytes) {
    const c = String.fromCharCode(b), wc = w + c;
    if (dict.has(wc)) { w = wc; continue; }
    emit(dict.get(w));
    dict.set(wc, next++);
    if (next >= 1 << width && width < 12) width++;
    if (next >= 4093) { emit(256); reset(); }
    w = c;
  }
  if (w) emit(dict.get(w));
  emit(257);
  if (nbits) out.push((acc << (8 - nbits)) & 255);
  return Uint8Array.from(out);
}

const VAL = { lat: '45.26', lon: '6.6' };   // Val Thorens
const now = Date.parse('2026-12-17T10:22:00Z');

group('Météo-France key', () => {
  it('reads METEOFRANCE_RADAR_KEY, else METEOFRANCE_API_KEY, else is off', () => {
    expect(mfKey({ METEOFRANCE_RADAR_KEY: 'a', METEOFRANCE_API_KEY: 'b' })).toBe('a');
    expect(mfKey({ METEOFRANCE_API_KEY: 'b' })).toBe('b');
    expect(mfKey({})).toBe('');
    expect(mfKey(undefined)).toBe('');
  });
});

group('Météo-France PIAF plan', () => {
  it('finds the precipitation rate and its runs in the capabilities', () => {
    const c = piafCoverages(caps(runsTo('2026-12-17T10:20:00Z')));
    expect(c.name).toBe('TOTAL_PRECIPITATION_RATE__GROUND_OR_WATER_SURFACE');
    expect(c.runs.at(-1)).toBe('2026-12-17T10:20:00Z');
    expect(piafCoverages('<html>error</html>')).toBeNull();
    expect(piafCoverages('')).toBeNull();
  });
  it('uses the newest run on a quarter hour: its start and those 20 and 40 minutes before as live, every 15 minutes to 3 hours as nowcast', () => {
    const p = piafPlan(caps(runsTo('2026-12-17T10:20:00Z')), now);
    expect(p.run).toBe('2026-12-17T10:15:00Z');
    expect(p.live.map((f) => f.time)).toEqual(['2026-12-17T09:35:00Z', '2026-12-17T09:55:00Z', '2026-12-17T10:15:00Z']);
    expect(p.nowcast).toHaveLength(12);
    expect(p.nowcast[0].time).toBe('2026-12-17T10:30:00Z');
    expect(p.nowcast.at(-1).time).toBe('2026-12-17T13:15:00Z');
    expect(p.nowcast[0].q).toBe('l=p&c=TOTAL_PRECIPITATION_RATE__GROUND_OR_WATER_SURFACE&r=2026-12-17T10:15:00Z&t=2026-12-17T10:30:00Z');
  });
  it('has no plan when the runs are old or missing', () => {
    expect(piafPlan(caps(runsTo('2026-12-17T07:00:00Z')), now)).toBeNull();
    expect(piafPlan('<x/>', now)).toBeNull();
  });
  it('asks only for a real time of a recent run, around the mountain', () => {
    const q = { ...VAL, c: 'TOTAL_PRECIPITATION_RATE__GROUND_OR_WATER_SURFACE', r: '2026-12-17T10:15:00Z', t: '2026-12-17T11:00:00Z' };
    const u = piafUrl(q, now);
    expect(u.startsWith(`${MF}/GetCoverage?`)).toBe(true);
    expect(u).toContain('coverageid=TOTAL_PRECIPITATION_RATE__GROUND_OR_WATER_SURFACE___2026-12-17T10.15.00Z');
    expect(u).toContain('subset=time(2026-12-17T11:00:00Z)');
    expect(u).toContain('format=image/tiff');
    const [w, s, e, n] = lonLatBox(45.26, 6.6);
    expect(u).toContain(`subset=lat(${s},${n})`);
    expect(u).toContain(`subset=long(${w},${e})`);
    expect(n - s).toBeGreaterThan(2.3);           // 260 km and a little
    expect(piafUrl({ ...q, t: '2026-12-17T14:00:00Z' }, now)).toBeNull();   // past 3 hours
    expect(piafUrl({ ...q, t: '2026-12-17T10:00:00Z' }, now)).toBeNull();   // before the run
    expect(piafUrl({ ...q, r: '2026-12-16T10:15:00Z' }, now)).toBeNull();   // old run
    expect(piafUrl({ ...q, c: 'X&evil=1' }, now)).toBeNull();
    expect(piafUrl({ ...q, lat: '40.7', lon: '-74' }, now)).toBeNull();       // not in the Alps' box
    expect(piafUrl({ ...q, t: '2026-12-17T11:01:00Z' }, now)).toBeNull();
  });
});

group('Météo-France pictures', () => {
  const [w, s, e, n] = lonLatBox(45.26, 6.6), dx = 0.01, dy = 0.01, W = Math.round((e - w) / dx), H = Math.round((n - s) / dy);
  // rain of 2 mm/h (in kg m-2 s-1) east of the mountain, nothing to the west
  const value = (x) => (w + x * dx > 6.6 ? 2 / 3600 : 0);
  for (const comp of [1, 8, 5]) {
    it(`reads a GeoTIFF of floats (compression ${comp})`, async () => {
      const t = await readTiff(await tiff({ w: W, h: H, west: w, north: n, dx, dy, value, comp }));
      expect(t.width).toBe(W);
      expect(t.height).toBe(H);
      expect(t.west).toBeCloseTo(w);
      expect(t.values[5]).toBe(0);
      expect(t.values[W - 5]).toBeCloseTo(2 / 3600, 8);
    });
  }
  it('takes no-data cells as unknown', async () => {
    const t = await readTiff(await tiff({ w: 4, h: 4, west: 6, north: 46, dx: 0.1, dy: 0.1, value: (x) => (x ? 1 : -999), nodata: -999 }));
    expect(Number.isNaN(t.values[0])).toBe(true);
    expect(t.values[1]).toBe(1);
  });
  it('refuses what is not a TIFF it can read', async () => {
    await expect(readTiff(new TextEncoder().encode('<ExceptionReport/>').buffer)).rejects.toThrow();
    const bad = new Uint8Array(await tiff({ w: 4, h: 4, west: 6, north: 46, dx: 0.1, dy: 0.1, value: () => 1 }));
    bad[0] = 0; bad[1] = 0;
    await expect(readTiff(bad.buffer)).rejects.toThrow();
  });
  it('turns rates into mm/h, whichever unit the grid is in', () => {
    expect(toMmPerHour('TOTAL_PRECIPITATION_RATE', [0, 0.001])(0.001)).toBeCloseTo(3.6);
    expect(toMmPerHour('TOTAL_PRECIPITATION_RATE', [0, 4])(4)).toBe(4);
    expect(toMmPerHour('TOTAL_WATER_PRECIPITATION', [0, 0.5])(0.5)).toBe(6);
  });
  it('draws the mountain\'s picture in the US radar colours, read back as the same strength', async () => {
    const t = await readTiff(await tiff({ w: W, h: H, west: w, north: n, dx, dy, value }));
    const px = piafPixels(t, 'TOTAL_PRECIPITATION_RATE__GROUND_OR_WATER_SURFACE', 45.26, 6.6);
    const at = (x, y) => [...px.subarray((y * SIZE + x) * 4, (y * SIZE + x) * 4 + 4)];
    expect(at(20, 130)[3]).toBe(0);                    // west: dry
    const east = at(240, 130);
    expect(east[3]).toBe(255);
    expect(dbzOf(east[0], east[1], east[2])).toBe(Math.round(dbzOfRain(2)));
    expect(box(45.26, 6.6)).toHaveLength(4);
  });
  it('refuses a square mostly outside the nowcast\'s area', async () => {
    const t = await readTiff(await tiff({ w: W, h: H, west: w, north: n, dx, dy, value: (x) => (x < W * 0.7 ? NaN : 0) }));
    expect(() => piafPixels(t, 'TOTAL_PRECIPITATION_RATE', 45.26, 6.6)).toThrow();
  });
  it('writes a PNG', async () => {
    const rgba = new Uint8Array(4 * 4 * 4).fill(200);
    const b = await png(rgba, 4, 4);
    expect([...b.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(String.fromCharCode(...b.subarray(12, 16))).toBe('IHDR');
    expect(lzw(lzwEncode(Uint8Array.from([1, 2, 3, 1, 2, 3, 1, 2, 3, 4])))).toEqual(Uint8Array.from([1, 2, 3, 1, 2, 3, 1, 2, 3, 4]));
  });
});

group('Météo-France on the server', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
  // the services the Alps' plan reads, answering with nothing useful: the card has no pictures (502), whatever the key
  const services = (mf) => async (u, init) => {
    const url = String(u);
    if (url.startsWith(MF)) return mf(url, init);
    return new Response('<x/>', { headers: { 'content-type': 'text/xml' } });
  };
  it('with no key, France is exactly the Alps: Météo-France is never asked', async () => {
    const asked = [];
    vi.stubGlobal('fetch', services((u) => { asked.push(u); return new Response('', { status: 500 }); }));
    const fr = await radarResponse(new URL('https://x/api/radar?src=fr'), { env: {} });
    const eu = await radarResponse(new URL('https://x/api/radar?src=eu'), { env: {} });
    expect(fr.status).toBe(eu.status);
    expect(asked).toEqual([]);
    const pic = await radarResponse(new URL(`https://x/api/radar/img?src=fr&l=p&c=TOTAL_PRECIPITATION_RATE&r=2026-12-17T10:15:00Z&t=2026-12-17T10:30:00Z&lat=45.26&lon=6.6`), { env: {} });
    expect(pic.status).toBe(400);
    expect(asked).toEqual([]);
  });
  it('with a key, sends it as the apikey header and adds its live pictures and nowcast; an error falls back to the Alps', async () => {
    vi.useFakeTimers({ now, toFake: ['Date'] });
    const heads = [];
    vi.stubGlobal('fetch', services((u, init) => { heads.push(init.headers); return new Response(caps(runsTo('2026-12-17T10:20:00Z')), { headers: { 'content-type': 'application/xml' } }); }));
    const res = await radarResponse(new URL('https://x/api/radar?src=fr'), { env: { METEOFRANCE_RADAR_KEY: 'k1' } });
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.mf).toBe(true);
    expect(body.live).toHaveLength(3);
    expect(body.nowcast).toHaveLength(12);
    expect(heads[0].apikey).toBe('k1');
    expect(heads[0]['user-agent']).toBe('weski-build');
    // the service refuses the key: the plan is the Alps' (here: no pictures at all), never an error from Météo-France
    vi.stubGlobal('fetch', services(() => new Response('{"code":"900902"}', { status: 401, headers: { 'content-type': 'application/json' } })));
    const off = await radarResponse(new URL('https://x/api/radar?src=fr'), { env: { METEOFRANCE_API_KEY: 'k2' } });
    expect(off.status).toBe(502);
  });
  it('a picture: the coverage read and drawn; a service error is a missing picture (502)', async () => {
    vi.useFakeTimers({ now, toFake: ['Date'] });
    const [w, s, e, n] = lonLatBox(45.26, 6.6);
    const file = await tiff({ w: Math.round((e - w) / 0.01), h: Math.round((n - s) / 0.01), west: w, north: n, dx: 0.01, dy: 0.01, value: () => 1 / 3600 });
    vi.stubGlobal('fetch', services(() => new Response(file, { headers: { 'content-type': 'image/tiff' } })));
    const q = 'src=fr&l=p&c=TOTAL_PRECIPITATION_RATE__GROUND_OR_WATER_SURFACE&r=2026-12-17T10:15:00Z&t=2026-12-17T10:30:00Z&lat=45.26&lon=6.6';
    const res = await radarResponse(new URL(`https://x/api/radar/img?${q}`), { env: { METEOFRANCE_RADAR_KEY: 'k' } });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
    expect([...new Uint8Array(await res.arrayBuffer()).subarray(1, 4)]).toEqual([80, 78, 71]);
    vi.stubGlobal('fetch', services(() => new Response('<ows:ExceptionReport/>', { headers: { 'content-type': 'application/xml' } })));
    expect((await radarResponse(new URL(`https://x/api/radar/img?${q}`), { env: { METEOFRANCE_RADAR_KEY: 'k' } })).status).toBe(502);
  });
});
