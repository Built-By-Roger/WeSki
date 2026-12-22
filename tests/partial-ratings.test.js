import { it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';

// A ratings file marked "partial" (docs/TRAIL_RATINGS.md) never makes a map count as checked against the resort's list.
const mark = (off) => {
  const code = 'import json, sys; sys.path.insert(0, "tools"); import official_ratings as o; print(json.dumps(o.checked_mark(json.loads(sys.argv[1]), 3)))';
  const r = spawnSync('python3', ['-c', code, JSON.stringify(off)], { encoding: 'utf8' });
  expect(r.stderr).toBe('');
  return JSON.parse(r.stdout);
};
const list = { source: 'piste map', fetched: '2026-12-22', runs: {} };

it('a partial ratings file gives no rating-checked mark', () => {
  expect(mark({ ...list, partial: 'one ski route only' })).toBe(null);
  expect(mark(null)).toBe(null);
});
it('a full ratings file does', () => {
  expect(mark(list)).toBe('piste map, 2026-12-22: 3 runs checked');
});
