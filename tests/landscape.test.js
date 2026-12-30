// The landscape's pure parts: the ground's patterns, the shape of the land, and the thick forest close to the camera.
import { describe, it, expect, vi } from 'vitest';
import { TILE, LANDSCAPE_GLSL, noiseTile, crownTile, rockTile, reliefMap, softwareGpu } from '../src/landscape.js';
import { cellTrees, NearForest, CELL, SIDE, PER_CELL, CLEAR } from '../src/nearforest.js';
import { prepInput, prepTerrain, prepBuffers, groundFields } from '../src/terrainprep.js';
import { SkiMap } from '../src/map.js';
import { BufferGeometry, Color, Material, Vector3 } from 'three';
import { loadResort } from './helpers.js';

describe('ground patterns', () => {
  it.each([['noise', noiseTile], ['tree tops', crownTile], ['rock', rockTile]])('%s: the same every time, repeats without a seam, level on average', (_, make) => {
    const a = make();
    const n = Math.sqrt(a.length / 4);
    expect(n % TILE).toBe(0);
    expect(Buffer.compare(Buffer.from(make().buffer), Buffer.from(a.buffer))).toBe(0);
    const step = (x0, x1) => { let d = 0; for (let y = 0; y < n; y++) d += Math.abs(a[(y * n + x0) * 4] - a[(y * n + x1) * 4]); return d / n; };
    let inside = 0;
    for (let x = 0; x < n - 1; x++) inside = Math.max(inside, step(x, x + 1));
    expect(step(n - 1, 0)).toBeLessThanOrEqual(inside);
    for (const ch of [2, 3]) {      // a leaning average would tilt the light on the whole mountain once far away
      let sum = 0;
      for (let o = ch; o < a.length; o += 4) sum += a[o];
      expect(Math.abs(sum / (n * n) - 127.5)).toBeLessThan(10);
    }
  });
  it('the noise does not come back within its picture, so no rows of the same blotches', () => {
    const a = noiseTile(), n = Math.sqrt(a.length / 4);
    for (const [dx, dy] of [[TILE, 0], [0, TILE], [TILE, TILE], [2 * TILE, 0]]) {
      let same = 0, all = 0;
      for (let y = 0; y < n; y += 3) for (let x = 0; x < n; x += 3) {
        const v = a[(y * n + x) * 4] - 127;
        same += v * (a[(((y + dy) % n) * n + ((x + dx) % n)) * 4] - 127); all += v * v;
      }
      expect(Math.abs(same / all)).toBeLessThan(0.3);   // 1 where the same picture comes round again
    }
  });
  it('the ground is bent without jumps: the wide noise is blended in the shader, not in the 256 steps of a graphics chip', () => {
    const [, body] = LANDSCAPE_GLSL.match(/vec4 wideNoise\(highp vec2 uv\) \{([^]*?)\n\}/);
    expect(LANDSCAPE_GLSL).toMatch(/vec4 wide = wideNoise\([^;]+;\s+vec2 bend = \(wide\.rg - 0\.5\) \* [\d.]+;/);
    expect(body).not.toMatch(/texture(2D|Lod|Grad)?\(/);
    // the size it counts in and wraps at is that of the copy it reads, or the ground would tear where the noise comes round
    const mips = [...body.matchAll(/texelFetch\(uNoise, .+?, (\d)\)/g)].map((m) => Number(m[1]));
    expect(mips).toHaveLength(4);
    expect(new Set(mips).size).toBe(1);
    const size = Math.sqrt(noiseTile().length / 4) / 2 ** mips[0];
    expect(Number(body.match(/uv \* (\d+)\.0/)[1])).toBe(size);
    expect([...body.matchAll(/&=? (\d+)/g)].map((m) => Number(m[1]))).toEqual([size - 1, size - 1]);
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
    const again = prepTerrain(prepInput(R, geo.h, { tiled: true })), plain = prepTerrain(prepInput(R, geo.h, { plain: true }));
    expect([again.patterns, !!again.relief, plain.patterns, plain.relief]).toEqual([null, true, null, null]);
    expect(prepBuffers(plain).every(Boolean)).toBe(true);
  });
  it('a small level shelf is no lake, a wide one is', () => {
    const shelf = (r) => at(reliefMap(grid((i, j) => (Math.abs(i - 30) <= r && Math.abs(j - 25) <= r ? 500 : 520 + i * 6)), nx, ny, cell), 30, 25, 2);
    expect(shelf(3)).toBe(0);
    expect(shelf(8)).toBe(255);
  });
});

describe('thick forest close by', () => {
  // the west half of a 1.6 km square is wood; crossing it from south to north: a run at x = 400, a glade at 200 and
  // extreme terrain (a hatched zone) at 600
  const n = 160, c = 10, canopy = { w: n, h: n, cell: c, cover: new Uint8Array(n * n), height: new Uint8Array(n * n).fill(20) };
  for (let j = 0; j < n; j++) for (let i = 0; i < n / 2; i++) canopy.cover[j * n + i] = 255;
  const R = { grid: { nx: 81, ny: 81, cell: 20 }, areas: [], buildings: [], lifts: [], parks: [],
    trails: [{ pts: [400, 0, 400, 1600], w: 20, d: 1 }, { pts: [200, 0, 200, 1600], glade: true, d: 2 }], zones: [{ kind: 'extreme', pts: [600, 0, 600, 1600], w: 40 }] };
  const src = { canopy, fields: groundFields(R), W: 1600, H: 1600 };

  it('stands in the wood, never on the run, the glade or the hatched ground, in the open or off the map', () => {
    const all = [];
    for (let j = -1; j <= 20; j++) for (let i = -1; i <= 20; i++) all.push(...cellTrees(i, j, src));
    expect(all.length).toBeGreaterThan(5000);
    expect(all.every(([x, y]) => x >= 0 && x < 800 && y >= 0 && y < 1600)).toBe(true);
    const on = (mid, half) => all.filter(([x]) => Math.abs(x - mid) < half).length;
    expect([on(400, 10), on(200, 16), on(600, 10)]).toEqual([0, 0, 0]);
    expect(on(300, 16)).toBeGreaterThan(100);
    expect(all.every(([, , tall]) => tall > 10 && tall < 25)).toBe(true);
  });
  it('a lift that bends is kept clear along its whole line', () => {
    const lifts = [{ pts: [80, 300, 300, 700, 80, 1100] }], near = (o) => {
      let k = 0;
      for (let j = 0; j < 20; j++) for (let i = 0; i < 10; i++) for (const [x, y] of cellTrees(i, j, { ...src, lifts: o })) if (y > 300 && y < 1100 && Math.abs(x - (300 - Math.abs(y - 700) * 0.55)) < 10) k++;
      return k;
    };
    expect(near([])).toBeGreaterThan(20);
    expect(near([{ ...lifts[0], hide: true }])).toBe(near([]));
    expect(near(lifts)).toBe(0);
  });
  it('keeps clear of a person, and closes again behind them', () => {
    const f = new NearForest(src, new BufferGeometry(), new Material(), (x, y) => new Vector3(x, 0, -y), () => new Color(1, 1, 1));
    const nearest = (x, y) => { const A = f.mesh.instanceMatrix.array; let d = Infinity; for (let k = 0; k < SIDE * SIDE * PER_CELL; k++) if (A[k * 16]) d = Math.min(d, Math.hypot(A[k * 16 + 12] - x, -A[k * 16 + 14] - y)); return d; };
    f.follow(500, 800);
    expect(nearest(500, 800)).toBeLessThan(15);
    f.follow(500, 800, [[500, 800]]);
    expect(nearest(500, 800)).toBeGreaterThanOrEqual(CLEAR);
    f.follow(500, 800, [[500, 1000]]);
    expect(nearest(500, 800)).toBeLessThan(15);
    expect(nearest(500, 1000)).toBeGreaterThanOrEqual(CLEAR);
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

describe('automatic quality', () => {
  // a phone that takes `ms` milliseconds a frame at each quality step, moved for `rounds` measurements of 40 frames
  const settle = (ms, rounds, start) => {
    const m = Object.assign(Object.create(SkiMap.prototype), { q: 0, landscape: true, looks: [], resize() {} });
    if (start) m.startAs(start);
    let now = 1e6;
    for (let k = 0; k < rounds * 40; k++) {
      now += ms[m.q]; m.measure(ms[m.q], now);
      const look = m.detail() > 0;
      if (look !== m.looks.at(-1)) m.looks.push(look);
    }
    return m;
  };
  it('a phone short of pixels, where the first step down helps little, ends at a cheap step', () => {
    const m = settle([36, 35, 23, 17], 12);
    expect(m.q).toBeGreaterThanOrEqual(2);
    expect(m.perf.limited).toBe(false);
    expect(settle([36, 35, 30, 23], 12).q).toBe(3);
  });
  it('a phone held back by heat, where nothing helps, gets its quality back', () => {
    const m = settle([36, 36, 36, 36], 12);
    expect([m.q, m.perf.limited]).toEqual([0, true]);
    expect([m.detail(), m.looks]).toEqual([2, [true, false, true]]);      // the landscape as well: plain ground did not help
  });
  it('gains are counted from where the steps down began', () => {
    const m = settle([36, 32, 29, 17], 12);
    expect(m.q).toBeGreaterThanOrEqual(2);
    expect(m.perf.limited).toBe(false);
  });
  it('the ground goes plain once and stays plain, while the other quality may rise', () => {
    const m = settle([36, 35, 16.7, 16.7], 600);
    expect(m.raisedAt).toBeGreaterThan(0);
    expect(m.looks).toEqual([true, false]);
  });
  it('battery saver gives the landscape back afterwards', () => {
    const m = settle([16, 16, 16, 16], 1);
    m.setSaver(true); expect(m.detail()).toBe(0);
    m.setSaver(false); expect(m.detail()).toBe(2);
  });
  it('the next mountain starts with its landscape, whatever the last one needed', () => {
    const m = settle([36, 35, 23, 17], 12);
    expect([m.detail(), m.nextStart().q]).toEqual([0, 1]);
    const next = settle([16, 16, 16, 16], 0, m.nextStart());
    expect([next.q, next.detail()]).toEqual([1, 1]);
    const saving = settle([16, 16, 16, 16], 1);
    saving.setSaver(true);
    expect([saving.q, saving.nextStart()]).toEqual([3, { q: 0, row: 0, wait: 1, left: 1 }]);      // battery saver's own step is not the phone's
  });
  const SLOW = [36, 35, 23, 23], FINE = [16, 16, 16, 16], HOT = [36, 36, 36, 36];
  // the mountains of one session, each on a phone that takes these times; the ground each one starts with
  const session = (...phones) => {
    let last = null;
    return phones.map((ms) => { const start = last?.nextStart(), at = settle(ms, 0, start).detail() > 0; last = settle(ms, 12, start); return at; });
  };
  it('after two mountains in a row that had to go plain, the next one starts plain', () => {
    expect(session(SLOW, SLOW, SLOW)).toEqual([true, true, false]);
    expect(session(SLOW, FINE, SLOW, FINE)).toEqual([true, true, true, true]);
  });
  it('a phone that holds a usable rate gets its landscape back, at 60, 48 or a capped 30 frames a second', () => {
    for (const ms of [16, 21, 33.3]) {
      const phone = [ms, ms, ms, ms];
      expect(session(SLOW, SLOW, phone, phone, phone)).toEqual([true, true, false, true, true]);
    }
  });
  it('a phone too slow for the landscape tries it again ever more rarely, one too slow for plain ground not at all', () => {
    const tries = session(...Array(40).fill(SLOW)).map((at, k) => (at ? k : -1)).filter((k) => k >= 0);
    expect(tries).toEqual([0, 1, 3, 6, 11, 20, 29, 38]);
    expect(session(...Array(20).fill([90, 80, 60, 50])).lastIndexOf(true)).toBe(1);
  });
  it('coming back to the map counts as a start, and changes nothing before anything was measured', () => {
    const m = settle(SLOW, 12), back = () => { m.setPaused(true); m.setPaused(false); return m.detail() > 0; };
    expect(m.detail()).toBe(0);
    expect([back(), back(), back()]).toEqual([true, true, true]);
    let now = 2e6;
    const move = (ms) => { for (let k = 0; k < 480; k++) { now += ms[m.q]; m.measure(ms[m.q], now); } };
    move(SLOW);
    expect([m.detail(), back(), back()]).toEqual([0, false, false]);
    move([21, 21, 21, 21]);
    expect([m.detail(), back()]).toEqual([0, true]);
  });
  it('stalls while a map loads do not make the ground plain', () => {
    const m = settle(FINE, 0), looks = new Set();
    let now = 1e6;
    const frames = (n, ms) => { for (let k = 0; k < n; k++) { now += ms; m.measure(ms, now); looks.add(m.detail() > 0); } };
    frames(14, 300); frames(40, 16); frames(14, 300);        // two bursts of 4 s without a normal frame
    for (let k = 0; k < 6; k++) { frames(8, 240); frames(32, 16); }
    expect([...looks]).toEqual([true]);
  });
  it('a fine phone, a hot one and battery saver never start plain', () => {
    expect(session(FINE, FINE, FINE, FINE)).toEqual([true, true, true, true]);
    expect(session(HOT, HOT, HOT, HOT)).toEqual([true, true, true, true]);
    let m = settle(FINE, 2);
    for (let k = 0; k < 4; k++) { m.setSaver(true); m = settle(FINE, 2, m.nextStart()); }
    expect(m.detail()).toBe(2);
  });
  it('gains of a very slow phone count in full', () => {
    const m = settle([2500, 2500, 1400, 1400], 3);
    expect([m.detail(), m.q, m.perf.limited]).toEqual([0, 3, false]);
  });
  it('a very slow phone does not stay in the landscape, and single long gaps do not count', () => {
    const m = settle([400, 390, 280, 200], 2);
    expect(m.detail()).toBe(0);
    expect(m.q).toBe(3);
    const fast = settle(FINE, 1);
    let now = 2e6;
    for (let k = 0; k < 400; k++) { const gap = k % 5 ? 16 : 900; now += gap; fast.measure(gap, now); }
    expect([fast.q, fast.perf.fps]).toEqual([0, 63]);
  });
  it('a fast phone keeps the best step', () => expect(settle([16, 16, 16, 16], 12).q).toBe(0));
});

describe('when the graphics chip refuses the landscape', () => {
  const failed = (source) => {
    const m = Object.assign(Object.create(SkiMap.prototype), { landscape: true, landDetail: { value: 2 }, landMats: [new Material(), new Material()],
      nearTrees: { mesh: { visible: true } }, nearAt: { value: new Vector3(1, 2, 440) } });
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    m.shaderFailed({ getShaderInfoLog: () => 'too many samplers', getShaderSource: () => source }, 'vs', 'fs');
    expect(log.mock.calls[0].join(' ')).toContain('too many samplers');
    log.mockRestore();
    return m;
  };
  it('draws the plain ground instead, without the patterns', () => {
    const m = failed('uniform sampler2D uRock;');
    expect([m.detail(), m.landDetail.value, m.nearTrees.mesh.visible, m.nearAt.value.z, m.needsRender]).toEqual([0, 0, false, 0, true]);
    expect(m.landMats.map((x) => x.version)).toEqual([1, 1]);      // compiled again
    expect(m.landGLSL()).toMatch(/^#define PLAIN_GROUND/);
  });
  it('leaves the ground alone when another shader failed', () => expect(failed('void main() {}').detail()).toBe(2));
});

it('people, pins and flags on show are kept clear, hidden ones are not', () => {
  const at = (x, y, visible = true) => ({ visible, position: new Vector3(x, 5, y) });
  const m = Object.assign(Object.create(SkiMap.prototype), { local: (x, z) => [x, -z], meObj: at(1, -1), pinObj: at(2, -2, false), navPinObj: at(3, -3), meetObj: at(4, -4), playObj: at(5, -5, false),
    friends: new Map([['a', { obj: at(6, -6) }], ['b', { obj: at(7, -7, false) }]]), cars: new Map([['c', at(8, -8)]]) });
  expect(m.inView()).toEqual([[1, 1], [3, 3], [4, 4], [6, 6], [8, 8]]);
});

describe('no graphics chip', () => {
  const gl = (name, ext = { UNMASKED_RENDERER_WEBGL: 37446 }) => ({ RENDERER: 7937, getExtension: () => ext, getParameter: (k) => (k === (ext ? 37446 : 7937) ? name : 'WebKit WebGL') });
  it.each(['ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', 'llvmpipe (LLVM 15.0.7, 256 bits)', 'Apple Software Renderer',
    'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)'])('%s: plain', (name) => {
    expect(softwareGpu(gl(name))).toBe(true);
    expect(softwareGpu(gl(name, null))).toBe(true);      // told without the extension
  });
  it.each(['Apple GPU', 'ANGLE (Apple, ANGLE Metal Renderer: Apple M5 Pro, Unspecified Version)', 'Adreno (TM) 740', 'Mali-G715', 'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)'])('%s: the landscape', (name) => expect(softwareGpu(gl(name))).toBe(false));
  it('a hidden name counts as a chip', () => {
    expect(softwareGpu(gl('WebKit WebGL', null))).toBe(false);
    expect(softwareGpu(gl(null))).toBe(false);
    expect(softwareGpu({ getExtension: () => { throw new Error('refused'); } })).toBe(false);
  });
});
