// Days 8 to 15 (issue #1014): the server's `outlook` field, the app's ranges from it and the job's own reading of the
// model files. The fixtures are cells of three resorts cut from real shards (their `_label` names the run).
import { describe, it, expect, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { outlookFor, localDays } from '../worker/sources/outlook.js';
import { forgetModels, shardOf } from '../worker/sources/models.js';
import { nearPlace, weatherResponse } from '../worker/capture.js';
import { hourGrid, hourLabel } from '../worker/weather-util.js';
import { loadWeather } from '../src/weather.js';
import { laterDates, outlookDays, outlookSnowAt, rangeText } from '../src/forecast/outlook.js';
import { outlookCard } from '../src/forecast/outlookcard.js';
import { SCALES, outlookRamp, scaleAt } from '../src/maplayers.js';

const H = 3600e3;
const recorded = (model) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/models/${model}-three-resorts.json`, import.meta.url), 'utf8')).body;
const NOW = Date.parse('2026-12-29T18:00:00Z');
const VAIL = { id: 'vail', place: { lat: 39.573, lon: -106.3078, blat: 39.6381, blon: -106.4017, top: 3526, base: 2454, tz: 'America/Denver' } };
const ZERMATT = { id: 'zermatt', place: { lat: 45.9243, lon: 7.7338, blat: 45.8882, blon: 7.624, top: 3874, base: 1558, tz: 'Europe/Zurich' } };

function files(models = ['gfs-long', 'ecmwf-long'], change = (sh) => sh) {
  const out = new Map();
  for (const m of models) {
    const { run, shards } = structuredClone(recorded(m));
    out.set(`forecast/models/${m}/latest.json`, JSON.stringify({ run }));
    for (const [n, sh] of Object.entries(shards)) out.set(`forecast/models/${m}/${run.replace(/[-:TZ]/g, '')}/${n}.json.gz`, JSON.stringify(change(sh, m)));
  }
  return out;
}
const reader = (map) => async (_env, key) => map.get(key) ?? null;

describe('the outlook field', () => {
  it('has days 8 to 15 for both models at summit and base, with how far apart they are', async () => {
    const o = await outlookFor({}, VAIL, NOW, reader(files()));
    expect(o).toMatchObject({ v: 1, rough: true, models: [{ id: 'gfs', run: '2026-12-29T12:00Z' }, { id: 'ecmwf', run: '2026-12-29T00:00Z' }] });
    expect(o.days.map((d) => d.date)).toEqual(['2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10', '2027-01-11', '2027-01-12']);
    const { gfs, ecmwf } = o.days[0].models;
    expect(gfs.summit.snowCm).toBeGreaterThanOrEqual(0);
    expect(gfs.summit.tMax).toBeLessThan(gfs.base.tMax);
    expect(gfs.summit.tMin).toBeLessThanOrEqual(gfs.summit.tMax);
    expect(o.days[0].spread.summit.snowCm).toBeCloseTo(Math.abs(gfs.summit.snowCm - ecmwf.summit.snowCm), 5);
    expect(o.days[0].spread.base.tMax).toBeCloseTo(Math.abs(gfs.base.tMax - ecmwf.base.tMax), 5);
  });

  it('leaves a day the run does not reach unknown, never 0 or a partial total', async () => {
    const o = await outlookFor({}, VAIL, NOW, reader(files()));
    const last = o.days.at(-1); // ECMWF's run ends at 17:00 on this day in Vail
    expect(last.models.ecmwf.summit).toEqual({ snowCm: null, rainMm: null, tMin: null, tMax: null, windMax: null, frzMin: null, frzMax: null, cloud: null });
    expect(last.models.gfs.summit.snowCm).not.toBeNull();
    expect(Object.values(last.spread.summit).every((v) => v === null)).toBe(true);
  });

  it('takes the average cloud of the ski hours when the files have it, and says nothing when they do not', async () => {
    const at = async (map) => (await outlookFor({}, VAIL, NOW, reader(map))).days[0].models.gfs.summit.cloud;
    expect(await at(files(['gfs-long'], (sh) => { for (const c of Object.values(sh.cells)) c.c = c.p.map(() => 40); return sh; }))).toBe(40);
    expect(await at(files(['gfs-long']))).toBeNull();
  });

  it('one missing 6 hours makes that day\'s snow and temperatures unknown, and no other day\'s', async () => {
    const holed = files(['gfs-long'], (sh) => { for (const c of Object.values(sh.cells)) for (const k of ['p', 'x', 'n']) c[k][sh.steps.indexOf(192)] = null; return sh; }); // 6 h to 6 January 12 UTC
    const o = await outlookFor({}, ZERMATT, NOW, reader(holed));
    expect(o.days[1]).toMatchObject({ date: '2027-01-06', models: { gfs: { base: { snowCm: null, rainMm: null, tMin: null, tMax: null } } } });
    expect(o.days[0].models.gfs.base.snowCm).not.toBeNull();
    expect(o.days[2].models.gfs.base.snowCm).not.toBeNull();
  });

  it('gives the 0 °C level from GFS only, also for days 1 to 7, and unknown before the run starts', async () => {
    const o = await outlookFor({}, ZERMATT, NOW, reader(files()));
    expect(o.days.every((d) => d.models.ecmwf.summit.frzMax === null && d.models.gfs.summit.frzMax >= d.models.gfs.summit.frzMin)).toBe(true);
    expect(o.freezing.source).toBe('gfs');
    expect(o.freezing.days).toHaveLength(7);
    expect(o.freezing.days[0]).toEqual({ date: '2026-12-29', summit: { frzMin: null, frzMax: null }, base: { frzMin: null, frzMax: null } });
    expect(o.freezing.days[1]).toMatchObject({ date: '2026-12-30', summit: { frzMin: 1614, frzMax: 2434 } });
  });

  it('keeps going with one model, and is null with none, a run older than 48 hours or an unlisted resort', async () => {
    const one = await outlookFor({}, VAIL, NOW, reader(files(['ecmwf-long'])));
    expect(one.models.map((m) => m.id)).toEqual(['ecmwf']);
    expect(one.freezing).toBeNull();
    expect(one.days[0].spread.summit.snowCm).toBeNull();
    expect(await outlookFor({}, VAIL, NOW, async () => null)).toBeNull();
    expect(await outlookFor({}, VAIL, NOW + 48 * H, reader(files()))).toBeNull();
    expect(await outlookFor({}, { ...VAIL, id: 'not-a-resort' }, NOW, reader(files()))).toBeNull();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await outlookFor({}, VAIL, NOW, async () => '{broken')).toBeNull();
    vi.restoreAllMocks();
  });

  it('counts local days, also over a clock change and in a half-hour zone', () => {
    const days = localDays('America/New_York', Date.parse('2027-03-07T03:30:00Z')); // still 6 March there
    expect([...days.keys()][0]).toBe('2027-03-06');
    expect(days.get('2027-03-14')).toHaveLength(23);
    expect([...days.values()].every((h) => h.length >= 23)).toBe(true);
    for (const tz of ['Asia/Kolkata', 'Europe/Zurich']) expect([...localDays(tz, NOW).values()].every((h) => h.length === 24), tz).toBe(true);
  });
});

describe('/api/weather with the outlook', () => {
  const grid = hourGrid(VAIL.place.tz, NOW);
  const site = () => ({ hourly: { time: grid.map((ms) => hourLabel(ms, VAIL.place.tz)) }, daily: {} });
  const forecastFn = async () => ({ source: 'nws', family: 'ncep_blend', summit: site(), base: site(), hours: { grid, summit: [], base: [] } });
  const { lat, lon, blat, blon, top, base, tz } = VAIL.place;
  const url = new URL(`https://x/api/weather?lat=${lat}&lon=${lon}&blat=${blat}&blon=${blon}&top=${top}&base=${base}&tz=${tz}&id=vail`), asking = new URL(`${url}&outlook=1`);
  const call = async (map, { at = asking, pass = async () => true } = {}) => {
    forgetModels();
    let reads = 0;
    const env = { MAPS: { get: async (key) => { reads++; const text = map.get(key); return text ? { text: async () => text, body: new Blob([gzipSync(text)]).stream() } : null; } } };
    const res = await weatherResponse(at, env, { waitUntil() {} }, { forecastFn, now: NOW, resolve: async () => VAIL, pass });
    return { text: await res.text(), cache: res.headers.get('cache-control'), reads };
  };

  it('adds only the outlook: everything else in the answer stays the same to the byte', async () => {
    const without = await call(new Map(), { at: url }), withIt = await call(files());
    expect(JSON.parse(without.text)).not.toHaveProperty('outlook');
    const { outlook, ...rest } = JSON.parse(withIt.text);
    expect(outlook.days).toHaveLength(8);
    expect(JSON.stringify(rest)).toBe(without.text);
    expect(without.cache).toBe('public, max-age=900');
    expect(withIt.cache).toBe('private, max-age=900');
  });

  it('comes only with a pass; the shared answer never has it and never asks who is there', async () => {
    const pass = vi.fn(async () => false);
    const shared = await call(files(), { at: url, pass });
    expect(pass).not.toHaveBeenCalled();
    expect(shared.cache).toBe('public, max-age=900');
    const refused = await call(files(), { pass });
    expect(refused).toEqual({ text: shared.text, cache: 'no-store', reads: shared.reads });
    expect(JSON.parse(refused.text)).not.toHaveProperty('outlook');
    expect(JSON.parse((await call(files(), { pass: null })).text)).not.toHaveProperty('outlook');
    expect(JSON.parse((await call(new Map())).text).outlook).toBeNull();
  });

  it('the forecast still goes out when the accounts do not answer', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const out = await call(files(), { pass: async () => { throw new Error('restarting'); } });
    expect(JSON.parse(out.text).summit).toBeTruthy();
    expect(JSON.parse(out.text)).not.toHaveProperty('outlook');
    vi.restoreAllMocks();
  });
});

describe('the copy of the forecast kept on the phone', () => {
  const place = { id: 'vail', lat: 1, lon: 2, top: 3000, base: 2000, tz: 'UTC' };
  const answer = (extra) => ({ ok: true, json: async () => ({ summit: {}, base: {}, ...extra }) });
  it('one saved without the outlook is not enough once there is a pass; one saved with it is, also offline', async () => {
    const kept = new Map();
    vi.stubGlobal('localStorage', { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) });
    const fetch = vi.fn(async () => answer({}));
    vi.stubGlobal('fetch', fetch);
    try {
      expect(await loadWeather(place)).not.toHaveProperty('outlook');
      expect(fetch.mock.calls[0][0]).not.toContain('outlook');
      await loadWeather(place);
      expect(fetch).toHaveBeenCalledTimes(1);
      fetch.mockResolvedValue(answer({ outlook: { v: 1, days: [] } }));
      expect((await loadWeather(place, false, { outlook: true })).outlook).toEqual({ v: 1, days: [] });
      expect(fetch.mock.calls[1][0]).toContain('&outlook=1');
      fetch.mockRejectedValue(new Error('offline'));
      expect((await loadWeather(place, false, { outlook: true })).cached).toBe(true);
      expect(fetch).toHaveBeenCalledTimes(2);
      expect((await loadWeather(place, true, { outlook: true })).outlook).toEqual({ v: 1, days: [] });
    } finally { vi.unstubAllGlobals(); }
  });
});

describe('nearPlace', () => {
  const p = VAIL.place;
  it('takes the map\'s own points, a few metres off, and nothing further than 1 km or 100 m of height away', () => {
    expect(nearPlace(p, p)).toBe(true);
    expect(nearPlace(p, { ...p, lat: p.lat + 0.004, blon: p.blon + 0.006, top: p.top + 43 })).toBe(true);
    expect(nearPlace(p, { ...p, lat: p.lat + 0.01 })).toBe(false);
    expect(nearPlace(p, { ...p, blon: p.blon + 0.02 })).toBe(false);
    expect(nearPlace(p, { ...p, base: p.base + 101 })).toBe(false);
    expect(nearPlace(p, { ...p, tz: 'Europe/Zurich' })).toBe(false);
    expect(nearPlace(p, { ...p, lat: NaN })).toBe(false);
  });
});

describe('outlookDays', () => {
  it('turns the field into ranges over the models, marked rough', async () => {
    const o = await outlookFor({}, VAIL, NOW, reader(files()));
    const days = outlookDays(JSON.parse(JSON.stringify(o)));
    expect(days).toHaveLength(8);
    const { gfs, ecmwf } = o.days[0].models;
    expect(days[0]).toMatchObject({ date: '2027-01-05', rough: true, models: 2 });
    expect(days[0].summit.snow).toEqual([Math.min(gfs.summit.snowCm, ecmwf.summit.snowCm), Math.max(gfs.summit.snowCm, ecmwf.summit.snowCm)]);
    expect(days[0].summit.frz).toEqual([gfs.summit.frzMin, gfs.summit.frzMax]);
    expect(days.at(-1).models).toBe(1);
  });

  it('keeps unknown apart from 0, leaves out empty days and refuses anything malformed', () => {
    const none = { snowCm: null, rainMm: null, tMin: null, tMax: null, windMax: null, frzMin: null, frzMax: null };
    const day = (date, summit) => ({ date, models: { gfs: { summit, base: none } } });
    const [d, ...more] = outlookDays({ v: 1, days: [day('2027-01-05', { ...none, snowCm: 0 }), day('2027-01-06', none), { date: 'x', models: {} }, null] });
    expect(more).toEqual([]);
    expect(d.summit).toEqual({ snow: [0, 0], rain: null, tMin: null, tMax: null, wind: null, frz: null, cloud: null });
    for (const bad of [null, undefined, {}, { v: 2, days: [] }, { v: 1, days: 'x' }]) expect(outlookDays(bad)).toEqual([]);
  });
});

describe('the job (tools/models/extract.py)', () => {
  // the GRIB decoder is only on the job's machine; nothing here decodes
  const py = (code) => JSON.parse(execFileSync('python3', ['-c', `
import sys, types, json
sys.modules['eccodes'] = types.ModuleType('eccodes'); sys.modules['numpy'] = types.ModuleType('numpy')
sys.dont_write_bytecode = True
sys.path.insert(0, 'tools/models')
import extract as x, urllib.error, urllib.request
x.time.sleep = lambda s: None
asked = []
${code}`], { encoding: 'utf8' }));

  it('asks ECMWF\'s copy on AWS when its server drops the connection (what failed on 20 and 29 December)', () => {
    expect(py(`
class R:
    status = 206
    def __enter__(self): return self
    def __exit__(self, *a): pass
    def read(self): return b'ok'
def open_(req, timeout):
    asked.append(req.full_url.split('/')[2])
    if 'data.ecmwf.int' in req.full_url: raise ConnectionError('Remote end closed connection without response')
    return R()
urllib.request.urlopen = open_
got = x.get('https://data.ecmwf.int/forecasts/a', (0, 1)).decode()
print(json.dumps([got, asked]))`)).toEqual(['ok', ['data.ecmwf.int', 'ecmwf-forecasts.s3.eu-central-1.amazonaws.com']]);
  });

  it('a server that does not answer is an error, not "not published yet", which would bring back an older run', () => {
    expect(py(`
def open_(req, timeout):
    raise urllib.error.HTTPError(req.full_url, code, '', {}, None)
urllib.request.urlopen = open_
out = []
for code in (404, 503):
    try: out.append(x.exists('https://data.ecmwf.int/forecasts/a'))
    except RuntimeError: out.append('error')
print(json.dumps(out))`)).toEqual([false, 'error']);
  });

  it('takes only runs that go to 360 hours, and the 6 hour blocks of each step', () => {
    expect(py(`
idx = '\\n'.join(f'{i}:{i * 100}:d=1:{v}:{l}:{f}:' for i, (v, l, f) in enumerate([
  ('TMP', '2 m above ground', '174 hour fcst'), ('TMAX', '2 m above ground', '168-174 hour max fcst'), ('TMIN', '2 m above ground', '168-174 hour min fcst'),
  ('UGRD', '10 m above ground', '174 hour fcst'), ('VGRD', '10 m above ground', '174 hour fcst'), ('APCP', 'surface', '168-174 hour acc fcst'),
  ('APCP', 'surface', '0-174 hour acc fcst'), ('CSNOW', 'surface', '174 hour fcst'), ('CSNOW', 'surface', '168-174 hour ave fcst'), ('HGT', '0C isotherm', '174 hour fcst')]))
r = x.long_ranges('gfs-long', idx, 174)
try: x.long_ranges('gfs-long', idx.replace('TMAX', 'X'), 174); bad = 'accepted'
except RuntimeError as e: bad = 'refused'
print(json.dumps([[x.MODELS[m]['every'], x.MODELS[m]['steps'][0], x.MODELS[m]['steps'][-1]] for m in ('gfs-long', 'ecmwf-long')] + [r['p'], r['f'], r['z0'], bad]))`))
      .toEqual([[12, 144, 360], [12, 144, 360], [500, 599], [800, 899], [900, 4000900], 'refused']);
  });

  it('turns ECMWF\'s totals since the start into 6 hour amounts, and keeps what is missing null', () => {
    const cell = py(`
rows = {144: {'t': 263.15, 'u': 3, 'v10': 4, 'tp': 10.0, 'sf': 8.0}, 150: {'t': 262.15, 'u': 0, 'v10': 1, 'tp': 14.0, 'sf': 10.0, 'x': 264.15, 'n': 261.15}, 156: {'t': 262.15}}
print(json.dumps(x.long_cell(rows, [144, 150, 156], None, 1000.4, 'ecmwf-long')))`);
    expect(cell).toEqual({ z: 1000, t: [-100, -110, -110], p: [null, 40, null], f: [null, 5, null], w: [50, 10, null], x: [null, -90, null], n: [null, -120, null], c: [null, null, null] });
  });
});

it('the fixtures sit in the shard the Worker looks in', () => {
  for (const m of ['gfs-long', 'ecmwf-long']) for (const [n, sh] of Object.entries(recorded(m).shards)) for (const id of Object.keys(sh.resorts)) expect(shardOf(id)).toBe(n);
});

describe('the outlook on screen', () => {
  const day = (date, ...sites) => ({ date, models: Object.fromEntries(sites.map((s, i) => [`m${i}`, { summit: s, base: { ...s, snowCm: s.snowCm / 2 } }])) });
  const site = (snowCm, tMin, tMax) => ({ snowCm, rainMm: 0, tMin, tMax, windMax: 3, frzMin: null, frzMax: null });
  const outlook = { v: 1, days: [day('2027-01-05', site(4, -9, -2), site(12, -7, 1)), day('2027-01-06', site(2, -5, 0))] };

  it('says the unit once, one value when both ends read the same, and a dash when unknown', () => {
    const cm = (v) => `${Math.round(v)} cm`;
    expect(rangeText([4, 12], cm)).toBe('4 – 12 cm');
    expect(rangeText([4.1, 4.3], cm)).toBe('4 cm');
    expect(rangeText([0, 3], (v) => (v ? '1.2 in' : '0 in'))).toBe('0 – 1.2 in');
    expect(rangeText([-9, 1], (v) => `${v}°C`)).toBe('-9 – 1°C');
    expect(rangeText([0.2, 5], (v) => (v < 1 ? '<1 cm' : '5 cm'))).toBe('<1 – 5 cm');
    expect(rangeText(null, cm)).toBe('–');
  });
  it('the calendar goes on with the days after its own, up to 15 in all', () => {
    expect(laterDates(['2027-01-04', '2027-01-05'], [outlook, null, undefined])).toEqual(['2027-01-06']);
    expect(laterDates(['2027-01-03'], [outlook], 2)).toEqual(['2027-01-05']);
    expect(laterDates([], [outlook])).toEqual([]);
  });
  it('shows only the days after the scored forecast, and marks a day only one model knows', () => {
    const fmt = { snow: (v) => `${v} cm`, rain: (v) => `${v} mm`, temp: (v) => `${v}°`, day: (d) => d };
    const html = outlookCard(outlook, '2027-01-04', fmt);
    expect(html).toContain('4 – 12 cm');
    expect(html).toContain('-9 – 1°');
    expect(html.match(/one model/g)).toHaveLength(1);
    expect(outlookCard(outlook, '2027-01-05', fmt)).not.toContain('2027-01-05');
    expect(outlookCard(outlook, '2027-01-06', fmt)).toBe('');
    expect(outlookCard(undefined, '2027-01-01', fmt)).toBe('');
  });
  it('colours the mountain by the middle of the range at each height, and not at all when unknown', () => {
    const [d] = outlookDays(outlook);
    expect(outlookSnowAt(d, 1500, 2000, 1000)).toEqual([3, 9]);
    expect(outlookSnowAt(d, 3000, 2000, 1000)).toEqual([4, 12]);
    const ramp = outlookRamp(d, 2000, 1000, 1000, 2000);
    expect([...ramp.slice(-4, -1)]).toEqual(scaleAt(SCALES.snow, 7.99).slice(0, 3).map((v) => Math.floor(v)));
    expect(outlookRamp({ ...d, base: { snow: null } }, 2000, 1000, 1000, 2000)).toBe(null);
  });
});
