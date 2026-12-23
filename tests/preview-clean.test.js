// tools/preview/deploy.mjs --main: after a merge, preview map copies older than the live map are removed. A copy uploaded while
// the clean-up runs must stay: the list of copies made at its start used to be trusted, and new uploads were deleted.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// taken out of the script's text: running the script would deploy, and it may not import a file of ours (#458)
const cleanMaps = new Function(`${readFileSync('tools/preview/deploy.mjs', 'utf8').match(/^function cleanMaps[^]*?^}/m)[0]}\nreturn cleanMaps;`)();

const obj = (key, last_modified) => ({ key, last_modified });
const copy = (id, at) => ['terrain.bin', 'resort.json'].map((f) => obj(`preview/data/${id}/${f}`, at));
/** A store whose preview files are `now` at the moment of asking; returns what the clean-up deleted, in order. */
const clean = (atStart, now, live, failing = []) => {
  const store = [...now, ...live], deleted = [], failed = [];
  const list = (prefix) => store.filter((o) => o.key.startsWith(prefix));
  const del = (k) => { if (failing.includes(k)) { failed.push({ k, status: 'HTTP 500' }); return false; } deleted.push(k); return true; };
  return { ...cleanMaps(atStart, list, del, failed), deleted, failed };
};
const live = [obj('data/x/resort.json', '2026-12-22T20:00:00Z')];
const old = copy('x', '2026-12-22T18:00:00Z'), fresh = copy('x', '2026-12-22T22:10:00Z');

describe('clearing old preview map copies', () => {
  it('removes a copy older than the live map, resort.json last', () => {
    expect(clean(old, old, live)).toMatchObject({ gone: 2, kept: 0, deleted: ['preview/data/x/terrain.bin', 'preview/data/x/resort.json'] });
  });

  it('keeps a copy newer than the live map, and one with no live map', () => {
    expect(clean(fresh, fresh, live)).toMatchObject({ gone: 0, kept: 1, deleted: [] });
    expect(clean(old, old, [])).toMatchObject({ gone: 0, kept: 1, deleted: [] });
  });

  it('keeps a copy that was replaced after the clean-up started', () => {
    expect(clean(old, fresh, live)).toMatchObject({ gone: 0, kept: 1, deleted: [] });
  });

  it('keeps a copy whose upload is still running: some files are new, resort.json is not', () => {
    expect(clean(old, [fresh[0], old[1]], live)).toMatchObject({ gone: 0, kept: 1, deleted: [] });
  });

  it('leaves resort.json when another file could not be deleted, so the next run tries again', () => {
    const r = clean(old, old, live, ['preview/data/x/terrain.bin']);
    expect(r.deleted).toEqual([]);
    expect(r.failed.map((f) => f.k)).toEqual(['preview/data/x/terrain.bin', 'preview/data/x/resort.json']);
  });
});
