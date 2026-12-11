import { describe, it, expect } from 'vitest';
import { pullReason, groupById } from '../tools/r2_fresh.mjs';

const r2 = { 'data/a/resort.json': 'e1', 'data/a/terrain.bin': 'e2' };
const local = { 'resort.json': 'm1', 'terrain.bin': 'm2' };

describe('maps kept between CI runs are downloaded again when R2 changed (#321)', () => {
  it('downloads a resort that is not on disk', () => {
    expect(pullReason(null, r2, null)).toBe('missing');
    expect(pullReason({ r2, local }, r2, null)).toBe('missing');
  });
  it('keeps a resort whose R2 files and local files match what was downloaded', () => {
    expect(pullReason({ r2, local }, { 'data/a/terrain.bin': 'e2', 'data/a/resort.json': 'e1' }, { ...local })).toBe(null);
  });
  it('downloads again when a file in R2 was replaced, added or removed', () => {
    expect(pullReason({ r2, local }, { ...r2, 'data/a/terrain.bin': 'new' }, local)).toBe('changed');
    expect(pullReason({ r2, local }, { ...r2, 'data/a/canopy.z8': 'e3' }, local)).toBe('changed');
    expect(pullReason({ r2, local }, { 'data/a/resort.json': 'e1' }, local)).toBe('changed');
    expect(pullReason({ r2, local }, {}, local)).toBe('changed');
  });
  it('never overwrites a map built or changed on this machine', () => {
    expect(pullReason(null, r2, local)).toBe('kept');
    expect(pullReason({ r2, local }, { ...r2, 'data/a/terrain.bin': 'new' }, { ...local, 'terrain.bin': 'rebuilt' })).toBe('kept');
  });
  it('groups one bucket listing by resort', () => {
    expect(groupById({ ...r2, 'data/b/resort.json': 'e4' })).toEqual({ a: r2, b: { 'data/b/resort.json': 'e4' } });
  });
});
