// The landscape's pure parts: the ground's patterns, the shape of the land, and the thick forest close to the camera.
import { describe, it, expect } from 'vitest';
import { TILE, noiseTile, crownTile, rockTile, reliefMap } from '../src/landscape.js';
import { cellTrees, NearForest, CELL, SIDE, PER_CELL } from '../src/nearforest.js';
import { prepInput, prepTerrain, prepBuffers } from '../src/terrainprep.js';
import { BufferGeometry, Color, Material, Vector3 } from 'three';
import { loadResort } from './helpers.js';

describe('ground patterns', () => {
  it.each([['noise', noiseTile], ['tree tops', crownTile], ['rock', rockTile]])('%s: the same every time, repeats without a seam, level on average', (_, make) => {
    const a = make();
    expect(a).toHaveLength(TILE * TILE * 4);
    expect(make()).toEqual(a);
    const step = (x0, x1) => { let d = 0; for (let y = 0; y < TILE; y++) d += Math.abs(a[(y * TILE + x0) * 4] - a[(y * TILE + x1) * 4]); return d / TILE; };
    let inside = 0;
    for (let x = 0; x < TILE - 1; x++) inside = Math.max(inside, step(x, x + 1));
    expect(step(TILE - 1, 0)).toBeLessThanOrEqual(inside);
    for (const ch of [2, 3]) {      // a leaning average would tilt the light on the whole mountain once far away
      let sum = 0;
      for (let o = ch; o < a.length; o += 4) sum += a[o];
      expect(Math.abs(sum / (TILE * TILE) - 127.5)).toBeLessThan(10);
    }
  });
});

describe('shape of the land', () => {
  const nx = 60, ny = 50, cell = 20, grid = (f) => Uint16Array.from({ length: nx * ny }, (_, o) => 10 * f(o % nx, Math.floor(o / nx)));
  const at = (m, i, j, ch) => m[(j * nx + i) * 4 + ch];
  it('level ground is even, sunlit and marked level', () => {
    const m = reliefMap(grid(() => 500), nx, ny, cell);
    expect([...m.slice((25 * nx + 30) * 4, (25 * nx + 30) * 4 + 3)]).toEqual([127, 255, 255]);
  });
  it('a ridge stands out, a valley lies back, and neither is level', () => {
    const ridge = reliefMap(grid((i) => 500 - Math.abs(i - 30) * 8), nx, ny, cell), valley = reliefMap(grid((i) => 500 + Math.abs(i - 30) * 8), nx, ny, cell);
    expect(at(ridge, 30, 25, 0)).toBeGreaterThan(150);
    expect(at(valley, 30, 25, 0)).toBeLessThan(105);
    expect(at(ridge, 20, 25, 2)).toBe(0);
  });
  it('a wall throws its shadow away from the south-west sun, not towards it', () => {
    const m = reliefMap(grid((i) => (i === 30 ? 700 : 500)), nx, ny, cell);
    expect(at(m, 33, 25, 1)).toBe(0);
    expect(at(m, 27, 25, 1)).toBe(255);
    expect(at(m, 55, 25, 1)).toBe(255);      // beyond its reach
  });
  it('Jay Peak: comes with the ground set-up and is handed over from the worker', () => {
    const { resort: R, geo } = loadResort('jay-peak'), p = prepTerrain(prepInput(R, geo.h));
    expect(p.relief).toHaveLength(R.grid.nx * R.grid.ny * 4);
    const handed = prepBuffers(p);
    for (const a of [p.relief, p.patterns.noise, p.patterns.crown, p.patterns.rock]) expect(handed).toContain(a.buffer);
    expect(new Set(handed).size).toBe(handed.length);      // one handed over twice would stop the worker
  });
});

describe('thick forest close by', () => {
  // the west half of a 1.6 km square is wood, and a groomed run crosses it from south to north at x = 400
  const n = 160, c = 10, canopy = { w: n, h: n, cell: c, cover: new Uint8Array(n * n), height: new Uint8Array(n * n).fill(20) };
  for (let j = 0; j < n; j++) for (let i = 0; i < n / 2; i++) canopy.cover[j * n + i] = 255;
  const grid = { nx: 81, ny: 81, cell: 20 }, mask = new Float32Array(81 * 81);
  for (let j = 0; j < 81; j++) mask[j * 81 + 20] = 1;
  const src = { canopy, mask, grid };

  it('stands in the wood, never on the run, in the open or off the map', () => {
    const all = [];
    for (let j = -1; j <= 20; j++) for (let i = -1; i <= 20; i++) all.push(...cellTrees(i, j, src));
    expect(all.length).toBeGreaterThan(5000);
    expect(all.every(([x, y]) => x >= 0 && x < 800 && y >= 0 && y < 1600)).toBe(true);
    expect(all.some(([x]) => x > 390.1 && x < 409.9)).toBe(false);
    expect(all.every(([, , tall]) => tall > 10 && tall < 25)).toBe(true);
  });
  it('thin forest has fewer trees', () => {
    const thin = { ...src, canopy: { ...canopy, cover: canopy.cover.map((v) => v / 3) } };
    expect(cellTrees(2, 2, thin).length).toBeLessThan(cellTrees(2, 2, src).length / 2);
  });
  it('follows the view without growing, and a place has the same trees when you come back', () => {
    const f = new NearForest(src, new BufferGeometry(), new Material(), (x, y) => new Vector3(x, 0, -y), () => new Color(1, 1, 1));
    const shown = () => { const A = f.mesh.instanceMatrix.array, out = []; for (let k = 0; k < SIDE * SIDE * PER_CELL; k++) if (A[k * 16]) out.push(`${A[k * 16 + 12]},${A[k * 16 + 14]}`); return out.sort(); };
    f.follow(440, 800);
    const first = shown();
    expect(first.length).toBeGreaterThan(3000);
    expect(new Set(first).size).toBe(first.length);
    f.mesh.instanceMatrix.clearUpdateRanges();
    f.follow(440 + CELL, 800);      // one square over: one column of squares is planted again
    expect(f.mesh.instanceMatrix.updateRanges).toHaveLength(SIDE);
    f.follow(2000, 800);            // out over the open: none left behind
    expect(shown()).toEqual([]);
    f.follow(440, 800);
    expect(shown()).toEqual(first);
  });
});
