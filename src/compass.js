// Which way the skier faces while standing (#552): the "You" figure on the map turns with the phone. Website: the
// phone's orientation sensor (DeviceOrientation; the iPhone asks for motion and orientation access the first time it
// is switched on). Phone apps: the phone's own heading (ios-beta/PhoneSensorsPlugin.*). Only while the map is open.
// Pure, so the maths can be tested on its own. Headings are degrees clockwise from north here, radians on the map.

export const COMPASS = {
  MAX_ACC: 45,      // degrees: a reading less accurate than this is ignored (near metal, a lift tower, a magnet)
  SMOOTH: 0.35,     // share of each new reading (the rest is the previous heading), so the figure does not shake
  MIN_TURN: 4,      // degrees: smaller turns are not drawn
  FRESH_MS: 3000,   // a heading older than this is not used
};

const RAD = Math.PI / 180;
const wrap = (d) => ((d % 360) + 360) % 360;

/**
 * Heading in degrees from a DeviceOrientation event, or null. iPhone Safari gives webkitCompassHeading directly. Other
 * browsers give alpha, beta and gamma against north (deviceorientationabsolute): the heading is the way the top of the
 * phone points when it lies flat, and the way its back points when it is held up, whichever is nearer level.
 * screenAngle: the screen's rotation (screen.orientation.angle), for a phone held sideways.
 */
export function headingFromOrientation(e, screenAngle = 0) {
  if (!e) return null;
  if (Number.isFinite(e.webkitCompassHeading)) return wrap(e.webkitCompassHeading + screenAngle);
  if (!e.absolute || ![e.alpha, e.beta, e.gamma].every(Number.isFinite)) return null;
  const a = e.alpha * RAD, b = e.beta * RAD, g = e.gamma * RAD;
  const cA = Math.cos(a), sA = Math.sin(a), cB = Math.cos(b), sB = Math.sin(b), cG = Math.cos(g), sG = Math.sin(g);
  // the phone's axes on the ground (east, north), from the rotation alpha (z), beta (x'), gamma (y'')
  const top = [-sA * cB, cA * cB];
  const back = [-(cA * sG + sA * sB * cG), -(sA * sG - cA * sB * cG)];
  const flat = Math.hypot(top[0], top[1]) >= Math.hypot(back[0], back[1]);
  const [east, north] = flat ? top : back;
  return wrap(Math.atan2(east, north) / RAD + (flat ? screenAngle : 0));
}

/** Smooths headings (through north without a jump) and tells when the turn is big enough to draw. */
export class CompassSmoother {
  constructor() { this.deg = null; this.t = 0; this.drawn = null; }

  /** A reading: t (ms), deg, acc (degrees, or null). Returns the smoothed heading in degrees, or null if ignored. */
  update(t, deg, acc = null) {
    if (!Number.isFinite(deg) || (Number.isFinite(acc) && (acc < 0 || acc > COMPASS.MAX_ACC))) return null;
    if (this.deg == null || t - this.t > COMPASS.FRESH_MS) this.deg = wrap(deg);
    else {
      const diff = ((deg - this.deg + 540) % 360) - 180;
      this.deg = wrap(this.deg + diff * COMPASS.SMOOTH);
    }
    this.t = t;
    return this.deg;
  }

  /** The heading on the map (radians) at time t, or null when there is none recent. */
  radAt(t) { return this.deg != null && t - this.t <= COMPASS.FRESH_MS ? this.deg * RAD : null; }

  /** True when the heading turned enough since it was last drawn (and marks it drawn). */
  turned() {
    if (this.deg == null) return false;
    if (this.drawn != null && Math.abs(((this.deg - this.drawn + 540) % 360) - 180) < COMPASS.MIN_TURN) return false;
    this.drawn = this.deg;
    return true;
  }
}
