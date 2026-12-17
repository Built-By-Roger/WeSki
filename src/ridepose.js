// The rider's pose on the map (#548): skiing or standing, from the phone's own speed reading, the distance between fixes
// and how accurate each fix is. Pure (no DOM, no three.js), so it can be tested on its own.
//  - The phone's speed (coords.speed on the web; the tracking plugin's speed in the phone apps) is measured from the
//    satellite signal itself and does not wander with the position, so it wins when the phone gives one.
//  - Without it, movement within 1.5 times the fix's accuracy counts as standing: GPS drift of a few metres between fixes
//    is not skiing. The distance is the net distance over the last 10 s, so drift cancels out and slow skiing adds up.
//  - Hysteresis: the pose starts at START m/s and ends only below STOP m/s, so it does not flicker around one number.
//  - In the phone apps, the phone's own "standing still" (motion activity, #552, src/activity.js) stands the rider too,
//    unless the phone's speed says otherwise.

export const POSE = {
  START: 1.4,      // m/s: at or above this the rider starts skiing
  STOP: 0.8,       // m/s: below this a skiing rider stands
  SPIKE: 45,       // m/s: faster than this is a GPS jump, not movement
  DRIFT: 1.5,      // drift circle = this times the fix's accuracy (two fixes of a standing skier can be up to 2x apart)
  MIN_R: 3,        // m: smallest drift circle, even when the phone claims a better fix
  MAX_R: 40,       // m: largest drift circle (a worse fix is still compared against 40 m)
  WINDOW_MS: 10000, // without the phone's speed: distance covered over this long
  QUIET_MS: 6000,  // no fix for this long: the rider stands (the phone apps send fixes only after 2 m of movement)
  STILL_MAX: 2,    // m/s: the phone's "standing still" counts unless its own speed is at least this
};

export class RidePose {
  constructor() { this.reset(); }

  reset() {
    this.buf = [];        // [t, x, y] of recent fixes
    this.speed = 0;       // m/s, lightly smoothed
    this.riding = false;
  }

  /** One fix: {t ms, x, y (m, local), acc (m), speed (m/s from the phone, or null), still (the phone's motion activity
   *  says standing still)}. Returns {speed, riding}. */
  update(f) {
    const buf = this.buf, last = buf[buf.length - 1];
    if (last && f.t <= last[0]) return this.state();
    let v;
    if (f.still && !(f.speed >= POSE.STILL_MAX)) v = 0;
    else if (Number.isFinite(f.speed) && f.speed >= 0) v = f.speed;
    else if (!last) v = 0;
    else {
      // the oldest fix in the window (or the last one, after a gap): a net distance, so drift back and forth cancels
      const a = buf.find((p) => f.t - p[0] <= POSE.WINDOW_MS) ?? last;
      const d = Math.hypot(f.x - a[1], f.y - a[2]);
      const r = Math.min(POSE.MAX_R, Math.max(POSE.MIN_R, Number.isFinite(f.acc) ? f.acc * POSE.DRIFT : POSE.MAX_R));
      v = d <= r ? 0 : d / ((f.t - a[0]) / 1000);   // within the accuracy circle: standing
      if (Math.hypot(f.x - last[1], f.y - last[2]) / ((f.t - last[0]) / 1000) > POSE.SPIKE) v = Infinity;
    }
    if (v > POSE.SPIKE) return this.state();     // a jump: ignore this fix
    buf.push([f.t, f.x, f.y]);
    while (buf.length > 2 && f.t - buf[0][0] > POSE.WINDOW_MS) buf.shift();
    this.speed = last ? this.speed * 0.4 + v * 0.6 : v;
    if (this.speed < 0.05) this.speed = 0;
    this.riding = this.riding ? this.speed >= POSE.STOP : this.speed >= POSE.START;
    return this.state();
  }

  /** No fix for a while: standing. */
  still() { this.speed = 0; this.riding = false; return this.state(); }

  state() { return { speed: this.speed, riding: this.riding }; }
}

/**
 * The speed sent to the group. Friends' phones draw the skiing pose when it is above 1.2 m/s (src/main.js, friends'
 * `moving`), so it is kept on the right side of that line to show friends the same pose as the rider's own map, also
 * on app versions that only know the speed.
 */
export const sharedSpeed = (speed, riding) => Math.min(60, riding ? Math.max(speed, 1.3) : Math.min(speed, 1.2));
