// Motion lock (#307): pause the app's screen while someone is skiing or riding, the way a car pauses its screen
// while driving. Pure logic, fed one position at a time; src/main.js draws the lock screen.
//
// The rule (agreed with the owner, 2026-12-07):
//  - Locks after 3 s at 3 m/s (about 7 mph, 11 km/h) or faster, downhill or on the flat, inside the mountain's map,
//    with GPS good to 30 m. Not on a lift: the lift detector (LiftSense) says so, and steady climbing says so too
//    (a lift the detector has not picked up yet, or a lift missing from the map), so riding up never locks.
//  - Near a lift line it waits 6 s instead of 3 s, so the lift detector has time to recognise someone riding a
//    two-way gondola down.
//  - Once locked, short rises during a run keep it locked. Only the lift detector, 20 s of steady lift-like climbing,
//    leaving the map, or slowing down unlock it.
//  - Unlocks by itself after 3 s below 1 m/s (about 2 mph): stopped, in a lift line, standing to look at the map.
//  - A passenger (car, bus, train) ticks a box and slides a slider; that keeps it unlocked for 10 minutes.
import { nearestOnLine } from './geo.js';

export const LOCK = {
  FAST: 3,            // m/s: at or above this counts as moving fast
  FAST_MS: 3000,      // ... for this long before locking
  NEAR_LIFT_MS: 6000, // ... or this long when the position is near a lift line
  NEAR_LIFT_M: 35,    // "near a lift line" (the lift detector's own distance)
  SLOW: 1,            // m/s: below this counts as stopped
  SLOW_MS: 3000,      // ... for this long before unlocking
  MAX_ACC: 30,        // m: worse GPS never starts a lock
  SPIKE: 45,          // m/s: faster than this is a GPS jump, not movement
  NET_MS: 4000,       // no speed from the phone: distance covered over this long, so GPS wobble is not movement
  STILL_ACC: 10,      // m: moving less than the GPS accuracy, up to this much, over NET_MS counts as standing still
  GAP_MS: 15000,     // no position for this long: the waits start again
  RISE_WIN_MS: 5000,  // never lock while the last 5 s climbed more than RISE_M
  RISE_M: 3,
  CLIMB_MS: 20000,    // a 20 s climb, rising all the way, counts as a lift ride
  CLIMB_RATE: 0.3,    // m/s up, on average, over those 20 s
  STALE_MS: 20000,    // no position for this long: unlock (the screen may be off, GPS lost)
  PASSENGER_MS: 600000,
};

export class MotionLock {
  /** @param lifts resort.lifts (flat [x, y, ...] pts), to wait a little longer next to a lift line */
  constructor(lifts = []) {
    this.lifts = lifts.filter((l) => !l.hide && l.pts?.length >= 4);
    this.buf = [];             // recent [t, x, y, z]
    this.locked = false;
    this.fastSince = null;
    this.slowSince = null;
    this.speed = 0;
    this.lastT = null;
    this.passengerUntil = 0;
    this.resumed = false;
  }

  /** The app came back to the screen: a skier who unlocks the phone mid-run is locked on the next fast fix. */
  resume() { this.resumed = true; this.buf.length = 0; this.fastSince = null; this.slowSince = null; }

  /** "I'm a passenger": unlocked now and for the next 10 minutes. */
  passenger(t) { this.passengerUntil = t + LOCK.PASSENGER_MS; this._set(false); }

  /** No position for a while (call every few seconds): a lock nobody can confirm is let go. */
  stale(t) {
    if (this.locked && this.lastT != null && t - this.lastT > LOCK.STALE_MS) { this._set(false); this.fastSince = null; return true; }
    return false;
  }

  /**
   * One position. f: {t ms, x, y (m, local), z (terrain height, m; NaN if unknown), speed (m/s from GPS, may be null),
   * acc (m), inBounds, onLift}. Returns true when the lock changed.
   */
  update(f) {
    const was = this.locked, buf = this.buf;
    let prev = buf[buf.length - 1];
    if (prev && f.t <= prev[0]) return false;
    if (prev && f.t - prev[0] > LOCK.GAP_MS) { buf.length = 0; prev = undefined; this.fastSince = null; this.slowSince = null; }
    const z = Number.isFinite(f.z) ? f.z : NaN;
    const gps = Number.isFinite(f.speed) && f.speed >= 0;
    let v = gps ? f.speed : prev ? Math.hypot(f.x - prev[1], f.y - prev[2]) / ((f.t - prev[0]) / 1000) : null;
    if (v != null && v > LOCK.SPIKE) return false;      // a jump: ignore this fix entirely
    if (!gps && prev) v = Math.min(v, this._netSpeed(f));
    buf.push([f.t, f.x, f.y, z]);
    while (buf.length > 2 && f.t - buf[0][0] > LOCK.CLIMB_MS + 2000) buf.shift();
    this.lastT = f.t;
    this.speed = v ?? 0;
    if (v == null) return false;

    const good = !(f.acc > LOCK.MAX_ACC);
    if (v >= LOCK.FAST && good) { if (this.fastSince == null) this.fastSince = f.t; } else if (v < LOCK.FAST) this.fastSince = null;
    if (v < LOCK.SLOW) { if (this.slowSince == null) this.slowSince = f.t; } else this.slowSince = null;

    if (this.locked) {
      if (!f.inBounds || f.onLift || this._climbing(f.t) || (this.slowSince != null && f.t - this.slowSince >= LOCK.SLOW_MS)) this._set(false);
    } else if (f.inBounds && !f.onLift && good && f.t >= this.passengerUntil && this.fastSince != null && !this._rising(f.t) && !this._climbing(f.t)) {
      const need = this.resumed ? 0 : this._nearLift(f.x, f.y) ? LOCK.NEAR_LIFT_MS : LOCK.FAST_MS;
      if (f.t - this.fastSince >= need && (!this.resumed || buf.length >= 2)) this._set(true);
    }
    if (this.resumed && buf.length >= 2) this.resumed = false;
    return this.locked !== was;
  }

  _set(on) { this.locked = on; if (!on) this.slowSince = null; }

  _netSpeed(f) {
    const a = this.buf.find((p) => f.t - p[0] <= LOCK.NET_MS) ?? this.buf[this.buf.length - 1];
    const d = Math.hypot(f.x - a[1], f.y - a[2]), v = d / ((f.t - a[0]) / 1000);
    return v < LOCK.FAST && d <= Math.min(f.acc, LOCK.STILL_ACC) ? 0 : v;
  }

  /** Height `ms` ago (the oldest point at least that old), or null. */
  _zAt(t, ms) {
    let best = null;
    for (const p of this.buf) { if (t - p[0] >= ms) best = p; else break; }
    return best && Number.isFinite(best[3]) ? best : null;
  }

  /** Climbed more than RISE_M in the last few seconds: maybe getting onto a lift, so not yet. */
  _rising(t) {
    const a = this._zAt(t, LOCK.RISE_WIN_MS) || this.buf[0], b = this.buf[this.buf.length - 1];
    return Number.isFinite(a?.[3]) && Number.isFinite(b[3]) && b[3] - a[3] > LOCK.RISE_M;
  }

  /** A steady climb for 20 s: up by CLIMB_RATE per second on average, and up in every 5 s step. A roller on a run is
   *  over long before that; a lift (even one missing from the map) keeps going. */
  _climbing(t) {
    const a = this._zAt(t, LOCK.CLIMB_MS);
    if (!a) return false;
    const b = this.buf[this.buf.length - 1];
    if (!Number.isFinite(b[3]) || (b[3] - a[3]) / ((b[0] - a[0]) / 1000) < LOCK.CLIMB_RATE) return false;
    let last = a;
    for (const p of this.buf) {
      if (p[0] < a[0] || p[0] - last[0] < 5000) continue;
      if (!Number.isFinite(p[3]) || p[3] < last[3]) return false;
      last = p;
    }
    return true;
  }

  _nearLift(x, y) {
    for (const l of this.lifts) if (nearestOnLine(l.pts, x, y).d <= LOCK.NEAR_LIFT_M) return true;
    return false;
  }
}
