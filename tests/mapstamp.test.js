// A map and its directions data must come from the same build (#204).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { splitGraph, joinGraph, buildStamp } from '../tools/graph_split.mjs';
import { sameBuild, gridChanged } from '../src/mapstamp.js';
import { Router } from '../src/routing.js';
import { loadSw, res } from './swharness.js';

const whole = () => JSON.parse(readFileSync('public/data/jay-peak/resort.json', 'utf8'));

describe('build stamp on the split map files', () => {
  it('stamps both files the same, and the same map always gets the same stamp', () => {
    const { resort, graph } = splitGraph(whole());
    expect(resort.build).toMatch(/^[0-9a-f]{12}$/);
    expect(graph.build).toBe(resort.build);
    expect(resort.graph).toBeUndefined();
    expect(splitGraph(whole()).resort.build).toBe(resort.build);
    expect(sameBuild(resort, graph)).toBe(true);
  });
  it('putting the two files back together gives the map exactly as built', () => {
    const R = whole(), { resort, graph } = splitGraph(R);
    expect(joinGraph(resort, graph)).toEqual(R);
    expect(buildStamp(joinGraph(resort, graph))).toBe(resort.build);   // a pulled map splits to the same stamp again
  });
  it('a rebuild that reorders the runs gets a new stamp, and the old map does not pair with the new graph', () => {
    const old = splitGraph(whole());
    const R = whole();
    R.trails.reverse();                                                  // the rebuild put the runs in another order
    const fresh = splitGraph(R);
    expect(fresh.resort.build).not.toBe(old.resort.build);
    expect(sameBuild(old.resort, fresh.graph)).toBe(false);              // the phone's saved map with the server's new graph
    expect(sameBuild(fresh.resort, fresh.graph)).toBe(true);
  });
  it('files from before the stamp are trusted as before', () => {
    const R = whole(), graph = R.graph;
    delete R.graph;
    expect(sameBuild(R, graph)).toBe(true);
    expect(sameBuild(splitGraph(whole()).resort, graph)).toBe(true);
    expect(sameBuild(R, splitGraph(whole()).graph)).toBe(true);
    // and the stamp in the graph does not get in the router's way
    const { resort, graph: g } = splitGraph(whole());
    expect(new Router({ ...resort, graph: g }).nodes.length).toBe(new Router(whole()).nodes.length);
  });
  it('notices a changed height grid', () => {
    const R = whole();
    expect(gridChanged(R, whole())).toBe(false);
    expect(gridChanged(R, { ...R, grid: { ...R.grid, nx: R.grid.nx + 1 } })).toBe(true);
  });
  it('the app build and both map upload tools use the stamped split', () => {
    for (const f of ['vite.config.js', 'tools/maps_r2.mjs', 'tools/preview/deploy.mjs', 'tools/preview/maps.mjs']) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).toMatch(/splitGraph\(/);
      expect(src, f).not.toMatch(/delete R\.graph/);
    }
  });
});

describe('service worker: asking for the newest map (#204)', () => {
  it('goes to the server first when asked with cache "reload", and keeps the new copy', async () => {
    let body = 'old';
    const sw = loadSw({ net: () => res(body) });
    expect((await sw.get('/data/jay-peak/resort.json')).body).toBe('old');   // first open saves it
    body = 'new';
    expect((await sw.get('/data/jay-peak/resort.json')).body).toBe('old');   // a normal open answers from the phone
    await new Promise((r) => setTimeout(r, 0));                               // (and refreshes it in the background)
    body = 'newer';
    expect((await sw.get('/data/jay-peak/resort.json', { cache: 'reload' })).body).toBe('newer');
    expect(sw.store.get('/data/jay-peak/resort.json').body).toBe('newer');
  });
  it('falls back to the saved copy with no signal', async () => {
    let up = true;
    const sw = loadSw({ net: () => (up ? res('saved') : Promise.reject(new Error('offline'))) });
    await sw.get('/data/jay-peak/resort.json');
    up = false;
    expect((await sw.get('/data/jay-peak/resort.json', { cache: 'reload' })).body).toBe('saved');
  });
});
