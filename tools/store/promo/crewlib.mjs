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
  return { id, resort, geo, router, latLon, poi, line, path, walker, skiDay };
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
