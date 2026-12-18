// The skier's height (#552): the map's ground height, the GPS height and, in the phone apps, the barometer, combined
// into one steadier number for vertical metres, lift and run detection and the motion lock. Pure (no DOM), so it can be
// tested with recorded or made-up readings.
//  - The map's ground height (from LiDAR or the terrain model) is the best absolute height for someone on the snow, but
//    it wobbles by a few metres with every GPS position on a slope, and is the ground, not the chair, on a lift.
//  - The GPS height is noisier (10 to 20 m) and on Android is measured from the ellipsoid, not sea level (tens of metres
//    apart in places), so its offset from the ground is learned while the skier is on the snow and taken off.
//  - The barometer (iPhone barometric altimeter, Android pressure sensor) gives only height changes since it started,
//    but very steadily (well under a metre). Its offset to the absolute height above is followed slowly, so weather
//    changes in air pressure (a few metres an hour) do not build up.
// Without a barometer (the website, phones without one) the height is the ground height where the map has terrain,
// leaning a little on the GPS height by its accuracy, and the smoothed GPS height away from the map, as before.

export const HEIGHT = {
  GROUND_SIGMA: 4,      // m: the map's ground height under a skier (terrain model plus GPS position error on a slope)
  LIFT_SIGMA: 20,       // m: the ground under someone on a lift (chairs and cabins ride above it)
  GPS_SIGMA: 15,        // m: GPS height when the phone gives no accuracy for it
  GPS_MIN_SIGMA: 3,     // m: no GPS height is trusted more than this, whatever the phone claims
  GPS_MAX_ACC: 60,      // m: a GPS height with a worse accuracy is not used
  BIAS_TAU_S: 120,      // s: the GPS height's offset from the ground is learned over about this long
  BARO_TAU_S: 40,       // s: the barometer's offset follows the absolute height over about this long
  BARO_STALE_MS: 5000,  // no barometer reading for this long: ground and GPS alone
  BARO_JUMP: 12,        // m/s: a barometer change faster than this is a glitch (a cabin door, a gust), not movement
  BARO_JUMPS: 3,        // this many glitches in a row: the new reading is real (start again from it)
  SMOOTH_TAU_S: 3,      // s: GPS-only height (off the map, no barometer) is smoothed over about this long
};

const finite = Number.isFinite;

export class HeightFusion {
  constructor() { this.reset(); }

  reset() {
    this.bias = null;     // ground minus GPS height, learned on the snow
    this.biasN = 0;
    this.off = null;      // absolute height minus the barometer's relative height
    this.b = null;        // last accepted barometer reading {t, rel}
    this.jumps = 0;
    this.h = NaN;         // last fused height
    this.t = null;        // time of the last fix
  }

  /** A barometer reading: t (ms), rel (m, height change since the barometer started; any fixed start). */
  baro(t, rel) {
    if (!finite(t) || !finite(rel)) return;
    const b = this.b;
    if (b && t <= b.t) return;
    if (b && t - b.t < HEIGHT.BARO_STALE_MS && Math.abs(rel - b.rel) / Math.max(0.2, (t - b.t) / 1000) > HEIGHT.BARO_JUMP) {
      if (++this.jumps < HEIGHT.BARO_JUMPS) return;
      this.off = null;    // it stayed there: start again from the next fix
    }
    this.jumps = 0;
    if (b && t - b.t >= HEIGHT.BARO_STALE_MS) this.off = null;   // after a gap the sensor may have restarted
    // keep the fused height moving with the barometer between fixes
    if (this.off != null && finite(this.h)) this.h = rel + this.off;
    this.b = { t, rel };
  }

  /** True while barometer readings arrive: heights are then steady enough for quicker lift and run detection. */
  steadyAt(t) { return !!this.b && t - this.b.t < HEIGHT.BARO_STALE_MS && this.off != null; }

  /**
   * One position: {t ms, alt (GPS height, m, or NaN), altAcc (m, or null), ground (map height there, or NaN), onLift}.
   * Returns the fused height (m), or NaN when nothing is known yet.
   */
  fix({ t, alt, altAcc, ground, onLift = false }) {
    const dt = this.t == null ? 1 : Math.max(0, (t - this.t) / 1000);
    this.t = t;
    const gOk = finite(ground);
    const aOk = finite(alt) && !(altAcc > HEIGHT.GPS_MAX_ACC) && !(altAcc < 0);   // iPhone: -1 = no valid height
    const sG = onLift ? HEIGHT.LIFT_SIGMA : HEIGHT.GROUND_SIGMA;
    const sA = finite(altAcc) && altAcc > 0 ? Math.max(HEIGHT.GPS_MIN_SIGMA, altAcc) : HEIGHT.GPS_SIGMA;
    // the GPS height's offset from the ground (sea level against the ellipsoid, the receiver's own error)
    if (gOk && aOk && !onLift) {
      this.biasN++;
      const d = ground - alt;
      this.bias = this.bias == null ? d : this.bias + (d - this.bias) * Math.min(1, Math.max(1 / this.biasN, dt / HEIGHT.BIAS_TAU_S));
    }
    let m, s;
    if (gOk && aOk && this.bias != null) {
      const wG = 1 / (sG * sG), wA = 1 / (sA * sA);
      m = (ground * wG + (alt + this.bias) * wA) / (wG + wA);
      s = Math.sqrt(1 / (wG + wA));
    } else if (gOk) { m = ground; s = sG; } else if (aOk) { m = alt + (this.bias ?? 0); s = sA; }

    if (this.b && t - this.b.t < HEIGHT.BARO_STALE_MS) {
      const rel = this.b.rel;
      if (m != null) {
        if (this.off == null) this.off = m - rel;
        else {
          const w = Math.min(1, (HEIGHT.GROUND_SIGMA * HEIGHT.GROUND_SIGMA) / (s * s));
          this.off += (m - (rel + this.off)) * Math.min(1, (dt / HEIGHT.BARO_TAU_S) * w);
        }
      }
      if (this.off != null) return (this.h = rel + this.off);
    }
    if (m == null) return this.h;
    if (gOk) return (this.h = m);   // on the map: the ground height leads, as without the fusion
    this.h = finite(this.h) ? this.h + (m - this.h) * Math.min(1, dt / HEIGHT.SMOOTH_TAU_S) : m;
    return this.h;
  }
}
