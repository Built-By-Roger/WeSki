import { describe, it, expect, vi } from 'vitest';
import { buildMap } from '../src/map.js';

const fakeMap = (over = {}) => ({
  steps: () => [vi.fn(), vi.fn()],
  finish: vi.fn(),
  warmUp: vi.fn(),
  renderer: { compileAsync: vi.fn().mockResolvedValue() },
  scene: { children: [] },
  cam3: {},
  upload: vi.fn(),
  start: vi.fn(),
  dispose: vi.fn(),
  ...over,
});
const now = () => Promise.resolve();

describe('building the 3D map', () => {
  it('a cancelled build is disposed and gives back nothing', async () => {
    const m = fakeMap();
    let calls = 0;
    const result = await buildMap(m, { cancelled: () => ++calls > 1 }, now);
    expect(result).toBeNull();
    expect(m.dispose).toHaveBeenCalledTimes(1);
    expect(m.start).not.toHaveBeenCalled();
  });
  it('a step that throws disposes the half-built map and rethrows', async () => {
    const boom = new Error('bad resort data');
    const m = fakeMap({ steps: () => [() => { throw boom; }] });
    await expect(buildMap(m, {}, now)).rejects.toBe(boom);
    expect(m.dispose).toHaveBeenCalledTimes(1);
  });
  it('a failing finish or warm-up also disposes', async () => {
    const m = fakeMap({ finish: vi.fn(() => { throw new Error('finish'); }) });
    await expect(buildMap(m, {}, now)).rejects.toThrow('finish');
    expect(m.dispose).toHaveBeenCalledTimes(1);
  });
  it('a failing warm-up disposes and rethrows', async () => {
    const m = fakeMap({ warmUp: vi.fn(() => { throw new Error('warm'); }) });
    await expect(buildMap(m, {}, now)).rejects.toThrow('warm');
    expect(m.dispose).toHaveBeenCalledTimes(1);
  });
  it('a cancel after one step has run disposes the half-built map', async () => {
    const first = vi.fn();
    const m = fakeMap({ steps: () => [first, vi.fn()] });
    let calls = 0;
    expect(await buildMap(m, { cancelled: () => ++calls > 1 }, now)).toBeNull();
    expect(first).toHaveBeenCalledTimes(1);
    expect(m.dispose).toHaveBeenCalledTimes(1);
  });
  it('keeps the build error when dispose also throws', async () => {
    const boom = new Error('bad resort data');
    const m = fakeMap({ steps: () => [() => { throw boom; }], dispose: vi.fn(() => { throw new Error('dispose'); }) });
    await expect(buildMap(m, {}, now)).rejects.toBe(boom);
  });
  it('a finished build is kept and started', async () => {
    const m = fakeMap();
    expect(await buildMap(m, { paused: true }, now)).toBe(m);
    expect(m.dispose).not.toHaveBeenCalled();
    expect(m.start).toHaveBeenCalled();
    expect(m.paused).toBe(true);
  });
});
