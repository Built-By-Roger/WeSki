// The Apple Watch link (#312, docs/WATCH_PLAN.md). The watch app is small native code that only draws screens: the
// iPhone app works everything out here and sends one small snapshot of plain text every few seconds, plus two kinds of file
// sent once: a small map of the mountain (src/watchmap.js) and a picture of each friend's rider.
// Pure functions (tested in tests/watchlink.test.js) plus WatchBridge, which talks to the native plugin
// (ios-beta/native.js on the iPhone app; nothing on the website or Android, where window.SkiWithMeWatch is undefined).
import { LEAD_S, GPS_SLACK, PREP_S } from './voice.js';
import { hash, simplify, packLine } from './watchmap.js';

/** Version of the snapshot's shape. The watch shows "Update SkiWithMe on your iPhone" for a newer major version. */
export const WATCH_V = 1;
/** WatchConnectivity carries up to 65 KB of application context; we stay far below it so delivery is quick. */
export const WATCH_MAX_BYTES = 12000;
const MAX_FRIENDS = 20; // a group holds at most 20 people (worker/room.js)
const MAX_TEXT = 60;
/** Fewest milliseconds between two snapshots sent to the watch (the phone gets a fix about every second). */
export const WATCH_GAP_MS = 2000;
/** A snapshot is sent at least this often, so the watch can tell an old one from a quiet one. */
export const WATCH_HEARTBEAT_MS = 30000;

/** Stand-in for the app's t() (src/i18n.js): fills {0} {1} and translates nothing. */
const plain = (s, ...a) => String(s).replace(/\{(\d)\}/g, (m, i) => a[i] ?? m);

const clip = (s, n = MAX_TEXT) => {
  const x = String(s ?? '').trim();
  return x.length > n ? x.slice(0, n - 1) + '…' : x;
};

/** Compass bearing in whole degrees (0 = north, 90 = east) from local map metres (x east, y north). */
export function bearing(dx, dy) {
  const b = (Math.atan2(dx, dy) * 180) / Math.PI;
  return Math.round((b + 360) % 360) % 360;
}

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
/** The nearest of the eight compass points for a bearing in degrees. */
export function compass(deg) {
  return POINTS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

/**
 * Group members for the watch, nearest live one first. `list` holds {id, name, color, has, x, y, age, stale, paused,
 * online, inBounds, st, liftName}; `me` is {x, y} or null; `fmt` = {dist(m), age(s)}; `t` translates.
 */
export function watchFriends(list, me, fmt, t = plain) {
  const out = (list || []).map((f) => {
    const row = { id: String(f.id), name: clip(f.name || t('Skier'), 24), color: /^#[0-9a-f]{6}$/i.test(f.color || '') ? f.color : '#2fb6a6' };
    if (f.avatar) { row.pic = faceKey(f.avatar, row.color); row.who = riderOf(f.avatar); }
    if (!f.has) { row.what = f.paused ? t('Paused') : t('No location yet'); row.stale = true; return row; }
    if (me) {
      const dx = f.x - me.x, dy = f.y - me.y, m = Math.hypot(dx, dy);
      row.m = Math.round(m); row.dist = fmt.dist(m); row.deg = bearing(dx, dy); row.dir = compass(row.deg);
    }
    if (f.inBounds !== false) { row.x = Math.round(f.x); row.y = Math.round(f.y); }   // on the watch's map
    row.stale = !!f.stale;
    row.age = fmt.age(f.age);
    row.what = f.paused ? t('Paused') : f.inBounds === false ? t('Away from the mountain') : f.liftName ? t('On {0}', f.liftName) : f.st === 'lift' ? t('On lift') : f.st === 'ski' ? t('Skiing') : '';
    row.what = clip(row.what);
    return row;
  });
  const rank = (r) => (r.m == null ? 2 : r.stale ? 1 : 0);
  out.sort((a, b) => rank(a) - rank(b) || (a.m ?? 0) - (b.m ?? 0) || a.name.localeCompare(b.name));
  return out.slice(0, MAX_FRIENDS);
}

/** The plain drawing a rider falls back to on the watch until their own picture is there (ios-beta/livecard/riders). */
export function riderOf(avatar) {
  const m = /^(boy|girl)-(ski|board)/.exec(String(avatar || ''));
  return m ? m[0] : 'boy-ski';
}
/** The name of a rider's picture on the watch: a new look or jacket colour is a new picture. */
export const faceKey = (avatar, color) => hash(`${avatar}|${color}`);

/** The group's meeting point for the watch: {name, dist, deg, dir} (distance only when my position is known). */
export function watchMeet(meet, me, fmt, t = plain) {
  if (!meet) return null;
  const row = { name: clip(meet.name || t('Meeting point'), 40) };
  if (Number.isFinite(meet.x)) { row.x = Math.round(meet.x); row.y = Math.round(meet.y); }
  if (me && Number.isFinite(meet.x)) {
    const dx = meet.x - me.x, dy = meet.y - me.y, m = Math.hypot(dx, dy);
    row.m = Math.round(m); row.dist = fmt.dist(m); row.deg = bearing(dx, dy); row.dir = compass(row.deg);
  }
  return row;
}

/**
 * The emergency screen for the watch, from emergencyFor() (src/emergency.js) and where the skier is.
 * `pos` = {coords, near: [text...], old: text|null} or null when the position is not known.
 */
export function watchSos(E, main, pos) {
  const num = (n) => ({ label: clip(n.label, 50), phone: clip(n.phone, 30), tel: String(n.tel).replace(/[^\d+,]/g, '') });
  const general = (E?.general || []).filter((g) => !E.patrol || g.tel !== E.patrol.tel).map(num);
  return {
    patrol: E?.patrol ? { ...num(E.patrol), hours: E.patrol.hours ? clip(E.patrol.hours, 60) : null } : null,
    general,
    main: main ? clip(main.phone, 30) : general[0]?.phone || '',
    coords: pos?.coords || null,
    near: pos ? clip((pos.near || []).join(' · '), 120) : null,
    old: pos?.old || null,
  };
}

/** Directions for the watch: the next step and the line under it, or the problem in the way. */
export function watchNav(nav) {
  if (!nav) return null;
  return {
    to: clip(nav.to, 40), next: clip(nav.next || '', 90), meta: clip(nav.meta || '', 60),
    arrived: !!nav.arrived, problem: nav.problem ? clip(nav.problem, 90) : null,
    step: clip(nav.step || '', 120),
    // the big arrow: degrees to turn (right is positive), or lift, straight on, on foot, the finish
    turn: Number.isFinite(nav.turn) ? Math.round(nav.turn) : null,
    icon: ['turn', 'lift', 'on', 'walk', 'end'].includes(nav.icon) ? nav.icon : null,
    onto: nav.onto ? { kind: 'run', name: clip(nav.onto.name, 50), color: nav.onto.color || null, sym: nav.onto.sym || null } : null,
    // where that turn is, for the dot on the map
    at: nav.at && Number.isFinite(nav.at.x) && Number.isFinite(nav.at.y) ? { x: Math.round(nav.at.x), y: Math.round(nav.at.y) } : null,
    // the way there, for the line on the map (routeLine)
    line: nav.line || null,
    // how far to the next turn ("300 ft"), shown big while skiing
    left: nav.left ? clip(nav.left, 20) : null,
    // the latest wrist tap. asked: the phone asks for each tap by itself (WatchBridge.tap), so the watch plays none from
    // here; a watch app from before that still does
    cue: nav.cue ? { id: String(nav.cue.id), kind: nav.cue.kind, asked: true } : null,
    // the next lift on the route and its wait ("6 min wait now"), when known
    lift: nav.lift ? { name: clip(nav.lift.name, 40), wait: clip(nav.lift.wait, 40) } : null,
  };
}

/** The route's line for the watch, packed as the map's lines are: coarser when it is long, at most `most` points. */
export function routeLine(pts, most = 500) {
  if (!pts || pts.length < 4) return null;
  let tol = 4, out = simplify(pts, tol);
  while (out.length / 2 > most && tol < 200) out = simplify(pts, tol *= 1.6);
  return packLine(out);
}

/**
 * What the big arrow on the directions screen shows for a route's steps: the turn at the end of the step you are on.
 * `chip(step)` gives a run's {name, color, sym}. Turns under 25 degrees are "continue", as in the spoken directions.
 */
export function watchTurn(steps, chip) {
  const next = steps?.[1];
  if (!steps?.length) return {};
  if (!next) return { icon: 'end' };
  if (next.kind === 'lift') return { icon: 'lift' };
  if (next.kind !== 'ski') return { icon: 'walk' };
  const turn = next.turn ?? 0, at = Array.isArray(next.start) ? { at: { x: next.start[0], y: next.start[1] } } : {};
  return { ...at, icon: Math.abs(turn) < 25 ? 'on' : 'turn', turn, onto: next.name ? chip(next) : null };
}

/**
 * When the wrist should be tapped during directions: "start" (a new route or a reroute), "prep" (a turn is coming,
 * like the spoken "In 300 feet…"), "turn" (turn now; on a lift: get off at the top for the next step) and "arrive".
 * Uses the same timing as the spoken directions (src/voice.js Guide), so the tap comes before the turn, not after it,
 * and works with voice off. update() returns the latest cue {id, kind}; a new id means "tap now".
 */
export class TurnCues {
  // ids: the app's start time and a count that never goes back, so a new route never repeats an id the watch has seen
  constructor(now = () => Date.now()) { this.base = now().toString(36); this.n = 0; this.reset(); }
  reset() { this.said = new Set(); this.last = null; }
  update(nav, speed) {
    if (!nav) { if (this.last) this.reset(); return null; }
    const emit = (kind, key) => {
      if (this.said.has(key)) return;
      this.said.add(key);
      this.last = { id: `${this.base}-${++this.n}`, kind };
    };
    if (nav.arrived) { emit('arrive', 'arrived'); return this.last; }
    const r = nav.route;
    if (!r?.steps?.length) return this.last;
    const steps = r.steps, id = (i) => `${steps.length - i}:${steps[i].kind}:${steps[i].name}`;
    const cur = steps[0], next = steps[1], left = cur.dist, v = Math.max(speed || 0, 1);
    if (nav.fresh) { this.said.add('now:' + id(0)); emit('start', 'start:' + this.n); return this.last; }   // n moves on with every cue
    const lead = Math.min(160, Math.max(35, v * LEAD_S + GPS_SLACK));
    if (!next) { if (left <= lead) emit('turn', 'final'); return this.last; }
    if (cur.kind === 'lift') { if (left <= 150) emit('turn', 'now:' + id(1)); return this.last; }
    if (left <= lead) emit('turn', 'now:' + id(1));
    else if (left <= Math.min(450, Math.max(150, v * PREP_S)) && left > lead * 1.6) emit('prep', 'prep:' + id(1));
    return this.last;
  }
}

/**
 * The lift wait worth showing on the watch: the first lift on the route, else the lift whose bottom station is within
 * `near` metres of me (when not riding one). `waits` = {lift index: seconds}, `live` = {lift index: reports} from
 * currentWaits() (src/waits.js); `text(seconds, live)` words it. Returns {name, wait} or null when no wait is known.
 */
export function watchLift({ steps, lifts, me, riding, waits, live, text, near = 150 }) {
  const step = (steps || []).find((s) => s.kind === 'lift');
  if (step) return step.wait != null ? { name: step.name, wait: text(step.wait, step.live) } : null;
  if (!me || riding || !lifts || !waits) return null;
  let best = null;
  lifts.forEach((l, i) => {
    if (l.hide || !l.name || waits[i] == null || !l.pts || l.pts.length < 2) return;
    const d = Math.hypot(l.pts[0] - me.x, l.pts[1] - me.y);
    if (d <= near && (!best || d < best.d)) best = { d, name: l.name, wait: text(waits[i], live?.[i]) };
  });
  return best && { name: best.name, wait: best.wait };
}

/** The whole snapshot. Every part is optional; sizes are capped so it always fits. */
export function watchSnapshot(p) {
  const snap = {
    v: WATCH_V, at: p.at ?? Date.now(),
    units: p.units === 'metric' ? 'metric' : 'imperial',
    lang: typeof p.lang === 'string' && /^[a-z]{2}$/.test(p.lang) ? p.lang : 'en',
    resort: p.resort ? clip(p.resort, 40) : null,
    track: p.track || { on: false },
    here: p.here ? { kind: p.here.kind === 'lift' ? 'lift' : 'run', name: clip(p.here.name, 50), color: p.here.color || null, sym: p.here.sym || null, id: Number.isInteger(p.here.id) ? p.here.id : null, down: !!p.here.down, mins: p.here.mins ?? null } : null,
    map: p.map || null,
    pos: p.pos ? { x: Math.round(p.pos.x), y: Math.round(p.pos.y), up: p.pos.up } : null,
    speed: p.speed ?? null, speedUnit: p.speedUnit || '',
    moving: !!p.moving,
    stats: p.stats || null,
    group: p.group || null,
    nav: p.nav || null,
    lift: p.lift ? { name: clip(p.lift.name, 40), wait: clip(p.lift.wait, 40) } : null,
    sos: p.sos || null,
  };
  // too big (very long names): drop friends from the end until it fits; the screens degrade, never the link
  // first the line of the directions, which only the map shows
  if (byteSize(snap) > WATCH_MAX_BYTES && snap.nav?.line) snap.nav = { ...snap.nav, line: null };
  while (byteSize(snap) > WATCH_MAX_BYTES && snap.group?.friends?.length) snap.group.friends.pop();
  return snap;
}

export const byteSize = (o) => new TextEncoder().encode(JSON.stringify(o)).length;

/** What a watch button asks the phone to do, checked: {type, id?} or null for anything unknown. */
export function parseCommand(raw) {
  const c = typeof raw === 'string' ? safeJson(raw) : raw;
  if (!c || typeof c !== 'object') return null;
  const type = c.cmd ?? c.type;
  if (['start', 'stop', 'meet', 'endnav', 'refresh', 'map'].includes(type)) return { type };
  if (type === 'friend' && typeof c.id === 'string' && c.id.length > 0 && c.id.length <= 64) return { type, id: c.id };
  return null;
}
function safeJson(s) { try { return JSON.parse(s); } catch { return null; } }

/** Escaped text (the app's step lines, made with esc(): never tags) back to plain text for the watch, which shows it
 *  as text only. One pass, so "&amp;lt;" becomes "&lt;", never "<". */
export function unescapeHtml(s) {
  return String(s ?? '').replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[k]);
}

/**
 * Sends snapshots to the watch through the native plugin and hands its button presses to the app.
 * The plugin: status() -> {paired, installed, reachable}; update({json}); addListener('command' | 'watch', fn);
 * tap({id, kind, text}), endTaps(), tapPermission({ask}) -> {state: 'prompt' | 'granted' | 'denied'}.
 * Nothing is sent unless a paired watch has SkiWithMe installed, so phones without a watch do no extra work.
 */
export class WatchBridge {
  constructor(plugin, { now = () => Date.now(), gap = WATCH_GAP_MS, heartbeat = WATCH_HEARTBEAT_MS } = {}) {
    this.plugin = plugin; this.now = now; this.gap = gap; this.heartbeat = heartbeat;
    this.paired = false; this.installed = false; this.reachable = false;
    this.lastJson = ''; this.lastBody = ''; this.lastAt = -Infinity;
    this.onCommand = () => {};
    this.sent = new Set();   // files the watch has been given since this app started
  }
  /** Send a file once: kind 'map' (key: the map's id) or 'face' (key: faceKey()). Returns true if it left now. */
  file(kind, key, make) {
    if (!this.active || !key || this.sent.has(`${kind}:${key}`)) return false;
    const text = make();
    if (!text) return false;
    this.sent.add(`${kind}:${key}`);
    Promise.resolve(this.plugin.file({ kind, key, text })).catch((e) => { this.sent.delete(`${kind}:${key}`); console.warn('watch file failed', e); });
    return true;
  }
  /** Tap the wrist for a cue of TurnCues. The plugin asks the watch app first; when that cannot play it, `text` is shown as a
   *  notification, which the system brings to the wrist. A new route needs none: the watch app plays it or nobody does. */
  tap(cue, text) {
    if (!this.active) return;
    Promise.resolve(this.plugin.tap({ id: cue.id, kind: cue.kind, text: cue.kind === 'start' ? '' : text })).catch((e) => console.warn('watch tap failed', e));
  }
  /** Directions are over: nothing more to tap, and the last turn's notification goes. */
  endTaps() {
    if (this.active) Promise.resolve(this.plugin.endTaps()).catch((e) => console.warn('watch tap failed', e));
  }
  /** Ask for notifications, which carry the taps, if the phone never asked before. `explain` runs just before the question.
   *  Resolves with the answer as it stands now: 'granted', 'denied', or nothing when unknown. */
  async askTaps(explain) {
    if (!this.active) return;
    try {
      const { state } = await this.plugin.tapPermission({ ask: false });
      if (state !== 'prompt') return state;
      explain();
      return (await this.plugin.tapPermission({ ask: true })).state;
    } catch (e) { console.warn('watch tap permission failed', e); }
  }
  /** The watch says it has no map or pictures (a new watch, its storage cleared): send them again. */
  resend() { this.sent.clear(); }
  /** True when a watch with the app is there to send to. */
  get active() { return this.paired && this.installed; }
  async start() {
    const set = (s) => { this.paired = !!s?.paired; this.installed = !!s?.installed; this.reachable = !!s?.reachable; };
    try {
      await this.plugin.addListener('watch', (s) => { const was = this.active; set(s); if (this.active && !was) this.lastAt = -Infinity; });
      await this.plugin.addListener('command', (e) => { const c = parseCommand(e?.json ?? e); if (c) this.onCommand(c); });
      set(await this.plugin.status());
    } catch (e) { console.warn('watch link unavailable', e); }
    return this.active;
  }
  /** Send this snapshot if it changed and the last one left long enough ago (or `force`). Returns true if sent. */
  push(snap, force = false) {
    if (!this.active || !snap) return false;
    const now = this.now();
    const { at, ...body } = snap;
    const bodyJson = JSON.stringify(body);
    const changed = bodyJson !== this.lastBody;
    if (!force && (now - this.lastAt < this.gap || (!changed && now - this.lastAt < this.heartbeat))) return false;
    const json = JSON.stringify(snap);
    this.lastBody = bodyJson; this.lastJson = json; this.lastAt = now;
    Promise.resolve(this.plugin.update({ json })).catch((e) => console.warn('watch update failed', e));
    return true;
  }
}
