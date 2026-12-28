import { describe, it, expect } from 'vitest';
import { pullReason, shouldPull, savedState, staleFolders, groupById, olderThanLive } from '../tools/r2_fresh.mjs';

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
  it('downloads a kept folder again only in CI', () => {
    expect(shouldPull('missing', false)).toBe(true);
    expect(shouldPull('changed', false)).toBe(true);
    expect(shouldPull('kept', false)).toBe(false);
    expect(shouldPull('kept', undefined)).toBe(false);
    expect(shouldPull('kept', 'true')).toBe(true);
    expect(shouldPull(null, 'true')).toBe(false);
  });
  it('tries a compact copy that failed to download again on the next pull', () => {
    const remote = { ...r2, 'data/a/terrain.abc123.z16': 'e5' };
    const saved = savedState(remote, ['data/a/terrain.abc123.z16'], local);
    expect(saved).toEqual({ r2, local });
    expect(pullReason(saved, remote, local)).toBe('changed');
    expect(pullReason(savedState(remote, [], local), remote, local)).toBe(null);
  });
  it('removes folders of resorts no longer in r2.json, never a map built on a laptop', () => {
    const folders = ['a', 'gone', 'jay-peak', 'mine'];
    const fromR2 = (id) => id === 'gone';
    const none = () => [];
    expect(staleFolders(folders, ['a'], ['jay-peak'], true, fromR2, none)).toEqual(['gone', 'mine']);
    expect(staleFolders(folders, ['a'], ['jay-peak'], false, fromR2, none)).toEqual(['gone']);
    expect(staleFolders(folders, ['a', 'gone'], ['jay-peak'], false, fromR2, none)).toEqual([]);
    expect(staleFolders(folders, ['a'], ['jay-peak'], true, fromR2, () => ['mine'])).toEqual(['gone']);
  });
  it('removes nothing when git cannot list the folders it keeps', () => {
    const broken = () => { throw new Error('not a git checkout'); };
    expect(staleFolders(['a', 'gone'], ['a'], [], true, () => true, broken)).toEqual([]);
  });
  it('groups one bucket listing by resort', () => {
    expect(groupById({ ...r2, 'data/b/resort.json': 'e4' })).toEqual({ a: r2, b: { 'data/b/resort.json': 'e4' } });
  });
});

describe('olderThanLive', () => {
  const r2 = { 'data/a/resort.json': 'e1' };
  it('a map changed here on top of the live map is not older', () => expect(olderThanLive({ r2, local: {} }, r2)).toBe(false));
  it('a map changed here while the live map changed too is older', () => expect(olderThanLive({ r2, local: {} }, { 'data/a/resort.json': 'e2' })).toBe(true));
  it('a map with no record of its download may be older', () => expect(olderThanLive(null, r2)).toBe(true));
  it('a map built here that is not live yet is not older', () => expect(olderThanLive(null, {})).toBe(false));
});
