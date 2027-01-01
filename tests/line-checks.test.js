import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// tools/line_checks.py (docs/LINE_ACCURACY.md): the automatic checks that make hand-check map fixes safer.
// A small made-up mountain: a 590 m square that falls to the south (0.3 m per metre; north is high), runs drawn top (north) to bottom.
const N = 60, CELL = 10, ZMIN = 600;
const z = (y) => 700 + 0.3 * y;
const grid = { nx: N, ny: N, cell: CELL, zmin: ZMIN, zmax: 900 };
const line = (...p) => p.flat();
const run = (id, name, pts, extra = {}) => ({ id, osm: 1000 + id, name, d: 1, glade: false, len: 400, pts, ...extra });
const resort = (trails, over = {}) => ({
  grid, summary: { top: 1116, base: 400 }, sources: { terrain: 'LiDAR A' }, trails, lifts: [], ...over,
});

let tmp;
beforeAll(() => {
  tmp = mkdtempSync(join(tmpdir(), 'linechecks-'));
  mkdirSync(join(tmp, 'data', 'fake'), { recursive: true });
  mkdirSync(join(tmp, 'off'));
  mkdirSync(join(tmp, 'cfg'));
  const h = new Uint16Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) h[j * N + i] = Math.round((z(j * CELL) - ZMIN) * 10);
  writeFileSync(join(tmp, 'data', 'fake', 'terrain.bin'), Buffer.from(h.buffer));
});
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

// run one check on the made-up mountain; returns the parsed result of that check and the exit code
function check(which, { after, before, cut, official = {}, config = {}, extra = [] }) {
  const w = (f, v) => { writeFileSync(join(tmp, f), JSON.stringify(v)); return join(tmp, f); };
  w('data/fake/resort.json', after);
  w('off/fake.json', official);
  w('cfg/fake.json', config);
  const args = ['tools/line_checks.py', which, 'fake', '--data', join(tmp, 'data'), '--official', join(tmp, 'off'), '--config', join(tmp, 'cfg'),
    '--json', join(tmp, 'out.json'), ...extra];
  if (before) args.push('--before', w('before.json', before));
  if (cut) args.push('--cut', w('cut.json', cut));
  const r = spawnSync('python3', args, { encoding: 'utf8' });
  expect(r.error).toBeUndefined();
  if (r.status > 1) throw new Error(r.stderr);
  return { out: JSON.parse(readFileSync(join(tmp, 'out.json'), 'utf8'))[which], status: r.status, text: r.stdout };
}

describe('height gate', () => {
  const live = resort([]);
  it('passes a summit and base that moved 25 m or less', () => {
    const r = check('heights', { before: live, after: resort([], { summary: { top: 1141, base: 376 } }) });
    expect(r.out.ok).toBe(true);
    expect(r.status).toBe(0);
  });
  it('fails a summit that moved more than 25 m, and says so plainly', () => {
    const r = check('heights', { before: live, after: resort([], { summary: { top: 1142, base: 400 } }) });
    expect(r.out.ok).toBe(false);
    expect(r.status).toBe(1);
    expect(r.out.problems[0]).toMatch(/summit moved 26 m \(1116 m on the live map, 1142 m rebuilt; limit 25 m\)/);
    expect(r.out.note).toMatch(/Do not fix it with the resort's advertised height/);
  });
  it('fails a base that moved down more than 25 m, and names a changed terrain source', () => {
    const r = check('heights', { before: live, after: resort([], { summary: { top: 1116, base: 360 }, sources: { terrain: 'LiDAR B' } }) });
    expect(r.out.problems[0]).toMatch(/base moved 40 m/);
    expect(r.out.note).toMatch(/not from the same LiDAR/);
  });
  it('never reads the resort\'s advertised heights', () => {
    const after = resort([], { advertised: { summit: 3000, base: 10 } });
    after.summary.advertisedTop = 3000;
    expect(check('heights', { before: live, after }).out.ok).toBe(true);
  });
});

describe('two sources before a named run is hidden', () => {
  it('lists a one-source hide as staying drawn and a two-source hide as hidden', () => {
    const official = { hide: {
      Lone: { reason: 'not on the trail list', sources: ['resort list'] },
      Pair: { reason: 'not on the trail list', sources: ['resort list', 'interactive map'] },
      Old: 'plain text reason',
      Closed: { kind: 'closed', reason: 'closed this season', sources: ['resort list'] },
      'way 5': 'doubled piece',
    } };
    const r = check('hides', { after: resort([]), official });
    const state = Object.fromEntries(r.out.rows.map((x) => [x.run, x.state]));
    expect(state).toEqual({ Lone: 'stays drawn', Pair: 'hidden', Old: 'hidden', Closed: 'hidden' });
    expect(r.out.kept_drawn.map((x) => x.run)).toEqual(['Lone']);
    expect(r.out.legacy_one_source.map((x) => x.run)).toEqual(['Old']);
    expect(check('hides', { after: resort([]), official, extra: ['--strict'] }).out.kept_drawn.map((x) => x.run).sort()).toEqual(['Lone', 'Old']);
  });

  // verify_exists.py works on public/data/<id> and tools/official/<id>.json only: use a made-up id and clean up
  describe('verify_exists.py', () => {
    const id = 'zz-line-checks-test';
    const dir = `public/data/${id}`;
    const offp = `tools/official/${id}.json`;
    afterAll(() => { rmSync(dir, { recursive: true, force: true }); rmSync(offp, { force: true }); });
    function verify(hide, args = []) {
      mkdirSync(dir, { recursive: true });
      const T = (i, name) => run(i, name, line(100 + 50 * i, 400, 100 + 50 * i, 100), { ok: false });
      const trails = [run(0, 'Listed', line(50, 400, 50, 100), { ok: true }), T(1, 'Lone'), T(2, 'Pair'), T(3, 'Old')];
      writeFileSync(`${dir}/resort.json`, JSON.stringify(resort(trails)));
      writeFileSync(offp, JSON.stringify({ runs: { Listed: 1 }, hide }));
      writeFileSync(join(tmp, 'x.osm'), '<osm version="0.6"></osm>');
      const r = spawnSync('python3', ['tools/verify_exists.py', id, join(tmp, 'x.osm'), '--list', ...args], { encoding: 'utf8' });
      expect(r.status, r.stderr).toBe(0);
      const R = JSON.parse(readFileSync(`${dir}/resort.json`, 'utf8'));
      return { by: Object.fromEntries(R.trails.map((t) => [t.name, t])), text: r.stdout };
    }
    const hide = {
      Lone: { reason: 'one source', sources: ['resort list'] },
      Pair: { reason: 'two sources', sources: ['resort list', 'interactive map data'] },
      Old: 'plain text',
    };
    it('keeps a run drawn on one source, hides it on two, and records the sources', () => {
      const { by, text } = verify(hide);
      expect(by.Lone.hide).toBeUndefined();
      expect(by.Lone.unof).toBe(1);
      expect(text).toMatch(/run kept: Lone/);
      expect(by.Pair.hide).toMatch(/two sources/);
      expect(by.Pair.hide_src).toEqual(['interactive map data', 'resort list']);
      expect(by.Old.hide).toMatch(/plain text/);
      expect(by.Old.hide_src[0]).toMatch(/one source/);
    });
    it('draws a plain-text hide too with --strict-hide', () => {
      expect(verify(hide, ['--strict-hide']).by.Old.hide).toBeUndefined();
    });
  });
});

describe('moved lines', () => {
  // one run moved by a hand fix, top (y 500) to bottom (y 150); a base run starts where it ends
  const base = run(9, 'Base Run', line(300, 150, 300, 100));
  const A = (pts, extra = {}) => run(1, 'Alpha', pts, extra);
  const straight = (x, y0 = 500, y1 = 150) => line(x, y0, x, y1);
  const cut = (b, a) => [{ osm: 1001, name: 'Alpha', cut_before: b, cut_after: a }];
  const go = (beforeRun, afterRun, c, config = {}) => check('moves', { before: resort([beforeRun, base]), after: resort([afterRun, base]), cut: c, config });

  it('keeps a move whose score rises, within 70 m, no uphill, same joins, fall line as good', () => {
    const r = go(A(straight(300)), A(straight(308)), cut(0.2, 0.8));
    expect(r.out.rows[0].keep).toBe(true);
    expect(r.out.ok).toBe(true);
  });
  it('sends a move back when the photo-cut score does not rise', () => {
    const r = go(A(straight(300)), A(straight(308)), cut(0.6, 0.62));
    expect(r.out.rows[0].keep).toBe(false);
    expect(r.out.problems[0]).toMatch(/does not rise/);
    expect(r.status).toBe(1);
  });
  it('sends a move back when there is no photo score', () => {
    expect(go(A(straight(300)), A(straight(308)), []).out.problems[0]).toMatch(/no photo-cut score/);
  });
  it('sends back a move of more than 70 m', () => {
    const r = go(A(straight(300)), A(straight(395)), cut(0.1, 0.9));
    expect(r.out.problems[0]).toMatch(/more than 70 m/);
  });
  it('sends back a move that adds uphill', () => {
    // the line goes down, then back up 70 m of ground (21 m of climb), then down again
    const bump = line(308, 500, 308, 300, 308, 230, 308, 300, 308, 150);
    const r = go(A(straight(300)), A(bump), cut(0.1, 0.9));
    expect(r.out.rows[0].keep).toBe(false);
    expect(r.out.problems[0]).toMatch(/adds uphill/);
  });
  it('sends back a move that changes the joins', () => {
    const r = go(A(straight(300)), A(straight(322)), cut(0.1, 0.9));
    expect(r.out.problems[0]).toMatch(/joins changed: run:Base Run/);
  });
  it('sends back a move onto a line across the slope (the fall line disagrees)', () => {
    const across = line(300, 330, 400, 330, 440, 328, 480, 326);
    const r = go(A(line(300, 400, 300, 330, 300, 320), {}), A(across), cut(0.1, 0.9));
    expect(r.out.problems[0]).toMatch(/fall-line score/);
  });
  it('keeps a split: the run ends part way down its old line and the rest is drawn under another name', () => {
    const lower = run(2, 'Lower', straight(300, 300, 150), { d: 0 });
    const r = check('moves', { before: resort([A(straight(300)), base]), after: resort([A(straight(300, 500, 300)), lower, base]), cut: [] });
    expect(r.out.ok).toBe(true);
    expect(r.out.rows[0].split).toEqual([['Lower', 0]]);
    expect(r.out.rows[0].reasons[0]).toMatch(/split, not moved.*Lower \(green\) \(was blue: the resort's trail map must show it\)/);
  });
  it('still sends back a run cut short with nothing drawn on the rest of its old line', () => {
    const r = check('moves', { before: resort([A(straight(300)), base]), after: resort([A(straight(300, 500, 300)), base]), cut: [] });
    expect(r.out.ok).toBe(false);
    expect(r.out.rows[0].split).toBeUndefined();
  });
  it('never moves a tree run on photo evidence', () => {
    const r = go(A(straight(300), { glade: true }), A(straight(308), { glade: true }), cut(0.1, 0.9));
    expect(r.out.rows[0].tree).toBe('no visible cut');
    expect(r.out.problems[0]).toMatch(/not moved on photo evidence/);
  });
  it('moves a run named "chute" like any cut run when the photo shows a clear cut under its new line', () => {
    const C = (pts) => run(1, 'Chute', pts);
    const cutC = (b, a) => [{ osm: 1001, name: 'Chute', cut_before: b, cut_after: a }];
    const go2 = (c) => check('moves', { before: resort([C(straight(300)), base]), after: resort([C(straight(308)), base]), cut: c });
    const clear = go2(cutC(0.11, 0.88));
    expect(clear.out.rows[0].tree).toBeUndefined();
    expect(clear.out.rows[0].keep).toBe(true);
    // no clear cut under the new line: still a tree run
    expect(go2(cutC(0.1, 0.5)).out.rows[0].tree).toBe('no visible cut');
    // a glade keeps the tree rule whatever the photo says
    const g = check('moves', { before: resort([run(1, 'Chute Glade', straight(300)), base]),
      after: resort([run(1, 'Chute Glade', straight(308)), base]), cut: [{ osm: 1001, name: 'Chute Glade', cut_before: 0.1, cut_after: 0.9 }] });
    expect(g.out.rows[0].tree).toBe('no visible cut');
  });
  it('lets a tree run move only from a wrong order into its gap', () => {
    const config = { run_order: [{ area: 'Glades', runs: ['Alpha', 'Beta', 'Gamma'] }] };
    const mk = (xb) => [run(1, 'Alpha', straight(300)), run(2, 'Beta', straight(xb)), run(3, 'Gamma', straight(215))];
    const ok = check('moves', { before: resort(mk(325)), after: resort(mk(262)), config, cut: [] });
    expect(ok.out.rows.find((x) => x.run === 'Beta'), JSON.stringify(ok.out.rows)).toMatchObject({ keep: true });
    // already in order: moving it is not allowed
    const bad = check('moves', { before: resort(mk(262)), after: resort(mk(275)), config, cut: [] });
    expect(bad.out.rows.find((x) => x.run === 'Beta').keep).toBe(false);
    // moved but still out of order: not allowed
    const still = check('moves', { before: resort(mk(325)), after: resort(mk(318)), config, cut: [] });
    expect(still.out.rows.find((x) => x.run === 'Beta').keep).toBe(false);
  });
});

describe('neighbour order of tree runs', () => {
  // facing downhill (south), left is east: "left to right" is east to west
  const mk = (xs) => resort(['A', 'B', 'C'].map((n, i) => run(i + 1, n, straight(xs[i]), { glade: true })));
  const straight = (x) => line(x, 500, x, 150);
  const lift = { id: 0, osm: 7, name: 'Top Chair', kind: 'chair', len: 300, pts: line(300, 20, 300, 510) };
  const config = { run_order: [{ area: 'Glades', runs: ['A', 'B', 'C'], anchors: ['A', 'C'] }] };
  it('passes runs in the order the trail map lists', () => {
    const r = check('order', { after: mk([300, 200, 100]), config });
    expect(r.out.ok).toBe(true);
    expect(r.out.findings.B.gap.left[0]).toBe('A');
    expect(r.out.findings.B.gap.right[0]).toBe('C');
  });
  it('flags a run on the wrong side of its neighbour', () => {
    const r = check('order', { after: mk([300, 350, 100]), config });
    expect(r.out.ok).toBe(false);
    expect(r.out.problems.join(' ')).toMatch(/B: wrong order against A/);
    expect(r.status).toBe(1);
  });
  it('flags a run that does not start where the map says', () => {
    const cfg = { run_order: [{ area: 'Glades', runs: ['A', 'B', 'C'], starts: { B: 'Top Chair' } }] };
    const after = mk([300, 200, 100]);
    after.lifts = [lift];
    const r = check('order', { after, config: cfg });
    expect(r.out.problems.join(' ')).toMatch(/B: does not start at Top Chair/);
    expect(check('order', { after, config: { run_order: [{ area: 'G', runs: ['A', 'B', 'C'], starts: { A: 'Top Chair' } }] } }).out.ok).toBe(true);
  });
  it('says nothing is checked without a list', () => {
    const r = check('order', { after: mk([300, 200, 100]) });
    expect(r.out.ok).toBe(true);
    expect(r.out.notes[0]).toMatch(/no run_order/);
  });
});

describe('ratings', () => {
  const r0 = (d) => resort([run(1, 'Alpha', line(300, 500, 300, 150), { d })]);
  it('fails a changed rating with no source and date', () => {
    const r = check('ratings', { before: r0(1), after: r0(2), official: {} });
    expect(r.out.problems[0]).toMatch(/Alpha: rating 1 -> 2 with no source and date/);
  });
  it('accepts a changed rating recorded with source and date', () => {
    const changes = [{ run: 'Alpha', from: 1, to: 2, source: 'resort piste report', date: '2026-12-15', method: 'list' }];
    expect(check('ratings', { before: r0(1), after: r0(2), official: { changes } }).out.ok).toBe(true);
  });
  it('does not count a rating read by eye without a second independent read', () => {
    const eye = { run: 'Alpha', from: 1, to: 2, source: 'trail map 2026-27', date: '2026-12-15', method: 'eye' };
    expect(check('ratings', { before: r0(1), after: r0(2), official: { changes: [eye] } }).out.problems[0]).toMatch(/second independent read/);
    const disagree = { ...eye, second_read: { to: 1, by: 'reviewer', date: '2026-12-15' } };
    expect(check('ratings', { before: r0(1), after: r0(2), official: { changes: [disagree] } }).out.ok).toBe(false);
    const agree = { ...eye, first_read_by: 'builder', second_read: { to: 2, by: 'reviewer', date: '2026-12-15' } };
    expect(check('ratings', { before: r0(1), after: r0(2), official: { changes: [agree] } }).out.ok).toBe(true);
  });
  it('compares colour totals with the resort\'s when it publishes them', () => {
    const many = resort(Array.from({ length: 10 }, (_, i) => run(i + 1, `R${i}`, line(10 * i, 500, 10 * i, 150), { d: i < 5 ? 0 : 1 })));
    const r = check('ratings', { before: many, after: many, official: { totals: { green: 5, blue: 5, black: 6, 'double black': 0 } } });
    expect(r.out.totals.map).toMatchObject({ green: 5, blue: 5, black: 0 });
    expect(r.out.problems).toEqual(['black runs: the resort says 6, the map has 0']);
    expect(check('ratings', { before: many, after: many, official: { totals: { green: 5, blue: 5 } } }).out.ok).toBe(true);
  });
});

it('tools/line_checks.py runs without the live map for a new mountain', () => {
  expect(existsSync('tools/line_checks.py')).toBe(true);
  const r = check('all', { after: resort([]) });
  expect(r.status).toBe(0);
});
