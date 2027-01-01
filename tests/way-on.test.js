import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { Router } from '../src/routing.js';
import { noWayOnWarning, wayOnWarning } from '../src/routesteps.js';
import { Guide } from '../src/voice.js';

// #665: a route that ends on a place whose only way on is harder than the limit says so before the start.
//
//   lift top T (node 1) --green "Meadow"--> M (node 2) --black "Wall"--> base B (node 0, bottom of the lift)
//                                            M ------green "Path"-----> B   (only on the second map)
const nodes = [[0, 0, 1000], [0, 1000, 1400], [300, 600, 1250]];
const map = (withPath) => {
  const edges = [
    { a: 0, b: 1, k: 'l', r: 0, len: 1000 },
    { a: 1, b: 2, k: 'p', r: 0, len: 700 },
    { a: 2, b: 0, k: 'p', r: 1, len: 650 },
    ...(withPath ? [{ a: 2, b: 0, k: 'p', r: 2, len: 900 }] : []),
  ].map((e) => ({ ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] }));
  return {
    trails: [{ id: 0, name: 'Meadow', d: 0 }, { id: 1, name: 'Wall', d: 2 }, { id: 2, name: 'Path', d: 0 }],
    lifts: [{ id: 0, name: 'Summit Chair', dur: 400 }], graph: { nodes: nodes.map((n) => [...n]), edges },
  };
};
const metres = (m) => `${Math.round(m)} m`;
const green = { maxDiff: 0, closed: new Set() }, black = { maxDiff: 2, closed: new Set() };

describe('the way on from a destination (#665)', () => {
  const R = map(false), router = new Router(R);
  it('a green route that ends where only a black leads on warns before the start', () => {
    const to = router.route({ node: 1 }, { node: 2 }, green);
    expect(to.ok && to.over).toEqual([]);                 // the route itself stays within the limit
    const w = wayOnWarning(R, router.wayOn({ node: 2 }, green), 0, metres);
    expect(w.title).toBe('The way on from there is above your Green limit');
    expect(w.text).toBe('From there to the nearest lift, the way on includes 650 m above your limit: Wall (Black).');
  });
  it('the same place with a black limit says nothing', () => {
    expect(wayOnWarning(R, router.wayOn({ node: 2 }, black), 2, metres)).toBe(null);
  });
  it('a place with an easy way on says nothing', () => {
    const R2 = map(true);
    expect(wayOnWarning(R2, new Router(R2).wayOn({ node: 2 }, green), 0, metres)).toBe(null);
  });
  it('a closed lift is not a way on', () => {
    expect(router.wayOn({ node: 2 }, { ...green, closed: new Set(['l0']) })).toBe(null);
  });
  it('a place off the network has no answer', () => {
    expect(router.wayOn({ x: 9000, y: 9000 }, green)).toBe(null);
  });
  it('spoken directions say it once, when they start', () => {
    const g = new Guide(metres), route = router.route({ node: 1 }, { node: 2 }, green);
    const nav = { route, name: 'Hut', fresh: true, wayOn: { title: 'x', text: 'y' } };
    expect(g.update(nav, 5).join(' ')).toMatch(/Caution: the way on from Hut is above your limit\./);
    expect(g.update({ ...nav, fresh: true }, 5).join(' ')).not.toMatch(/way on/);
  });
  // a short harder piece must not win over a long easy way: Vail's Lionshead Catwalk, 358 m of Born Free against 1.2 km
  const detour = (wall, extra = {}) => {
    const M = map(false);
    M.graph.edges[2].len = wall;
    M.graph.edges.push({ a: 2, b: 0, k: 'p', r: 2, len: 9000, pts: M.graph.edges[2].pts });
    Object.assign(M.trails[1], extra);
    return M;
  };
  it('a long easy way counts, even where a short harder one is quicker', () => {
    const M = detour(60, { d: 1 }), r = new Router(M);
    expect(r.route({ node: 2 }, { node: 0 }, green).over.length).toBe(1);       // an ordinary route takes the short one
    const w = r.wayOn({ node: 2 }, green);
    expect(w.over).toEqual([]);
    expect(w.steps.map((s) => s.name)).toEqual(['Path']);
    expect(wayOnWarning(M, w, 0, metres)).toBe(null);
  });
  it('the easy way is not counted when it is closed', () => {
    const M = detour(60, { d: 1 });
    expect(new Router(M).wayOn({ node: 2 }, { ...green, closed: new Set(['t2']) }).over.map((s) => s.name)).toEqual(['Wall']);
  });
  it('a way inside the limit that climbs or is a long walk does not take the warning away', () => {
    const M = detour(60, { d: 1 }), e = M.graph.edges.at(-1);
    M.graph.nodes.push([600, 300, 1265]);                                       // 15 m above the place, then down
    e.a = 3; M.graph.edges.push({ a: 3, b: 2, k: 'p', r: 2, len: 500, pts: [600, 300, 300, 600] });
    expect(new Router(M).wayOn({ node: 2 }, green).over.map((s) => s.name)).toEqual(['Wall']);
    const W = map(false), walk = (len) => { W.trails[1].d = 1; W.graph.edges[3] = { a: 2, b: 0, k: 'w', bi: true, len, pts: [300, 600, 0, 0] }; W.graph.edges[2].len = 5; return new Router(W).wayOn({ node: 2 }, green).over.length; };
    expect([walk(90), walk(400)]).toEqual([0, 1]);
  });
  it('less than 10 m above the limit is no warning', () => {
    const at = (len) => { const M = map(false); M.graph.edges[2].len = len; return wayOnWarning(M, new Router(M).wayOn({ node: 2 }, green), 0, metres); };
    expect(at(9)).toBe(null);
    expect(at(11).text).toContain('11 m above your limit');
  });
  it('riding a two-way chair down is no easy way on, riding a gondola down is', () => {
    const two = (kind, rise) => { const M = map(false); if (rise) M.graph.nodes[1][2] = M.graph.nodes[0][2] + rise; Object.assign(M.lifts[0], { kind }); M.graph.edges[0].bi = true; const w = new Router(M).wayOn({ node: 1 }, green); return w.ride ? 'ride ' + w.ride : w.over; };
    expect(two('chair')).toBe('ride Summit Chair');                              // the warning says so
    expect(two('gondola')).toEqual([]);
    expect(two('chair', 5)).toEqual([]);                                        // nearly level: a link, as Park City's Flatiron
  });
  it('the warning stays when the only way on ends at the top of a two-way chair', () => {
    const M = map(false);                                                       // Hut's black run now ends at the chair's top
    M.graph.nodes[2][2] = 1450; M.graph.edges.splice(1, 1);
    M.lifts[0].kind = 'chair'; M.graph.edges[0].bi = true; M.graph.edges[1].b = 1;
    const w = new Router(M).wayOn({ node: 2 }, green);
    expect(w.over.map((s) => s.name)).toEqual(['Wall']);
    expect(wayOnWarning(M, w, 0, metres).text).toContain('Wall');
  });
  it('a middle station where a two-way chair lets off those coming down (#658) does not make its top an easy way on', () => {
    const M = map(false), off = { k: 'l', r: 0, len: 500, bi: false, f: 0.5, off: true, pts: [0, 1000, 0, 500] };
    M.lifts[0].kind = 'chair'; M.graph.edges[0].bi = true;
    M.graph.nodes.push([0, 500, 1200]); M.graph.edges.push({ ...off, a: 1, b: 3 });
    const w = new Router(M).wayOn({ node: 1 }, green);
    expect(w.ride).toBe('Summit Chair');
    expect(w.other.over.map((s) => s.name)).toEqual(['Wall']);
  });
  // the way on is a made-up join (#657), 70 m long and as steep as a black
  const joined = (easy, extra = {}, drop = 50) => {
    const M = map(false), n = M.graph.nodes;
    n.push([300, 530, 1200]);
    Object.assign(M.trails[1], { d: 0 }, extra);
    M.graph.edges[2] = { a: 3, b: 0, k: 'p', r: 1, len: 600, pts: [300, 530, 0, 0] };
    M.graph.edges.push({ a: 2, b: 3, k: 'x', r: -1, len: 70, bi: false, pts: [300, 600, 300, 530] });
    if (easy) M.graph.edges.push({ a: 2, b: 0, k: 'p', r: 2, len: 9000, pts: [300, 600, 0, 0] });
    const geo = { elev: (x, y) => (Math.abs(x - 300) < 1 && y >= 530 && y <= 600 ? 1200 + (y - 530) * (drop / 70)
      : 1200 + 300 * Math.sin(x / 7)) };                                         // the rest too rough to cut across
    return { M, r: new Router(M, geo) };
  };
  it('a steep link is named as one, on the screen and aloud', () => {
    const { M, r } = joined(false), w = r.wayOn({ node: 2 }, green), W = wayOnWarning(M, w, 0, metres);
    expect(w.over.map((s) => s.kind)).toEqual(['join']);
    expect(W.text).toBe('From there to the nearest lift, the way on includes 70 m above your limit: a link off the marked runs (Black).');
    const said = new Guide(metres).update({ route: r.route({ node: 1 }, { node: 2 }, green), name: 'Hut', fresh: true, wayOn: W }, 5).join(' ');
    expect(said).toContain('the way on from Hut is above your limit');
    expect(said).not.toMatch(/null|undefined/);
  });
  it('a steep link that counts as the blue-black run beside it has a level too', () => {
    const { M, r } = joined(false, { d: 1, bb: true });
    const w = r.wayOn({ node: 2 }, { ...green, maxDiff: 1 });
    w.over = w.over.concat({ kind: 'join', name: null, lvl: 1.5, dist: 20 });
    expect(wayOnWarning(M, w, 1, metres).text).toContain('a link off the marked runs (Black)');
  });
  it('a steep link is no way inside the limit: a longer easy run counts', () => {
    const { M, r } = joined(true, {}, 40), w = r.wayOn({ node: 2 }, green);
    expect(r.route({ node: 2 }, { node: 0 }, green).over.map((s) => s.kind)).toEqual(['join']);   // an ordinary route takes the link
    expect(w.over).toEqual([]);
    expect(w.steps.map((s) => s.name)).toEqual(['Path']);
    expect(wayOnWarning(M, w, 0, metres)).toBe(null);
  });
  it('the panel keeps the warning at the destination, where the skier has to leave', () => {
    expect(readFileSync('src/main.js', 'utf8')).toMatch(/if \(nav\.wayOn && r\) html \+=/);
  });
});

// A place no lift can be reached from says so before the start, and says why only when that is certain.
describe('no way on from a destination', () => {
  // T --green "Meadow"--> M, and nothing leads on from M; `more` adds pieces, `extra` changes the run "Wall" back to B
  const end = (more = [], extra = {}) => {
    const M = map(false);
    M.graph.edges.splice(2, 1, ...more.map((e) => ({ ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] })));
    Object.assign(M.trails[1], extra);
    return new Router(M);
  };
  const wall = { a: 2, b: 0, k: 'p', r: 1, len: 650 };
  const why = (r, o, at = { node: 2 }) => (r.wayOn(at, o) ? 'has a way' : r.whyNoWayOn(at, o));
  it('the map has none', () => {
    expect(why(end(), green)).toBe('none');
    expect(noWayOnWarning('none')).toEqual({ title: 'No way on from there', none: true,
      text: 'The map shows no way from there to a lift. Find out how to get back before you go.' });
  });
  it('a closed run or lift is the reason', () => {
    for (const shut of ['t1', 'l0']) expect(why(end([wall]), { ...black, closed: new Set([shut]) })).toBe('closed');
    expect(noWayOnWarning('closed').text).toBe('Every way from there to a lift uses a lift or run that is marked closed.');
  });
  it("the skier's own settings are the reason, alone or together with a closure", () => {
    const r = end([wall], { unof: true });
    expect(why(r, green)).toBe('settings');
    expect(why(r, { ...green, unofficial: true })).toBe('has a way');
    expect(why(r, { ...green, closed: new Set(['t1']) })).toBe('settings');
    expect(noWayOnWarning('settings').text).toBe('With your settings and closures as they are now, there is no way from there to a lift.');
  });
  it('says nothing about a place off the network, or a map without lifts', () => {
    expect(why(end(), green, { x: 9000, y: 9000 })).toBe(null);
    const r = end(); r.edges.splice(0, 1);
    expect(r.whyNoWayOn({ node: 2 }, green)).toBe(null);
    expect(noWayOnWarning(null)).toBe(null);
  });
  it('spoken directions say it once, and not that the way on is above the limit', () => {
    const r = end(), g = new Guide(metres);
    const nav = { route: r.route({ node: 1 }, { node: 2 }, green), name: 'Hut', fresh: true, wayOn: noWayOnWarning('none') };
    const said = g.update(nav, 5).join(' ');
    expect(said).toContain('Caution: the app finds no way on from Hut to a lift.');
    expect(said).not.toContain('above your limit');
    expect(g.update({ ...nav, fresh: true }, 5).join(' ')).not.toContain('no way on');
  });
});
