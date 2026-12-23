// Directions over the verified network: trails (downhill, or a short way back up), lifts,
// walking connections and short cut-acrosses between neighbouring trails. Honors the skier's maximum difficulty and confirmed closures.
import { nearestOnLine, lineLength, sliceLine } from './geo.js';
import { halfWidth, inside } from './ontrail.js';

export const DIFF_NAMES = ['Green', 'Blue', 'Black', 'Double black'];
const SKI_SPEED = [6, 8, 7, 5];     // m/s by difficulty (harder terrain is skied slower)
const WALK_SPEED = 1.2;
const LINK_SPEED = 2.5;             // short skate/slide between adjacent trails or off a lift
export const LIFT_WAIT = 150;       // seconds of queueing + loading, where no usual wait is known for the lift
export const LIFT_LOAD = 30;        // loading, added to a known usual wait (which is the queue alone)
const SPLIT_COST = 300;             // search cost of a lift whose chair or cabin is too small for the group (opts.group)
const OVER_PENALTY = 30;            // trails above the skier's limit cost 30x: used only to get off them, or when nothing else works
export const SNAP_MAX = 250;        // further than this from every trail/lift/walkway = off the network
export const WALK_MAX = 1000;       // directions walk off the trails this far, to a building, a pin or a friend
const OFF_SLACK = 20;               // closer than this to a trail is GPS error, not a walk
const WALK_CLIMB = 6;               // seconds per metre climbed on foot
const WALK_COST = 2;                // a walk in ski boots counts double, so the route keeps to the trails where it can

// Lifts a skier cannot use as the map draws them (#662). A tubing, sledding or summer toboggan lift is never ridden:
// the same names tools/pipeline.py marks isolated ("rule: tubing or sledding lift"), on carpets and surface lifts only,
// so a real chairlift that happens to carry such a word is untouched. A drag lift or carpet that climbs more than 10% of
// its length is never ridden down, even when OpenStreetMap tags it two-way; flat connecting tows stay two-way.
// "Tube" alone is not enough: Snowbird's Thunder Tube is a carpet skiers ride through a tunnel. A lift whose name also
// says it is for skiing, for beginners or a connection ("Ski und Rodelteppich", Jasná's "Connecting and Sledding Lift")
// is shared, and stays.
export const NOT_FOR_SKIERS = /tubing|\btubes?\s+(tow|lift|carpet|park|hill|conveyor|run|ride)\b|sled|snow ?coaster|luge|(\b|sommer)rodel|toboggan/i;
const ALSO_SKIERS = /ski|connect|beginner|verbindung|anfänger|übungs/i;
const SURFACE_KINDS = new Set(['carpet', 'surface']);
const DRAG_DOWN_GRADE = 0.1;
export function notForSkiers(L) {
  return !!L && SURFACE_KINDS.has(L.kind) && NOT_FOR_SKIERS.test(L.name || '') && !ALSO_SKIERS.test(L.name || '');
}

// ---- self-powered moves: going back up a trail, or cutting across to a neighbouring one ----
// Every such move is scored in effort-time: real seconds times a multiplier that grows with
// steepness, with the rating of the trail you are on, and with how steep the hill falls away
// beside a traverse. The tolerance setting scales the multipliers and moves the cut-offs.
const UP_BANDS = [0.03, 0.08, 0.15, 0.20];   // uphill grade (rise / run) band limits
const UP_SPEED = [2, 1, 0.4, 0.3];           // m/s: glide or skate, pole hard, sidestep, boot-pack
export const TOLERANCE = {
  low:    { label: 'Low',    mult: [1.5, 4, Infinity, Infinity], side: 20, cap: 10, rate: [1, 1, 1.5, Infinity] },
  normal: { label: 'Normal', mult: [1, 2, 3, Infinity],          side: 25, cap: 25, rate: [1, 1, 1.5, 2] },
  high:   { label: 'High',   mult: [1, 1.5, 2, 3],               side: 30, cap: 50, rate: [1, 1, 1.5, 2] },
};
// 'none' is the old behaviour (downhill only), kept for comparison in tests
TOLERANCE.none = { label: 'Off', mult: [Infinity, Infinity, Infinity, Infinity], side: -1, cap: 0, rate: [1, 1, 1, 1] };
export const GRADE_NAMES = ['easy skate', 'moderate climb', 'steep sidestep', 'short boot-pack'];
const JUNCTION_RISE = 2;     // steeper than the cut-off is still fine for a step or two up to a junction
const DOWN_MAX = 0.25;       // a cut-across never drops steeper than this (unmapped ground)
const PIECE = 40;            // trails are split into pieces about this long so moves can start mid-trail
const CROSS_MAX = 70;        // furthest gap between two trails that a cut-across may bridge
const ROUGH_MAX = 5;         // a gully or ridge this far off the straight line rules a cut-across out
// ---- ski joins (#657): straight lines the map build adds where a run stops short of the next run or lift ----
// Nobody marked or checked the ground under them, so each is judged by the terrain along its whole line.
const JOIN_STEEP = [14, 22, 35, 45];   // steepest degrees that go with a green, blue, black and double black skier
const JOIN_FREE = 25;        // shorter than this is the width of a run: not judged
const WALK_FREE = 20;        // the same for a straight walk the build made up
const WALK_ACROSS = 30;      // degrees of ground such a walk may cross: a path of the map is cut into the slope, this is not
const JOIN_TOLD = 50;        // longer than this it is a step of its own in the directions
const JOIN_NEAR = 150;       // as far as the build joins a lift end to a run: a longer one is not used above the skier's limit
const JOIN_BLUE = 300;       // but a blue one stays open to a green skier up to here, or between two pieces of one run
const JOIN_WALK_UP = 60;     // metres: a join that climbs is a walk up to this height (a ridge to a hike-to bowl) ...
const JOIN_WALK_GRADE = 0.35;   // ... and this grade, and not used beyond,
const JOIN_WALK_MAX = 700;    // longer than any hike along a ridge to a bowl (683 m at Telluride): only the last resort
const JOIN_WALK_STEEP_UP = 20;  // but this many metres may be steeper: up to a station beside a run or lift
const EASIER_CLIMB = 50;      // metres a way may climb, whatever the skier asked for, when it saves them as much harder ground as this:
const JOIN_SAVES = 30;       // metres on harder runs that a walk or a join above the limit must save to be worth it
const NEAR_START = 45;       // other trails this close to where you stand can be started on directly

/** Effort of one self-powered stretch: {t: seconds, c: effort-seconds, up: metres climbed, band} or null if not offered. */
function effort(len, rise, T) {
  if (len <= 0) return { t: 0, c: 0, up: 0, band: -1 };
  const g = rise / len;
  if (g <= 0) { const t = len / LINK_SPEED; return { t, c: t, up: 0, band: -1 }; }
  let band = UP_BANDS.findIndex((b) => g < b);
  if (band < 0) band = 3;
  let mult = g >= UP_BANDS[3] ? Infinity : T.mult[band];
  if (!isFinite(mult)) {
    if (rise > JUNCTION_RISE) return null;
    mult = 4;
  }
  const t = len / UP_SPEED[band];
  return { t, c: t * mult, up: rise, band };
}

class Heap {
  constructor() { this.k = []; this.v = []; }
  get size() { return this.k.length; }
  push(key, val) {
    const k = this.k, v = this.v;
    let i = k.length;
    k.push(key); v.push(val);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (k[p] <= key) break;
      k[i] = k[p]; v[i] = v[p]; i = p;
    }
    k[i] = key; v[i] = val;
  }
  pop() {
    const k = this.k, v = this.v, top = [k[0], v[0]], key = k.pop(), val = v.pop(), n = k.length;
    if (n) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && k[c + 1] < k[c]) c++;
        if (k[c] >= key) break;
        k[i] = k[c]; v[i] = v[c]; i = c;
      }
      k[i] = key; v[i] = val;
    }
    return top;
  }
}

export class Router {
  /** @param resort parsed resort.json  @param geo optional terrain (enables cut-across moves between trails) */
  constructor(resort, geo = null) {
    this.resort = resort;
    this.geo = geo;
    this.nodes = resort.graph.nodes.map((n) => n.slice());
    this.edges = [];
    for (const e of resort.graph.edges) {
      // runs and lifts that are not on the resort's own map are never used in directions
      if ((e.k === 'p' && resort.trails[e.r]?.hide) || (e.k === 'l' && resort.lifts[e.r]?.hide)) continue;
      // a join whose level is carried by a nameless run of one point (live maps, until a rebuild writes it on the join)
      if (e.k === 'p' && resort.trails[e.r]?.join) { this._addPieces({ ...e, k: 'x', r: -1, d: resort.trails[e.r].d }); continue; }
      if (e.k === 'l' && notForSkiers(resort.lifts[e.r])) continue;
      if (e.k === 'l' && e.bi && SURFACE_KINDS.has(resort.lifts[e.r]?.kind)) {
        const rise = Math.abs(this.nodes[e.b][2] - this.nodes[e.a][2]);
        if (rise > DRAG_DOWN_GRADE * (e.len || lineLength(e.pts || []) || 1)) { this._addPieces({ ...e, bi: false }); continue; }
      }
      this._addPieces(e);
    }
    if (geo) this._addCrossings();
    this.out = this.nodes.map(() => []);
    this.edges.forEach((e, i) => {
      this.out[e.a].push({ e: i, to: e.b, rev: false });
      this.out[e.b].push({ e: i, to: e.a, rev: true });   // whether a reverse move is allowed is decided by leg()
    });
  }

  /** Split a trail edge into short pieces so climbing back or cutting across can start part-way down it. */
  _addPieces(e) {
    const total = lineLength(e.pts);
    if (e.k !== 'p' || total < PIECE * 1.5) { this.edges.push(e); return; }
    const n = Math.round(total / PIECE), k = e.len / total;
    let a = e.a, from = 0;
    for (let i = 1; i <= n; i++) {
      const to = i === n ? total : (total * i) / n;
      const pts = sliceLine(e.pts, from, to);
      let b = e.b;
      if (i < n) {
        const x = pts[pts.length - 2], y = pts[pts.length - 1];
        const za = this.nodes[e.a][2], zb = this.nodes[e.b][2];
        b = this.nodes.push([x, y, this.geo ? this.geo.elev(x, y) : za + (zb - za) * (to / total)]) - 1;
      }
      this.edges.push({ a, b, k: 'p', r: e.r, len: (to - from) * k, bi: false, pts });
      a = b; from = to;
    }
  }

  /** Terrain along a straight line: climb pieces, steepest side slope (degrees) and how far it strays from an even grade. */
  _profile(x0, y0, x1, y1) {
    const geo = this.geo, len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.ceil(len / 8)), ux = (x1 - x0) / (len || 1), uy = (y1 - y0) / (len || 1);
    const z = [];
    let side = 0, rough = 0;
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      z.push(geo.elev(x, y));
      side = Math.max(side, Math.abs(geo.elev(x - uy * 7, y + ux * 7) - geo.elev(x + uy * 7, y - ux * 7)) / 14);
    }
    for (let i = 0; i <= n; i++) rough = Math.max(rough, Math.abs(z[i] - (z[0] + ((z[n] - z[0]) * i) / n)));
    return { len, z, side: (Math.atan(side) * 180) / Math.PI, rough };
  }

  /** The ground under a ski join: d the level it counts as (4: too steep for anyone), fall and rise the level of what goes
   *  down on the way forwards and backwards, cliff whether it averages steeper than any black run, up and down the
   *  metres climbed on the way forwards and backwards, runs the level of the runs it joins (the harder of its two ends). */
  _join(e) {
    if (e.join) return e.join;
    // d: a level given by hand (config join_levels); it counts on the way down, and never makes a join easier
    const given = e.d ?? 0, drops = this.nodes[e.a][2] >= this.nodes[e.b][2], least = drops ? [given, 0] : [0, given];
    if (e.len < JOIN_FREE) return (e.join = { d: given, fall: least[0], rise: least[1], up: 0, down: 0, runs: 0, near: true });
    const { z, len } = this.geo ? this._profile(e.pts[0], e.pts[1], e.pts.at(-2), e.pts.at(-1))
      : { z: [this.nodes[e.a][2], this.nodes[e.b][2]], len: e.len };
    const n = z.length - 1, steep = steepest(z, len), fall = Math.max(steep.fall, least[0]), rise = Math.max(steep.rise, least[1]), d = Math.max(fall, rise);
    let up = 0, down = 0;
    for (let i = 1; i <= n; i++) { up += Math.max(0, z[i] - z[i - 1]); down += Math.max(0, z[i - 1] - z[i]); }
    const runs = Math.max(0, ...[e.a, e.b].map((n) => Math.min(...this.out[n].map((o) => this.edges[o.e])
      .filter((o) => o.k === 'p').map((o) => this.level(o.r)))).filter(Number.isFinite));
    const cliff = e.ok !== 2 && (Math.atan(Math.abs(z[n] - z[0]) / len) * 180) / Math.PI > JOIN_STEEP[2];
    const [from, to] = [e.a, e.b].map((n) => this.out[n].map((o) => this.edges[o.e]).filter((o) => o.k === 'p').map((o) => this.resort.trails[o.r].name));
    // ok: a resort's map shows this way (config links_confirmed); 2: although it averages over 35 degrees
    const near = !!e.ok || e.len <= JOIN_NEAR || (d <= 1 && (e.len <= JOIN_BLUE || from.some((name) => name && to.includes(name))));
    return (e.join = { d, fall, rise, cliff, up, down, runs, near });
  }

  /** The ground along a walking path, along its bends, in pieces of about 8 m. For each piece and level: does it go down
   *  steeper than that on the way forwards (fall) or backwards (rise), or run across a slope that is (there, back)? */
  _path(e) {
    if (e.path) return e.path;
    const made = e.k === 'w' && e.pts.length === 4;   // straight from end to end, so made up: the build gives a path of the map a point every 12 m
    // tunnel: the resort shows one here (config tunnels), so the hill above says nothing about the way
    if (e.tunnel || e.len < (made ? WALK_FREE : JOIN_FREE)) return (e.path = { piece: e.len, fall: [], rise: [], there: [], back: [] });
    const total = lineLength(e.pts), parts = Math.max(1, Math.ceil(total / 8)), z = [];
    if (this.geo) for (let i = 0, k = 0, at = 0; i <= parts; i++) {
      const want = (total * i) / parts;
      let d;
      while (at + (d = Math.hypot(e.pts[k + 2] - e.pts[k], e.pts[k + 3] - e.pts[k + 1])) < want && k + 5 < e.pts.length) { at += d; k += 2; }
      const f = d ? Math.min(1, (want - at) / d) : 0;
      z.push(this.geo.elev(e.pts[k] + (e.pts[k + 2] - e.pts[k]) * f, e.pts[k + 1] + (e.pts[k + 3] - e.pts[k + 1]) * f));
    } else z.push(this.nodes[e.a][2], this.nodes[e.b][2]);
    const n = z.length - 1, span = Math.min(3, n), fall = new Array(n).fill(0), rise = new Array(n).fill(0);   // the steepest 24 m each piece is part of
    for (let i = 0; i + span <= n; i++) {
      const g = steepest(z.slice(i, i + span + 1), (span * (total || e.len)) / n);
      for (let k = i; k < i + span; k++) { fall[k] = Math.max(fall[k], g.fall); rise[k] = Math.max(rise[k], g.rise); }
    }
    // between a steep way down and a steep way up a piece is what it is itself, so that no metre is told twice
    for (let k = 0; k < n; k++) if (fall[k] && rise[k]) (z[k + 1] < z[k] ? rise : fall)[k] = 0;
    const rows = (levels) => levels.map((d) => [0, 1, 2, 3].map((l) => d > l)), none = () => rows(new Array(n).fill(0));
    const path = { piece: e.len / n, fall: rows(fall), rise: rows(rise), there: none(), back: none() };
    if (e.len < JOIN_FREE) {   // a bank of a few steps: only where it is steeper than blue, and for a blue skier and up from WALK_ACROSS degrees
      for (const row of [...path.fall, ...path.rise]) row[0] = row[1];
      const { fallDeg, riseDeg } = steepest(z, total || e.len);
      path.small = { fall: fallDeg < WALK_ACROSS, rise: riseDeg < WALK_ACROSS };
    }
    const says = (way, k, above, l) => (way === 'fall' ? fall : rise)[k] > above && !(l > 0 && path.small?.[way]);
    if (made && this.geo) this._across(e, n, span, (k, l) => {
      // told once: not where the walk itself falls above the level or climbs steeply, forwards and backwards
      if (!says('fall', k, l, l) && !says('rise', k, 1, l)) path.there[k][l] = true;
      if (!says('rise', k, l, l) && !says('fall', k, 1, l)) path.back[k][l] = true;
    });
    return (e.path = path);
  }

  /** The metres above each level of the `len` metres of a walk from `lo` on, told to a skier of this limit. way: as in _path. */
  _steep(e, way, lo, len, max) {
    const path = this._path(e), sum = [0, 0, 0, 0];
    if (max > 0 && path.small?.[way]) return sum;
    path[way].forEach((row, k) => {
      const m = Math.min(lo + len, (k + 1) * path.piece) - Math.max(lo, k * path.piece);
      if (m > 0) for (let l = 0; l < 4; l++) if (row[l]) sum[l] += m;
    });
    return sum;
  }

  /** Calls found(piece, level) for each piece of a straight walk on ground too steep to cross at that level (24 m windows). */
  _across(e, n, span, found) {
    const [x0, y0, x1, y1] = e.pts, h = 7, z = (x, y) => this.geo.elev(x, y), ground = [];
    for (let k = 0; k < n; k++) {
      const x = x0 + ((x1 - x0) * (k + 0.5)) / n, y = y0 + ((y1 - y0) * (k + 0.5)) / n;
      ground.push((Math.atan(Math.hypot(z(x + h, y) - z(x - h, y), z(x, y + h) - z(x, y - h)) / (2 * h)) * 180) / Math.PI);
    }
    // the terrain knows no floors: inside a station it shows the slope the house stands on
    const indoors = (k) => (this.resort.buildings ?? []).some((b) => b.pts && inside(b.pts, x0 + ((x1 - x0) * (k + 0.5)) / n, y0 + ((y1 - y0) * (k + 0.5)) / n));
    for (let k = 0; k < n; k++) {
      let deg = 0;
      for (let i = Math.max(0, k - span + 1); i <= Math.min(k, n - span); i++) deg = Math.max(deg, ground.slice(i, i + span).reduce((a, b) => a + b, 0) / span);
      if (deg < WALK_ACROSS || indoors(k)) continue;
      JOIN_STEEP.forEach((max, l) => { if (deg > max) found(k, l); });
    }
  }

  /** Effort of crossing open ground along a profile, in the given direction. */
  _crossEffort(prof, rev, T) {
    if (prof.side > T.side || prof.rough > ROUGH_MAX) return null;
    const n = prof.z.length - 1, piece = prof.len / n;
    let t = 0, c = 0, up = 0, band = -1;
    for (let i = 0; i < n; i++) {
      const rise = rev ? prof.z[i] - prof.z[i + 1] : prof.z[i + 1] - prof.z[i];
      if (rise / piece < -DOWN_MAX && piece > 0) return null;
      const m = effort(piece, rise, T);
      if (!m) return null;
      t += m.t; c += m.c; up += m.up; band = Math.max(band, m.band);
    }
    // a traverse across a steep face is hard work even when it is level
    return { t, c: c * (1 + prof.side / 25), up, band };
  }

  /** Add cut-across links between neighbouring trails wherever the ground between them allows it. */
  _addCrossings() {
    const T = TOLERANCE.high, cell = CROSS_MAX, grid = new Map(), trailOf = new Map();
    const key = (r) => this.resort.trails[r].name || `#${r}`;
    for (const e of this.edges) if (e.k === 'p') for (const n of [e.a, e.b]) {
      if (!trailOf.has(n)) trailOf.set(n, new Set());
      trailOf.get(n).add(e.r);
    }
    for (const n of trailOf.keys()) {
      const g = `${Math.floor(this.nodes[n][0] / cell)},${Math.floor(this.nodes[n][1] / cell)}`;
      if (!grid.has(g)) grid.set(g, []);
      grid.get(g).push(n);
    }
    const linked = new Set(this.edges.map((e) => (e.a < e.b ? `${e.a},${e.b}` : `${e.b},${e.a}`)));
    // where a join has a level given by hand, no cut-across between the same two runs beside it: that would go round the level
    const names = (n) => [...(trailOf.get(n) || [])].map(key), beside = (e, n) => nearestOnLine(e.pts, this.nodes[n][0], this.nodes[n][1]).d <= CROSS_MAX;
    const given = this.edges.filter((e) => e.k === 'x' && e.d > 0).map((e) => ({ e, a: names(e.a), b: names(e.b) }));
    const guarded = (n, o) => given.some(({ e, a, b }) => {
      const p = names(n), q = names(o), on = (u, v) => u.some((nm) => v.includes(nm));
      return ((on(a, p) && on(b, q)) || (on(a, q) && on(b, p))) && beside(e, n) && beside(e, o);
    });
    for (const [n, refs] of trailOf) {
      const [x, y] = this.nodes[n], mine = new Set([...refs].map(key));
      const best = new Map();   // neighbouring trail name -> nearest node on it
      for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++) {
        for (const o of grid.get(`${Math.floor(x / cell) + gx},${Math.floor(y / cell) + gy}`) || []) {
          if (o === n) continue;
          const d = Math.hypot(this.nodes[o][0] - x, this.nodes[o][1] - y);
          if (d > CROSS_MAX || d < 3) continue;
          const names = [...trailOf.get(o)].map(key);
          if (names.some((nm) => mine.has(nm))) continue;   // same trail: just ski it
          for (const nm of names) if (!best.has(nm) || d < best.get(nm).d) best.set(nm, { o, d });
        }
      }
      for (const { o } of best.values()) {
        const id = n < o ? `${n},${o}` : `${o},${n}`;
        if (linked.has(id) || guarded(n, o)) continue;
        linked.add(id);
        const prof = this._profile(x, y, this.nodes[o][0], this.nodes[o][1]);
        if (!this._crossEffort(prof, false, T) && !this._crossEffort(prof, true, T)) continue;
        const d = Math.max(...[...refs, ...trailOf.get(o)].map((r) => this.level(r)));
        this.edges.push({ a: n, b: o, k: 'v', r: -1, d, len: prof.len, bi: true, prof, pts: [x, y, this.nodes[o][0], this.nodes[o][1]] });
      }
    }
  }

  /** Confirmed closures are the only hard block. opts: {maxDiff, closed:Set<'t12'|'l3'>, tol} */
  blocked(e, opts) {
    if (e.k === 'p' && opts.closed?.has('t' + e.r)) return 'closed';
    if (e.k === 'l' && opts.closed?.has('l' + e.r)) return 'closed';
    // runs not on the resort's own map (often ungroomed, unpatrolled) only when the skier asks for them
    if (e.k === 'p' && !opts.unofficial && this.resort.trails[e.r]?.unof) return 'unofficial';
    return null;
  }

  /**
   * The level a trail counts as against the skier's limit. A run with no rating in the map data
   * (its drawn level is a guess) counts one level harder, so a guess never sends anyone down
   * something above their limit.
   */
  level(r) {
    const t = this.resort.trails[r];
    if (t.bb) return t.d + 0.5;                 // blue-black: above a blue skier's limit, below a black
    return t.u ? Math.min(3, t.d + 1) : t.d;
  }

  /** Seconds of queueing and loading at lift r: the usual wait for this hour where known (opts.waits: {lift id: seconds
   *  in the queue}), the general allowance otherwise. */
  waitOf(r, opts) {
    const w = opts.waits?.[r];
    return Number.isFinite(w) ? w + LIFT_LOAD : LIFT_WAIT;
  }

  /** Would a group of opts.group have to split up on lift r? Only when the map knows the seats per chair or cabin. */
  splits(r, opts) {
    const seats = this.resort.lifts[r].seats;
    return opts.group > 1 && seats > 0 && seats < opts.group;
  }

  /** Search cost of ground `levels` above the skier's limit: each extra level costs far more, so a blue is taken before a black. */
  _penalty(levels) { return levels > 0 ? OVER_PENALTY * 4 ** (levels - 1) : 1; }

  /** Is this edge a trail, or a made-up join, harder than the skier's chosen maximum? */
  over(e, opts) {
    return (e.k === 'p' ? this.level(e.r) : e.k === 'x' ? this._join(e).d : 0) > (opts.maxDiff ?? 3);
  }

  /**
   * One move along `len` metres of an edge, forwards or (rev) backwards, on the part from `lo` metres on (without it: the
   * part that ends where the edge does in that direction):
   * {t: seconds, c: search cost, up: metres climbed under your own power, band} or null when not possible.
   * Trails above the limit are never forbidden (someone standing on a black still needs a way
   * down) but are heavily penalised, so a route leaves them as soon as possible.
   */
  leg(e, rev, len, opts, lo = rev ? 0 : Math.max(0, e.len - len)) {
    const T = TOLERANCE[opts.tol] || TOLERANCE.normal;
    if (e.k === 'l') {
      if (rev && !e.bi) return null;
      // e.f: a boarding edge partway up a lift (config lift_boarding) rides only that share of the lift
      const L = this.resort.lifts[e.r], t = this.waitOf(e.r, opts) + L.dur * (e.f ?? 1) * (len / e.len);
      // a group asked to ride together: a lift that cannot seat everyone is still allowed, but one that can is preferred
      return { t, c: t + (this.splits(e.r, opts) ? SPLIT_COST : 0), up: 0, band: -1 };
    }
    const za = this.nodes[e.a][2], zb = this.nodes[e.b][2];
    if (e.k === 'w') {
      const up = Math.max(0, ((rev ? za - zb : zb - za) * len) / (e.len || 1)), t = len / WALK_SPEED + up * WALK_CLIMB;
      // a steep path is never closed, but its steep metres count as much as a run of their level, and are told
      const max = opts.maxDiff ?? 3, steep = this._steep(e, rev ? 'rise' : 'fall', lo, len, max);
      const hard = [0, 1, 2, 3].map((i) => steep[max + i] ?? 0);
      const extra = hard.reduce((sum, m, i) => sum + ((m - (hard[i + 1] ?? 0)) * (this._penalty(i + 1) - 1)) / SKI_SPEED[Math.min(3, max + i + 1)], 0);
      // across a slope steeper than the skier's level: a way round is worth as much as round a run one level too hard
      const across = this._steep(e, rev ? 'back' : 'there', lo, len, max)[max] ?? 0, avoid = (across * (this._penalty(1) - 1)) / SKI_SPEED[Math.min(3, max + 1)];
      return { t, c: t + extra + avoid, up, band: -1, lvl: steep.filter((m) => m > 0).length, hard, across };
    }
    if (e.k === 'v') {
      const key = (opts.tol || 'normal') + (rev ? 'r' : 'f');
      e.memo ??= {};
      if (!(key in e.memo)) {
        const m = this._crossEffort(e.prof, rev, T), rate = T.rate[Math.ceil(e.d)];   // blue-black counts as 1.5 or 2.5
        e.memo[key] = m && isFinite(rate) ? { ...m, c: m.c * rate } : null;
      }
      return e.memo[key];
    }
    if (e.k === 'x') {
      const j = this._join(e), levels = j.d - (opts.maxDiff ?? 3), climb = rev ? j.down : j.up;
      if (j.cliff || (levels > 0 && !j.near && j.d > j.runs)) return null;
      // walked or climbed back: what goes down on the way still counts as steep as it is
      const down = rev ? j.rise : j.fall, pen = this._penalty(down - (opts.maxDiff ?? 3));
      const few = Math.max(3, 0.05 * Math.min(e.len, 110)), onFoot = rev && !e.bi ? Math.max(za - zb, climb) > few : !(e.ok && !rev) && climb > few;
      const far = onFoot && e.len > JOIN_WALK_MAX ? { far: true } : null;
      if (far && (!opts.farWalks || (down > (opts.maxDiff ?? 3) && opts.farWalks !== 'stuck'))) return null;
      if (rev && !e.bi) {
        const m = effort(len, (Math.max(za - zb, climb) * len) / (e.len || 1), T);
        return m && { ...m, c: (opts.easyJoins ? effort(len, ((za - zb) * len) / (e.len || 1), T) ?? m : m).c * pen, lvl: down, ...far };
      }
      if (onFoot) {   // more than 3 to 5.5 m of climb is not skiing: a walk, or not used
        if (climb > JOIN_WALK_UP || climb > Math.max(JOIN_WALK_STEEP_UP, JOIN_WALK_GRADE * e.len)) return null;
        const up = (climb * len) / e.len, t = len / WALK_SPEED + up * WALK_CLIMB;
        return { t, c: opts.easyJoins ? len / LINK_SPEED + (len * (pen - 1)) / SKI_SPEED[Math.min(3, down)] : t * pen, up, band: -1, foot: true, lvl: down, ...far };
      }
      const t = len / LINK_SPEED;
      return { t, c: (opts.easyJoins ? len / SKI_SPEED[Math.min(3, j.d)] : t) * this._penalty(levels), up: 0, band: -1, lvl: j.d };
    }
    // a trail
    const d = this.resort.trails[e.r].d, levels = this.level(e.r) - (opts.maxDiff ?? 3);
    const pen = this._penalty(levels);
    if (!rev) { const t = len / SKI_SPEED[d]; return { t, c: t * pen, up: 0, band: -1 }; }
    const m = effort(len, ((za - zb) * len) / (e.len || 1), T);
    if (!m || !isFinite(T.rate[d])) return null;
    return { ...m, c: m.c * T.rate[d] * pen };
  }

  /** Nearest point on the network (lifts excluded: you can't board mid-span). */
  snap(x, y) {
    return this._snaps(x, y, 0)[0] || null;
  }

  /** The nearest edge, plus other trails within `near` metres (best point on each trail), nearest first. */
  _snaps(x, y, near, max = SNAP_MAX, opts = null) {
    const all = [];
    for (let i = 0; i < this.edges.length; i++) {
      const e = this.edges[i];
      if (e.k === 'l' || e.k === 'v') continue;
      if (opts && e.k === 'x' && !this.leg(e, false, e.len, opts)) continue;   // a join this skier is not sent over
      const n = nearestOnLine(e.pts, x, y);
      if (n.d > max) continue;
      const total = lineLength(e.pts) || 1;
      all.push({ e: i, d: n.d, along: (n.along * e.len) / total, x: n.x, y: n.y });
    }
    all.sort((a, b) => a.d - b.d);
    if (!all.length) return [];
    const out = [all[0]], seen = new Set([this._trailKey(all[0].e)]);
    for (const s of all) {
      if (s.d > near + 40 || out.length >= 6) break;
      const k = this._trailKey(s.e);
      if (this.edges[s.e].k !== 'p' || seen.has(k)) continue;
      // a wide run reaches further than its centre line: anywhere across it can be started on
      if (s.d > (near && Math.max(near, halfWidth(this.resort.trails[this.edges[s.e].r] || {}) + 15))) continue;
      seen.add(k);
      out.push(s);
    }
    return out;
  }

  _trailKey(ei) {
    const e = this.edges[ei];
    return e.k === 'p' ? this.resort.trails[e.r].name || `#${e.r}` : `e${ei}`;
  }

  /**
   * Route between two places. Each place is {x,y} (snapped to the network), {node}, or for
   * the start {lift, frac, down} when the person is riding a lift.
   * opts: {maxDiff, closed, tol: 'low'|'normal'|'high'}
   * Returns {ok:true, time, dist, pts, steps, vertDown, vertUp, climb, over, overNow} or {ok:false, reason}.
   *   climb:   metres gained under your own power (lifts excluded)
   *   over:    steps on trails above opts.maxDiff (empty when the route stays within the limit)
   *            (hard: the metres of the step that are above it; on a walking path only its steep part)
   *   overNow: the route starts on such a trail (the skier is standing on it)
   *   noWayOut: our map shows no way for this skier from the destination to any lift
   * reason: 'from_off_network' | 'to_off_network' | 'no_route' | 'no_route_closures'
   */
  route(from, to, opts = {}) { return this._withWalks(from, to, opts, [false, true, 'stuck']); }

  _withWalks(from, to, opts, walks) {
    this.hasFar ??= this.edges.some((e) => e.k === 'x' && e.len > JOIN_WALK_MAX);
    let res;
    // a walk over JOIN_WALK_MAX only when nothing else leads there, and one above the limit only for someone who is already
    // where nothing else leads out
    for (const farWalks of this.hasFar ? walks : [false]) {
      if (farWalks === 'stuck' && !this._isStuck(from, opts)) break;
      res = this._withinClimb(from, to, { ...opts, farWalks });
      if (res.reason !== 'no_route') return res;
      // Would it work if nothing were closed? Then say the closures are the reason.
      if (this._withinClimb(from, to, { ...opts, farWalks, closed: new Set() }).ok) return { ok: false, reason: 'no_route_closures' };
    }
    return res;
  }

  /** The places this skier can get to a lift from, on our map (whatever is closed today). */
  _waysOut(opts) {
    const o = { ...opts, closed: null, easyJoins: false, farWalks: true };
    const key = [o.maxDiff ?? 3, o.tol || 'normal', !!o.unofficial].join();
    this.waysOut ??= new Map();
    if (!this.waysOut.has(key)) {
      const out = new Set(this.edges.filter((e) => e.k === 'l').map((e) => e.a)), todo = [...out];
      while (todo.length) for (const m of this.out[todo.pop()]) {   // m leads away from the place; the skier comes the other way
        const e = this.edges[m.e];
        if (!out.has(m.to) && !this.blocked(e, o) && this.leg(e, !m.rev, e.len, o)) { out.add(m.to); todo.push(m.to); }
      }
      this.waysOut.set(key, { out, o });
    }
    return this.waysOut.get(key);
  }

  /** Is there no way to any lift from part-way along edge ei? */
  _noWayOut(ei, along, opts) {
    const { out, o } = this._waysOut(opts), e = this.edges[ei];
    return !(out.has(e.b) && (along >= e.len || this.leg(e, false, e.len - along, o))) && !(out.has(e.a) && (along <= 0 || this.leg(e, true, along, o)));
  }

  /** Is the skier already somewhere without a way out? */
  _isStuck(from, opts) {
    if (from.lift != null) return false;
    if (from.node != null) return !this._waysOut(opts).out.has(from.node);
    const [s] = this._snaps(from.x, from.y, NEAR_START, WALK_MAX, opts);
    return !!s && this._noWayOut(s.e, s.along, opts);
  }

  /**
   * The easiest way on from a place (a destination) to a lift the skier can ride, with the same limit, closures and
   * uphill setting as a route (#665). Returns the route there ({ok, over, steps, ...} as route() gives), or null when
   * the place is off the network or no lift can be reached. over is empty when the way on stays within the limit.
   */
  wayOn(place, opts = {}) {
    const r = this._withWalks(place, { anyLift: true }, opts, [false, true]);   // what only 'stuck' opens is no way out: noWayOut says so
    return r.ok ? r : null;
  }

  /**
   * The best way that keeps off walks, unless walking saves the skier metres above the limit: runs and joins count alike,
   * each at its own level, so a join is never taken to save metres of anything easier than itself (#657). A way that climbs
   * more than the skier asked for is taken on the same terms, up to EASIER_CLIMB.
   */
  _withinClimb(from, to, opts) {
    let best = this._withinCap(from, to, opts);
    if (!best.ok || !this._couldSave(best, from, to, opts)) return best;
    for (const more of [{ easyJoins: true }, { climb: EASIER_CLIMB }, { climb: EASIER_CLIMB, easyJoins: true }]) {
      if (!best.ok || !best.hard.some(Boolean)) break;
      const b = this._withinCap(from, to, { ...opts, ...more });
      if (b.ok && saves(best, b)) best = b;
    }
    return best;
  }

  /** Is there any way at all, however slow and however much it climbs, that saves enough hard ground? Rules out the longer searches. */
  _couldSave(best, from, to, opts) {
    return best.hard.some((m, i) => m >= JOIN_SAVES && m - this._route(from, to, opts, 'hard' + i).hard >= JOIN_SAVES);
  }

  /** Metres of one move that lie more than `i` levels above the limit. */
  _hardOf(e, m, len, i, opts) {
    if (m.hard) return m.hard[i];
    const lvl = e.k === 'p' ? this.level(e.r) : e.k === 'x' ? m.lvl ?? 0 : -1;
    return lvl > (opts.maxDiff ?? 3) + i ? len : 0;
  }

  _withinCap(from, to, opts) {
    const cap = Math.max((TOLERANCE[opts.tol] || TOLERANCE.normal).cap, opts.climb ?? 0), quickest = this._route(from, to, opts, 'quick');
    if (!quickest.ok || quickest.climb <= cap) return quickest;
    const capped = this._route(from, to, opts, 'capped', cap);
    if (capped.ok) return capped;
    const least = this._route(from, to, opts, 'least');
    return least.ok ? this._route(from, to, opts, 'capped', least.climb + 1e-6) : quickest;
  }

  /** The straight hop between where someone actually stands and a nearby trail (free for the nearest one: that is GPS error). */
  _hop(place, s, first, toTrail, T) {
    if (first && s.d > OFF_SLACK) return this._walkOff(place, s, toTrail);
    if (first || !this.geo) return first ? { t: 0, c: 0, up: 0, band: -1, pts: null } : null;
    const prof = toTrail ? this._profile(place.x, place.y, s.x, s.y) : this._profile(s.x, s.y, place.x, place.y);
    const m = this._crossEffort(prof, false, T);
    return m && { ...m, len: prof.len, pts: toTrail ? [place.x, place.y, s.x, s.y] : [s.x, s.y, place.x, place.y] };
  }

  /** A walk on foot between a place off the trails (a building, a pin, a friend) and the nearest trail. */
  _walkOff(place, s, toTrail) {
    const len = Math.hypot(place.x - s.x, place.y - s.y);
    const za = this.geo ? this.geo.elev(place.x, place.y) : 0, zb = this.geo ? this.geo.elev(s.x, s.y) : 0;
    const up = Math.max(0, toTrail ? zb - za : za - zb);
    const t = len / WALK_SPEED + up * WALK_CLIMB;
    return { t, c: t * WALK_COST, up: 0, climbOnFoot: up, band: -1, len, walk: true,
      pts: toTrail ? [place.x, place.y, s.x, s.y] : [s.x, s.y, place.x, place.y] };
  }

  _route(from, to, opts, mode, cap = Infinity) {
    const N = this.nodes.length, T = TOLERANCE[opts.tol] || TOLERANCE.normal, least = mode === 'least';
    const best = new Float64Array(N).fill(Infinity), bestOther = new Float64Array(N);
    const leastUp = new Float64Array(N).fill(Infinity), settled = new Array(N).fill(null);
    const upOf = (m) => (mode === 'quick' || mode.startsWith('hard') ? 0 : m.up);
    // what counts in this search: the usual cost, or only the metres above the limit (_couldSave)
    const above = mode.startsWith('hard') ? +mode[4] : -1;
    const hopC = (h) => (above >= 0 ? 0 : h.c);
    const leg = (e, rev, len, lo) => {
      const m = this.leg(e, rev, len, opts, lo);
      return m && above >= 0 ? { ...m, c: this._hardOf(e, m, len, above, opts) } : m;
    };
    const moves = new Array(2 * this.edges.length);   // whole pieces come up many times in one search
    const move = (o) => {
      const k = 2 * o.e + (o.rev ? 1 : 0), e = this.edges[o.e];
      if (moves[k] === undefined) moves[k] = this.blocked(e, opts) ? null : leg(e, o.rev, e.len);
      return moves[k];
    };
    // Riding a lift: the route starts where it lets you off (falls back to your position if the lift is unknown).
    const ride = from.lift != null ? this.edges.findIndex((e) => e.k === 'l' && e.r === from.lift) : -1;
    const sFrom = ride >= 0 || from.node != null ? null : this._snaps(from.x, from.y, NEAR_START, WALK_MAX, opts);
    const sTo = !to.anyLift && (to.node == null || to.node < 0) ? this._snaps(to.x, to.y, NEAR_START, WALK_MAX, opts) : null;
    if (sFrom && !sFrom.length) return { ok: false, reason: 'from_off_network' };
    if (sTo && !sTo.length) return { ok: false, reason: 'to_off_network' };
    const heap = new Heap();
    const seed = (n, c, up, prev) => {
      const key = least ? up : c, other = least ? c : up;
      if (up > cap || up >= leastUp[n] || (key >= best[n] && (least || other >= bestOther[n]))) return;
      if (key < best[n]) { best[n] = key; bestOther[n] = other; }
      heap.push(key, { n, c, up, prev });
    };

    const starts = [];   // {s, hop} usable start points, kept for the same-edge shortcut below
    if (sFrom) {
      sFrom.forEach((s, i) => {
        const e = this.edges[s.e];
        // You may always leave the edge you are standing on (the nearest), even if it is above your limit or closed;
        // the other runs close by are only extra ways to start, so a closed or unofficial one is not offered.
        if (i > 0 && this.blocked(e, opts)) return;
        const hop = this._hop(from, s, i === 0, true, T);
        if (!hop) return;
        starts.push({ s, hop });
        const f = leg(e, false, e.len - s.along), b = leg(e, true, s.along);
        if (f) seed(e.b, hopC(hop) + f.c, hop.up + upOf(f), { start: [s.e, s.along, e.len], hop });
        if (b) seed(e.a, hopC(hop) + b.c, hop.up + upOf(b), { start: [s.e, s.along, 0], hop });
      });
    } else if (ride >= 0) {
      const e = this.edges[ride], at = e.len * Math.min(1, Math.max(0, from.frac ?? 0)), down = !!from.down && e.bi;
      const left = this.resort.lifts[e.r].dur * ((down ? at : e.len - at) / e.len);
      seed(down ? e.a : e.b, above >= 0 ? 0 : left, 0, { start: [ride, at, down ? 0 : e.len, true], hop: { pts: null } });
    } else seed(from.node, 0, 0, null);

    // The last pieces to the destination, so that the search can stop when nothing still open can beat an arrival it has.
    const last = new Map(), arrive = (n, c, up) => { if (!last.has(n)) last.set(n, []); last.get(n).push({ c, up }); };
    for (const [i, s] of (sTo ?? []).entries()) {
      const e = this.edges[s.e], hop = !this.blocked(e, opts) && this._hop(to, s, i === 0, false, T);
      if (!hop) continue;
      const f = leg(e, false, s.along, 0), b = leg(e, true, e.len - s.along, s.along);
      if (f) arrive(e.a, f.c + hopC(hop), upOf(f) + hop.up);
      if (b) arrive(e.b, b.c + hopC(hop), upOf(b) + hop.up);
    }
    if (to.anyLift) for (const e of this.edges) if (e.k === 'l' && !this.blocked(e, opts)) for (const n of e.bi ? [e.a, e.b] : [e.a]) arrive(n, 0, 0);
    if (!sTo && !to.anyLift) arrive(to.node, 0, 0);
    let found = Infinity;

    while (heap.size) {
      const [key, at] = heap.pop();
      if (key > found + 1e-6) break;
      if (at.up >= leastUp[at.n]) continue;
      leastUp[at.n] = at.up;
      (settled[at.n] ??= []).push(at);
      for (const a of last.get(at.n) ?? []) if (at.up + a.up <= cap) found = Math.min(found, key + (least ? a.up : a.c));
      for (const o of this.out[at.n]) {
        if (at.up >= leastUp[o.to]) continue;
        const m = move(o);
        if (m) seed(o.to, at.c + m.c, at.up + upOf(m), { from: at, e: o.e, rev: o.rev });
      }
    }

    // Finish: either at a node, or part-way along a trail beside the destination.
    let end = null; // {at, cost, tail:[edgeIdx, a0, a1], hop, start}
    const rank = (c) => (least ? c.up : c.cost);
    const offer = (c) => { if (c.up <= cap && (!end || rank(c) < rank(end))) end = c; };
    if (sTo) {
      sTo.forEach((s, i) => {
        const hop = this._hop(to, s, i === 0, false, T);
        if (!hop) return;
        const e = this.edges[s.e];
        for (const st of starts) {   // start and finish on the same piece of trail
          if (st.s.e !== s.e) continue;
          const m = leg(e, s.along < st.s.along, Math.abs(s.along - st.s.along), Math.min(s.along, st.s.along));
          if (m) offer({ cost: hopC(st.hop) + m.c + hopC(hop), up: st.hop.up + upOf(m) + hop.up, tail: [s.e, st.s.along, s.along], hop, start: st.hop });
        }
        if (this.blocked(e, opts)) return;
        const via = (n, m, a0) => {
          if (m) for (const at of settled[n] || []) offer({ at, cost: at.c + m.c + hopC(hop), up: at.up + upOf(m) + hop.up, tail: [s.e, a0, s.along], hop });
        };
        via(e.a, leg(e, false, s.along, 0), 0);
        via(e.b, leg(e, true, e.len - s.along, s.along), e.len);
      });
    } else if (to.anyLift) {
      // any lift that is not closed: its bottom station, or either end of a two-way lift
      for (const e of this.edges) {
        if (e.k !== 'l' || this.blocked(e, opts)) continue;
        for (const n of e.bi ? [e.a, e.b] : [e.a]) {
          const at = settled[n]?.[0];
          if (at) offer({ at, cost: at.c, up: at.up, tail: null });
        }
      }
    } else if (settled[to.node]) end = { at: settled[to.node][0], up: settled[to.node][0].up, tail: null };
    if (!end) return { ok: false, reason: 'no_route' };
    if (least) return { ok: true, climb: end.up };
    if (above >= 0) return { ok: true, hard: end.cost ?? end.at.c };

    // Walk back through prev to build the list of parts: [edgeIdx, fromAlong, toAlong] or {hop}.
    const parts = [];
    if (end.hop?.pts) parts.push({ hop: end.hop });
    if (end.tail) parts.push(end.tail);
    if (end.start?.pts) parts.push({ hop: end.start });
    let at = end.at;
    while (at?.prev) {
      const p = at.prev;
      if (p.start) { parts.push(p.start); if (p.hop.pts) parts.push({ hop: p.hop }); break; }
      const e = this.edges[p.e];
      parts.push(p.rev ? [p.e, e.len, 0] : [p.e, 0, e.len]);
      at = p.from;
    }
    parts.reverse();
    return this._describe(parts, { ...opts, easyJoins: false });
  }

  _describe(parts, opts) {
    const pts = [];
    const steps = [], max = opts.maxDiff ?? 3;
    const hard = [0, 0, 0, 0];   // metres on runs and joins harder than the limit, then harder than each level above it
    let dist = 0, vertDown = 0, vertUp = 0, time = 0, climb = 0;
    const walk = [];   // the parts done on foot, drawn in their own colour
    const add = (seg) => { for (let i = pts.length ? 2 : 0; i < seg.length; i++) pts.push(seg[i]); };
    let at = 0;   // index in pts where the piece being added starts
    const push = (kind, name, ref, d, len, m, seg, lvl = d < 0 ? -1 : this.level(ref)) => {
      const last = steps[steps.length - 1], end = [seg[seg.length - 2], seg[seg.length - 1]];
      if (last && last.kind === kind && last.name === name && last.d === d && last.lvl === lvl) { last.dist += len; last.hard += m.hard?.[0] ?? len; last.time += m.t; last.climb += m.up; last.grade = Math.max(last.grade, m.band); last.end = end; }
      else steps.push({ kind, ref, name, d, lvl, dist: len, hard: m.hard?.[0] ?? len, steepUp: 0, across: 0, time: m.t, climb: m.up, grade: m.band, start: [seg[0], seg[1]], end, i0: at });
    };
    for (const part of parts) {
      if (part.hop) {
        const h = part.hop;
        at = Math.max(0, pts.length - 2); add(h.pts); dist += h.len; time += h.t; climb += h.up;
        if (h.walk) { walk.push(h.pts.slice()); push('offwalk', null, -1, -1, h.len, { ...h, up: h.climbOnFoot }, h.pts); }
        else push('cross', null, -1, -1, h.len, h, h.pts);
        continue;
      }
      const [ei, a0, a1, riding] = part;
      const e = this.edges[ei], rev = a1 < a0;
      const total = lineLength(e.pts) || 1;
      const k = total / (e.len || total); // edge len vs geometric length
      let seg = sliceLine(e.pts, Math.min(a0, a1) * k, Math.max(a0, a1) * k);
      if (rev) seg = reversePts(seg);
      if (seg.length < 4) continue;
      const len = Math.abs(a1 - a0);
      const za = this._z(e, a0), zb = this._z(e, a1);
      if (zb < za) vertDown += za - zb; else vertUp += zb - za;
      at = Math.max(0, pts.length - 2);
      add(seg);
      dist += len;
      let m = this.leg(e, rev, len, opts, Math.min(a0, a1)) || { t: len / LINK_SPEED, up: 0, band: -1 };
      if (riding) m = { ...m, t: m.t - this.waitOf(e.r, opts) };   // already on it: no queue
      time += m.t; climb += m.up;
      const lvl = e.k === 'p' ? this.level(e.r) : e.k === 'x' || e.k === 'w' ? m.lvl ?? 0 : -1;
      hard.forEach((_, i) => { hard[i] += m.hard ? m.hard[i] : lvl > max + i ? len : 0; });
      const last = steps[steps.length - 1];
      const told = lvl > max || m.far ? [Math.min(3, lvl), len, m, seg, lvl] : [-1, len, m, seg];   // on foot: with its level where that matters
      if (e.k === 'v') push('cross', null, -1, -1, len, m, seg);
      else if (e.k === 'p' && rev) push('up', this.resort.trails[e.r].name || 'the trail', e.r, this.resort.trails[e.r].d, len, m, seg);
      else if (m.foot) { walk.push(seg.slice()); push('walk', null, -1, ...told); }
      else if (e.k === 'x' && m.up > 1) push('up', null, -1, ...told);
      else if (e.k === 'x' && (e.len > JOIN_TOLD || lvl > max)) push('join', null, -1, Math.min(3, lvl), len, m, seg, lvl);
      else if (e.k === 'x' && last) { last.dist += len; last.time += m.t; last.end = [seg[seg.length - 2], seg[seg.length - 1]]; }
      else if (e.k === 'x') push('link', null, -1, -1, len, m, seg);
      else if (e.k === 'p') push('ski', this.resort.trails[e.r].name || 'Connector trail', e.r, this.resort.trails[e.r].d, len, m, seg);
      else if (e.k === 'l') {
        push('lift', this.resort.lifts[e.r].name, e.r, -1, len, m, seg);
        const st = steps[steps.length - 1], w = opts.waits?.[e.r];
        // the usual queue here at this hour (seconds), when known and not already riding; and whether the group must split
        if (Number.isFinite(w) && !riding) st.wait = w;
        if (st.wait != null && opts.live?.[e.r]) st.live = opts.live[e.r];   // reported by this many skiers in the last half hour
        if (opts.group > 1 && this.resort.lifts[e.r].seats > 0) { st.seats = this.resort.lifts[e.r].seats; st.split = this.splits(e.r, opts); }
      }
      else { walk.push(seg.slice()); push('walk', null, -1, ...told); }
      if (m.far) steps[steps.length - 1].far = true;   // told as not confirmed
      steps[steps.length - 1].across += m.across ?? 0;
      // a join above the limit is told as that with its whole length
      if (e.k === 'w' || (e.k === 'x' && m.up > 1 && lvl <= max)) steps[steps.length - 1].steepUp += this._steep(e, rev ? 'fall' : 'rise', Math.min(a0, a1), len, max)[1];
    }
    // Fold tiny leftover fragments into their neighbours so the list reads cleanly.
    const tidy = steps.filter((s) => ((s.kind === 'ski' || s.kind === 'lift' || s.kind === 'offwalk') && s.dist >= 3) || s.dist >= 15 || s.climb >= 2 || s.lvl > max || steps.length === 1);
    const list = tidy.length ? tidy : steps;
    list.forEach((s, i) => {
      s.over = s.lvl > max;
      // a cut-across is described by the trail (or lift) it brings you to
      if (s.kind === 'cross') s.to = list.slice(i + 1).find((n) => n.name)?.name || null;
      // a walk off the trails at the start leads to the first trail or lift; at the end it leads to the destination
      if (s.kind === 'offwalk') s.to = i === list.length - 1 ? null : list.slice(i + 1).find((n) => n.name)?.name || null;
      s.turn = i ? turnAt(pts, s.i0) : 0;   // degrees, + = right, - = left
    });
    const over = list.filter((s) => s.over), steepUp = list.reduce((sum, s) => sum + s.steepUp, 0);   // metres climbed on foot steeper than a blue run
    const across = list.reduce((sum, s) => sum + s.across, 0);   // metres on foot across ground steeper than the skier's level
    const last = parts.filter(Array.isArray).at(-1), noWayOut = !!last && this._noWayOut(last[0], last[2], opts);
    return { ok: true, time, dist, pts, walk, steps: list, vertDown, vertUp, climb, steepUp, across, over, hard, noWayOut, overNow: !!list[0]?.over && !!list[0].name };   // a join ahead is not where the skier stands
  }

  _z(e, along) {
    const za = this.nodes[e.a][2], zb = this.nodes[e.b][2];
    return za + (zb - za) * (e.len ? along / e.len : 0);
  }
}

/** The levels of the steepest ground down (fall) and up (rise) over about 24 m, so that one bump does not count as a slope.
 *  z: heights at even distances over len metres. */
function steepest(z, len) {
  const n = z.length - 1, span = Math.min(3, n);
  let fall = 0, rise = 0;
  for (let i = span; i <= n; i++) {
    const g = (z[i - span] - z[i]) / ((span * len) / n);
    fall = Math.max(fall, g); rise = Math.max(rise, -g);
  }
  const deg = (g) => (Math.atan(g) * 180) / Math.PI, level = (g) => JOIN_STEEP.filter((max) => deg(g) > max).length;
  return { fall: level(fall), rise: level(rise), fallDeg: deg(fall), riseDeg: deg(rise) };
}

/** Does route b have clearly fewer metres above the limit than a, or above a harder level, and at no level more? */
function saves(a, b) { return a.hard.every((m, i) => b.hard[i] <= m + 1) && a.hard.some((m, i) => m - b.hard[i] >= JOIN_SAVES); }

/** Change of heading (degrees, + = right) where a route line passes index i: ~30 m in, ~40 m out. */
function turnAt(pts, i) {
  const walk = (dir, want) => {
    let j = i, acc = 0;
    while (j + 2 * dir >= 0 && j + 2 * dir < pts.length - 1 && acc < want) { acc += Math.hypot(pts[j + 2 * dir] - pts[j], pts[j + 2 * dir + 1] - pts[j + 1]); j += 2 * dir; }
    return j;
  };
  const a = walk(-1, 30), b = walk(1, 40);
  if (a === i || b === i) return 0;
  const hin = Math.atan2(pts[i] - pts[a], pts[i + 1] - pts[a + 1]), hout = Math.atan2(pts[b] - pts[i], pts[b + 1] - pts[i + 1]);
  let d = ((hout - hin) * 180) / Math.PI;
  while (d > 180) d -= 360;
  while (d <= -180) d += 360;
  return Math.round(d);
}

function reversePts(p) {
  const out = new Array(p.length);
  for (let i = 0; i < p.length; i += 2) { out[p.length - 2 - i] = p[i]; out[p.length - 1 - i] = p[i + 1]; }
  return out;
}

/**
 * Pick a shared meeting point: the POI (lodge / lift base / summit) that minimises the
 * later arrival of the two parties. Either origin may be null (unknown / off the network).
 */
export function suggestMeetingPoint(router, me, friend, opts, friendOpts = { maxDiff: 0, closed: opts.closed }) {
  const cands = router.resort.pois.filter((p) => ['lodge', 'lift', 'food'].includes(p.kind));
  let best = null;
  for (const p of cands) {
    const a = me ? router.route(me, { node: p.n }, opts) : { ok: true, time: 0 };
    if (!a.ok) continue;
    // The friend's limits are unknown, so assume green trails only for them.
    const b = friend ? router.route(friend, { node: p.n }, friendOpts) : { ok: true, time: 0 };
    const worst = Math.max(a.time, b.ok ? b.time : a.time + 3600);
    const score = worst + (p.kind === 'lodge' ? 0 : 120) + (b.ok ? 0 : 1800) + (a.noWayOut || b.noWayOut ? 7200 : 0);   // nobody is sent to meet where no way out is known
    if (!best || score < best.score) best = { poi: p, score, myTime: a.time, friendTime: b.ok ? b.time : null };
  }
  return best;
}
