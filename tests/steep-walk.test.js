import { describe, it, expect, vi } from 'vitest';
import { loadResort } from './helpers.js';
import { Router } from '../src/routing.js';
import { steepWalkWarning, walkNote } from '../src/routesteps.js';
import { Guide, Speaker } from '../src/voice.js';
import { readFileSync } from 'node:fs';
import { useTable } from '../src/i18n.js';
import de from '../src/i18n/de.js';

// The straight walk to a pin, a friend or a meeting point off the runs looks at the ground it crosses.
//
//   the green run "Road" goes east along y = 0, falling gently; north of it, 60 to 160 m away, lies a ravine
//   (sides of about 39 degrees) that ends at x = `end`. Beyond the ravine the ground is gentle again.
const DEPTH = 40;
const ground = (end) => ({ elev: (x, y) => 1000 - 0.03 * x - (y > 60 && y < 160 ? DEPTH * (1 - Math.abs(y - 110) / 50) * Math.min(1, Math.max(0, (end - x) / 80)) : 0) });
const map = (geo, lines = [{ name: 'Road', d: 0, x: [0, 1400] }]) => {
  const nodes = [], edges = [];
  lines.forEach((l, r) => {
    const a = nodes.push([l.x[0], 0, geo.elev(l.x[0], 0)]) - 1, b = nodes.push([l.x[1], 0, geo.elev(l.x[1], 0)]) - 1;
    edges.push({ a: r ? a - 1 : a, b, k: 'p', r, len: l.x[1] - l.x[0], bi: false, pts: [l.x[0], 0, l.x[1], 0] });
  });
  return new Router({ trails: lines.map((l, id) => ({ id, name: l.name, d: l.d })), lifts: [], graph: { nodes, edges } }, geo);
};
const green = { maxDiff: 0, closed: new Set() }, metres = (m) => `${Math.round(m)} m`;
const start = { x: 5, y: 0 }, pin = { x: 380, y: 220 };

describe('the straight walk off the runs over steep ground', () => {
  it('leaves the runs further on when that way is gentle', () => {
    const r = map(ground(480)).route(start, pin, green), last = r.steps.at(-1);
    expect(last.kind).toBe('offwalk');
    expect(last.start[0]).toBeGreaterThan(500);
    expect(last.steep).toBeFalsy();
    expect(r.steepWalk).toBe(null);
    expect(steepWalkWarning(r, metres)).toBe(null);
  });

  it('says so when every line to the place is steep, and walks no further than today', () => {
    const r = map(ground(1e5)).route(start, pin, green), last = r.steps.at(-1);
    expect(last.dist).toBeCloseTo(220, 0);
    expect(last.steep).toBeGreaterThan(60);
    expect(r.steepWalk).toMatchObject({ end: true });
    const w = steepWalkWarning(r, metres);
    expect(w.title).toBe('The last part is off the runs, over steep ground');
    expect(w.text).toMatch(/^From where you leave the runs it is 220 m on foot, about \d\d m of it steep\. The app does not know a safe way there\./);
  });

  it('does not send anyone onto a run above their limit to avoid it', () => {
    const lines = [{ name: 'Road', d: 0, x: [0, 420] }, { name: 'Wall', d: 2, x: [420, 1400] }];
    const g = ground(480), r = map(g, lines).route(start, pin, green);
    expect(r.over).toEqual([]);
    expect(r.steps.at(-1).steep).toBeGreaterThan(60);
    expect(map(g, lines).route(start, pin, { ...green, maxDiff: 2 }).steepWalk).toBe(null);
  });

  it('does not leave the runs from one that is closed', () => {
    const lines = [{ name: 'Road', d: 0, x: [0, 420] }, { name: 'Low Road', d: 0, x: [420, 1400] }];
    const r = map(ground(480), lines).route(start, pin, { ...green, closed: new Set(['t1']) });
    expect(r.steps.at(-1).start[0]).toBeLessThan(421);
    expect(r.steepWalk).toBeTruthy();
  });

  it('does not make the walk much longer for it', () => {
    const r = map(ground(600)).route(start, pin, green);      // the first gentle line is over 600 m longer
    expect(r.steps.at(-1).dist).toBeCloseTo(220, 0);
    expect(r.steepWalk).toBeTruthy();
  });

  it('looks at the first walk too, for someone who stands off the runs', () => {
    const far = { x: 1300, y: 0 };
    const easy = map(ground(480)).route(pin, far, green);
    expect(easy.steps[0].kind).toBe('offwalk');
    expect(easy.steepWalk).toBe(null);
    const r = map(ground(1e5)).route(pin, far, green);
    expect(r.steepWalk).toMatchObject({ end: false });
    expect(steepWalkWarning(r, metres).title).toBe('The first part is off the runs, over steep ground');
  });

  it('spoken directions say it before the start and again at the walk', () => {
    const r = map(ground(1e5)).route(start, pin, green), g = new Guide(metres), nav = { route: r, name: 'Pin', fresh: true };
    expect(g.update(nav, 5).join(' ')).toMatch(/Caution: part of the way is off the runs, over steep ground\. The app does not know a safe way\./);
    const near = { ...r, steps: [{ ...r.steps[0], dist: 20 }, ...r.steps.slice(1)] };
    expect(g.update({ ...nav, route: near, fresh: false }, 5).join(' ')).toMatch(/walk 220 m off the trail to the finish\. Caution: steep ground/i);
    expect(g.update({ ...nav, fresh: true }, 5).join(' ')).not.toMatch(/part of the way/);
  });

  it('gentle ground: the same directions as without the check', () => {
    const flat = { elev: (x) => 1000 - 0.03 * x }, r = map(flat).route(start, pin, green), last = r.steps.at(-1);
    expect(last.dist).toBeCloseTo(220, 0);
    expect(last.start[0]).toBeCloseTo(380, 0);
    expect(r.steepWalk).toBe(null);
  });

  it('a route that stays on the runs carries no warning', () => {
    const { resort, geo } = loadResort(), l = resort.lifts[0].pts;
    const r = new Router(resort, geo).route({ x: l.at(-2), y: l.at(-1) }, { x: l[0], y: l[1] }, { maxDiff: 3, closed: new Set() });
    expect(r.ok && r.steepWalk).toBe(null);
  });

  it('a slope of 25 degrees, or a steep bank of a few metres, is no steep walk', () => {
    const wide = { elev: (x, y) => 1000 - 0.03 * x + 0.466 * y }, bank = { elev: (x, y) => 1000 - 0.03 * x + Math.min(15, Math.max(0, 1.5 * (y - 100))) };
    expect(map(wide)._steep(380, 220, 380, 0)).toBe(0);
    expect(map(bank)._steep(380, 220, 380, 0)).toBe(0);
    expect(map({ elev: (x, y) => 0.7 * y })._steep(380, 220, 380, 0)).toBeCloseTo(220, 0);
  });

  it('joins the runs at no closed run either', () => {
    const router = map(ground(1e5)), pts = [380, 451, 1400, 451, 1400, 0], top = router.nodes.push([380, 451, 988]) - 1;
    const withNorth = new Router({ trails: [{ id: 0, name: 'Road', d: 0 }, { id: 1, name: 'North', d: 0 }], lifts: [],
      graph: { nodes: router.nodes, edges: [{ a: 0, b: 1, k: 'p', r: 0, len: 1400, bi: false, pts: [0, 0, 1400, 0] }, { a: top, b: 1, k: 'p', r: 1, len: 1471, bi: false, pts }] } }, ground(1e5));
    const far = { x: 1300, y: 0 }, end = { x: 1400, y: 0 };
    expect(withNorth.route(pin, end, green).steps.map((s) => s.name)).toContain('North');   // open: the gentle way to the runs
    const r = withNorth.route(pin, far, { ...green, closed: new Set(['t1']) });
    expect(r.steps.map((s) => s.name)).not.toContain('North');
    expect(withNorth.route(pin, end, { ...green, closed: new Set(['t1']) }).steepWalk).toMatchObject({ start: true });
  });

  it('both ends off the runs, only one with a gentle way: that one is still taken', () => {
    // a second ravine without an end lies around the start, on the other side of the run
    const g = ground(480), both = { elev: (x, y) => g.elev(x, y) + ground(1e5).elev(x, -y) - (1000 - 0.03 * x) };
    const r = map(both).route({ x: 100, y: -220 }, { x: 380, y: 220 }, green);
    expect(r.steps[0].steep).toBeGreaterThan(60);
    expect(r.steps.at(-1).steep).toBeFalsy();
    expect(r.steepWalk).toMatchObject({ start: true, end: false });
  });

  it('a gentle way at both ends that is not worth it: one end is still tried', () => {
    const g = ground(480), router = map({ elev: (x, y) => g.elev(x, y) + g.elev(x, -y) - (1000 - 0.03 * x) }), a = { x: 380, y: 220 }, b = { x: 400, y: -220 };
    expect(router._withinClimb(a, b, green).steepWalk).toMatchObject({ start: true, end: true });
    expect(router.route(a, b, green).steepWalk).toBe(null);
    const worth = router._worthIt.bind(router);
    router._worthIt = (r, ...rest) => !!r.steepWalk && worth(r, ...rest);
    const one = router.route(a, b, green).steepWalk;
    expect(one.start).not.toBe(one.end);
  });

  it('runs that cannot be used do not hide a gentle way behind them', () => {
    const lines = [{ name: 'Road', d: 0, x: [0, 420] }, { name: 'Low Road', d: 0, x: [420, 1400] }], router = map(ground(480), lines);
    router.resort.trails.push({ id: 2, name: 'Old Line', d: 0, unof: true });
    for (let i = 0; i < 50; i++) router.edges.push({ a: 0, b: 1, k: 'p', r: 2, len: 5, bi: false, pts: [600 + i, 210, 600 + i, 215] });
    expect(router.route(start, pin, green).steepWalk).toBe(null);
  });

  it('a gentler way must not cost a harder run, a climb over the limit or much time', () => {
    const router = map(ground(480)), step = (lvl, dist) => ({ lvl, dist }), way = (over, x = {}) => ({ ok: true, over, steps: [], climb: 0, time: 600, steepWalk: null, ...x });
    const old = way([step(2, 1200), step(1, 400)], { steepWalk: { steep: 28 } }), ok = (r, res = old, o = green) => router._worthIt(r, res, o);
    expect(ok(way([step(2, 1200), step(1, 400)]))).toBe(true);
    expect(ok(way([step(2, 100)]))).toBe(true);
    expect(ok(way([step(3, 500)]))).toBe(false);                     // fewer metres, but double black
    expect(ok(way([step(2, 1500)]))).toBe(false);
    const free = way([], { steepWalk: { steep: 28 } });
    expect(ok(way([step(1, 0)]), free)).toBe(false);                 // "0 m above your limit" is a warning too
    expect(ok(way([], { climb: 24 }), free)).toBe(true);             // Normal allows 25 m
    expect(ok(way([], { climb: 26 }), free)).toBe(false);
    expect(ok(way([], { climb: 11 }), free, { ...green, tol: 'low' })).toBe(false);
    expect(ok(way([], { climb: 40 }), way([], { climb: 45, steepWalk: { steep: 28 } }))).toBe(true);
    expect(ok(way([], { time: 1190 }), free)).toBe(true);
    expect(ok(way([], { time: 1210 }), free)).toBe(false);
    expect(ok({ ok: false }, free)).toBe(false);
    expect(ok(way([], { steepWalk: { steep: 21 } }), free)).toBe(false);   // hardly less steep is no reason to go another way
    expect(ok(way([], { steepWalk: { steep: 30 } }), free)).toBe(false);
    // the climb of a walk off the runs counts too, and so does a ride down a chairlift
    const foot = (climb, x) => way([], { steps: [{ kind: 'offwalk', climb, start: [0, 9], end: [0, 9] }], ...x }), hilly = foot(100, { steepWalk: { steep: 28 } });
    expect([ok(foot(24), free), ok(foot(26), free), ok(foot(120), hilly), ok(foot(130), hilly)]).toEqual([true, false, true, false]);
    expect(ok(foot(11), free, { ...green, tol: 'low' })).toBe(false);
    const down = [{ kind: 'lift', down: true, start: [0, 0], end: [9, 0] }];
    expect(ok(way([], { steps: down }), free)).toBe(false);
    expect(ok(way([], { steps: down }), way([], { steps: down, steepWalk: { steep: 28 } }))).toBe(true);
  });

  it('a gentler walk never leads across a closed or a harder run without need', () => {
    // a second run lies beside the road, across the good way to the pin
    const list = (d) => [{ name: 'Road', d: 0, x: [0, 1400] }, { name: 'Across', d, x: [0, 1] }];
    const router = (d) => { const r = map(ground(480), list(d)); r.edges.find((e) => e.k === 'p' && e.r === 1).pts = [470, 5, 1400, 5]; return r; };
    expect(router(0).route(start, pin, green).steepWalk).toBe(null);
    expect(router(0).route(start, pin, { ...green, closed: new Set(['t1']) }).steepWalk).toMatchObject({ end: true });
    expect(router(2).route(start, pin, green).steepWalk).toMatchObject({ end: true });
    expect(router(2).route(start, pin, { ...green, maxDiff: 2 }).steepWalk).toBe(null);
  });

  it('half way over, the numbers are those of the ground still ahead', () => {
    const r = map(ground(1e5)).route({ x: 380, y: 100 }, pin, green);
    expect(r.steps.map((s) => s.kind)).toEqual(['offwalk']);
    expect(r.steepWalk.dist).toBeCloseTo(120, 0);
    expect(steepWalkWarning(r, metres).text).toMatch(/^Off the runs it is 120 m on foot/);
  });

  // the same road in pieces: [kind, from x, to x, difficulty]; 'l' is a lift, 'w' a walkway
  const pieces = (geo, list) => {
    const nodes = [], edges = [], trails = [], lifts = [], at = (x) => { const i = nodes.findIndex((n) => n[0] === x); return i >= 0 ? i : nodes.push([x, 0, geo.elev(x, 0)]) - 1; };
    for (const [k, x0, x1, d = 0, pts = [x0, 0, x1, 0]] of list) {
      const e = { a: at(x0), b: at(x1), k, len: Math.abs(x1 - x0), bi: k === 'w', pts };
      if (k === 'p') e.r = trails.push({ id: trails.length, name: `Run ${trails.length}`, d }) - 1;
      if (k === 'l') e.r = lifts.push({ id: lifts.length, name: 'Chair', kind: 'chair', dur: 300, pts: e.pts }) - 1;
      edges.push(e);
    }
    return new Router({ trails, lifts, graph: { nodes, edges } }, geo);
  };

  it('nobody on a run or on a lift is sent straight across, even with a walkway on the way', () => {
    // the ravine begins at x = 600 here: the direct line passes in front of it, the shortest walk from the runs does not
    const g = { elev: (x, y) => 1000 - 0.03 * x - (y > 60 && y < 160 ? DEPTH * (1 - Math.abs(y - 110) / 50) * Math.min(1, Math.max(0, (x - 640) / 80)) : 0) }, end = { x: 800, y: 220 };
    const run = pieces(g, [['p', 0, 400], ['w', 400, 700], ['p', 700, 1400]]).route({ x: 350, y: 0 }, end, green);
    expect(run.steps.map((s) => s.kind)).toEqual(['ski', 'offwalk']);
    expect(pieces(g, [['p', 0, 1400]]).route(start, end, green).steps[0].kind).toBe('ski');
    const lift = pieces(g, [['l', 0, 400], ['w', 400, 700], ['p', 700, 1400]]).route({ lift: 0, frac: 0.95, x: 380, y: 0 }, end, green);
    expect(lift.steps[0].kind).toBe('lift');
  });

  it('half way over from a walkway: straight on as well', () => {
    const router = pieces(ground(1e5), [['p', 0, 300], ['w', 300, 500], ['p', 500, 1400]]);
    expect(router.route({ x: 380, y: 100 }, pin, green).steps.map((s) => s.kind)).toEqual(['offwalk']);
    expect(router.route({ x: 340, y: 100 }, pin, green).steps.map((s) => s.kind)).toEqual(['offwalk']);
  });

  it('straight across only when it is shorter than the walks and no steeper', () => {
    // along the bottom of the ravine it is level, but much further than the two walks
    const far = map(ground(1e5)).route({ x: 300, y: 110 }, { x: 900, y: 110 }, green);
    expect(far.steps.map((s) => s.kind)).toEqual(['offwalk', 'ski', 'offwalk']);
    // a steep bank along the run, and a high ridge between the two places
    const ridge = { elev: (x, y) => 1000 - 0.03 * x + Math.min(30, Math.max(0, y - 60)) + (y > 100 ? Math.max(0, 100 - Math.abs(x - 450)) : 0) };
    const r = map(ridge).route({ x: 300, y: 200 }, { x: 600, y: 200 }, green);
    expect(r.steps.map((s) => s.kind)).toEqual(['offwalk', 'ski', 'offwalk']);
    expect(r.steepWalk).toMatchObject({ start: true, end: true });
  });

  it('a harder run that begins at the good place does not hide it', () => {
    const list = [['p', 0, 515], ['p', 515, 1400, 2, [515, 0, 1400, -300]], ['p', 515, 1401]];
    const r = pieces(ground(480), list).route(start, pin, green);
    expect(r.steepWalk).toBe(null);
    expect(r.over).toEqual([]);
  });

  it('a route that is only the walk is one last part, not several', () => {
    const r = map(ground(1e5)).route({ x: 380, y: 0 }, pin, green);
    expect(r.steps.length).toBe(1);
    expect(steepWalkWarning(r, metres).title).toBe('The last part is off the runs, over steep ground');
    expect(new Guide(metres).update({ route: r, name: 'Pin', fresh: true }, 1).join(' ').match(/Caution/g).length).toBe(1);
  });

  it('spoken directions say it when the ground turns steep on the way, without a new list of steps', () => {
    const g = new Guide(metres), gentle = map({ elev: () => 1000 }).route(start, pin, green), steep = map(ground(1e5)).route(start, pin, green);
    g.update({ route: gentle, name: 'Ann', fresh: true }, 5);
    expect(g.update({ route: steep, name: 'Ann', fresh: false }, 5).join(' ')).toMatch(/part of the way is off the runs, over steep ground/);
    expect(g.update({ route: steep, name: 'Ann', fresh: false }, 5).join(' ')).not.toMatch(/part of the way/);
  });

  it('every sentence is heard: only the first one cuts off what is being said', () => {
    const heard = [];
    vi.stubGlobal('speechSynthesis', { cancel: () => { heard.length = 0; }, speak: (u) => heard.push(u.text), getVoices: () => [] });
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
    const sp = new Speaker(); sp.say('old');
    sp.sayAll(['Walk 200 metres.', 'Caution.'], true);
    expect(heard).toEqual(['Walk 200 metres.', 'Caution.']);
    sp.sayAll(['Turn left.']);
    expect(heard.length).toBe(3);
    vi.unstubAllGlobals();
    expect(readFileSync('src/main.js', 'utf8')).toContain('speaker.sayAll(guide.update(nav, S.me?.speed || 0), nav.fresh)');
  });

  it('two steep walks in one step count together', () => {
    const router = map(ground(1e5)), half = (y) => ({ hop: router._walkOff({ x: 380, y }, { x: 380, y: y - 110 }, false) });
    const r = router._describe([half(110), half(220)], green);
    expect(r.steps.length).toBe(1);
    expect(r.steepWalk.steep).toBeCloseTo(half(110).hop.steep + half(220).hop.steep, 5);
  });

  it('without terrain, and from a lift, directions still work', () => {
    expect(map(ground(1e5)).geo).toBeTruthy();
    const bare = map(ground(1e5)); bare.geo = null;
    expect(bare.route(start, pin, green).steepWalk).toBe(null);
    const { resort, geo } = loadResort(), router = new Router(resort, geo), L = resort.lifts.find((l) => l.kind === 'chair' && !l.hide);
    expect(router.route({ lift: L.id, frac: 0.5, x: L.pts[0], y: L.pts[1] }, { x: 50, y: 290 }, { maxDiff: 3, closed: new Set() }).steepWalk).toMatchObject({ start: false, end: true });
  });

  it('the warning and the step are in the skier\'s language', () => {
    const r = map(ground(1e5)).route(start, pin, green);
    useTable('de', de);
    try {
      expect(steepWalkWarning(r, metres).title).toBe('Der letzte Teil liegt abseits der Pisten in steilem Gelände');
      expect(steepWalkWarning(r, metres).text).toMatch(/^Ab dort, wo du die Pisten verlässt, sind es 220 m zu Fuß, davon etwa \d\d m steil\./);
      expect(walkNote(r.steps.at(-1))).toMatchObject({ text: 'steiles Gelände, kein sicherer Weg bekannt', strong: true });
    } finally { useTable('en', null); }
  });
});
