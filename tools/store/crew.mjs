// The made-up crew in the store pictures and video (docs/STORE_RELEASE.md): four friends at Stowe whose "phones" are
// small programs that join the group on the local group server and send their positions the way the app does
// (src/group.js: hello, share, pos every few seconds with speed, heading and whether they ride a lift). The phone being
// photographed is the real app; it shows them exactly as it would show a real group.
/* global window */
import { readFileSync } from 'node:fs';
import { Geo } from '../../src/geo.js';
import { Router } from '../../src/routing.js';

export const resort = JSON.parse(readFileSync('public/data/stowe/resort.json', 'utf8'));
export const geo = new Geo(resort, null);
const pairs = (a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };

/** A run (top to bottom) or a lift (bottom to top) as a list of [x, y] map metres. */
export function line(kind, name) {
  const list = kind === 'lift' ? resort.lifts : resort.trails.filter((t) => !t.hide);
  const hit = list.filter((t) => t.name === name).sort((a, b) => b.len - a.len)[0];
  if (!hit) throw new Error(`no ${kind} called ${name}`);
  return pairs(hit.pts);
}

/** The point d metres along a line, with the heading of travel there (radians, as the app's onFix works it out). */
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
export const length = (pts) => pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
/** Metres along a line to the point of it nearest [x, y]. */
export function nearestAlong(pts, [x, y]) {
  let best = Infinity, at = 0, run = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const f = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2)), d = Math.hypot(x0 + dx * f - x, y0 + dy * f - y);
    if (d < best) { best = d; at = run + f * Math.sqrt(L2); }
    run += Math.sqrt(L2);
  }
  return at;
}

/**
 * A path someone follows: on a run or lift, from `from` metres along it, at `speed` m/s (0 = standing).
 * pos(t) gives where they are t seconds after the scene starts.
 */
export function path(kind, name, { from = 0, at = null, speed, offset = [0, 0], lead = 0 }) {
  const pts = line(kind, name);
  const start = at ? nearestAlong(pts, at) - speed * lead : from;
  return {
    kind, speed,
    pos(t) { const p = along(pts, start + speed * t); return { ...p, x: p.x + offset[0], y: p.y + offset[1] }; },
  };
}

export const latLon = (x, y) => geo.toLatLon(x, y);

export const tapFixes = (page) => page.evaluate(() => {
  const g = navigator.geolocation;
  if (typeof g?.watchPosition !== 'function') throw new Error('tapFixes: this page has no navigator.geolocation.watchPosition to listen in on');
  const watch = g.watchPosition.bind(g);
  g.watchPosition = (onFix, ...rest) => { window.__onFix = onFix; return watch(onFix, ...rest); };
});
export async function replayFixes(page, pts, stepMs = 4000) {
  const end = await page.evaluate(([fixes, stepMs]) => {
    if (typeof window.__onFix !== 'function') throw new Error('replayFixes: the app has not started watching positions (call tapFixes before location is turned on)');
    const now = Date.now;
    let t = now();
    Date.now = () => t;
    try {
      for (const [latitude, longitude] of fixes) { t += stepMs; window.__onFix({ coords: { latitude, longitude, accuracy: 5, altitude: null, heading: null, speed: null }, timestamp: t }); }
    } finally { Date.now = now; }
    return t;
  }, [pts.map((p) => latLon(p.x, p.y)), stepMs]);
  await page.clock.setSystemTime(end);
  return end;
}

/** One friend's "phone": joins the group by code and sends positions. */
export class Friend {
  constructor(profile, server) { this.p = profile; this.server = server; this.ws = null; }
  async join(code) {
    const ws = new WebSocket(`${this.server.replace(/^http/, 'ws')}/api/groups/${code}/ws`);
    this.ws = ws;
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('group server refused ' + this.p.name)); });
    ws.onmessage = () => {};
    this.send({ t: 'hello', id: this.p.id, name: this.p.name, avatar: this.p.avatar, color: this.p.color, resort: 'stowe' });
    this.send({ t: 'share', on: true });
  }
  send(m) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  /** What the app sends from onFix: position, speed (m/s), heading (degrees) and ski/lift/idle. */
  at({ x, y, heading }, { speed = 0, lift = false } = {}) {
    const [lat, lon] = latLon(x, y);
    this.send({ t: 'pos', lat, lon, acc: 5, spd: speed, hdg: (heading * 180) / Math.PI, st: lift ? 'lift' : speed > 2.5 ? 'ski' : 'idle' });
  }
  meet(x, y, name) { const [lat, lon] = latLon(x, y); this.send({ t: 'meet', point: { lat, lon, name } }); }
  close() { try { this.ws?.close(); } catch { /* gone */ } }
}

export const CREW = {
  you: { id: 'p1aaaaaaaa', name: 'Alex', avatar: 'boy-ski', color: '#0a84ff' },
  maya: { id: 'p2bbbbbbbb', name: 'Maya', avatar: 'girl-ski', color: '#ff2d92' },
  sam: { id: 'p3cccccccc', name: 'Sam', avatar: 'boy-board', color: '#ff9f0a' },
  jo: { id: 'p4dddddddd', name: 'Jo', avatar: 'girl-board', color: '#34c759' },
};

/** A ski day of blue laps from the Spruce Peak base: every 4 s of the day, where the skier is (the first `upTo` legs). */
export function skiDay(upTo = Infinity) {
  const r = new Router(resort), out = [];
  const spot = (name) => resort.pois.find((p) => p.name === name);
  const stops = ['Sunny Spruce Quad (base)', 'FourRunner Quad (top)', 'FourRunner Quad (base)', 'FourRunner Quad (top)', 'FourRunner Quad (base)',
    'FourRunner Quad (top)', 'FourRunner Quad (base)', 'Gondola Skyride (base)', 'Gondola Skyride (top)', 'Gondola Skyride (base)', 'Gondola Skyride (top)', 'Gondola Skyride (base)', 'Sunny Spruce Quad (top)', 'Sunny Spruce Quad (base)', 'Sunny Spruce Quad (top)', 'Sunny Spruce Quad (base)', 'Sunny Spruce Quad (top)', 'The Lodge at Spruce Peak']
    .map((n) => n.endsWith('(top)') && !spot(n) ? spot(n.replace('(top)', '(base)')) : spot(n)).filter(Boolean);
  let fast = 0;
  for (let i = 1; i < Math.min(stops.length, upTo + 1); i++) {
    const res = r.route({ x: stops[i - 1].x, y: stops[i - 1].y }, { x: stops[i].x, y: stops[i].y }, { maxDiff: 1 });
    if (!res?.ok) continue;
    for (const s of res.steps) {
      const pts = []; for (let k = 0; k < res.pts.length; k += 2) pts.push([res.pts[k], res.pts[k + 1]]);
      const leg = pts.slice(s.i0 / 2);
      let len = s.dist, d = 0;
      if (s.kind === 'lift') {
        const lift = resort.lifts[s.ref], v = lift.len / (lift.dur || lift.len / 4);
        for (let w = 0; w < 120; w += 4) out.push(alongJ(leg, 0, 1.5));      // the line at the bottom
        while (d < len) { out.push(alongJ(leg, d)); d += v * 4; }
      } else {
        fast++;
        const top = s.kind === 'walk' ? 1.1 : 8 + (fast % 3) * 2.2;
        while (d < len) { const v = s.kind === 'walk' ? top : top * (0.75 + 0.35 * Math.sin(d / 90)); out.push(alongJ(leg, d)); d += v * 4; }
      }
    }
  }
  return out;
}
// Deterministic fixed-seed jitter for reproducible renders; do not swap back to Math.random() (CodeQL js/insecure-randomness).
const jitterRandom = (() => { let a = 0x9e3779b9; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
function alongJ(pts, d, jitter = 0) {
  let left = d;
  for (let i = 1; i < pts.length; i++) {
    const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (left <= L) { const f = L ? left / L : 0; return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f + (jitterRandom() - 0.5) * jitter, y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f + (jitterRandom() - 0.5) * jitter }; }
    left -= L;
  }
  const p = pts[pts.length - 1]; return { x: p[0], y: p[1] };
}
