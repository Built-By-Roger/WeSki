// tools/dem_from_built.py finds the projection a map was built in from a list of candidates (issue #644).
import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';

function candidates(lon0) {
  const code = `import sys, json; sys.path.insert(0, 'tools'); import dem_from_built as d; print(json.dumps(d.candidates(${lon0})))`;
  const r = spawnSync('python3', ['-c', code], { encoding: 'utf8' });
  expect(r.status, r.stderr).toBe(0);
  return JSON.parse(r.stdout);
}

describe('terrain re-export projection candidates', () => {
  it('tries UTM south for southern-hemisphere resorts', () => {
    expect(candidates(168.9)).toContain(32759); // Cardrona, New Zealand
    expect(candidates(147.3)).toContain(32755); // Falls Creek, Australia
    expect(candidates(-71.5)).toContain(32719); // Cerro Catedral, Argentina
  });

  it('still tries the northern grids', () => {
    const c = candidates(-72.5); // Jay Peak, Vermont: zone 18
    expect(c).toContain(26918);
    expect(c).toContain(32618);
    expect(candidates(11.4)).toContain(25832); // Tyrol: ETRS89 zone 32
  });

  it('wraps zones at the antimeridian', () => {
    const near = candidates(179.5); // zone 60
    expect(near).toContain(32760);
    expect(near).toContain(32701);
    expect(near.filter((c) => c >= 32600 && c < 32800).every((c) => c % 100 >= 1 && c % 100 <= 60)).toBe(true);
    expect(candidates(-179.5)).toContain(32660); // zone 1, next to 60
  });
});
