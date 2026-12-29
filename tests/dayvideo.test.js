// The video of a ski day (#1026, src/dayvideo.js): the order and pace of the replay, the MP4 file, and where it is offered.
// Drawing and encoding need a browser with an H.264 encoder and a graphics chip: checked by hand in headless Chrome.
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { creditLines, dayPath, lengthOf, mp4, pathAt, videoConfig } from '../src/dayvideo.js';
import { sharePicture } from '../src/daypic.js';

const resort = { trails: [{ pts: [0, 0, 0, 1000] }], lifts: [{ pts: [50, 0, 50, 1000] }] };
const leg = (t, x, from, to, st) => Array.from({ length: 51 }, (_, i) => [t + i * 1000, x, from + ((to - from) * i) / 50, 0, st, 0]);
// up, down, up, then a run whose first half is far from the mountain's lines
const points = [...leg(0, 50, 0, 1000, 2), ...leg(1e5, 0, 1000, 0, 1), ...leg(2e5, 50, 0, 1000, 2), ...leg(3e5, 900, 1000, 500, 1), ...leg(4e5, 0, 500, 0, 1)];
const stats = { lifts: [{ i0: 0, i1: 50 }, { i0: 102, i1: 152 }], runs: [{ i0: 51, i1: 101, vert: 250, dist: 1000 }, { i0: 153, i1: 254, vert: 200, dist: 900 }] };

describe('the replay of the day', () => {
  const path = dayPath(points, stats, resort);
  it('goes through lifts and runs in the order they were ridden, on the mountain only', () => {
    expect(path.parts.map((p) => p.lift)).toEqual([true, false, true, false]);
    expect(Math.max(...path.parts.flatMap((p) => p.pts.map((q) => q[0])))).toBeLessThanOrEqual(110);
    expect(path.parts[1].span).toBeCloseTo(1000);
    expect(path.parts[0].span).toBeLessThan(path.parts[1].span / 2);     // lifts go by faster
  });
  it('counts the vertical, runs and distance up to the day\'s own numbers', () => {
    expect(pathAt(path, 0)).toMatchObject({ lift: true, vert: 0, runs: 0, dist: 0, runLine: 0, liftLine: 0, y: 0 });
    const half = pathAt(path, (path.parts[1].at + 500) / path.span);
    expect(half).toMatchObject({ lift: false, runs: 0, liftLine: path.parts[0].pts.length - 1 });
    expect(half.vert).toBeCloseTo(125); expect(half.dist).toBeCloseTo(500); expect(half.y).toBeCloseTo(500);
    expect(Math.abs(half.heading)).toBeCloseTo(Math.PI);                  // downhill is south here
    const end = pathAt(path, 1);
    expect([end.vert, end.runs, end.dist].map(Math.round)).toEqual([450, 2, 1900]);
    expect(end.runLine).toBe(path.parts[1].pts.length + path.parts[3].pts.length - 2);
    expect(pathAt(path, 7)).toEqual(end);
  });
  it('lasts 15 to 20 seconds', () => { expect([1, 10, 80].map(lengthOf)).toEqual([15.3, 18, 20]); });
});

describe('the MP4 file', () => {
  const samples = [0, 1, 2].map((i) => ({ data: new Uint8Array(10 + i).fill(i + 1), key: i === 0, t: Math.round((i * 1e6) / 30) }));
  const boxes = (d, from, to) => { const out = {}; for (let at = from; at < to;) { const n = d.getUint32(at), name = String.fromCharCode(...[4, 5, 6, 7].map((k) => d.getUint8(at + k))); out[name] = [at + 8, at + n]; at += n; } return out; };
  it('has its index first, a steady pace, and points at its pictures', async () => {
    const d = new DataView(await mp4(samples, new Uint8Array([1, 66, 224, 31]), 0.1).arrayBuffer()), top = boxes(d, 0, d.byteLength);
    expect(Object.keys(top)).toEqual(['ftyp', 'moov', 'mdat']);
    const moov = boxes(d, ...top.moov), trak = boxes(d, ...moov.trak), mdia = boxes(d, ...trak.mdia), minf = boxes(d, ...mdia.minf), stbl = boxes(d, ...minf.stbl);
    expect(d.getUint32(moov.mvhd[0] + 16) / d.getUint32(moov.mvhd[0] + 12)).toBeCloseTo(0.1);
    expect([1, 2, 3].map((k) => d.getUint32(stbl.stts[0] + k * 4))).toEqual([1, 3, 1000]);
    expect([1, 2].map((k) => d.getUint32(stbl.stss[0] + k * 4))).toEqual([1, 1]);
    expect(d.getUint32(stbl.stco[0] + 8)).toBe(top.mdat[0]);
    expect(d.getUint8(top.mdat[0])).toBe(1);
    expect(top.mdat[1] - top.mdat[0]).toBe(33);
  });
  it('refuses to write a broken one', () => {
    expect(() => mp4([], new Uint8Array(4), 1)).toThrow();
    expect(() => mp4(samples, null, 1)).toThrow();
    expect(() => mp4([samples[0], samples[2], samples[1]], new Uint8Array(4), 1)).toThrow('order');
  });
});

describe('where it is offered and what it says', () => {
  it('needs a browser that makes H.264', async () => {
    expect(await videoConfig(undefined)).toBe(null);
    globalThis.VideoFrame = class {};
    try {
      expect(await videoConfig({ isConfigSupported: async () => ({ supported: false }) })).toBe(null);
      expect((await videoConfig({ isConfigSupported: async (c) => { if (c.codec.startsWith('avc1.42')) throw new Error('no'); return { supported: true }; } })).codec).toBe('avc1.4D401F');
    } finally { delete globalThis.VideoFrame; }
  });
  it('keeps every word of the longest map credits', () => {
    const text = '© OpenStreetMap contributors (ODbL) · openstreetmap.org/copyright · ESA WorldCover 10 m 2021 v200 (CC BY 4.0) · Copernicus DEM GLO-30, 30 m (produced using Copernicus WorldDEM-30, DLR e.V. and Airbus, provided under COPERNICUS by the European Union and ESA) (30 m 100%, 90 m (Copernicus GLO-90, where GLO-30 is withheld) 0%) · Mapzen/AWS Terrain Tiles (SRTM, USGS 3DEP)';
    for (const times of [1, 3]) {
      const long = Array(times).fill(text).join(' '), { lines } = creditLines(long, 670, (size) => (s) => s.length * size * 0.52);
      expect(lines.join(' ')).toBe(long);
    }
  });
  it('tells the Android app what kind of file it is', async () => {
    const got = [], native = { picture: async (data, type) => { got.push(type); } };
    globalThis.FileReader = class { readAsDataURL() { this.result = 'data:video/mp4;base64,eA=='; this.onload(); } };
    try { expect(await sharePicture(new Blob(['x'], { type: 'video/mp4' }), 'v.mp4', { native })).toBe('shared'); } finally { delete globalThis.FileReader; }
    expect(got).toEqual(['video/mp4']);
  });
  it('never carries a speed or a name', () => {
    const main = readFileSync('src/main.js', 'utf8'), data = main.slice(main.indexOf('function dayVideoData'), main.indexOf('function feedbackCard'));
    expect(data).toContain('dayPath');
    expect(data).not.toMatch(/peed|profile\.name|group/i);
  });
});
