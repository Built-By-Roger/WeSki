// Reading the second models from R2 (worker/sources/models.js, issue #555). The fixtures are the cells of six resorts cut
// from real shards made by tools/models/extract.py (their `_label` names the run).
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { readModel, cellHours, modelsFor, modelSnowFor, shardOf, fnv1a, hourlyOf, meteoswissSecond } from '../worker/sources/models.js';

const recorded = (model) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/models/${model}-six-resorts.json`, import.meta.url), 'utf8')).body;
const H = 3600e3;
const runMsOf = (run) => Date.parse(run.replace(/Z$/, ':00Z'));

// R2 as the job leaves it: latest.json and the shards, under the given prefix
function bucket(prefix, models = ['gfs', 'ecmwf']) {
  const files = new Map();
  for (const m of models) {
    const { run, shards } = recorded(m);
    files.set(`${prefix}/${m}/latest.json`, JSON.stringify({ run }));
    for (const [n, sh] of Object.entries(shards)) files.set(`${prefix}/${m}/${run.replace(/[-:TZ]/g, '')}/${n}.json.gz`, JSON.stringify(sh));
  }
  const asked = [];
  return { asked, read: async (_env, key) => { asked.push(key); return files.get(key) ?? null; } };
}
const STOWE = { id: 'stowe', place: { lat: 44.53, lon: -72.78, top: 1116, base: 399, blat: 44.5, blon: -72.78, tz: 'America/New_York' } };

describe('model shards', () => {
  it('finds a resort in the shard the job put it in (the same FNV-1a hash as tools/models/extract.py)', () => {
    expect(fnv1a('')).toBe(0x811c9dc5);
    expect(fnv1a('a')).toBe(0xe40c292c);
    for (const m of ['gfs', 'ecmwf']) {
      for (const [n, sh] of Object.entries(recorded(m).shards)) for (const id of Object.keys(sh.resorts)) expect(shardOf(id), id).toBe(n);
    }
  });

  it('reads the newest run for a resort, from the live prefix or the test site\'s', async () => {
    const { run } = recorded('gfs');
    const now = runMsOf(run) + 6 * H;
    const live = bucket('forecast/models');
    const m = await readModel({}, 'gfs', 'stowe', now, live.read);
    expect(m).toMatchObject({ model: 'gfs', family: 'gfs', km: 25, run });
    expect(m.summit.z).toBeGreaterThan(0);
    expect(live.asked).toEqual(['forecast/models/gfs/latest.json', `forecast/models/gfs/${run.replace(/[-:TZ]/g, '')}/${shardOf('stowe')}.json.gz`]);
    const preview = bucket('preview/forecast/models');
    expect(await readModel({ MODELS_PREFIX: 'preview/forecast/models' }, 'gfs', 'stowe', now, preview.read)).not.toBeNull();
    expect(await readModel({}, 'gfs', 'not-a-resort', now, live.read)).toBeNull();
  });

  it('uses no run older than 30 hours', async () => {
    const { run } = recorded('gfs');
    expect(await readModel({}, 'gfs', 'stowe', runMsOf(run) + 31 * H, bucket('forecast/models').read)).toBeNull();
  });
});

describe('model hours', () => {
  const { run, shards } = recorded('gfs');
  const sh = shards[shardOf('stowe')];
  const cell = sh.cells[sh.resorts.stowe[0]];
  const runMs = runMsOf(run);
  const grid = Array.from({ length: 30 }, (_, i) => runMs + i * H);

  it('leaves the hours before the first step unknown, never copied', () => {
    const hours = cellHours(cell, sh.steps, runMs, grid, 1116);
    expect(hours.slice(0, 3).every((h) => h.filled && h.t === null)).toBe(true);
    expect(hours[3].filled).toBe(false);
  });

  it('interpolates temperature between steps and corrects it to the site\'s height', () => {
    const at = (alt) => cellHours(cell, sh.steps, runMs, grid, alt);
    const k = 1; // the step at +6 h
    expect(at(cell.z)[6].t).toBeCloseTo(cell.t[k] / 10, 5);
    expect(at(cell.z)[4].t).toBeCloseTo(cell.t[0] / 10 + (cell.t[1] - cell.t[0]) / 10 / 3, 5);
    expect(at(cell.z + 1000)[6].t).toBeLessThan(at(cell.z)[6].t - 5);
  });

  it('spreads each interval\'s precipitation over its hours and keeps the total', () => {
    const hours = cellHours(cell, sh.steps, runMs, grid, cell.z);
    const total = hours.slice(3, 6).reduce((s, h) => s + h.snow + h.rain, 0);
    expect(total).toBeCloseTo(cell.p[1] / 10, 5);
    expect(hours.every((h) => h.vis === null)).toBe(true);
  });

  it('gives the engine hourly blocks on the forecast\'s own labels', () => {
    const labels = grid.map((ms) => new Date(ms).toISOString().slice(0, 13) + ':00');
    const block = hourlyOf(cellHours(cell, sh.steps, runMs, grid, 1116), labels);
    expect(block.hourly.time).toEqual(labels);
    expect(block.hourly.temperature_2m).toHaveLength(30);
  });
});

describe('which models a resort gets', () => {
  const { run } = recorded('gfs');
  const now = runMsOf(run) + 6 * H;
  const grid = Array.from({ length: 48 }, (_, i) => runMsOf(run) + i * H);
  const labels = grid.map((ms) => new Date(ms).toISOString().slice(0, 13) + ':00');

  it('skips the main source\'s own family: ECMWF is no second opinion where MET Norway (ECMWF) is the main source', async () => {
    const got = await modelsFor({}, STOWE, 'ecmwf_ifs', grid, labels, now, bucket('forecast/models').read);
    expect(got.map((m) => m.id)).toEqual(['gfs']);
    expect(got[0].independent).toBe(true);
  });

  it('in the USA (NWS, which blends GFS and ECMWF) both are read but neither counts as independent', async () => {
    const got = await modelsFor({}, STOWE, 'ncep_blend', grid, labels, now, bucket('forecast/models').read);
    expect(got.map((m) => [m.id, m.independent])).toEqual([['gfs', false], ['ecmwf', false]]);
  });

  it('a missing bucket or a broken file costs nothing but the model', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await modelsFor({}, STOWE, 'met', grid, labels, now, async () => null)).toEqual([]);
    expect(await modelsFor({}, STOWE, 'met', grid, labels, now, async () => '{not json')).toEqual([]);
    vi.restoreAllMocks();
  });

  it('a MeteoSwiss record with no central forecast gives no model', () => {
    const none = () => ({ summit: { hours: [{ filled: true }] }, base: { hours: [{ filled: true }] }, issued: null });
    expect(meteoswissSecond({}, grid, labels, none)).toBeNull();
    expect(meteoswissSecond(null, grid, labels, none)).toBeNull();
  });
});

describe('model snowfall (score 2.1.0)', () => {
  it('sums the 6-hour blocks by the local date of their middle hour; a missing block leaves that date unknown', async () => {
    const { run, shards } = recorded('gfs');
    const n = shardOf('stowe');
    const sh = { ...shards[n], snowStart: '2026-12-15T00:00Z', snowStep: 6, snow: { stowe: [[0, 10, 20, 30, 40, 0, 0, 0], [0, 0, null, 0, 5, 5, 0, 0]] } };
    const files = new Map([['forecast/models/gfs/latest.json', JSON.stringify({ run })], [`forecast/models/gfs/${run.replace(/[-:TZ]/g, '')}/${n}.json.gz`, JSON.stringify(sh)]]);
    const read = async (_env, key) => files.get(key) ?? null;
    const out = await modelSnowFor({}, 'stowe', 'America/New_York', runMsOf(run) + 6 * H, read);
    // blocks centred 03, 09, 15, 21 UTC: 03 UTC is the evening before in New York
    expect(out).toMatchObject({ source: 'gfs', km: 25, run });
    expect(out.days).toEqual([
      { date: '2026-12-14', summitCm: 0, baseCm: 0 },
      { date: '2026-12-15', summitCm: 10, baseCm: null },
      { date: '2026-12-16', summitCm: 0, baseCm: 0.5 },
    ]);
    expect(await modelSnowFor({}, 'not-a-resort', 'UTC', runMsOf(run) + 6 * H, read)).toBeNull();
    // a shard made before 2.1 has no snow
    files.set(`forecast/models/gfs/${run.replace(/[-:TZ]/g, '')}/${n}.json.gz`, JSON.stringify(shards[n]));
    expect(await modelSnowFor({}, 'stowe', 'UTC', runMsOf(run) + 6 * H, read)).toBeNull();
  });
});
