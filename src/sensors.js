// The phone's other sensors (#552), started and stopped as the app needs them: the barometer and motion activity (phone
// apps only, once the skier allowed motion sensors), the compass (while the map is open) and the battery. In the phone
// apps they come from our own small plugin through window.SkiWithMeSensors (ios-beta/native.js); on the website the
// compass is DeviceOrientation and the battery navigator.getBattery (Chrome only; Safari has neither a battery reading
// nor a barometer or activity for web pages). Readings go to the callbacks; nothing here is sent anywhere.
import { headingFromOrientation } from './compass.js';

/**
 * on: {baro({t, rel}), activity({t, kind, conf}), heading({t, deg, acc}), battery({level, charging, lowPower})}.
 * g: the window (a stand-in in tests).
 */
export function createSensors(on, g = globalThis) {
  const native = g.SkiWithMeSensors || null;
  const running = {};   // kind -> stop function (or a promise of one)
  let avail = null;

  const startNative = (kind, opts) => native.start(kind, opts, (r) => on[kind]?.(r));
  const stop = (kind) => {
    const s = running[kind];
    delete running[kind];
    Promise.resolve(s).then((f) => f?.()).catch(() => {});
  };

  function webCompass() {
    const abs = 'ondeviceorientationabsolute' in g;
    const type = abs ? 'deviceorientationabsolute' : 'deviceorientation';
    const handler = (e) => {
      const deg = headingFromOrientation(e, g.screen?.orientation?.angle ?? g.orientation ?? 0);
      if (deg != null) on.heading?.({ t: Date.now(), deg, acc: Number.isFinite(e.webkitCompassAccuracy) ? e.webkitCompassAccuracy : null });
    };
    g.addEventListener(type, handler);
    return () => g.removeEventListener(type, handler);
  }

  async function webBattery() {
    const b = await g.navigator?.getBattery?.();
    if (!b) return null;
    const send = () => on.battery?.({ level: b.level, charging: b.charging, lowPower: null });
    b.addEventListener('levelchange', send);
    b.addEventListener('chargingchange', send);
    send();
    return () => { b.removeEventListener('levelchange', send); b.removeEventListener('chargingchange', send); };
  }

  return {
    /** True inside the phone apps (barometer, activity and the native heading may be there). */
    native: !!native,
    /** {baro, activity, heading, battery}: what this phone has. Website: the compass and battery are tried as asked. */
    async available() {
      if (!native) return { baro: false, activity: false, heading: 'DeviceOrientationEvent' in g, battery: !!g.navigator?.getBattery };
      avail ??= native.available().catch(() => ({}));
      return avail;
    },
    /** A browser with a permission step (iPhone Safari; newer Chrome answers at once) must ask, and only from a tap. */
    compassNeedsAsk: () => !native && typeof g.DeviceOrientationEvent?.requestPermission === 'function',
    /** Call from a tap. Resolves true when the compass may be used. */
    async askCompass() {
      if (native || typeof g.DeviceOrientationEvent?.requestPermission !== 'function') return true;
      try { return (await g.DeviceOrientationEvent.requestPermission()) === 'granted'; } catch { return false; }
    },
    /** Phone apps: asks for motion access (iPhone Motion & Fitness, Android physical activity). Resolves {granted, baro}. */
    askMotion: () => (native ? native.askMotion().catch(() => ({ granted: false })) : Promise.resolve({ granted: false })),
    /** Start or stop each kind as wanted: {motion: bool, compass: bool, battery: bool, place: {lat, lon} | null}. */
    want({ motion = false, compass = false, battery = false, place = null } = {}) {
      const set = (kind, yes, start) => { if (yes && !running[kind]) running[kind] = start(); else if (!yes && running[kind]) stop(kind); };
      set('baro', motion && !!native, () => startNative('baro'));
      set('activity', motion && !!native, () => startNative('activity'));
      set('heading', compass, () => (native ? startNative('heading', place || {}) : webCompass()));
      set('battery', battery, () => (native ? startNative('battery') : webBattery()));
    },
    /** What is running now (for tests and the frame-rate readout). */
    running: () => Object.keys(running),
  };
}
