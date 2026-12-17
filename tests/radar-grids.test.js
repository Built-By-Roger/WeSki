// Fresher US forecast pictures (#559): grids made by tools/radar_jobs/grids.py, served by worker/radar_grids.js.
import { describe as group, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { gzipSync, inflateSync } from 'node:zlib';
import { hrrrFuture, gridPicture, palettePng, sampling, runKey, forgetGrids } from '../worker/radar_grids.js';
import { radarResponse } from '../worker/radar.js';
import { box, project, SIZE, dbzOfForecast, N0Q_HEX } from '../src/radar.js';

const R = 6378137;
const mx = (lon) => (R * lon * Math.PI) / 180;
const my = (lat) => R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const iso = (t) => new Date(t).toISOString().replace(/\.\d+Z$/, 'Z');

/** A run the way grids.py writes it: one frame every 15 minutes from 15 to 900, each in gzipped bands. */
function makeRun(runIso, paint) {
  const grid = { x0: Math.round(mx(-127)), y0: Math.round(my(51.5)), px: 4000, w: 1740, h: 1020, band: 64 };
  const parts = [], frames = [];
  let pos = 0;
  for (let m = 15; m <= 900; m += 15) {
    const cells = new Uint8Array(grid.w * grid.h);
    paint?.(cells, grid, m);
    const o = [];
    for (let r = 0; r < grid.h; r += grid.band) {
      const blob = gzipSync(cells.subarray(r * grid.w, Math.min(grid.h, r + grid.band) * grid.w));
      o.push(pos); parts.push(blob); pos += blob.length;
    }
    o.push(pos);
    frames.push({ time: iso(Date.parse(runIso) + m * 60e3), m, o });
  }
  return { manifest: { v: 1, source: 'hrrr', label: 'NOAA HRRR', run: runIso, made: runIso, grid, frames, bytes: pos }, bin: Buffer.concat(parts) };
}

/** A fake R2 bucket holding runs under a prefix; counts the reads. */
function bucket(runs, prefix = 'radar/grids') {
  const files = new Map(), reads = [];
  for (const r of runs) {
    files.set(`${prefix}/hrrr/${runKey(r.manifest.run)}.json`, JSON.stringify(r.manifest));
    files.set(`${prefix}/hrrr/${runKey(r.manifest.run)}.bin`, r.bin);
  }
  if (runs.length) files.set(`${prefix}/hrrr/latest.json`, JSON.stringify(runs.at(-1).manifest));
  return {
    reads,
    get: async (key, opt) => {
      reads.push(key);
      const v = files.get(key);
      if (v == null) return null;
      if (typeof v === 'string') return { text: async () => v };
      const b = opt?.range ? v.subarray(opt.range.offset, opt.range.offset + opt.range.length) : v;
      return { arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) };
    },
  };
}

/** Palette indexes of a PNG written by palettePng (no filters), and its palette. */
function readPng(png) {
  const b = Buffer.from(png), out = { idat: [] };
  expect([...b.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  for (let o = 8; o < b.length;) {
    const len = b.readUInt32BE(o), type = b.toString('latin1', o + 4, o + 8), data = b.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { out.w = data.readUInt32BE(0); out.h = data.readUInt32BE(4); out.type = data[9]; }
    if (type === 'PLTE') out.plte = data;
    if (type === 'tRNS') out.trns = data;
    if (type === 'IDAT') out.idat.push(data);
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(out.idat)), idx = new Uint8Array(out.w * out.h);
  for (let y = 0; y < out.h; y++) { expect(raw[y * (out.w + 1)]).toBe(0); idx.set(raw.subarray(y * (out.w + 1) + 1, (y + 1) * (out.w + 1)), y * out.w); }
  return { ...out, idx };
}

const STOWE = { lat: 44.53, lon: -72.78 };
// a block of 40 dBZ (N0Q code 145) 30 km east of the mountain, 10 km across, from minute 300 on
const CODE_40 = Math.round((40 + 32) * 2) + 1;
const paintEast = (cells, g, m) => {
  if (m < 300) return;
  const cx = Math.floor((mx(STOWE.lon) + 30000 / Math.cos((STOWE.lat * Math.PI) / 180) - g.x0) / g.px), cy = Math.floor((g.y0 - my(STOWE.lat)) / g.px);
  for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) cells[y * g.w + x] = CODE_40;
};

group('radar grids from NOAA open data (#559)', () => {
  beforeEach(() => forgetGrids());
  const now = Date.parse('2026-12-17T04:50:00Z');

  it('offers a run newer than the Mesonet\'s, every quarter hour of the next 12 hours', async () => {
    const env = { MAPS: bucket([makeRun('2026-12-17T03:00:00Z')]) };
    const f = await hrrrFuture(env, '2026-12-17T02:00:00Z', now);
    expect(f.init).toBe('2026-12-17T03:00:00Z');
    expect(f.frames).toHaveLength(48);
    expect(f.frames[0]).toEqual({ time: '2026-12-17T05:00:00Z', q: 'l=h&g=hrrr&run=202612170300&k=7' });
    expect(f.frames.at(-1).time).toBe('2026-12-17T16:45:00Z');
  });

  it('keeps the Mesonet when its run is as new, when ours is stale or too short, and when R2 has nothing', async () => {
    const env = { MAPS: bucket([makeRun('2026-12-17T03:00:00Z')]) };
    expect(await hrrrFuture(env, '2026-12-17T03:00:00Z', now)).toBe(null);
    // the run is too old to fill the 12 hours (15 hours of pictures): the Mesonet's older but whole run stays
    expect(await hrrrFuture(env, '2026-12-17T02:00:00Z', Date.parse('2026-12-17T06:30:00Z'))).toBe(null);
    // ...unless the Mesonet has nothing at all
    expect((await hrrrFuture(env, null, Date.parse('2026-12-17T06:30:00Z'))).frames.length).toBeGreaterThan(30);
    expect(await hrrrFuture(env, null, Date.parse('2026-12-17T16:00:00Z'))).toBe(null);
    forgetGrids();
    expect(await hrrrFuture({ MAPS: bucket([]) }, null, now)).toBe(null);
    forgetGrids();
    expect(await hrrrFuture({}, null, now)).toBe(null);
  });

  it('reads the test site\'s copy where told to', async () => {
    const MAPS = bucket([makeRun('2026-12-17T03:00:00Z')], 'preview/radar/grids');
    expect(await hrrrFuture({ MAPS }, null, now)).toBe(null);
    forgetGrids();
    expect((await hrrrFuture({ MAPS, RADAR_GRIDS_PREFIX: 'preview/radar/grids' }, null, now)).init).toBe('2026-12-17T03:00:00Z');
  });

  it('cuts the mountain\'s square from the grid with one ranged read, in colours the phone reads back', async () => {
    const MAPS = bucket([makeRun('2026-12-17T03:00:00Z', paintEast)]), env = { MAPS };
    const q = { g: 'hrrr', run: '202612170300', ...STOWE };
    const empty = readPng(await gridPicture(env, { ...q, k: '0' }, now));
    expect([empty.w, empty.h, empty.type]).toEqual([SIZE, SIZE, 3]);
    expect([...empty.trns]).toEqual([0]);
    expect(empty.idx.every((v) => v === 0)).toBe(true);
    MAPS.reads.length = 0;
    const pic = readPng(await gridPicture(env, { ...q, k: '19' }, now));   // minute 300
    expect(MAPS.reads.filter((k) => k.endsWith('.bin'))).toHaveLength(1);
    expect(MAPS.reads.filter((k) => k.endsWith('.json'))).toHaveLength(0);   // the run's index is kept in memory
    const lit = [];
    pic.idx.forEach((v, i) => { if (v) lit.push([i % SIZE, Math.floor(i / SIZE), v]); });
    expect(lit.length).toBeGreaterThan(50);
    expect(lit.length).toBeLessThan(250);
    const cx = lit.reduce((a, p) => a + p[0], 0) / lit.length, cy = lit.reduce((a, p) => a + p[1], 0) / lit.length;
    const [px, py] = project(STOWE.lat, STOWE.lon, box(STOWE.lat, STOWE.lon)).map((v) => v * SIZE);
    expect(Math.abs(cx - (px + 30))).toBeLessThan(3);   // 30 km east: one pixel a kilometre
    expect(Math.abs(cy - py)).toBeLessThan(3);
    // the phone reads the colour back as 40 dBZ, as it does the Mesonet's pictures
    const v = lit[0][2], rgb = [0, 1, 2].map((c) => pic.plte[v * 3 + c]);
    expect(dbzOfForecast(...rgb)).toBe(40);
    expect(rgb.map((c) => c.toString(16).padStart(2, '0')).join('')).toBe(N0Q_HEX.slice(v * 6, v * 6 + 6));
  });

  it('refuses what the app never asks for', async () => {
    const env = { MAPS: bucket([makeRun('2026-12-17T03:00:00Z')]) };
    const q = { g: 'hrrr', run: '202612170300', k: '3', ...STOWE };
    expect(await gridPicture(env, { ...q, g: 'zz' }, now)).toBe(null);
    expect(await gridPicture(env, { ...q, run: '2026121703' }, now)).toBe(null);
    expect(await gridPicture(env, { ...q, k: '-1' }, now)).toBe(null);
    expect(await gridPicture(env, { ...q, lat: 46.5, lon: 7.5 }, now)).toBe(null);          // not the lower 48
    expect(await gridPicture(env, { ...q, run: '202612161200' }, now)).toBe(null);        // over 12 hours old
    await expect(gridPicture(env, { ...q, run: '202612170200' }, now)).rejects.toMatchObject({ status: 404 });
    await expect(gridPicture(env, { ...q, k: '99' }, now)).rejects.toMatchObject({ status: 404 });
  });

  it('samples every picture pixel inside the grid for a mountain near the edge of the lower 48', () => {
    const g = makeRun('2026-12-17T03:00:00Z').manifest.grid;
    for (const [lat, lon] of [[48.86, -121.68], [25.5, -80.5], [44.4, -68.2], [32.5, -116.9]]) {
      const { cols, rows } = sampling(g, lat, lon);
      expect([...cols, ...rows].every((v) => v >= 0)).toBe(true);
    }
  });

  it('writes a valid palette PNG', async () => {
    const idx = new Uint8Array(16).map((_, i) => i * 10);
    const p = readPng(await palettePng(idx, 4));
    expect([...p.idx]).toEqual([...idx]);
    expect(p.plte.length).toBe(768);
  });
});

group('the US plan and pictures through /api/radar (#559)', () => {
  afterEach(() => vi.unstubAllGlobals());
  beforeEach(() => forgetGrids());
  const hour = (k) => iso(Math.floor(Date.now() / 3600e3) * 3600e3 - k * 3600e3);
  // the services: MRMS's list of times and the Mesonet, whose newest run is `mesonet`
  const services = (mesonet) => vi.stubGlobal('fetch', async (url) => {
    const u = String(url);
    if (u.includes('GetCapabilities')) return new Response(`<Dimension name="time" units="ISO8601">${iso(Date.now() - 4 * 60e3)}</Dimension>`, { headers: { 'content-type': 'application/vnd.ogc.wms_xml' } });
    if (u.endsWith('.json')) return new Response(JSON.stringify({ model_init_utc: mesonet }), { headers: { 'content-type': 'application/json' } });
    return new Response(new Uint8Array([137, 80]), { headers: { 'content-type': 'image/png' } });
  });

  it('offers our newer run and serves its pictures; the Mesonet when ours is not newer', async () => {
    services(hour(2));
    const env = { MAPS: bucket([makeRun(hour(1), paintEast)]) };
    const plan = await (await radarResponse(new URL('https://x/api/radar?src=us'), { env })).json();
    expect(plan.made).toBe(hour(1));
    expect(plan.future).toHaveLength(48);
    expect(plan.future.every((f) => f.q.startsWith(`l=h&g=hrrr&run=${runKey(hour(1))}&k=`) && f.soft)).toBe(true);
    expect(plan.live.length).toBeGreaterThan(0);
    const img = await radarResponse(new URL(`https://x/api/radar/img?src=us&lat=44.53&lon=-72.78&${plan.future[0].q}`), { env });
    expect(img.status).toBe(200);
    expect(img.headers.get('content-type')).toBe('image/png');
    expect(readPng(new Uint8Array(await img.arrayBuffer())).w).toBe(SIZE);
    expect((await radarResponse(new URL('https://x/api/radar/img?src=us&lat=44.53&lon=-72.78&l=h&g=hrrr&run=x&k=1'), { env })).status).toBe(400);

    forgetGrids();
    services(hour(1));
    const same = await (await radarResponse(new URL('https://x/api/radar?src=us'), { env })).json();
    expect(same.made).toBe(hour(1));
    expect(same.future[0].q).toMatch(/^l=f&m=\d{4}&init=/);
    // without the bucket (an older Worker setup) nothing changes either
    const none = await (await radarResponse(new URL('https://x/api/radar?src=us'))).json();
    expect(none.future[0].q).toMatch(/^l=f&m=/);
  });
});
