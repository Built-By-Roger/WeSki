import { it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';

// A ratings file marked "partial" (docs/TRAIL_RATINGS.md) never makes a map count as checked against the resort's list.
const mark = (off) => {
  const code = 'import json, sys; sys.path.insert(0, "tools"); import official_ratings as o; print(json.dumps(o.checked_mark(json.loads(sys.argv[1]), 3)))';
  const r = spawnSync('python3', ['-c', code, JSON.stringify(off)], { encoding: 'utf8' });
  expect(r.stderr).toBe('');
  return JSON.parse(r.stdout);
};
const list = { source: 'piste map', fetched: '2026-12-22', runs: {} };

it('a partial ratings file gives no rating-checked mark', () => {
  expect(mark({ ...list, partial: 'one ski route only' })).toBe(null);
  expect(mark(null)).toBe(null);
});
it('a full ratings file does', () => {
  expect(mark(list)).toBe('piste map, 2026-12-22: 3 runs checked');
});

// #659: at a rebuild, tools/verify_exists.py reads a partial file as no list: it hides only what the file names.
import { describe, afterAll } from 'vitest';
import { mkdirSync, writeFileSync, readFileSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

describe('verify_exists.py with a partial ratings file', () => {
  const id = 'zz-partial-ratings-test';
  const dir = `public/data/${id}`, offp = `tools/official/${id}.json`;
  const tmp = mkdtempSync(join(tmpdir(), 'partial-'));
  afterAll(() => { for (const p of [dir, offp, tmp]) rmSync(p, { recursive: true, force: true }); });
  const grid = { w: 3, h: 3, x0: 0, y0: 0, dx: 1000, dy: 1000 };
  const run = (id, name, x, extra = {}) => ({ id, osm: 1000 + id, name, d: 1, glade: false, len: 300, pts: [x, 400, x, 100], ...extra });
  const lift = (id, name, x) => ({ id, osm: 2000 + id, name, kind: 'chair_lift', len: 500, pts: [x, 100, x, 900] });
  const trails = () => [
    run(0, 'Listed', 50, { ok: true }),
    run(1, '', 900),                     // unnamed, joined to nothing: a full list hides it
    run(2, 'Lonely', 1500),              // named, not on a list: a full list fades it
    run(3, 'Steep', 2100, { raised: 1 }),// raised one level by hand as a guess
    run(4, 'Gone', 2500),                // named under "hide" with two sources
    run(5, '', 2800),                    // under "keep_ways"
  ];
  const lifts = () => [lift(0, 'Far Chair', 2900), lift(1, 'Private Lift', 2950)];
  function verify(off) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/resort.json`, JSON.stringify({ grid, summary: {}, sources: {}, trails: trails(), lifts: lifts(), pois: [] }));
    rmSync(offp, { force: true });
    if (off) writeFileSync(offp, JSON.stringify(off));
    writeFileSync(join(tmp, 'x.osm'), '<osm version="0.6"></osm>');
    const r = spawnSync('python3', ['tools/verify_exists.py', id, join(tmp, 'x.osm')], { encoding: 'utf8' });
    expect(r.status, r.stderr).toBe(0);
    const R = JSON.parse(readFileSync(`${dir}/resort.json`, 'utf8'));
    const pick = (f) => ({ hide: f.hide ?? null, unl: f.unl ?? null, unof: f.unof ?? null });
    return { t: Object.fromEntries(R.trails.map((f) => [f.name || `way ${f.osm}`, pick(f)])), l: Object.fromEntries(R.lifts.map((f) => [f.name, pick(f)])), checked: R.sources.checked };
  }
  const hide = { Gone: { reason: 'closed for good', sources: ['resort list', 'resort map'] }, 'Private Lift': 'serves homes only' };
  const names = { runs: { Listed: 1 }, hide, keep_ways: { 1005: 'joins two lifts' } };

  it('gives the same runs and lifts as no file, apart from what it hides by name', () => {
    const none = verify(null), part = verify({ ...names, partial: 'two runs checked on the piste map' });
    expect(part.t.Gone.hide).toMatch(/closed for good/);
    expect(part.l['Private Lift'].hide).toMatch(/serves homes only/);
    for (const k of Object.keys(none.t)) if (k !== 'Gone') expect(part.t[k], k).toEqual(none.t[k]);
    expect(part.l['Far Chair']).toEqual(none.l['Far Chair']);
    // unnamed, unlisted and raised runs stay, with no "not on the list" mark
    for (const k of ['way 1001', 'Lonely', 'Steep', 'way 1005']) expect(part.t[k], k).toEqual({ hide: null, unl: null, unof: null });
    expect(part.checked).toMatch(/only part of the resort's list checked \(two runs checked on the piste map\)/);
  });

  it('a full file works as before', () => {
    const full = verify(names);
    expect(full.t['way 1001'].hide).toMatch(/unnamed piece/);
    expect(full.t.Lonely.unof).toBe(1);
    expect(full.t.Gone.hide).toMatch(/closed for good/);
    expect(full.l['Private Lift'].hide).toMatch(/serves homes only/);
    expect(full.checked).toMatch(/every run and lift checked/);
  });
});
