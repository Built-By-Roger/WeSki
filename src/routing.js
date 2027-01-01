// Directions over the verified network: trails (downhill, or a short way back up), lifts,
// walking connections and short cut-acrosses between neighbouring trails. Honors the skier's maximum difficulty and confirmed closures.
import { nearestOnLine, lineLength, sliceLine, pointAlong } from './geo.js';
import { halfWidth } from './ontrail.js';

export const DIFF_NAMES = ['Green', 'Blue', 'Black', 'Double black'];
const SKI_SPEED = [6, 8, 7, 5];     // m/s by difficulty (harder terrain is skied slower)
const WALK_SPEED = 1.2;
const LINK_SPEED = 2.5;             // short skate/slide between adjacent trails or off a lift
export const LIFT_WAIT = 150;       // seconds of queueing + loading, where no usual wait is known for the lift
export const LIFT_LOAD = 30;        // loading, added to a known usual wait (which is the queue alone)
const SPLIT_COST = 300;             // search cost of a lift whose chair or cabin is too small for the group (opts.group)
const RIDE_DOWN_SAVE = 300;        // a skier with a way down at their level skis it unless riding a lift down saves this many seconds (#803)
const OVER_PENALTY = 30;            // trails above the skier's limit cost 30x: used only to get off them, or when nothing else works
export const SNAP_MAX = 250;        // further than this from every trail/lift/walkway = off the network
export const WALK_MAX = 1000;       // directions walk off the trails this far, to a building, a pin or a friend
const OFF_SLACK = 20;               // closer than this to a trail is GPS error, not a walk
const WALK_CLIMB = 6;               // seconds per metre climbed on foot
// The straight walk between a place off the runs and the runs crosses ground nobody has checked. It counts as steep when
// STEEP_MIN metres or more of it lie on ground of STEEP_DEG or more (about where avalanche ground begins).
const STEEP_DEG = 30, STEEP_MIN = 20;
const BESIDE = [0, 12, -12, 24, -24];   // metres to the sides of a walk where the ground is looked at (each over 24 m)
const STEEP_EXTRA = 300;            // a gentler walk may be this many metres longer than the shortest one
const STEEP_TIME = 600;             // and the whole way there this many seconds longer
const STEEP_SLACK = 8;
const WALK_COST = 2;                // a walk in ski boots counts double, so the route keeps to the trails where it can

// Lifts a skier cannot use as the map draws them (#662). A tubing, sledding or summer toboggan lift is never ridden:
// the same names tools/pipeline.py marks isolated ("rule: tubing or sledding lift"), on carpets and surface lifts only,
// so a real chairlift that happens to carry such a word is untouched. A drag lift or carpet that climbs more than 10% of
// its length is never ridden down, even when OpenStreetMap tags it two-way; flat connecting tows stay two-way.
// "Tube" alone is not enough: Snowbird's Thunder Tube is a carpet skiers ride through a tunnel. A lift whose name also
// says it is for skiing, for beginners or a connection ("Ski und Rodelteppich", Jasná's "Connecting and Sledding Lift")
// is shared, and stays.
export const NOT_FOR_SKIERS = /tubing|snow ?tube|\btubes?\s+(tow|town|time|express|lifts?|carpet|park|hill|conveyor|run|ride)\b|sled|snow ?coaster|luge|(\b|sommer)rodel|toboggan|slittin|t[ée]l[ée]bob|тюбинг/i;
export const ALSO_SKIERS = /ski|connect|beginner|verbindung|anfänger|übungs|lava tube/i;
const SURFACE_KINDS = new Set(['carpet', 'surface']);
const DRAG_DOWN_GRADE = 0.1;
const LEVEL_RISE = 25, LEVEL_GRADE = 0.05;   // a two-way chairlift below both is a link (Park City's Flatiron), not a ride down
// a way inside the limit takes the "way on" warning away only when it asks for no more than this (metres)
const EASY_CLIMB = 10, EASY_WALK = 100;
export const WAY_ON_MIN = 10;       // metres above the limit on the way on: less is where two lines meet, not a run to ski
export const overMetres = (r) => r?.over?.reduce((n, s) => n + s.dist, 0) || 0;
export function notForSkiers(L) {
  return !!L && SURFACE_KINDS.has(L.kind) && NOT_FOR_SKIERS.test(L.name || '') && !ALSO_SKIERS.test(L.name || '');
}

// ---- ski joins (#657): the straight lines the map build adds where a run stops short of the next run or lift ----
// Measured on the terrain along their whole line, never treated as a listed run: one that climbs is walked (or not used),
// and one no steeper than a run it links counts as that run's level. One steeper than every run it links is rated by
// its own steepness: left out above the skier's level when it is long, and when short (where a lift ends beside its
// run) used only as a last resort with the usual "above your limit" warning.
const TOUCH = 1;                    // metres: a run that is only touched, where a way ends beside it, is not skied
const JOIN_STEP = 5;                // metres between height samples along a join
const JOIN_WINDOW = 30;             // steepness of a join: its steepest 30 m, as tools/steepness.py measures a run's
const STEEP_WALK = 30;              // degrees, over JOIN_WINDOW: a walk as steep as this is told to everyone
const STEEP_WALK_MIN = 20;          // metres: a shorter walk is not judged
export const JOIN_WALK_UP = 5;      // a join climbing more than this (metres, the way it is travelled) is walked
export const JOIN_MAX_UP = 40;      // ... and one climbing more than this is not used at all
export const JOIN_LONG = 100;       // longer than this, above the skier's level and steeper than its runs: left out
export const JOIN_MENTION = 50;     // a join this long, or above the limit, is its own step ("link off the marked runs")
export const JOIN_DEG = [25, 35, 45];   // steepest 30 m (degrees) a join may have at the first, second or third level
export const JOIN_TELL_DEG = [18, 25, 35];   // ... and the lower limits for the warning alone: they change no way

/** The level a join counts as, from its steepest 30 m: 0 green to 3 double black. */
export function joinLevel(pitch, limits = JOIN_DEG) {
  const i = limits.findIndex((d) => pitch <= d);
  return i < 0 ? 3 : i;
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
const NEAR_START = 45;       // other trails this close to where you stand can be started on directly
const GET_OFF_SLACK = 30;       // riding a lift: up to this far past the point to get off, it is still offered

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
    const k = this.k, v = this.v, top = v[0], key = k.pop(), val = v.pop(), n = k.length;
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
      if (e.k === 'l' && notForSkiers(resort.lifts[e.r])) continue;
      if (e.k === 'l' && e.bi && SURFACE_KINDS.has(resort.lifts[e.r]?.kind)) {
        const rise = Math.abs(this.nodes[e.b][2] - this.nodes[e.a][2]);
        if (rise > DRAG_DOWN_GRADE * (e.len || lineLength(e.pts || []) || 1)) { this._addPieces({ ...e, bi: false }); continue; }
      }
      this._addPieces(e.k === 'x' && geo ? { ...e, jp: this._joinProfile(e) } : e);
    }
    if (geo) {
      // A join no steeper than a run it links, or filling a gap in one run, counts as that run's level (the easiest such
      // run); one steeper than every run it links is rated by its own steepness (JOIN_DEG) and marked `harder`.
      const runs = new Map(), mark = (n, r) => (runs.get(n) || runs.set(n, new Set()).get(n)).add(r);
      for (const e of this.edges) if (e.k === 'p') { mark(e.a, e.r); mark(e.b, e.r); }
      for (const e of this.edges) {
        if (e.k !== 'x' || !e.jp) continue;
        const ra = [...(runs.get(e.a) || [])], rb = [...(runs.get(e.b) || [])];
        // a join filling a gap in one run's line (the same run at both ends) is that run, however steep the gap reads
        const same = (r, q) => r === q || (!!this.resort.trails[r]?.name && this.resort.trails[r].name === this.resort.trails[q]?.name);
        const gap = ra.filter((r) => rb.some((q) => same(r, q)));
        const like = [...new Set([...ra, ...rb])].filter((r) => gap.includes(r) || this._runPitch(r) >= e.jp.pitch).map((r) => this.level(r));
        e.jp.lvl = Math.min(joinLevel(e.jp.pitch), ...like);
        e.jp.tell = Math.min(joinLevel(e.jp.pitch, JOIN_TELL_DEG), ...like);
        e.jp.harder = !like.length;
      }
      this._addCrossings();
    }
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

  /** A ski join measured on the terrain: metres climbed going a→b (up) and b→a (down), and its steepest 30 m in degrees,
   *  falling a→b (fall), falling b→a (rise) and the greater of the two (pitch). */
  _joinProfile(e) {
    const total = lineLength(e.pts || []);
    if (!(total > 0)) return null;
    const n = Math.max(1, Math.ceil(total / JOIN_STEP)), s = [], z = [];
    for (let i = 0; i <= n; i++) { const p = pointAlong(e.pts, (total * i) / n); s.push((total * i) / n); z.push(this.geo.elev(p[0], p[1])); }
    let up = 0, down = 0, fall = 0, rise = 0;
    for (let i = 0; i < n; i++) { const dz = z[i + 1] - z[i]; if (dz > 0) up += dz; else down -= dz; }
    const w = Math.min(JOIN_WINDOW, total);
    for (let i = 0, j = 0; i <= n; i++) {
      while (j <= n && s[j] - s[i] < w - 1e-6) j++;
      if (j > n) break;
      const g = (z[i] - z[j]) / (s[j] - s[i]);
      fall = Math.max(fall, g); rise = Math.max(rise, -g);
    }
    const deg = (g) => (Math.atan(g) * 180) / Math.PI;
    return { up, down, fall: deg(fall), rise: deg(rise), pitch: deg(Math.max(fall, rise)), len: total };
  }

  /** The level a join counts as the way it is travelled. One that is walked counts for how it falls: what is climbed on
   *  foot is no ground above the limit. The whole join counts, also for someone who is part of the way along it.
   *  tell: the level it is told as (JOIN_TELL_DEG), not the one that decides whether and at what cost it is used. */
  joinLevelOf(e, rev, tell = false) {
    const j = e.jp, limits = tell ? JOIN_TELL_DEG : JOIN_DEG, lvl = (tell ? j.tell : j.lvl) ?? joinLevel(j.pitch, limits);
    return (rev ? j.down : j.up) > JOIN_WALK_UP ? Math.min(lvl, joinLevel(rev ? j.rise : j.fall, limits)) : lvl;
  }

  /** Is a walk steep, up or down, over its steepest 30 m? 'link' when that lies on a straight link the build made up, 'path'
   *  when only on mapped paths (real ways, and the heights beside a building or a road cut can deceive), or undefined. */
  _steepOn(pts, bits, max) {
    const line = [], ends = [];   // ends: metres at which each piece ends
    for (const b of bits) { line.push(...pts.slice(b.i0 + (line.length ? 2 : 0), b.i1)); ends.push(lineLength(line)); }
    const total = ends[ends.length - 1];
    if (!this.geo || total < STEEP_WALK_MIN) return undefined;
    const n = Math.ceil(total / JOIN_STEP), step = total / n, w = Math.min(n, Math.ceil(JOIN_WINDOW / step - 1e-6));
    const limit = Math.tan(((max < 1 ? JOIN_DEG[0] : STEEP_WALK) * Math.PI) / 180), z = [];
    for (let i = 0; i <= n; i++) z.push(this.geo.elev(...pointAlong(line, i * step)));
    let on;
    for (let i = 0; i + w <= n; i++) {
      if (Math.abs(z[i + w] - z[i]) / (w * step) < limit) continue;
      const mid = (i + w / 2) * step;
      if (bits[ends.findIndex((x) => x >= mid - 1e-6)].made) return 'link';
      on = 'path';
    }
    return on;
  }

  /** What a walk says beyond its length: beside, the metres of it with ground of STEEP_DEG or more under it or close to its
   *  sides (sure: STEEP_MIN or more of them on a straight link, where no building or road cut deceives), and for a marked hike (graph edge: hike) rise and drop, the metres it climbs and descends along its line. */
  _walkFacts(pts, bits, hike) {
    if (!this.geo) return {};
    const g = this.geo, lim = Math.tan((STEEP_DEG * Math.PI) / 180) * 24, line = [], ends = [];   // ends: as in _steepOn()
    for (const b of bits) { line.push(...pts.slice(b.i0 + (line.length ? 2 : 0), b.i1)); ends.push(lineLength(line)); }
    const total = lineLength(line), n = Math.max(1, Math.ceil(total / JOIN_STEP));
    let beside = 0, made = 0;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = pointAlong(line, (i * total) / n), [bx, by] = pointAlong(line, ((i + 1) * total) / n), d = Math.hypot(bx - ax, by - ay) || 1;
      if (!BESIDE.some((o) => {
        const x = (ax + bx) / 2 - ((by - ay) / d) * o, y = (ay + by) / 2 + ((bx - ax) / d) * o;
        return Math.hypot(g.elev(x + 12, y) - g.elev(x - 12, y), g.elev(x, y + 12) - g.elev(x, y - 12)) >= lim;
      })) continue;
      beside += total / n;
      const mid = ((i + 0.5) * total) / n;
      if (bits[ends.findIndex((x) => x >= mid - 1e-6)].made) made += total / n;
    }
    const p = hike && this._joinProfile({ pts: line });
    return { ...(hike ? { rise: p?.up ?? 0, drop: p?.down ?? 0 } : {}), ...(beside >= STEEP_MIN ? { beside, ...(made >= STEEP_MIN ? { sure: true } : {}) } : {}) };
  }

  /** A run's steepest 30 m in degrees, measured like a join's (memoised). */
  _runPitch(r) {
    this._pitch ??= new Map();
    if (!this._pitch.has(r)) {
      const t = this.resort.trails[r];
      this._pitch.set(r, t?.pts?.length >= 4 ? this._joinProfile({ pts: t.pts }).pitch : 0);
    }
    return this._pitch.get(r);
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
        if (linked.has(id)) continue;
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
    if (opts.within && this.over(e, opts)) return 'above the limit';   // only wayOn() asks for this
    if (opts.noHike && e.hike) return 'a hike';   // and for this: the way on without hiking back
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

  /** Does going back along this lift take you down the mountain? Not on a nearly level one: that is a link between two places. */
  descends(e) {
    const rise = Math.abs(this.nodes[e.b][2] - this.nodes[e.a][2]);
    return rise >= LEVEL_RISE || rise > LEVEL_GRADE * e.len;
  }

  /** Does going back along this lift mean riding a chairlift down? Not on a nearly level one: that is a link between two places. */
  chairDown(e) {
    const rise = Math.abs(this.nodes[e.b][2] - this.nodes[e.a][2]);
    return this.resort.lifts[e.r].kind === 'chair' && (rise >= LEVEL_RISE || rise > LEVEL_GRADE * e.len);
  }

  /** Is this lift edge, taken this way, a ride down a chairlift? Also a ride down to the middle station (e.off, drawn from the top). */
  ridesDown(e, rev) {
    return this.chairDown(e) && (rev || (!!e.off && this.nodes[e.b][2] < this.nodes[e.a][2]));
  }

  /** Is this edge a trail harder than the skier's chosen maximum? */
  over(e, opts) {
    return e.k === 'p' && this.level(e.r) > (opts.maxDiff ?? 3);
  }

  /**
   * One move along `len` metres of an edge, forwards or (rev) backwards:
   * {t: seconds, c: search cost, up: metres climbed under your own power, band} or null when not possible.
   * Trails above the limit are never forbidden (someone standing on a black still needs a way
   * down) but are heavily penalised, so a route leaves them as soon as possible.
   * here: the skier, or the place they go to, is on this edge. A join is then never left out, only warned about.
   */
  leg(e, rev, len, opts, here = false) {
    const T = TOLERANCE[opts.tol] || TOLERANCE.normal;
    if (e.k === 'l') {
      if (rev && !e.bi) return null;
      if (rev && opts.onSnow && this.descends(e)) return null;   // the search for a way down on snow (#803)
      // e.f: an edge that starts or ends partway along a lift (config lift_boarding, lift_unloading) rides only that
      // share of the lift
      const L = this.resort.lifts[e.r], t = this.waitOf(e.r, opts) + L.dur * (e.f ?? 1) * (len / e.len);
      // a group asked to ride together: a lift that cannot seat everyone is still allowed, but one that can is preferred
      return { t, c: t + (this.splits(e.r, opts) ? SPLIT_COST : 0), up: 0, band: -1 };
    }
    const za = this.nodes[e.a][2], zb = this.nodes[e.b][2];
    if (e.k === 'w') {
      const up = Math.max(0, ((rev ? za - zb : zb - za) * len) / (e.len || 1)), t = len / WALK_SPEED + up * WALK_CLIMB;
      return { t, c: t, up, band: -1 };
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
      if (rev && !e.bi) return effort(len, ((za - zb) * len) / (e.len || 1), T);   // climbing back up a join
      const j = e.jp, t = len / LINK_SPEED;
      if (!j) return { t, c: t, up: 0, band: -1 };
      const over = this.joinLevelOf(e, rev, opts.within) - (opts.maxDiff ?? 3), pen = over > 0 ? OVER_PENALTY * 4 ** (over - 1) : 1;
      // a long join steeper than every run it links is left out; any other counts like a run above the limit, which
      // wayOn() leaves out when it asks for a way inside the limit
      if (over > 0 && !here && (opts.within || (j.len > JOIN_LONG && j.harder !== false))) return null;
      const share = len / (e.len || len || 1), up = (rev ? j.down : j.up) * share;
      if (up > JOIN_WALK_UP) {
        if (up > JOIN_MAX_UP && !here) return null;
        const tw = len / WALK_SPEED + up * WALK_CLIMB;
        return { t: tw, c: tw * WALK_COST * pen, up, band: -1, walk: true };
      }
      return { t, c: t * pen, up: 0, band: -1 };
    }
    // a trail
    const d = this.resort.trails[e.r].d, levels = this.level(e.r) - (opts.maxDiff ?? 3);
    // Each extra level above the limit costs far more, so a blue is taken before a black.
    const pen = levels > 0 ? OVER_PENALTY * 4 ** (levels - 1) : 1;
    if (!rev) { const t = len / SKI_SPEED[d]; return { t, c: t * pen, up: 0, band: -1 }; }
    const m = effort(len, ((za - zb) * len) / (e.len || 1), T);
    if (!m || !isFinite(T.rate[d])) return null;
    return { ...m, c: m.c * T.rate[d] * pen };
  }

  /** Nearest point on the network (lifts excluded: you can't board mid-span). */
  snap(x, y) {
    return this._snaps(x, y, 0)[0] || null;
  }

  /** West, east, south and north end of every edge, four numbers each. */
  _boxes() {
    if (this.boxes) return this.boxes;
    const box = (this.boxes = new Float64Array(4 * this.edges.length));
    this.edges.forEach(({ pts }, i) => {
      let w = Infinity, e = -Infinity, s = Infinity, n = -Infinity;
      for (let k = 0; k + 1 < (pts?.length ?? 0); k += 2) { w = Math.min(w, pts[k]); e = Math.max(e, pts[k]); s = Math.min(s, pts[k + 1]); n = Math.max(n, pts[k + 1]); }
      box.set([w, e, s, n], 4 * i);
    });
    return box;
  }

  /** The nearest edge, plus other trails within `near` metres (best point on each trail), nearest first. */
  _snaps(x, y, near, max = SNAP_MAX) {
    const all = [], box = this._boxes();
    let far = max;   // nothing further away than this can still count: neither the nearest, nor within reach of it
    for (let i = 0; i < this.edges.length; i++) {
      const e = this.edges[i];
      if (e.k === 'l' || e.k === 'v') continue;
      if (Math.hypot(Math.max(box[4 * i] - x, 0, x - box[4 * i + 1]), Math.max(box[4 * i + 2] - y, 0, y - box[4 * i + 3])) > far + 1e-3) continue;
      const n = nearestOnLine(e.pts, x, y);
      if (n.d > max) continue;
      far = Math.min(far, Math.max(n.d, near + 40));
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
   *   overNow: the route starts on such a trail (the skier is standing on it)
   * reason: 'from_off_network' | 'to_off_network' | 'no_route' | 'no_route_closures'
   */
  route(from, to, opts = {}) {
    const res = this._gentler(from, to, opts, this._onSnow(from, to, opts, this._withinClimb(from, to, opts)));
    if (res.reason !== 'no_route') return res;
    // Would it work if nothing were closed? Then say the closures are the reason.
    const free = this._withinClimb(from, to, { ...opts, closed: new Set() });
    return free.ok ? { ok: false, reason: 'no_route_closures' } : res;
  }

  /**
   * A route that rides a lift down (a gondola or cable car that also carries people down, #801) is swapped for a way on
   * snow when that way is at most RIDE_DOWN_SAVE seconds slower and has no more ground above the skier's limit, nor of a
   * harder kind (#803). So a skier who can ski down at their level skis, and a beginner with no way down keeps the ride.
   * Not for someone already riding the lift down.
   */
  _onSnow(from, to, opts, res) {
    if (!res.ok || opts.onSnow || (from.lift != null && from.down) || !res.steps.some((s) => s.kind === 'lift' && s.down)) return res;
    const snow = this._withinClimb(from, to, { ...opts, onSnow: true });
    if (!snow.ok || snow.time - res.time > RIDE_DOWN_SAVE) return res;
    const above = (r) => r.over.reduce((m, s) => m + s.dist, 0), worst = (r) => Math.max(-1, ...r.over.map((s) => s.lvl ?? -1));
    return above(snow) <= above(res) + 1 && worst(snow) <= worst(res) && snow.climb <= res.climb + 1 ? snow : res;
  }

  /**
   * When the straight walk at the start or the end crosses steep ground: the same directions with a gentle place to join or
   * leave the runs, if there is one that is worth it (_worthIt). Otherwise the route as it is.
   */
  _gentler(from, to, opts, res) {
    const w = res.steepWalk;
    if (!w) return res;
    let best = res;
    // Both ends off the runs and closer to each other than by way of the runs (half way over to a pin): straight there.
    // STEEP_SLACK: the same ground sampled at other points gives a few metres more or less.
    const first = res.steps[0], last = res.steps[res.steps.length - 1];
    if (first !== last && first.kind === 'offwalk' && last.kind === 'offwalk' && Math.hypot(to.x - from.x, to.y - from.y) <= first.dist + last.dist) {
      const r = this._describe([{ hop: this._walkOff(to, from, false) }], opts);
      if (this._worthIt(r, res, opts)) { if (!r.steepWalk) return r; best = r; }
      else if (this._noWorse(r, res, opts) && (r.steepWalk?.steep || 0) <= w.steep + STEEP_SLACK && r.time <= res.time) best = r;
    }
    // Places within the limit first; those above it only help when the route is above it anyway.
    for (const above of res.over.length ? [false, true] : [false]) {
      const easier = (p) => { const snaps = this._gentleSnaps(p, opts, above); return snaps.length ? { ...p, snaps } : null; };
      const f = w.start ? easier(from) : null, g = w.end ? easier(to) : null;
      for (const [a, b] of f && g ? [[f, g], [null, g], [f, null]] : f || g ? [[f, g]] : []) {
        const r = this._withinClimb(a || from, b || to, opts);
        if (this._worthIt(r, best, opts)) return r;
      }
    }
    return best;
  }

  /**
   * Is a route with a gentler walk worth taking instead of `res`? Only for clearly fewer steep metres, never for more than
   * STEEP_TIME extra or for anything _noWorse rules out.
   */
  _worthIt(r, res, opts) {
    if (!r.ok || (r.steepWalk?.steep || 0) > res.steepWalk.steep - STEEP_SLACK) return false;
    return r.time <= res.time + STEEP_TIME && this._noWorse(r, res, opts);
  }

  /**
   * Never a harder run, more metres above the limit at any level, a ride down a lift more, a climb (walks off the runs
   * included) that the uphill setting does not allow, or a walk across a closed or harder run that `res` does not walk across.
   */
  _noWorse(r, res, opts) {
    if (r.over.length && !res.over.length) return false;
    const above = (x, lvl) => x.over.reduce((n, s) => n + (s.lvl >= lvl ? s.dist : 0), 0);
    if (r.over.some((s) => above(r, s.lvl) > above(res, s.lvl) + 1)) return false;
    const cap = (TOLERANCE[opts.tol] || TOLERANCE.normal).cap;
    if (r.climb > Math.max(cap, res.climb) || climbed(r) > climbed(res) + cap) return false;
    if (r.steps.filter((s) => s.down).length > res.steps.filter((s) => s.down).length) return false;
    const crossed = this._crossed(res, opts);
    return [...this._crossed(r, opts)].every((t) => crossed.has(t));
  }

  /** The closed runs and the runs above the limit whose line the walks off the runs of a route cross (not the run such a walk starts from). */
  _crossed(r, opts) {
    const out = new Set(), hard = this.edges.filter((e) => e.k === 'p' && (this.over(e, opts) || opts.closed?.has('t' + e.r)));
    for (const { kind, start: [ax, ay], end: [bx, by] } of r.steps) {
      const len = Math.hypot(bx - ax, by - ay);
      if (kind !== 'offwalk' || len < 5) continue;
      const ux = (bx - ax) / len, uy = (by - ay) / len;
      for (const e of hard) for (let i = 0; i + 3 < e.pts.length; i += 2) {
        const px = e.pts[i] - ax, py = e.pts[i + 1] - ay, qx = e.pts[i + 2] - ax, qy = e.pts[i + 3] - ay;
        const p = ux * py - uy * px, q = ux * qy - uy * qx;   // how far each end of the piece is beside the walk
        if (p * q > 0 || p === q) continue;
        const at = ux * px + uy * py + ((ux * (qx - px) + uy * (qy - py)) * p) / (p - q);
        if (at > 2 && at < len - 2) { out.add(e.r); break; }
      }
    }
    return out;
  }

  /** Metres of a straight line on ground of STEEP_DEG or more (the slope over 24 m, every 4 m), 0 when under STEEP_MIN. */
  _steep(x0, y0, x1, y1) {
    if (!this.geo) return 0;
    const g = this.geo, len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(len / 4)), lim = Math.tan((STEEP_DEG * Math.PI) / 180) * 24;
    let m = 0;
    for (let i = 0; i < n; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / n, y = y0 + ((y1 - y0) * (i + 0.5)) / n;
      if (Math.hypot(g.elev(x + 12, y) - g.elev(x - 12, y), g.elev(x, y + 12) - g.elev(x, y - 12)) >= lim) m += len / n;
    }
    return m >= STEEP_MIN ? m : 0;
  }

  /**
   * Places from which the straight walk to a place is not steep, nearest first: on the walkways and on the open runs within
   * the skier's limit, or (above) on open runs above it.
   */
  _gentleSnaps(place, opts, above) {
    const all = [], box = this._boxes(), { x, y } = place;
    let near = Infinity, far = WALK_MAX;   // nothing further away than this can be chosen: its box is enough to tell
    this.edges.forEach((e, i) => {
      if (e.k !== 'p' && e.k !== 'w') return;
      if (Math.hypot(Math.max(box[4 * i] - x, 0, x - box[4 * i + 1]), Math.max(box[4 * i + 2] - y, 0, y - box[4 * i + 3])) > far + 1e-3) return;
      const n = nearestOnLine(e.pts, x, y);
      near = Math.min(near, n.d); far = Math.min(far, near + STEEP_EXTRA);
      if (n.d > WALK_MAX || this.blocked(e, opts) || (e.k === 'p' && this.level(e.r) > (opts.maxDiff ?? 3)) !== above) return;
      all.push({ e: i, d: n.d, along: (n.along * e.len) / (lineLength(e.pts) || 1), x: n.x, y: n.y, walk: true });
    });
    all.sort((a, b) => a.d - b.d);
    const out = [];
    for (const s of all) {
      if (s.d > near + STEEP_EXTRA || out.length >= 40) break;
      if (!this._steep(place.x, place.y, s.x, s.y)) out.push(s);
    }
    return out;
  }

  /**
   * The easiest way on from a place (a destination) to a lift the skier can ride, with the same limit, closures and
   * uphill setting as a route (#665). Returns the route there ({ok, over, steps, ...} as route() gives), or null when
   * the place is off the network or no lift can be reached. over is empty when the way on stays within the limit.
   * Riding a chairlift down may not be allowed, so it is not an easy way on: when it is the only one within the limit,
   * ride names that chairlift, and other is the way above the limit, if there is one, for when the staff refuse.
   */
  wayOn(place, opts = {}) {
    const w = this._wayOnSnow(place, opts), far = overMetres(w) >= WAY_ON_MIN;
    if (w && !w.chairTop && !far) return w;
    const down = this._withinClimb(place, { anyLift: true }, { ...opts, within: true, rideDown: true });
    const ride = down.ok && overMetres(down) < WAY_ON_MIN && down.climb <= (TOLERANCE[opts.tol] || TOLERANCE.normal).cap && down.steps.find((s) => s.ask)?.name;
    return ride ? { ...down, ride, ...(far && { other: w }) } : w;
  }

  /** wayOn() without riding a chairlift down. chairTop: it only leads to the top of a chairlift. */
  _wayOnSnow(place, opts) {
    const r = this._withinClimb(place, { anyLift: true }, opts);
    if (!r.ok) {
      // only the top of a chairlift is left: still no easy way on, but the runs to it must not go unsaid
      const top = this._withinClimb(place, { anyLift: true, chairTops: true }, opts);
      return top.ok ? { ...top, chairTop: true } : null;
    }
    if (!r.over.length) {
      // hiking back the way one came is no easy way on: the runs up there are what the hike is for, so their level is told
      const ski = r.steps.some((s) => s.hike) && this._withinClimb(place, { anyLift: true }, { ...opts, noHike: true });
      return ski && ski.ok && overMetres(ski) >= WAY_ON_MIN ? ski : r;
    }
    // the quickest way can take a short harder run where a long easy one goes round: ask once more for that one
    const easy = this._withinClimb(place, { anyLift: true }, { ...opts, within: true });
    const walk = easy.ok ? easy.steps.reduce((n, s) => n + (s.kind === 'walk' || s.kind === 'offwalk' ? s.dist : 0), 0) : 0;
    return easy.ok && !easy.over.length && easy.climb <= EASY_CLIMB && walk <= EASY_WALK ? easy : r;
  }

  /**
   * Why wayOn() found nothing: 'closed' (with nothing closed there is a way), 'settings' (there is one with a harder
   * limit, more uphill or unofficial runs, or with that and nothing closed), 'none' (the map has no way at all).
   * null when there is nothing to say: the place is off the network, or the map has no lifts.
   */
  whyNoWayOn(place, opts = {}) {
    if (!this.edges.some((e) => e.k === 'l')) return null;
    const open = { ...opts, closed: new Set() };
    if (this.wayOn(place, open)) return 'closed';
    if (this.wayOn(place, { ...open, maxDiff: 3, tol: 'high', unofficial: true })) return 'settings';
    return this._withinClimb(place, { anyLift: true }, open).reason === 'no_route' ? 'none' : null;
  }

  _withinClimb(from, to, opts) {
    // kept for the searches of this one question: the runs beside a place, what is closed, the bounds of _left()
    opts = { ...opts, known: { snaps: new Map(), shut: new Uint8Array(this.edges.length) } };
    const cap = (TOLERANCE[opts.tol] || TOLERANCE.normal).cap, quickest = this._route(from, to, opts, 'quick');
    if (!quickest.ok || quickest.climb <= cap) return quickest;
    const capped = this._route(from, to, opts, 'capped', cap);
    if (capped.ok) return capped;
    const least = this._route(from, to, opts, 'least');
    return least.ok ? this._route(from, to, opts, 'capped', least.climb + 1e-6) : quickest;
  }

  /** The straight hop between where someone actually stands and a nearby trail (free for the nearest one: that is GPS error). */
  _hop(place, s, first, toTrail, T) {
    if ((first || s.walk) && s.d > OFF_SLACK) return this._walkOff(place, s, toTrail);
    if (first || s.walk || !this.geo) return first ? { t: 0, c: 0, up: 0, band: -1, pts: null } : null;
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
    return { t, c: t * WALK_COST, up: 0, climbOnFoot: up, band: -1, len, walk: true, steep: this._steep(place.x, place.y, s.x, s.y),
      pts: toTrail ? [place.x, place.y, s.x, s.y] : [s.x, s.y, place.x, place.y] };
  }

  /** What whole pieces cost a skier who comes from elsewhere (not the piece they stand on: see leg()), forwards (2 * edge)
   *  and backwards (+ 1), filled in as searches need it and kept: a map does not change once it is loaded. NaN: not worked
   *  out yet, Infinity: no way. Lifts are not kept (waits, groups). */
  _costs(opts) {
    const key = `${opts.maxDiff ?? 3} ${opts.tol || 'normal'} ${opts.within ? 'within' : ''}`;
    this.costs ??= new Map();
    if (!this.costs.has(key)) {
      const make = () => new Float64Array(2 * this.edges.length).fill(NaN);
      this.costs.set(key, { c: make(), up: make() });
    }
    return this.costs.get(key);
  }

  /** Where a way to any lift may end: its bottom station, or either end of a two-way one. Not the top of a two-way chair
   *  (unless it is nearly level): few let skiers ride down, so it counts only when wayOn() finds nothing else. */
  _boarding(to, opts) {
    return this.edges.filter((e) => e.k === 'l' && !e.off && !this.blocked(e, opts))   // off: a part of the lift, whose own edge counts
      .flatMap((e) => (e.bi && (to.chairTops || !this.chairDown(e)) ? [e.a, e.b] : [e.a]));
  }

  /** The least still to come from every place to one of the last pieces (last: place -> [{c, up}]), searched from the
   *  destination back. what: 'c' (cost) or 'up' (climb). move(k) gives {c, up} of move k, or null. */
  _left(last, move, what) {
    const left = new Float64Array(this.nodes.length).fill(Infinity), heap = new Heap();
    const reach = (n, v) => { if (v < left[n]) { left[n] = v; heap.push(v, n); } };
    for (const [n, ends] of last) for (const e of ends) reach(n, e[what]);
    while (heap.size) {
      const v = heap.k[0], n = heap.pop();
      if (v > left[n]) continue;
      for (const o of this.out[n]) {   // o leads from here to o.to; the skier comes the other way over the same edge
        if (left[o.to] <= v) continue;
        const m = move(2 * o.e + (o.rev ? 0 : 1));
        if (m) reach(o.to, v + m[what]);
      }
    }
    return left;
  }

  _route(from, to, opts, mode, cap = Infinity) {
    const N = this.nodes.length, T = TOLERANCE[opts.tol] || TOLERANCE.normal, least = mode === 'least';
    const best = new Float64Array(N).fill(Infinity), bestOther = new Float64Array(N);
    const leastUp = new Float64Array(N).fill(Infinity), settled = new Map();   // settled: only where the last pieces start
    const upOf = (m) => (mode === 'quick' ? 0 : m.up);
    // whole pieces come up many times: their cost and climb are kept, and what is closed today (shut: 1 open, 2 closed)
    const kept = this._costs(opts), shut = opts.known.shut, go = { c: 0, up: 0 };
    const move = (k) => {   // k: 2 * edge, + 1 backwards. The answer is good until the next call
      const ei = k >> 1, e = this.edges[ei];
      if (!shut[ei]) shut[ei] = this.blocked(e, opts) ? 2 : 1;
      if (shut[ei] === 2) return null;
      // the way on ends at the first lift (rideDown: unless that is a chairlift ridden down)
      if (to.anyLift && e.k === 'l' && !(opts.rideDown && this.ridesDown(e, !!(k & 1)))) return null;
      go.c = kept.c[k]; go.up = kept.up[k];
      if (Number.isNaN(go.c)) {
        const m = this.leg(e, !!(k & 1), e.len, opts);
        go.c = m ? m.c : Infinity; go.up = m ? m.up : 0;
        if (e.k !== 'l') { kept.c[k] = go.c; kept.up[k] = go.up; }
      }
      return go.c < Infinity ? go : null;
    };
    // Riding a lift: the route starts where it lets you off (falls back to your position if the lift is unknown).
    const ride = from.lift != null ? this.edges.findIndex((e) => e.k === 'l' && e.r === from.lift) : -1;
    const beside = (p) => {
      const known = opts.known.snaps;
      if (p.snaps) return p.snaps;   // chosen by _gentler()
      if (!known.has(p)) known.set(p, this._snaps(p.x, p.y, NEAR_START, WALK_MAX));
      return known.get(p);
    };
    const sFrom = ride >= 0 || from.node != null ? null : beside(from);
    const sTo = !to.anyLift && (to.node == null || to.node < 0) ? beside(to) : null;
    if (sFrom && !sFrom.length) return { ok: false, reason: 'from_off_network' };
    if (sTo && !sTo.length) return { ok: false, reason: 'to_off_network' };

    // The last pieces to the destination, so that the search can stop when nothing still open can beat an arrival it has.
    const last = new Map(), arrive = (n, c, up) => { if (!last.has(n)) last.set(n, []); last.get(n).push({ c, up }); };
    for (const [i, s] of (sTo ?? []).entries()) {
      const e = this.edges[s.e], hop = !this.blocked(e, opts) && this._hop(to, s, i === 0, false, T);
      if (!hop) continue;
      const f = this.leg(e, false, s.along, opts, true), b = this.leg(e, true, e.len - s.along, opts, true);
      if (f) arrive(e.a, f.c + hop.c, upOf(f) + hop.up);
      if (b) arrive(e.b, b.c + hop.c, upOf(b) + hop.up);
    }
    const boarding = to.anyLift ? this._boarding(to, opts) : [];
    for (const n of boarding) arrive(n, 0, 0);
    if (!sTo && !to.anyLift) arrive(to.node, 0, 0);
    let found = Infinity;   // the best arrival so far
    // with a climb limit: the least climb and the least cost still to come from each place, so that hopeless ways are dropped
    const climbLeft = cap < Infinity ? (opts.known.climbLeft ??= this._left(last, move, 'up')) : null;
    const costLeft = cap < Infinity ? (opts.known.costLeft ??= this._left(last, move, 'c')) : null;

    const heap = new Heap();
    const seed = (n, c, up, prev) => {
      const key = least ? up : c, other = least ? c : up;
      if (climbLeft && (up + climbLeft[n] > cap + 1e-6 || c + costLeft[n] > found + 1e-6)) return;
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
        const f = this.leg(e, false, e.len - s.along, opts, true), b = this.leg(e, true, s.along, opts, true);
        if (f) seed(e.b, hop.c + f.c, hop.up + upOf(f), { start: [s.e, s.along, e.len], hop });
        if (b) seed(e.a, hop.c + b.c, hop.up + upOf(b), { start: [s.e, s.along, 0], hop });
      });
    } else if (ride >= 0) {
      const e = this.edges[ride], at = e.len * Math.min(1, Math.max(0, from.frac ?? 0)), down = !!from.down && e.bi;
      const left = this.resort.lifts[e.r].dur * ((down ? at : e.len - at) / e.len);
      seed(down ? e.a : e.b, left, 0, { start: [ride, at, down ? 0 : e.len, true], hop: { pts: null } });
      // or get off partway, while that point is still ahead (with room for a GPS fix that puts you just past it)
      const ridden = down ? e.len - at : at;
      this.edges.forEach((o, i) => {
        if (!o.off || o.r !== e.r || o.a !== (down ? e.b : e.a) || ridden > o.len + GET_OFF_SLACK) return;
        const s0 = Math.min(ridden, o.len);
        seed(o.b, this.resort.lifts[e.r].dur * ((o.len - s0) / e.len), 0, { start: [i, s0, o.len, true], hop: { pts: null } });
      });
    } else seed(from.node, 0, 0, null);

    while (heap.size) {
      const key = heap.k[0], at = heap.pop();
      if (key > found + 1e-6) break;
      if (at.up >= leastUp[at.n]) continue;
      leastUp[at.n] = at.up;
      if (last.has(at.n)) {
        if (!settled.has(at.n)) settled.set(at.n, []);
        settled.get(at.n).push(at);
        for (const a of last.get(at.n)) if (at.up + a.up <= cap) found = Math.min(found, key + (least ? a.up : a.c));
      }
      for (const o of this.out[at.n]) {
        if (at.up >= leastUp[o.to]) continue;
        const m = move(2 * o.e + (o.rev ? 1 : 0));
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
          const m = this.leg(e, s.along < st.s.along, Math.abs(s.along - st.s.along), opts, true);
          if (m) offer({ cost: st.hop.c + m.c + hop.c, up: st.hop.up + upOf(m) + hop.up, tail: [s.e, st.s.along, s.along], hop, start: st.hop });
        }
        if (this.blocked(e, opts)) return;
        const via = (n, m, a0) => {
          if (m) for (const at of settled.get(n) ?? []) offer({ at, cost: at.c + m.c + hop.c, up: at.up + upOf(m) + hop.up, tail: [s.e, a0, s.along], hop });
        };
        via(e.a, this.leg(e, false, s.along, opts, true), 0);
        via(e.b, this.leg(e, true, e.len - s.along, opts, true), e.len);
      });
    } else if (to.anyLift) {
      for (const n of boarding) {
        const at = settled.get(n)?.[0];
        if (at) offer({ at, cost: at.c, up: at.up, tail: null });
      }
    } else if (settled.has(to.node)) { const at = settled.get(to.node)[0]; end = { at, up: at.up, tail: null }; }
    if (!end) return { ok: false, reason: 'no_route' };
    if (least) return { ok: true, climb: end.up };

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
    return this._describe(parts, opts);
  }

  _describe(parts, opts) {
    const pts = [];
    const steps = [];
    let dist = 0, vertDown = 0, vertUp = 0, time = 0, climb = 0;
    const walk = [];   // the parts done on foot, drawn in their own colour
    const add = (seg) => { for (let i = pts.length ? 2 : 0; i < seg.length; i++) pts.push(seg[i]); };
    let at = 0;   // index in pts where the piece being added starts
    const max = opts.maxDiff ?? 3;
    // level: a step that is no run has its own (a join); apart: never added to the step before (off a lift partway)
    // a walk's pieces, for _steepOn(): where each starts and ends in pts, and whether the build made it up
    const onFoot = (seg, made) => { walk.push(seg.slice()); (steps[steps.length - 1].bits ??= []).push({ i0: at, i1: pts.length, made }); };
    const push = (kind, name, ref, d, len, m, seg, level, apart = false) => {
      const last = steps[steps.length - 1], end = [seg[seg.length - 2], seg[seg.length - 1]], lvl = level ?? (d < 0 ? -1 : this.level(ref));
      if (last && !apart && !last.off && last.kind === kind && last.name === name && last.d === d && last.lvl === lvl) { last.dist += len; last.time += m.t; last.climb += m.up; last.grade = Math.max(last.grade, m.band); last.end = end; if (m.steep) last.steep = (last.steep || 0) + m.steep; }
      else steps.push({ kind, ref, name, d, lvl, dist: len, time: m.t, climb: m.up, grade: m.band, start: [seg[0], seg[1]], end, i0: at, ...(m.steep ? { steep: m.steep } : {}) });
    };
    for (const part of parts) {
      if (part.hop) {
        const h = part.hop;
        at = Math.max(0, pts.length - 2); add(h.pts); dist += h.len; time += h.t; climb += h.up; vertUp += h.climbOnFoot ?? h.up;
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
      vertDown += Math.max(0, za - zb);
      at = Math.max(0, pts.length - 2);
      add(seg);
      dist += len;
      let m = this.leg(e, rev, len, opts, true) || { t: len / LINK_SPEED, up: 0, band: -1 };
      if (riding) m = { ...m, t: m.t - this.waitOf(e.r, opts) };   // already on it: no queue
      time += m.t; climb += m.up; vertUp += Math.max(0, zb - za, m.up);   // never less than what is climbed on foot
      const last = steps[steps.length - 1], link = e.k === 'x' && e.jp ? this.joinLevelOf(e, rev, true) : -1;
      if (e.k === 'v') push('cross', null, -1, -1, len, m, seg);
      else if (e.k === 'p' && rev) push('up', this.resort.trails[e.r].name || 'the trail', e.r, this.resort.trails[e.r].d, len, m, seg);
      else if (e.k === 'x' && m.walk) { push('walk', null, -1, -1, len, m, seg, link > max ? link : -1); onFoot(seg, true); }
      else if (e.k === 'x' && m.up > 1) push('up', null, -1, -1, len, m, seg);
      // a long join, or one above the limit, is said: it is not a listed run (#657)
      else if (e.k === 'x' && e.jp && (e.jp.len >= JOIN_MENTION || link > max)) push('join', null, -1, -1, len, m, seg, link);
      else if (e.k === 'x' && last) { last.dist += len; last.time += m.t; last.end = [seg[seg.length - 2], seg[seg.length - 1]]; }
      else if (e.k === 'x') push('link', null, -1, -1, len, m, seg);
      else if (e.k === 'p') push('ski', this.resort.trails[e.r].name || 'Connector trail', e.r, this.resort.trails[e.r].d, len, m, seg);
      else if (e.k === 'l') {
        push('lift', this.resort.lifts[e.r].name, e.r, -1, len, m, seg, undefined, e.off);
        const st = steps[steps.length - 1], w = opts.waits?.[e.r];
        if (e.off) st.off = true;   // get off partway, at the middle station
        if (rev && this.descends(e)) st.down = true;   // ridden down the mountain
        if (this.ridesDown(e, rev) && !riding) st.ask = true;   // a chairlift down: ask the staff first (not when already on it)
        // the usual queue here at this hour (seconds), when known and not already riding; and whether the group must split
        if (Number.isFinite(w) && !riding) st.wait = w;
        if (st.wait != null && opts.live?.[e.r]) st.live = opts.live[e.r];   // reported by this many skiers in the last half hour
        if (opts.group > 1 && this.resort.lifts[e.r].seats > 0) { st.seats = this.resort.lifts[e.r].seats; st.split = this.splits(e.r, opts); }
      }
      else {
        push('walk', null, -1, -1, len, m, seg, undefined, last?.kind === 'walk' && !!last.hike !== !!e.hike);   // a hike is its own step
        onFoot(seg, e.pts.length === 4);   // two points: a straight link, not a mapped path
        const st = steps[steps.length - 1];
        if (e.hike) st.hike = true;
        if (e.gate) st.gate = true;
      }
      if (link > max) { const st = steps[steps.length - 1]; st.named = Math.max(st.named ?? -1, this.joinLevelOf(e, rev)); }   // for overNames()
    }
    // Fold tiny leftover fragments into their neighbours so the list reads cleanly.
    const tidy = steps.filter((s) => ((s.kind === 'ski' || s.kind === 'lift' || s.kind === 'offwalk' || s.kind === 'join') && s.dist >= 3) || s.dist >= 15 || s.climb >= 2 || (s.lvl > max && s.dist >= TOUCH) || steps.length === 1);
    const list = tidy.length ? tidy : steps;
    list.forEach((s, i) => {
      s.over = s.lvl > max && s.dist >= TOUCH;
      if (s.bits) { const on = this._steepOn(pts, s.bits, max); if (on) s.steepOn = on; Object.assign(s, this._walkFacts(pts, s.bits, s.hike)); delete s.bits; }
      if (s.rise > s.climb) vertUp += s.rise - s.climb;   // a hike's ups and downs: its climb is told along its line
      // a cut-across is described by the trail (or lift) it brings you to
      if (s.kind === 'cross') s.to = list.slice(i + 1).find((n) => n.name)?.name || null;
      // a walk off the trails at the start leads to the first trail or lift; at the end it leads to the destination
      if (s.kind === 'offwalk') s.to = i === list.length - 1 ? null : list.slice(i + 1).find((n) => n.name)?.name || null;
      s.turn = i ? turnAt(pts, s.i0) : 0;   // degrees, + = right, - = left
    });
    const over = list.filter((s) => s.over);
    // straight walks over steep ground: at the start, at the end, and how many metres of them are steep
    const st = list.filter((s) => s.steep);
    const steepWalk = st.length ? { only: list.length === 1, start: list.length > 1 && !!list[0].steep, end: !!list[list.length - 1].steep, dist: st.reduce((n, s) => n + s.dist, 0), steep: st.reduce((n, s) => n + s.steep, 0) } : null;
    return { ok: true, time, dist, pts, walk, steps: list, vertDown, vertUp, climb, over, overNow: !!list[0]?.over, steepWalk };
  }

  _z(e, along) {
    const za = this.nodes[e.a][2], zb = this.nodes[e.b][2];
    return za + (zb - za) * (e.len ? along / e.len : 0);
  }
}

/** Metres climbed under your own power, walks off the runs included. */
const climbed = (r) => r.steps.reduce((n, s) => n + (s.climb || 0), 0);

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
    const score = worst + (p.kind === 'lodge' ? 0 : 120) + (b.ok ? 0 : 1800);
    if (!best || score < best.score) best = { poi: p, score, myTime: a.time, friendTime: b.ok ? b.time : null };
  }
  return best;
}
