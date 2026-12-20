// Simulated friends for the feature videos about groups (docs/MARKETING_VIDEOS.md). Nothing reaches a group server:
// crewInit runs in the page (Playwright addInitScript) and stands in for the group's socket, with the server's own room
// logic (worker/room.js, served by the local Vite server), so the app shows the friends exactly as it would real ones.
// The friends ride real lifts and ski real runs of the map at lift and ski speeds, and send a position every 4 seconds
// as a phone does (src/main.js), which the app glides to.
//
// spec: { code, friends: [{ id, name, avatar, color, legs: [{ lift } | { run, near?, until? } | { to: [x, y] }], speed, at }] }
//   legs: a lift ridden bottom to top, a run skied top to bottom (the piece of it nearest the end of the leg before, or
//   nearest `near`; with `until`, only down to that point), or a short glide to a point; speed: ski speed in m/s; at: seconds into the route at frame 0.
// window.__crew.go() starts the clock at frame 0, window.__crew.tick() is called on every frame.

/* global window */
export function crewInit(spec) {
  if (!/^https?:/.test(window.location.protocol)) return;
  const Real = window.WebSocket;
  const C = (window.__crew = { spec, socks: [], friends: [], room: null, lib: null, t0: null, sentAt: -1e9, timer: null });
  const ready = import(window.location.origin + '/worker/room.js').then((m) => { C.lib = m; });

  const send = (s, o) => setTimeout(() => { if (s.readyState === 1) s.onmessage?.({ data: JSON.stringify(o) }); }, 0);
  function sendState() {
    const now = (C.sentAt = Date.now()), online = new Set([...C.friends.map((f) => f.id), ...C.socks.filter((s) => s.id).map((s) => s.id)]);
    for (const s of C.socks) if (s.id && s.readyState === 1) send(s, { t: 'state', ...C.lib.publicState(C.room, online, now, s.id) });
  }
  function broadcast() {   // at most once a second, as the server (SEND_MS)
    const wait = C.sentAt + 1000 - Date.now();
    if (wait <= 0) return sendState();
    C.timer ||= setTimeout(() => { C.timer = null; sendState(); }, wait);
  }

  // ---- routes on the map
  const M = () => window.__map;
  const ends = (pts) => [[pts[0], pts[1]], [pts[pts.length - 2], pts[pts.length - 1]]];
  const flip = (pts) => { const o = []; for (let i = pts.length - 2; i >= 0; i -= 2) o.push(pts[i], pts[i + 1]); return o; };
  const elev = (p) => M().geo.elev(p[0], p[1]);
  function leg(L, from) {
    const R = M().resort;
    if (L.to) return { pts: [...(from || L.to), ...L.to], st: 'ski', v: 2.5 };
    if (L.lift) {
      const l = R.lifts.find((x) => x.name === L.lift);
      if (!l) throw new Error('no lift ' + L.lift);
      const [a, b] = ends(l.pts), up = elev(b) >= elev(a);
      return { pts: up ? l.pts : flip(l.pts), st: 'lift', v: /gondola/i.test(l.name) ? 6 : 5 };
    }
    const near = L.near || from;
    const cands = R.trails.filter((x) => x.name === L.run && !x.hide && x.pts.length >= 4).map((x) => {
      const [a, b] = ends(x.pts), pts = elev(a) >= elev(b) ? x.pts : flip(x.pts);
      return { pts, d: near ? Math.hypot(pts[0] - near[0], pts[1] - near[1]) : -x.len };
    }).sort((p, q) => p.d - q.d);
    if (!cands.length) throw new Error('no run ' + L.run);
    let pts = cands[0].pts;
    if (L.until) {   // stop where the run passes this point
      let k = 0, d = Infinity;
      for (let i = 0; i < pts.length; i += 2) { const q = Math.hypot(pts[i] - L.until[0], pts[i + 1] - L.until[1]); if (q < d) { d = q; k = i; } }
      pts = [...pts.slice(0, k), ...L.until];
    }
    return { pts, st: 'ski' };
  }
  function route(f) {
    const segs = [];
    let at = null;
    for (const L of f.legs) {
      const g = leg(L, at), v = g.v || f.speed || 9;
      if (at && Math.hypot(g.pts[0] - at[0], g.pts[1] - at[1]) > 3) segs.push({ a: at, b: [g.pts[0], g.pts[1]], st: 'ski', v: 3 });
      for (let i = 0; i + 3 < g.pts.length; i += 2) segs.push({ a: [g.pts[i], g.pts[i + 1]], b: [g.pts[i + 2], g.pts[i + 3]], st: g.st, v });
      at = [g.pts[g.pts.length - 2], g.pts[g.pts.length - 1]];
    }
    let t = 0;
    for (const s of segs) { s.t0 = t; s.len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); t += s.len / s.v; }
    return { segs, T: t };
  }
  function where(f, sec) {
    const { segs, T } = f.route;
    if (sec >= T || !segs.length) { const s = segs[segs.length - 1]; return { x: s.b[0], y: s.b[1], hdg: null, spd: 0, st: 'idle' }; }
    const s = segs.findLast((q) => q.t0 <= sec) || segs[0], k = s.len ? Math.min(1, ((sec - s.t0) * s.v) / s.len) : 0;
    const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1];
    return { x: s.a[0] + dx * k, y: s.a[1] + dy * k, hdg: ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360, spd: s.v, st: s.st };
  }
  function report(f, now) {
    const p = where(f, f.at + (now - C.t0) / 1000), [lat, lon] = M().geo.toLatLon(p.x, p.y);
    C.lib.applyMessage(C.room, f.id, { t: 'pos', lat, lon, acc: 5, spd: p.spd, hdg: p.hdg, st: p.st }, now);
  }

  function setup() {
    if (C.room) return;
    const now = Date.now();
    C.t0 = now;
    C.room = C.lib.newRoom(spec.code, now - 50 * 60000);
    for (const f of spec.friends) {
      const F = { ...f, route: route(f), next: 0 };
      C.lib.applyMessage(C.room, null, { t: 'hello', id: f.id, name: f.name, avatar: f.avatar, color: f.color, resort: spec.resort }, now - 50 * 60000);
      C.lib.applyMessage(C.room, f.id, { t: 'share', on: true }, now);
      report(F, now);
      C.friends.push(F);
    }
  }
  C.go = () => {   // frame 0: everyone reports where they are now, then every 4 s, each on their own beat
    const now = Date.now();
    C.t0 = now;
    C.friends.forEach((f, i) => { report(f, now); f.next = now + 1300 * (i + 1); });
    broadcast();
  };
  C.tick = () => {
    if (!C.room || C.t0 == null) return;
    const now = Date.now();
    let any = false;
    for (const f of C.friends) if (f.next && now >= f.next) { report(f, now); f.next += 4000; any = true; }
    if (any) broadcast();
  };
  C.where = (name, sec) => { const f = C.friends.find((x) => x.name === name); return f && where(f, sec ?? f.at + (Date.now() - C.t0) / 1000); };

  class Fake {
    constructor(url) {
      this.url = url; this.readyState = 0; this.id = null;
      C.socks.push(this);
      ready.then(() => { setup(); this.readyState = 1; this.onopen?.({}); });
    }
    send(raw) {
      if (this.readyState !== 1) return;
      const msg = JSON.parse(raw), res = C.lib.applyMessage(C.room, this.id, msg, Date.now());
      if (res.error) { send(this, { t: 'error', code: res.error, message: res.message }); return; }
      if (res.join) this.id = res.join;
      if (res.key) send(this, { t: 'joined', id: res.join, key: res.key });
      if (res.changed) broadcast();
    }
    close() {
      if (this.readyState > 1) return;
      this.readyState = 3;
      setTimeout(() => this.onclose?.({ code: 1000, reason: '' }), 0);
    }
  }
  const WS = function (url, p) { return /\/api\/groups\//.test(String(url)) ? new Fake(url) : new Real(url, p); };
  Object.assign(WS, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
  window.WebSocket = WS;
}
