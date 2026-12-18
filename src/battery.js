// Battery (#552). In the phone apps the battery level, charging and Low Power Mode / Battery Saver come from
// ios-beta/PhoneSensorsPlugin.*; on the website only Chrome (Android, computers) tells the level and charging, through
// navigator.getBattery. Two separate answers, each with a margin so they do not flick on and off:
//  - saver: the battery is low or the phone saves power: fewer position updates (phone apps) and a lighter map;
//  - low: the battery itself is low (not just Low Power Mode): the flag "battery low" that a skier may choose to share
//    with their group. Only the flag is ever shared, never the level or its history.

export const BATTERY = {
  LOW: 0.2,         // at or below this share (not charging) the battery is low
  BACK: 0.25,       // and it is low until it is back above this, or charging
};

export class BatteryWatch {
  constructor() { this.low = false; this.saver = false; this.known = false; }

  /** {level: 0..1 or null, charging: bool or null, lowPower: bool or null}. Returns {low, saver, changed}. */
  update({ level = null, charging = null, lowPower = null } = {}) {
    const was = this.low, wasSaver = this.saver;
    const lvl = Number.isFinite(level) && level >= 0 && level <= 1 ? level : null;
    if (charging === true || lvl == null) this.low = false;
    else this.low = this.low ? lvl < BATTERY.BACK : lvl <= BATTERY.LOW;
    this.saver = this.low || lowPower === true;
    this.known = lvl != null || lowPower != null;
    return { low: this.low, saver: this.saver, changed: was !== this.low || wasSaver !== this.saver };
  }
}

/** What the saver changes: the phone apps' tracking plugin sends a position only after this many metres of movement. */
export const gpsStep = (saver) => (saver ? 8 : 2);

/** The flag sent to the group with each position: only when the skier switched the warning on. */
export const shareLowBattery = (low, warnOn) => !!(warnOn && low);
