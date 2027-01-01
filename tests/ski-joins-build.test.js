// The map build measures its made-up ski joins by the rule of the directions (#657): tools/ski_joins.py and src/routing.js
// must say the same about every join of a real map.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { Geo } from '../src/geo.js';
import { JOIN_LONG, JOIN_MAX_UP, JOIN_WALK_UP, Router } from '../src/routing.js';

const dir = 'public/data/jay-peak', LEVELS = ['green', 'blue', 'black', 'double black'];

it('the build and the directions judge the joins of Jay Peak alike', () => {
  const R = JSON.parse(readFileSync(`${dir}/resort.json`)), b = readFileSync(`${dir}/terrain.bin`);
  const router = new Router(R, new Geo(R, new Uint16Array(b.buffer, b.byteOffset, b.byteLength / 2)));
  const app = [];
  for (const e of router.edges) {
    if (e.k !== 'x' || !e.jp) continue;
    const { len, pitch, lvl, harder } = e.jp, up = e.bi ? Math.min(e.jp.up, e.jp.down) : e.jp.up, what = [];
    if (up > JOIN_MAX_UP) what.push('never used');
    else if (up > JOIN_WALK_UP) what.push('walked');
    if (harder && lvl > 0 && up <= JOIN_MAX_UP) what.push(`${len > JOIN_LONG ? 'left out below' : 'counts as'} ${LEVELS[lvl]}`);
    if (what.length || len > JOIN_LONG) app.push(`${len.toFixed(0)} m, climbs ${up.toFixed(0)} m, ${pitch.toFixed(0)} degrees: ${what.join(', ') || 'long'}`);
  }
  const build = execFileSync('python3', ['tools/ski_joins.py', dir], { encoding: 'utf8' }).trim().split('\n').slice(1);
  expect(app.length).toBeGreaterThan(3);
  expect(build.map((l) => l.replace(/^.* (\d+ m, climbs)/, '$1')).sort()).toEqual(app.sort());
});
