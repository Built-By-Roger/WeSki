// tools/preview/fetch.mjs: a map fetched back from the preview comes down whole or not at all. Cloudflare's rate limit
// used to leave out a terrain or tree file without a word, so new runs could sit on old terrain.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fetchPreview } from '../tools/preview/fetch.mjs';
import { splitGraph } from '../tools/graph_split.mjs';

let data;
const map = (name) => splitGraph({ id: 'x', name, trails: [], graph: { nodes: [], edges: [] } });
const files = (over = {}) => {
  const { resort, graph } = map('new');
  return { 'resort.json': JSON.stringify(resort), 'graph.json': JSON.stringify(graph), 'terrain.bin': 'new terrain', 'surround.bin': 'new surround', 'canopy.z8': 'new trees', 'terrain.z16': 'packed', ...over };
};
/** A preview holding these files; the names in `broken` fail to download. */
const preview = (held, broken = []) => ({
  list: async (prefix) => Object.fromEntries(Object.keys(held).map((f) => [prefix + f, 'etag'])),
  download: async (key, to) => {
    const f = key.split('/').at(-1);
    if (broken.includes(f)) throw new Error('429');
    writeFileSync(to, held[f]);
  },
});
const read = (f) => readFileSync(join(data, 'x', f), 'utf8');

beforeEach(() => {
  data = mkdtempSync(join(tmpdir(), 'preview-fetch-'));
  mkdirSync(join(data, 'x'));
  for (const f of ['resort.json', 'terrain.bin', 'surround.bin', 'canopy.z8', 'landcover.z8', 'terrain.z16']) writeFileSync(join(data, 'x', f), `old ${f}`);
});
afterEach(() => rmSync(data, { recursive: true, force: true }));

describe('fetching a map back from the preview', () => {
  it('brings every map file down, with the graph back in resort.json', async () => {
    expect(await fetchPreview('x', { data, ...preview(files()) })).toBe(5);
    expect(JSON.parse(read('resort.json'))).toEqual({ id: 'x', name: 'new', trails: [], graph: { nodes: [], edges: [] } });
    expect(read('terrain.bin')).toBe('new terrain');
    expect(read('canopy.z8')).toBe('new trees');
  });

  it('leaves no old file beside the new ones', async () => {
    await fetchPreview('x', { data, ...preview(files()) });
    expect(readdirSync(join(data, 'x')).sort()).toEqual(['canopy.z8', 'resort.json', 'surround.bin', 'terrain.bin']);
  });

  for (const f of ['terrain.bin', 'surround.bin', 'canopy.z8', 'graph.json']) {
    it(`stops when ${f} does not arrive, and keeps the map on disk as it was`, async () => {
      await expect(fetchPreview('x', { data, ...preview(files(), [f]) })).rejects.toThrow(f);
      expect(read('resort.json')).toBe('old resort.json');
      expect(read('terrain.bin')).toBe('old terrain.bin');
      expect(existsSync(join(data, 'x', 'landcover.z8'))).toBe(true);
    });
  }

  it('stops when the preview does not hold the map, or holds it without its terrain', async () => {
    await expect(fetchPreview('x', { data, ...preview({}) })).rejects.toThrow('not on the preview');
    const { 'terrain.bin': _, ...rest } = files();
    await expect(fetchPreview('x', { data, ...preview(rest) })).rejects.toThrow('terrain.bin');
  });

  it('stops when the map and its directions are from different builds', async () => {
    const other = files({ 'graph.json': JSON.stringify(map('older').graph) });
    await expect(fetchPreview('x', { data, ...preview(other) })).rejects.toThrow('different builds');
    expect(read('resort.json')).toBe('old resort.json');
  });
});
