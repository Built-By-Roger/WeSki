// The connections check itself. Each mountain is checked in connections-part1.test.js and on (connection-maps.js): to run
// them all, `npx vitest run tests/connections`.
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { PARTS, guardedIds, idsIn } from './connection-maps.js';

describe('connections', () => {
  it('every mountain with an allow-list is in exactly one part, and every part has its test file', () => {
    const ids = guardedIds(), parts = Array.from({ length: PARTS }, (_, i) => idsIn(i + 1, ids));
    expect(ids.length).toBeGreaterThan(0);
    expect(parts.flat().sort()).toEqual([...ids].sort());
    const files = readdirSync('tests').filter((f) => /^connections-part\d+\.test\.js$/.test(f)).sort();
    expect(files).toEqual(parts.map((_, i) => `connections-part${i + 1}.test.js`).sort());
    for (const i of parts.keys()) expect(readFileSync(`tests/connections-part${i + 1}.test.js`, 'utf8')).toMatch(new RegExp(`^testConnections\\(${i + 1}\\);$`, 'm'));
  });
});

// The "doubled" check itself, on a made-up map: a 300 m run, a copy of it 6 m to the side (drawn twice: listed), a
// run 40 m away (a separate run: not listed).
describe('connections: doubled runs', () => {
  it('lists a run drawn twice and leaves a separate run alone', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'dbl-'));
    try {
      const line = (dx, name, id) => {
        const pts = [];
        for (let y = 300; y >= 0; y -= 10) pts.push(100 + dx, y);
        return { id, name, d: 1, len: 300, pts };
      };
      // ...and a hand-drawn copy of Side Street 200 m away: the same name as an OpenStreetMap run, so drawn twice
      const trails = [line(0, 'Main Street', 0), line(6, 'Main Street Copy', 1), line(40, 'Side Street', 2),
        { ...line(240, 'Side Street', 3), traced: true }];
      const nodes = [[100, 300, 300], [100, 0, 0], [106, 300, 300], [106, 0, 0], [140, 300, 300], [140, 0, 0], [340, 300, 300], [340, 0, 0]];
      const edges = trails.map((t, i) => ({ a: 2 * i, b: 2 * i + 1, k: 'p', r: i, len: 300, pts: t.pts }));
      mkdirSync(join(tmp, 'fake'));
      writeFileSync(join(tmp, 'fake', 'resort.json'), JSON.stringify({ trails, lifts: [], pois: [], graph: { nodes, edges } }));
      execFileSync('python3', ['tools/check_connections.py', 'fake', '--data', tmp, '--quiet', '--json', join(tmp, 'c.json')], { stdio: 'ignore' });
      const out = JSON.parse(readFileSync(join(tmp, 'c.json'), 'utf8')).fake;
      expect(out.doubled.sort()).toEqual(['Main Street ~ Main Street Copy', 'Side Street ~ Side Street']);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
