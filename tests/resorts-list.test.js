import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { COMING_SOON, GONE } from '../src/resorts.js';

// The start screen lists built mountains (public/data/index.json) and the coming-soon ones in src/resorts.js.
// A mountain must never show twice: once built, under the same or another id, its coming-soon entry goes.
const built = JSON.parse(readFileSync(new URL('../public/data/index.json', import.meta.url), 'utf8'));
const km = (a, b) => Math.hypot((a.lat - b.lat) * 111, (a.lon - b.lon) * 111 * Math.cos(a.lat * Math.PI / 180));

describe('the start-screen mountain list', () => {
  it('has no coming-soon mountain that is already built', () => {
    for (const r of COMING_SOON) {
      const twin = built.find((b) => b.id === r.id || km(b, r) < 15);
      expect(twin, `${r.name} is built as ${twin?.id}: remove it from src/resorts.js`).toBeUndefined();
    }
  });

  it('leaves out the closed mountains everywhere, and keeps their maps for the days saved there', () => {
    const json = (f) => JSON.parse(readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8'));
    const r2 = json('data/r2.json').ids, forecast = json('forecast/catalog-index.json');
    for (const g of GONE) {
      expect(built.some((b) => b.id === g.id), g.id).toBe(false);
      expect(forecast.rows.some((r) => r[0] === g.id), g.id).toBe(false);
      expect(r2, g.id).toContain(g.id);
      expect(g, g.id).toMatchObject({ available: true, name: expect.any(String), tz: expect.any(String), lat: expect.any(Number), lon: expect.any(Number) });
    }
  });

  it('has no two built mountains with the same name or the same summit', () => {
    const norm = (s) => s.toLowerCase().replace(/^(mont|mount|mt\.?)\s+/, '').replace(/[^\p{L}\p{N}]/gu, '');
    // collect, then check once: one expect per pair took over 5 s on CI with 880 mountains
    const clashes = [];
    for (let i = 0; i < built.length; i++) {
      for (let j = i + 1; j < built.length; j++) {
        const a = built[i], b = built[j];
        if (norm(a.name) === norm(b.name) && a.region === b.region) clashes.push(`${a.id} and ${b.id} share a name`);
        if (km(a, b) < 0.5) clashes.push(`${a.id} and ${b.id} share a summit`);
      }
    }
    expect(clashes).toEqual([]);
  });
});
