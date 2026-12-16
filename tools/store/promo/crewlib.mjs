// The demo crew for the launch videos, at any mountain (tools/store/crew.mjs does the same for Stowe only, for the
// store pictures). Alex is the phone being filmed: the real app. Maya, Sam and Jo are made-up demo friends: small
// programs that join the group on the local group server by its code and send positions the way the app does
// (src/group.js). Their movements follow the app's own router over the mountain's real runs and lifts, at ski and
// lift speeds, so where a dot goes is where a skier could really go.
import { readFileSync } from 'node:fs';
import { Geo } from '../../../src/geo.js';
import { Router } from '../../../src/routing.js';

export const CREW = {
  you: { id: 'p1aaaaaaaa', name: 'Alex', avatar: 'boy-ski', color: '#0a84ff' },
  maya: { id: 'p2bbbbbbbb', name: 'Maya', avatar: 'girl-ski', color: '#ff2d92' },
  sam: { id: 'p3cccccccc', name: 'Sam', avatar: 'boy-board', color: '#ff9f0a' },
  jo: { id: 'p4dddddddd', name: 'Jo', avatar: 'girl-board', color: '#34c759' },
  ben: { id: 'p5eeeeeeee', name: 'Ben', avatar: 'boy-ski', color: '#af52de' },
};

const pairs = (a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const lenOf = (pts) => pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

/** The point d metres along a line of [x, y], with the heading of travel (radians from map north). */
export function along(pts, d) {
  let left = Math.max(0, d);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0);
    if (left <= L || i === pts.length - 1) {
      const f = L ? Math.min(1, left / L) : 0;
      return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, heading: Math.atan2(x1 - x0, y1 - y0) };
    }
    left -= L;
  }
  return { x: pts[0][0], y: pts[0][1], heading: 0 };
}

export function mountain(id) {
  const resort = JSON.parse(readFileSync(`public/data/${id}/resort.json`, 'utf8'));
  const geo = new Geo(resort, null);
  const router = new Router(resort);
  const latLon = (x, y) => geo.toLatLon(x, y);
  const poi = (name) => { const p = resort.pois.find((q) => q.name === name); if (!p) throw new Error(`${id}: no place called ${name}`); return p; };
  const line = (kind, name) => {
    const list = kind === 'lift' ? resort.lifts.filter((l) => !l.hide) : resort.trails.filter((t) => !t.hide);
    const hit = list.filter((t) => t.name === name).sort((a, b) => b.len - a.len)[0];
    if (!hit) throw new Error(`${id}: no ${kind} called ${name}`);
    return pairs(hit.pts);
  };
  /** Standing still, or moving at `speed` m/s along a run (top to bottom) or lift (bottom to top) from `from` m. */
  const path = (kind, name, { from = 0, speed = 0, offset = [0, 0] } = {}) => {
    const pts = line(kind, name);
    return { kind, speed, len: lenOf(pts), at: (d) => along(pts, d), pos(t) { const p = along(pts, from + speed * t); return { ...p, x: p.x + offset[0], y: p.y + offset[1] }; } };
  };
  /**
   * A skier following the app's own route from a to b ({x, y}) at the level maxDiff: skis at `ski` m/s, rides each
   * lift at its own speed, walks at 1.2 m/s, then waits at the end. pos(t) also says whether they are on a lift.
   */
  const walker = (a, b, { maxDiff = 1, ski = 9, startAt = 0 } = {}) => {
    const res = router.route({ x: a.x, y: a.y }, { x: b.x, y: b.y }, { maxDiff });
    if (!res?.ok) throw new Error(`${id}: no route from ${a.name || [a.x, a.y]} to ${b.name || [b.x, b.y]}`);
    const pts = pairs(res.pts);
    // each step's stretch of the line, with its speed
    const legs = [];
    for (let k = 0; k < res.steps.length; k++) {
      const s = res.steps[k], i0 = s.i0 / 2, i1 = k + 1 < res.steps.length ? res.steps[k + 1].i0 / 2 : pts.length - 1;
      const seg = pts.slice(i0, i1 + 1);
      let v = ski;
      if (s.kind === 'lift') { const l = resort.lifts[s.ref]; v = l?.dur ? l.len / l.dur : 4; }
      else if (s.kind !== 'ski') v = 1.2;
      legs.push({ kind: s.kind, seg, len: lenOf(seg), v, name: s.name });
    }
    const total = legs.reduce((n, l) => n + l.len / l.v, 0);
    return {
      res, legs, secs: total,
      pos(t) {
        let left = Math.max(0, t - startAt);
        for (const l of legs) {
          const T = l.len / l.v;
          if (left <= T) { const p = along(l.seg, left * l.v); return { ...p, speed: l.v, lift: l.kind === 'lift' }; }
          left -= T;
        }
        const l = legs[legs.length - 1], p = along(l.seg, l.len);
        return { ...p, speed: 0, lift: false };
      },
    };
  };
  /**
   * A ski day as a phone would record it: GPS fixes every `step` seconds (with a metre or two of jitter), lap after
   * lap: a short wait at the bottom of each lift, the ride up at the lift's speed, then the app's own route (blues at
   * most) down to the bottom of the next lift, skied at 8 to 12 m/s.
   */
  const skiDay = (lifts, { step = 4, maxDiff = 1 } = {}) => {
    const out = [], bot = (n) => path('lift', n).at(0), top = (n) => { const p = path('lift', n); return p.at(p.len); };
    let seed = 0x9e3779b9;
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const put = (p, j = 1.5) => out.push({ x: p.x + (rnd() - 0.5) * j, y: p.y + (rnd() - 0.5) * j });
    lifts.forEach((name, k) => {
      const l = path('lift', name), info = resort.lifts.find((q) => q.name === name && !q.hide), v = info?.dur ? info.len / info.dur : 4;
      for (let w = 0; w < 30; w += step) put(l.at(0), 2.5);                 // in line at the bottom
      for (let d = 0; d < l.len; d += v * step) put(l.at(d));
      const next = lifts[k + 1] || lifts[0], down = walker(top(name), bot(next), { maxDiff, ski: 8 + (k % 3) * 1.6 });
      for (let t = 0; t < down.secs; t += step) put(down.pos(t));
    });
    return out;
  };
  // lift towers and buildings, so skiers keep clear of them
  const towers = resort.lifts.filter((l) => !l.hide).flatMap((l) => pairs(l.towers || []).map(([x, y]) => ({ x, y, name: l.name })));
  const blds = (resort.buildings || []).map((b) => pairs(b.pts));
  /**
   * A skier who moves like one: the app's own route (runs at the given level only), pushing off from standing over
   * about 3 s, skiing at `ski` m/s with gentle S-turns across the run (± `amp` m, a turn every `turn` m, none within
   * 15 m of a junction), and slowing to a stop over the last 30 m. Positions on a 0.1 s table; pos(t) before the start
   * stands at the start, after the end stands at the end. `heading` follows the turns.
   */
  const skier = (a, b, { maxDiff = 1, ski = 9, amp = 2.5, turn = 55, phase = 0 } = {}) => {
    const w = walker(a, b, { maxDiff, ski: 1 });
    const legs = w.legs, total = legs.reduce((n, l) => n + l.len, 0);
    // the distance along the route at each 0.1 s
    const D = [0]; let d = 0, v = 0;
    while (d < total - 0.05 && D.length < 100000) {
      const left = total - d, leg = (() => { let x = d; for (const l of legs) { if (x <= l.len) return l; x -= l.len; } return legs[legs.length - 1]; })();
      const top = leg.kind === 'lift' ? leg.v : leg.kind === 'ski' ? ski : 1.2;
      const want = Math.min(top, left < 30 ? Math.max(0.8, top * Math.sqrt(left / 30)) : top);
      v += Math.max(-3, Math.min(3.2, (want - v) / 0.1)) * 0.1;        // gentle: about 3 m/s² either way
      d = Math.min(total, d + Math.max(0.15, v) * 0.1); D.push(d);
    }
    // a skier passes a lift tower at 7 m at least: a run drawn right past one is nudged aside there
    const clear = (p) => { for (const q of towers) { const dx = p.x - q.x, dy = p.y - q.y, r = Math.hypot(dx, dy); if (r < 7) { const k = r > 0.01 ? 7 / r : 0; return { ...p, x: q.x + (r > 0.01 ? dx * k : 7), y: q.y + dy * k }; } } return p; };
    const at = (dd) => clear(rawAt(dd));
    const rawAt = (dd) => {
      let x = dd;
      for (const l of legs) {
        if (x <= l.len || l === legs[legs.length - 1]) {
          const p = along(l.seg, Math.min(x, l.len));
          if (l.kind !== 'ski' || l.len < 40) return { ...p, lift: l.kind === 'lift' };
          const edge = Math.min(1, Math.min(x, l.len - x) / 15), off = amp * edge * Math.sin((2 * Math.PI * (dd + phase)) / turn);
          return { x: p.x + off * Math.cos(p.heading), y: p.y - off * Math.sin(p.heading), heading: p.heading, lift: false };
        }
        x -= l.len;
      }
    };
    const secs = (D.length - 1) / 10;
    return {
      secs, legs, total,
      pos(t) {
        const k = Math.max(0, Math.min(D.length - 1, t * 10)), i = Math.floor(k), f = k - i, dd = D[i] + ((D[Math.min(D.length - 1, i + 1)] ?? D[i]) - D[i]) * f;
        const p = at(dd), q = at(Math.min(total, dd + 1.5)), sp = i + 1 < D.length ? (D[i + 1] - D[i]) * 10 : 0;
        return { ...p, heading: Math.hypot(q.x - p.x, q.y - p.y) > 0.2 ? Math.atan2(q.x - p.x, q.y - p.y) : p.heading, speed: t >= secs ? 0 : sp };
      },
    };
  };
  const inPoly = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt.y) !== (yj > pt.y) && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const nearEdge = (pt, poly, r) => poly.some(([x0, y0], i) => { const [x1, y1] = poly[(i + 1) % poly.length], dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, f = Math.max(0, Math.min(1, ((pt.x - x0) * dx + (pt.y - y0) * dy) / L2)); return Math.hypot(x0 + dx * f - pt.x, y0 + dy * f - pt.y) < r; });
  /** Where a path comes too close to a lift tower (5 m) or goes into a building (2 m round it): [{ t, what }]. */
  const clash = (pos, t0, t1, step = 0.1) => {
    const out = [];
    for (let t = t0; t <= t1; t += step) {
      const p = pos(t);
      const tw = towers.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < 5);
      if (tw) { out.push({ t: +t.toFixed(1), what: `tower of ${tw.name}` }); continue; }
      if (blds.some((b) => inPoly(p, b) || nearEdge(p, b, 2))) out.push({ t: +t.toFixed(1), what: 'building' });
    }
    return out;
  };
  return { id, resort, geo, router, latLon, poi, line, path, walker, skier, clash, skiDay };
}

/** One demo friend's "phone": joins the group by code and sends positions. */
export class Friend {
  constructor(profile, server, m) { this.p = profile; this.server = server; this.m = m; this.ws = null; }
  async join(code) {
    const ws = new WebSocket(`${this.server.replace(/^http/, 'ws')}/api/groups/${code}/ws`);
    this.ws = ws;
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('group server refused ' + this.p.name)); });
    ws.onmessage = () => {};
    this.send({ t: 'hello', id: this.p.id, name: this.p.name, avatar: this.p.avatar, color: this.p.color, resort: this.m.id });
    this.send({ t: 'share', on: true });
  }
  send(msg) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(msg)); }
  /** What the app sends from onFix: position, speed (m/s), heading (degrees) and ski / lift / idle. */
  at(p) {
    const [lat, lon] = this.m.latLon(p.x, p.y), speed = p.speed || 0;
    this.send({ t: 'pos', lat, lon, acc: 5, spd: speed, hdg: ((p.heading || 0) * 180) / Math.PI, st: p.lift ? 'lift' : speed > 2.5 ? 'ski' : 'idle' });
  }
  share(on) { this.send({ t: 'share', on }); }
  meet(x, y, name) { const [lat, lon] = this.m.latLon(x, y); this.send({ t: 'meet', point: { lat, lon, name } }); }
  close() { try { this.ws?.close(); } catch { /* gone */ } }
}
