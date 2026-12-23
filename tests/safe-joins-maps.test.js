// The rule for ski joins (#657) on every mountain whose map is downloaded: a join may add ground above a skier's limit,
// but it never sends them down more metres of harder runs than before.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { loadResort } from './helpers.js';
import { Router } from '../src/routing.js';

/** Directions as they were before #657, over the joins that are still open: every join is as good as gentle ground. */
class Before extends Router {
  leg(e, rev, len, opts) {
    const m = super.leg(e, rev, len, opts);
    if (e.k !== 'x' || !m) return m;
    const flat = { ...e, join: { d: 0, up: 0, down: 0, runs: 0 } };
    return super.leg(flat, rev, len, opts);
  }
}

const ids = JSON.parse(readFileSync('public/data/index.json', 'utf8')).map((e) => e.id).filter((id) => existsSync(`public/data/${id}/resort.json`));

describe('ski joins on the real maps never lead down harder runs than before', () => {
  for (const id of ids) {
    it(id, { timeout: 120000 }, () => {
      const { resort, geo } = loadResort(id), now = new Router(resort, geo), before = new Before(resort, geo);
      const lifts = now.edges.filter((e) => e.k === 'l'), worse = [];
      // 60 trips spread over all pairs of a lift's top and another's bottom
      const n = lifts.length, count = Math.min(60, n * n), pairs = Array.from({ length: count }, (_, i) => Math.floor((i * n * n) / count));
      for (const [i, p] of pairs.entries()) {
        const from = lifts[Math.floor(p / n)], to = lifts[p % n], opts = { maxDiff: i % 3, closed: new Set() };
        const a = now.route({ node: from.b }, { node: to.a }, opts), b = before.route({ node: from.b }, { node: to.a }, opts);
        if (a.ok !== b.ok) { worse.push(`${resort.lifts[from.r].name} -> ${resort.lifts[to.r].name}: ${b.ok} before, ${a.ok} now`); continue; }
        if (!a.ok) continue;
        const x = a.hard, y = b.hard;   // metres on runs above the limit, and above each harder level
        if (x.some((m, k) => m > y[k] + 2)) worse.push(`${resort.lifts[from.r].name} -> ${resort.lifts[to.r].name} (limit ${opts.maxDiff}): ${y.map(Math.round)} -> ${x.map(Math.round)}`);
      }
      expect(worse).toEqual([]);
    });
  }
});
