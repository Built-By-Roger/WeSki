// Saved days, tracks and routes stay where they were skied when a mountain's map is rebuilt (#1175). Their points are in the
// metres of the map they were recorded on, and a rebuilt map with another extent counts its metres from another corner. Since
// this file they are saved with that map's projection (`frame`), and moved on reading when the open map has another one.
// What is saved is never rewritten: everything here returns copies, or the thing itself when nothing has to move.
import { Geo, nearestOnLine } from './geo.js';

/**
 * Earlier frames of the mountains whose live map moved by 5 m or more since the public launch (13 December 2026), for days saved
 * without a frame. `until`: the last time the live map was known to have this frame. lat0, lon0: a place, xm, ym: its metres.
 * tools/maps_r2.mjs prints a row to add here when a push changes the frame of a live map.
 */
export const FRAMES = {
  'attitash-mountain': [{ until: '2026-12-17T04:34Z', lat0: 44.0738682, lon0: -71.2354969, xm: 1904, ym: 1421 }], // 14 m
  'belvedere-col-rodella-passo-pordoi': [{ until: '2026-12-17T04:37Z', lat0: 46.4813163, lon0: 11.7838373, xm: 3612, ym: 3073 }], // 658 m
  'brighton': [{ until: '2026-12-17T04:40Z', lat0: 40.5986855, lon0: -111.5808311, xm: 2100, ym: 2191 }], // 14 m
  'butternut': [{ until: '2026-12-17T04:42Z', lat0: 42.1785392, lon0: -73.3191039, xm: 980, ym: 1169 }], // 14 m
  'camden-snow-bowl': [{ until: '2026-12-17T04:42Z', lat0: 44.2142658, lon0: -69.1411278, xm: 1022, ym: 791 }], // 14 m
  'campiglio-dolomiti-di-brenta': [{ until: '2026-12-17T04:42Z', lat0: 46.2133485, lon0: 10.8350233, xm: 5676, ym: 6127 }], // 22 m
  'deer-valley': [{ until: '2026-12-14T15:28Z', lat0: 40.6149499, lon0: -111.4864686, xm: 4494, ym: 3402 }], // 560 m
  'estacion-de-esqui-y-montana-de-sierra-ne': [{ until: '2026-12-17T04:50Z', lat0: 37.0726375, lon0: -3.3887434, xm: 2254, ym: 3073 }], // 14 m
  'greek-peak-mountain': [{ until: '2026-12-17T04:56Z', lat0: 42.5020521, lon0: -76.1386019, xm: 1708, ym: 1225 }], // 28 m
  'hemavan': [{ until: '2026-12-17T04:58Z', lat0: 65.8288002, lon0: 15.1068491, xm: 2198, ym: 2366 }], // 588 m
  'juwel-alpbachtal-wildschonau': [{ until: '2026-12-17T04:46Z', lat0: 47.3874000, lon0: 11.9782097, xm: 4824, ym: 4527 }], // 18 m
  'solden': [{ until: '2026-12-16T01:17Z', lat0: 46.9473641, lon0: 10.9655263, xm: 3960, ym: 4065 }], // 45 m
  'stowe': [{ until: '2026-12-15T13:59Z', lat0: 44.5299965, lon0: -72.7898578, xm: 2422, ym: 2863 }], // 308 m
  'tignes-val-disere': [{ until: '2026-12-15T17:22Z', lat0: 45.4561283, lon0: 6.9667855, xm: 8489, ym: 5876 }], // 26 m
  'val-thorens': [{ until: '2026-12-15T13:59Z', lat0: 45.2744311, lon0: 6.5595009, xm: 4761, ym: 7923.5 }], // 5 m
  'wildcat-mountain': [{ until: '2026-12-16T01:27Z', lat0: 44.2572213, lon0: -71.2310362, xm: 1456, ym: 1393 }], // 14 m
  'zillertal-arena': [{ until: '2026-12-16T01:29Z', lat0: 47.2429445, lon0: 12.0269956, xm: 10130, ym: 2850 }], // 2391 m
};

const at = (v) => (typeof v === 'number' ? v : Date.parse(v));
/** Turns metres of a frame into metres of the open map. A table row has only one place of it: those maps are not turned, only shifted. */
function mover(frame, geo) {
  if (frame.clat) { const old = new Geo({ proj: frame, grid: geo.g }, null); return (x, y) => geo.toLocal(...old.toLatLon(x, y)); }
  const [x0, y0] = geo.toLocal(frame.lat0, frame.lon0), dx = x0 - frame.xm, dy = y0 - frame.ym;
  return (x, y) => [x + dx, y + dy];
}
const CORNERS = [[0, 0], [0, 1], [1, 0], [1, 1]];
/** The furthest any corner of the map moves, in metres. */
function shift(frame, geo) {
  const move = mover(frame, geo);
  return Math.max(...CORNERS.map(([i, j]) => { const x = i * geo.W, y = j * geo.H, [a, b] = move(x, y); return Math.hypot(a - x, b - y); }));
}
export const sameFrame = (frame, geo) => shift(frame, geo) < 1;

const SAMPLE = 150, CAP = 60, MIN_POINTS = 20;
/** Mean distance from points to the nearest run or lift, each counted up to 60 m. */
function distance(points, lines) {
  let sum = 0;
  for (const [x, y] of points) {
    let d = CAP;
    for (const l of lines) if (x > l.x0 - d && x < l.x1 + d && y > l.y0 - d && y < l.y1 + d) d = Math.min(d, nearestOnLine(l.pts, x, y).d);
    sum += d;
  }
  return sum / points.length;
}
function linesOf(resort) {
  return [...resort.trails, ...resort.lifts].filter((l) => l.pts?.length >= 4).map(({ pts }) => {
    const b = { pts, x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (let i = 0; i < pts.length; i += 2) { b.x0 = Math.min(b.x0, pts[i]); b.x1 = Math.max(b.x1, pts[i]); b.y0 = Math.min(b.y0, pts[i + 1]); b.y1 = Math.max(b.y1, pts[i + 1]); }
    return b;
  });
}

/** The earlier frame whose points lie clearly nearer to the runs and lifts than as they are, or null. */
function fitting(points, rows, { resort, geo }, min) {
  if (points.length < min) return null;
  const step = Math.ceil(points.length / SAMPLE), some = points.filter((_, i) => i % step === 0), lines = linesOf(resort);
  const tries = [null, ...rows].map((frame) => { const move = frame && mover(frame, geo); return { frame, d: distance(move ? some.map(([x, y]) => move(x, y)) : some, lines) }; });
  const [best, next] = tries.sort((a, b) => a.d - b.d);
  return best.d < 0.6 * next.d && next.d - best.d > 3 ? best.frame : null;
}

/** How to move something saved onto the open map, or null. when: null leaves the date out. points: [[x, y], ...], made only if needed. */
function moveOf({ frame, id, when, points, min = MIN_POINTS }, map) {
  let f = frame;
  if (!f) {
    const rows = (Object.hasOwn(FRAMES, id) ? FRAMES[id] : []).filter((r) => !sameFrame(r, map.geo));
    if (!rows.length) return null;
    f = (when != null && rows.find((r) => when < at(r.until))) || fitting(points(), rows, map, min);
  }
  return f && !sameFrame(f, map.geo) ? mover(f, map.geo) : null;
}

const idOf = (s) => s.resort || 'jay-peak';
const movePoints = (P, move) => P.map((p) => [p[0], ...move(p[1], p[2]), ...p.slice(3)]);
const moveFlat = (pts, move) => { const out = []; for (let i = 0; i + 1 < pts.length; i += 2) out.push(...move(pts[i], pts[i + 1])); return out; };
const moveRoute = (r, move) => ({ ...r, pts: moveFlat(r.pts, move), walk: (r.walk || []).map((w) => moveFlat(w, move)) });
const ground = (P) => () => P.filter((p) => p[4]).map((p) => [p[1], p[2]]);   // skiing and lifts, not the lodge or the car park

// worked out once per saved thing and open map: {geo, ...}
const moves = new WeakMap(), copies = new WeakMap();
const once = (cache, key, geo, make) => { let c = cache.get(key); if (c?.geo !== geo) cache.set(key, c = { geo, v: make() }); return c.v; };
/** An imported day was skied before it was put on a map, so its date says nothing about which map that was. */
const dayMove = (s, map) => (s.origin ? null
  : once(moves, s, map.geo, () => moveOf({ frame: s.frame, id: idOf(s), when: s.imported ? null : s.start, points: ground(s.points || []) }, map)));

/** A saved day on the open map {resort, geo} of its mountain: the day itself, or a copy with its points and routes moved. Never save the copy. */
export function dayHere(s, map) {
  const move = dayMove(s, map);
  return move ? once(copies, s, map.geo, () => ({ ...s, points: movePoints(s.points || [], move), routes: (s.routes || []).map((r) => moveRoute(r, move)) })) : s;
}

/** What turns a saved day's own metres into places on Earth, for files, Strava and Apple Health. */
export function dayGeo(s, map) {
  const move = dayMove(s, map);
  return move ? { toLatLon: (x, y) => map.geo.toLatLon(...move(x, y)) } : map.geo;
}

/** Marks a list of points with its map; IndexedDB keeps this property of the array, and older versions of the app ignore it. */
export const withFrame = (points, geo) => Object.assign(points, { frame: geo.p });

/** A saved track on the open map. */
export function trackHere(P, id, map) {
  return once(copies, P, map.geo, () => {
    const move = P.length ? moveOf({ frame: P.frame, id, when: P[0][0], points: ground(P) }, map) : null;
    return move ? movePoints(P, move) : P;
  });
}

/** Directions saved outside a day, on the open map. Their line follows the runs exactly, so a few points are enough to tell. */
export function routeHere(r, id, map) {
  const points = () => r.pts.flatMap((x, i) => (i % 2 ? [] : [[x, r.pts[i + 1]]]));
  const move = moveOf({ frame: r.frame, id, when: r.t, points, min: 4 }, map);
  return move ? moveRoute(r, move) : r;
}

/** What tools/maps_r2.mjs says at the end of such a push. */
export const frameWarning = (moved) => `\nWARNING: THE FRAME OF ${moved.length} LIVE MAP${moved.length > 1 ? 'S' : ''} CHANGED: ${moved.map((m) => `${m.id} (${Math.round(m.metres)} m)`).join(', ')}
Ski days that older versions of the app saved there would be drawn that far off. Add to FRAMES in src/frames.js, in this pull
request (a mountain already in the table gets the new { ... } at the end of its own list):\n${moved.map((m) => `  ${m.row}`).join('\n')}\n`;

/** For the push of a live map: null, or {metres, row} when the new map (resort.json) has another frame than the live one. */
export function frameChange(id, live, next, now = Date.now()) {
  const geo = new Geo(next, null), { lat0, lon0, xm, ym } = live.proj, metres = shift(live.proj, geo);
  if (metres < 1) return null;
  const short = { lat0: +lat0.toFixed(7), lon0: +lon0.toFixed(7), xm: +xm.toFixed(1), ym: +ym.toFixed(1) };
  const plain = mover(short, geo), full = mover(live.proj, geo);
  const close = CORNERS.every(([i, j]) => { const x = i * geo.W, y = j * geo.H, [a, b] = plain(x, y), [c, d] = full(x, y); return Math.hypot(a - c, b - d) < 0.5; });
  const row = JSON.stringify({ until: new Date(now).toISOString(), ...(close ? short : live.proj) }).replace(/"(\w+)":/g, ' $1: ').replace(/"/g, "'").replace(/\}$/, ' }');
  return { metres, row: `'${id}': [${row}],` };
}
