// The phone's own guess of what its owner is doing (#552): iPhone Core Motion activity and Android Activity Recognition
// (ios-beta/PhoneSensorsPlugin.*), as {t, kind, conf}. Only the phone apps have it, and only once the skier allowed motion
// sensors. Pure, so the rules can be tested on their own. The rules are careful on purpose, because a phone often calls
// a chairlift or a smooth fast run "in a car" and a gentle glide "standing still":
//  - standing still: the rider figure stands, and slow movement is not a run, but never on a lift;
//  - walking: slow movement downhill (the village, the car park) is not counted as skiing;
//  - in a car: counted as driving only off the map, or more than REACH metres from every run and lift.

export const ACT = {
  MIN_CONF: 0.5,     // a guess the phone is less sure of than this is ignored
  HOLD_MS: 20000,    // a guess counts for this long after it arrived (the phone reports changes, not a steady stream)
  REACH: 80,         // m: "in a car" this close to a run or lift may be a lift or a fast run, so it does not count
  WALK_MAX: 3,       // m/s: faster than this is not walking, whatever the phone says
  STILL_MAX: 1.5,    // m/s: faster than this is not standing still (a smooth chair, a glide)
};

const KINDS = new Set(['still', 'walk', 'run', 'car', 'bike', 'unknown']);

export class ActivityGate {
  constructor() { this.last = null; }

  /** One reading from the phone: {t ms, kind: still | walk | run | car | bike | unknown, conf 0..1}. */
  update(s) {
    if (!s || !Number.isFinite(s.t) || !KINDS.has(s.kind)) return;
    // an unsure or unknown reading means the phone no longer knows: forget the last one
    this.last = s.kind !== 'unknown' && s.conf >= ACT.MIN_CONF ? { t: s.t, kind: s.kind } : null;
  }

  /** The current guess at time t (ms), or null. */
  kindAt(t) { return this.last && t - this.last.t <= ACT.HOLD_MS && t >= this.last.t - 2000 ? this.last.kind : null; }
}

/**
 * What the tracker and the rider pose take from the guess: 'still' | 'walk' | 'car' | null.
 * ctx: {inBounds (on the map's terrain), nearSki (within REACH of a run or lift), onLift, speed (m/s)}.
 */
export function activityFor(kind, { inBounds = false, nearSki = true, onLift = false, speed = 0 } = {}) {
  if (!kind || onLift) return null;
  if (kind === 'still') return speed > ACT.STILL_MAX ? null : 'still';
  if (kind === 'walk') return speed > ACT.WALK_MAX ? null : 'walk';
  if (kind === 'car') return !inBounds || !nearSki ? 'car' : null;
  return null;
}

/** True when (x, y) is within `reach` metres of a run or lift line of the resort. */
export function nearSkiing(resort, x, y, reach = ACT.REACH) {
  for (const list of [resort?.trails || [], resort?.lifts || []]) {
    for (const l of list) {
      const p = l.pts;
      if (!p || p.length < 4) continue;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const ax = p[i], ay = p[i + 1], bx = p[i + 2], by = p[i + 3];
        if (x < Math.min(ax, bx) - reach || x > Math.max(ax, bx) + reach || y < Math.min(ay, by) - reach || y > Math.max(ay, by) + reach) continue;
        const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
        const k = l2 ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
        if (Math.hypot(x - ax - dx * k, y - ay - dy * k) <= reach) return true;
      }
    }
  }
  return false;
}
