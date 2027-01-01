import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// tools/verify_exists.py on a tiny made-up mountain: one listed run and three unnamed lines (one link between two
// places on the run, two that lead nowhere).
const check = (confirm, more = {}, marks = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'exists-'));
  try {
    for (const d of ['tools/official', 'tools/resorts', 'public/data/x']) mkdirSync(join(dir, d), { recursive: true });
    copyFileSync('tools/verify_exists.py', join(dir, 'tools/verify_exists.py'));
    const run = (osm, name, pts, more = {}) => ({ osm, name, d: 1, len: 300, pts, ...more });
    const trails = [run(1, 'Main', [0, 0, 0, -1000], { ok: true }), run(2, null, [0, -200, 300, -300, 0, -600]),
      run(3, null, [5000, 0, 5000, -300]), run(4, null, [9000, 0, 9000, -300])];
    writeFileSync(join(dir, 'tools/official/x.json'), JSON.stringify({ runs: { Main: 1 }, confirm, ...more }));
    writeFileSync(join(dir, 'public/data/x/resort.json'), JSON.stringify({ trails: trails.map((t) => ({ ...t, ...marks[t.osm] })), lifts: [], pois: [] }));
    writeFileSync(join(dir, 'x.osm'), '<osm/>');
    execFileSync('python3', [join(dir, 'tools/verify_exists.py'), 'x', join(dir, 'x.osm')], { encoding: 'utf8', env: { ...process.env, PYTHONPATH: join(process.cwd(), 'tools') } });
    return Object.fromEntries(JSON.parse(readFileSync(join(dir, 'public/data/x/resort.json'), 'utf8')).trails.map((t) => [t.osm, t]));
  } finally { rmSync(dir, { recursive: true, force: true }); }
};

describe('an unnamed run confirmed by its line number ("way <osm id>")', () => {
  it('without an entry: a link is marked as one, a line that leads nowhere is hidden', () => {
    const t = check({});
    expect(t[2].unl).toBe(1);
    expect(t[3].hide).toBeTruthy();
    expect(t[4].hide).toBeTruthy();
  });
  it('shows the line it names as a run of the resort, and only that one', () => {
    const t = check({ 'way 3': 'run 7 on the resort map' });
    expect(t[3].hide).toBeUndefined();
    expect(t[3].unl).toBeUndefined();
    expect(t[4].hide).toBeTruthy();
    expect(t[2].unl).toBe(1);
  });
  it('keeps the guess mark of a run whose rating the map does not settle, and drops the sentence about the list', () => {
    const why = { 2: 'drawn between two colours' };
    expect(check({}, { unconfirmed: why }, { 2: { u: true } })[2]).toMatchObject({ u: true, unl: 1 });
    const t = check({ 'way 2': 'drawn on the resort map, colour unclear' }, { unconfirmed: why }, { 2: { u: true } })[2];
    expect([t.u, t.ok, t.unl, t.hide]).toEqual([true, undefined, undefined, undefined]);
  });
  it('"not_on_list" keeps the text on a run we rate but the list does not name', () => {
    expect(check({})[1].unl).toBeUndefined();
    const t = check({}, { not_on_list: { 1: 'the entry only carries the rating' } });
    expect(t[1].unl).toBe(1);
    expect(t[1].ok).toBe(true);
    expect(t[1].hide).toBeUndefined();
  });
  it('always says where the resort draws the line', () => {
    for (const f of readdirSync('tools/official').filter((n) => n.endsWith('.json') && !n.startsWith('zz-'))) {
      const c = JSON.parse(readFileSync(join('tools/official', f), 'utf8')).confirm;
      if (!c || Array.isArray(c)) continue;
      for (const [k, why] of Object.entries(c)) if (/^way /.test(k)) expect(k.match(/^way \d+$/) && String(why).length > 20, `${f} ${k}`).toBeTruthy();
    }
  });
});
