// The Apple Watch link (#312, docs/WATCH_PLAN.md). The watch app is small native code that only draws screens: the
// iPhone app works everything out here and sends one small snapshot of plain text, so the watch never needs the map.
// Pure functions (tested in tests/watchlink.test.js) plus WatchBridge, which talks to the native plugin
// (ios-beta/native.js on the iPhone app; nothing on the website or Android, where window.SkiWithMeWatch is undefined).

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
    if (!f.has) { row.what = f.paused ? t('Paused') : t('No location yet'); row.stale = true; return row; }
    if (me) {
      const dx = f.x - me.x, dy = f.y - me.y, m = Math.hypot(dx, dy);
      row.m = Math.round(m); row.dist = fmt.dist(m); row.deg = bearing(dx, dy); row.dir = compass(row.deg);
    }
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

/** The group's meeting point for the watch: {name, dist, deg, dir} (distance only when my position is known). */
export function watchMeet(meet, me, fmt, t = plain) {
  if (!meet) return null;
  const row = { name: clip(meet.name || t('Meeting point'), 40) };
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
    // the watch taps the wrist when this changes (a new step, or a reroute)
    step: clip(nav.step || '', 120),
  };
}

/** The whole snapshot. Every part is optional; sizes are capped so it always fits. */
export function watchSnapshot(p) {
  const snap = {
    v: WATCH_V, at: p.at ?? Date.now(),
    units: p.units === 'metric' ? 'metric' : 'imperial',
    resort: p.resort ? clip(p.resort, 40) : null,
    track: p.track || { on: false },
    here: p.here ? { kind: p.here.kind === 'lift' ? 'lift' : 'run', name: clip(p.here.name, 50), color: p.here.color || null, sym: p.here.sym || null } : null,
    speed: p.speed ?? null, speedUnit: p.speedUnit || '',
    moving: !!p.moving,
    stats: p.stats || null,
    group: p.group || null,
    nav: p.nav || null,
    sos: p.sos || null,
  };
  // too big (very long names): drop friends from the end until it fits; the screens degrade, never the link
  while (byteSize(snap) > WATCH_MAX_BYTES && snap.group?.friends?.length) snap.group.friends.pop();
  return snap;
}

export const byteSize = (o) => new TextEncoder().encode(JSON.stringify(o)).length;

/** What a watch button asks the phone to do, checked: {type, id?} or null for anything unknown. */
export function parseCommand(raw) {
  const c = typeof raw === 'string' ? safeJson(raw) : raw;
  if (!c || typeof c !== 'object') return null;
  const type = c.cmd ?? c.type;
  if (['start', 'stop', 'meet', 'endnav', 'refresh'].includes(type)) return { type };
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
 * The plugin: status() -> {paired, installed, reachable}; update({json}); addListener('command' | 'watch', fn).
 * Nothing is sent unless a paired watch has SkiWithMe installed, so phones without a watch do no extra work.
 */
export class WatchBridge {
  constructor(plugin, { now = () => Date.now(), gap = WATCH_GAP_MS, heartbeat = WATCH_HEARTBEAT_MS } = {}) {
    this.plugin = plugin; this.now = now; this.gap = gap; this.heartbeat = heartbeat;
    this.paired = false; this.installed = false; this.reachable = false;
    this.lastJson = ''; this.lastBody = ''; this.lastAt = -Infinity;
    this.onCommand = () => {};
  }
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
