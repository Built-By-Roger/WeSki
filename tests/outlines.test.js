// Colour of the dotted outlines of wide slopes: never easier than the runs that lie in them (src/outlines.js).
import { describe, it, expect } from 'vitest';
import { outlineClasses } from '../src/outlines.js';
import { Router } from '../src/routing.js';
import { loadResort } from './helpers.js';

const box = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y1];
const run = (id, name, d, pts, more = {}) => ({ id, name, d, pts, ...more });
const inside = [50, 90, 50, 10];            // 80 m, all of it in the outline below
const one = (area, trails, more = {}) => outlineClasses({ areas: [{ pts: box(0, 0, 100, 100), ...area }], trails, ...more })[0];

describe('an outline with a run of its name', () => {
  it('takes the hardest piece that lies in it, not the first', () => {
    expect(one({ name: 'A', d: 0 }, [run(0, 'A', 0, inside), run(1, 'A', 2, inside)])).toBe(2);
  });
  it('counts a long piece that has a good stretch in it, but not one that only touches it', () => {
    expect(one({ name: 'A', d: 0 }, [run(0, 'A', 0, inside), run(1, 'A', 2, [50, 60, 50, -900])])).toBe(2);
    expect(one({ name: 'A', d: 0 }, [run(0, 'A', 0, inside), run(1, 'A', 2, [50, 20, 50, -900])])).toBe(0);
  });
  it('is never easier than the colour it had: that of the first shown piece', () => {
    expect(one({ name: 'A', d: 0 }, [run(0, 'A', 3, [500, 500, 500, 400]), run(1, 'A', 1, inside)])).toBe(3);
  });
  it('keeps its own run\'s colour when a harder run of another name lies in it', () => {
    expect(one({ name: 'A', d: 0 }, [run(0, 'A', 1, inside), run(1, 'B', 3, inside)])).toBe(1);
  });
  it('leaves out hidden pieces', () => {
    expect(one({ name: 'A', d: 0 }, [run(0, 'A', 0, inside), run(1, 'A', 3, inside, { hide: 'x' })])).toBe(0);
  });
  it('finds the run when only a capital letter differs, and is still never easier than before', () => {
    expect(one({ name: 'Iso mäki', d: 0 }, [run(0, 'Iso Mäki', 2, inside)])).toBe(2);
    expect(one({ name: 'Iso mäki', d: 3 }, [run(0, 'Iso Mäki', 2, inside)])).toBe(3);
  });
});

describe('an outline without a run of its name in it', () => {
  it('takes the hardest run that has most of its length in it', () => {
    expect(one({ d: 1 }, [run(0, 'B', 3, inside), run(1, 'C', 0, inside)])).toBe(3);
    expect(one({ name: 'Bowl', d: 1 }, [run(0, 'B', 2, inside)])).toBe(2);
  });
  it('leaves out a run that has less than half of its length in it', () => {
    expect(one({ d: 1 }, [run(0, 'B', 3, [50, 90, 50, -10, 50, -200])])).toBe(1);
  });
  it('is not made harder by hidden, unofficial or guessed runs', () => {
    for (const more of [{ hide: 'x' }, { unof: true }, { u: true }]) expect(one({ d: 1 }, [run(0, 'B', 3, inside, more)])).toBe(1);
  });
  it('is never made easier', () => {
    expect(one({ d: 2 }, [run(0, 'B', 0, inside)])).toBe(2);
  });
});

describe('the signs of each kind of resort', () => {
  it('compares colours as the app draws them, ski routes included (Europe and Japan)', () => {
    for (const scheme of ['eu', 'jp']) {
      // red (2) and black (3) differ where the level `d` may not; a ski route (4) is the hardest
      expect(one({ name: 'A', d: 1 }, [run(0, 'A', 1, inside, { c: 2 }), run(1, 'A', 1, inside, { c: 3 })], { scheme })).toBe(3);
      expect(one({ d: 0 }, [run(0, 'B', 3, inside, { c: 4 })], { scheme })).toBe(4);
      expect(one({ d: 0 }, [], { scheme })).toBe(1);
    }
  });
});

it('gives one colour per outline, in order, and nothing without outlines', () => {
  expect(outlineClasses({ trails: [] })).toEqual([]);
  expect(outlineClasses({ areas: [{ d: 2, pts: box(0, 0, 9, 9) }, { d: 0, pts: box(200, 0, 300, 100) }], trails: [run(0, 'B', 1, [250, 90, 250, 10])] })).toEqual([2, 1]);
});

it('leaves the map and every trip as they were', () => {
  const { resort, geo } = loadResort();
  const trips = () => {
    const router = new Router(resort, geo), lifts = router.edges.filter((e) => e.k === 'l');
    return lifts.flatMap((a) => lifts.flatMap((b) => [0, 1, 2, 3].map((maxDiff) => {
      const p = router.route({ node: a.b }, { node: b.a }, { maxDiff, tol: 'normal', closed: new Set() });
      return [p.ok, p.time, p.steps?.map((s) => [s.kind, s.name, s.dist])];
    })));
  };
  const before = JSON.stringify(resort), was = trips();
  expect(was.some((t) => t[0] && t[2].length > 1)).toBe(true);
  outlineClasses(resort);
  expect(JSON.stringify(resort)).toBe(before);
  expect(trips()).toEqual(was);
});
