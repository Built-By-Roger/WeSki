// Phone sensors (#552): the height fusion with the barometer and GPS height, the motion-activity rules, battery saving,
// the compass maths and the sensor switchboard, with recorded-like and made-up readings. Not tried on a real phone.
import { describe, it, expect, vi } from 'vitest';
import { HeightFusion, HEIGHT } from '../src/height.js';
import { ActivityGate, activityFor, nearSkiing, ACT } from '../src/activity.js';
import { BatteryWatch, gpsStep, shareLowBattery } from '../src/battery.js';
import { headingFromOrientation, CompassSmoother, COMPASS } from '../src/compass.js';
import { createSensors, sensorOn, motionState } from '../src/sensors.js';
import { RidePose } from '../src/ridepose.js';
import { Tracker, ST } from '../src/tracker.js';
import { newRoom, applyMessage, publicState } from '../worker/room.js';

// a repeatable "random" wobble, like GPS and terrain noise
const noise = (i, m) => (Math.sin(i * 12.9898) * 43758.5453 % 1) * m;

describe('height fusion', () => {
  it('is the ground height on the map when nothing else is known (as before)', () => {
    const h = new HeightFusion();
    expect(h.fix({ t: 0, alt: NaN, ground: 1200 })).toBe(1200);
    expect(h.fix({ t: 1000, alt: NaN, ground: 1195 })).toBe(1195);
    expect(h.steadyAt(1000)).toBe(false);
  });

  it('leans on the GPS height only a little, by its accuracy, once its offset is learned', () => {
    const h = new HeightFusion();
    // Android: GPS height from the ellipsoid, 30 m above sea level here; the ground says 1000
    for (let i = 0; i < 60; i++) h.fix({ t: i * 1000, alt: 970 + noise(i, 10), altAcc: 10, ground: 1000 });
    expect(h.bias).toBeCloseTo(30, -1);
    const z = h.fix({ t: 61000, alt: 970, altAcc: 10, ground: 1000 });
    expect(Math.abs(z - 1000)).toBeLessThan(1);
  });

  it('takes the learned offset off the GPS height away from the map', () => {
    const h = new HeightFusion();
    for (let i = 0; i < 120; i++) h.fix({ t: i * 1000, alt: 1470, altAcc: 8, ground: 1500 });
    let z;
    for (let i = 0; i < 20; i++) z = h.fix({ t: 121000 + i * 1000, alt: 1370, altAcc: 8, ground: NaN });   // drove 100 m down
    expect(Math.abs(z - 1400)).toBeLessThan(2);
  });

  it('ignores a GPS height the phone marks as invalid or too inaccurate', () => {
    const h = new HeightFusion();
    expect(h.fix({ t: 0, alt: 0, altAcc: -1, ground: NaN })).toBeNaN();      // iPhone: -1 = no valid height
    expect(h.fix({ t: 1000, alt: 50, altAcc: 200, ground: NaN })).toBeNaN();
    expect(h.fix({ t: 2000, alt: 800, altAcc: 10, ground: NaN })).toBe(800);
  });

  it('with the barometer, follows height changes steadily, without the ground’s wobble', () => {
    // skiing 300 m down in 300 s; the ground height wobbles ±3 m with the GPS position, the barometer ±0.2 m
    const h = new HeightFusion();
    let worst = 0;
    for (let i = 0; i <= 300; i++) {
      const t = i * 1000, truth = 2000 - i;
      h.baro(t - 300, truth - 2000 + noise(i + 7, 0.2));
      const z = h.fix({ t, alt: truth - 20 + noise(i + 3, 15), altAcc: 15, ground: truth + noise(i, 3) });
      if (i > 30) worst = Math.max(worst, Math.abs(z - truth));
    }
    expect(h.steadyAt(300000)).toBe(true);
    expect(worst).toBeLessThan(2.5);
  });

  it('keeps the barometer offset in step with slow weather changes', () => {
    // standing still for an hour while the air pressure drifts by the equivalent of 15 m
    const h = new HeightFusion();
    let z;
    for (let i = 0; i <= 3600; i++) {
      const t = i * 1000;
      h.baro(t, (15 * i) / 3600);
      z = h.fix({ t, alt: NaN, ground: 1800 + noise(i, 2) });
    }
    expect(Math.abs(z - 1800)).toBeLessThan(2);
  });

  it('on a lift, carries the real height of the chair above the ground', () => {
    // a chair 12 m above the ground halfway up; on the snow before it the barometer was matched to the ground
    const h = new HeightFusion();
    for (let i = 0; i < 60; i++) { h.baro(i * 1000, 0); h.fix({ t: i * 1000, alt: NaN, ground: 1000 }); }
    let z;
    for (let i = 0; i < 120; i++) {
      const t = 60000 + i * 1000, chair = 1000 + i * 2, ground = chair - Math.min(12, i);   // rising 2 m/s, up to 12 m above
      h.baro(t, chair - 1000);
      z = h.fix({ t, alt: NaN, ground, onLift: true });
    }
    expect(Math.abs(z - 1238)).toBeLessThan(2);
  });

  it('ignores a single barometer glitch, but starts again from a change that stays', () => {
    const h = new HeightFusion();
    for (let i = 0; i < 30; i++) { h.baro(i * 1000, 0); h.fix({ t: i * 1000, alt: NaN, ground: 1500 }); }
    h.baro(30000, 40);                                       // a cabin door slams
    expect(h.fix({ t: 30100, alt: NaN, ground: 1500 })).toBeCloseTo(1500, 0);
    h.baro(31000, 0);
    // the sensor restarts from another zero: three in a row means it is real, and the height stays right
    for (let i = 0; i < HEIGHT.BARO_JUMPS + 2; i++) h.baro(32000 + i * 1000, -500);
    expect(Math.abs(h.fix({ t: 37000, alt: NaN, ground: 1500 }) - 1500)).toBeLessThan(1);
  });

  it('falls back to the ground and GPS once the barometer stops', () => {
    const h = new HeightFusion();
    for (let i = 0; i < 10; i++) { h.baro(i * 1000, 5); h.fix({ t: i * 1000, alt: NaN, ground: 900 }); }
    expect(h.steadyAt(10000)).toBe(true);
    expect(h.steadyAt(10000 + HEIGHT.BARO_STALE_MS)).toBe(false);
    expect(h.fix({ t: 20000, alt: NaN, ground: 880 })).toBe(880);
  });
});

describe('motion activity rules', () => {
  it('keeps a sure reading for a while and forgets unsure or unknown ones', () => {
    const g = new ActivityGate();
    g.update({ t: 0, kind: 'walk', conf: 0.9 });
    expect(g.kindAt(5000)).toBe('walk');
    expect(g.kindAt(ACT.HOLD_MS + 1)).toBe(null);
    g.update({ t: 1000, kind: 'still', conf: 0.3 });
    expect(g.kindAt(1500)).toBe(null);
    g.update({ t: 2000, kind: 'car', conf: 0.6 });
    g.update({ t: 3000, kind: 'unknown', conf: 0.9 });
    expect(g.kindAt(3500)).toBe(null);
    g.update({ t: 4000, kind: 'flying', conf: 1 });          // not a kind: ignored
    expect(g.kindAt(4500)).toBe(null);
  });

  it('never counts anything on a lift, and "in a car" only away from the runs and lifts', () => {
    expect(activityFor('car', { inBounds: true, nearSki: true })).toBe(null);     // a chair or a fast run can look like a car
    expect(activityFor('car', { inBounds: true, nearSki: false })).toBe('car');
    expect(activityFor('car', { inBounds: false })).toBe('car');
    expect(activityFor('still', { onLift: true })).toBe(null);
    expect(activityFor('still', { speed: 0.5 })).toBe('still');
    expect(activityFor('still', { speed: 6 })).toBe(null);                         // a smooth glide is not standing
    expect(activityFor('walk', { speed: 1.4 })).toBe('walk');
    expect(activityFor('walk', { speed: 8 })).toBe(null);
    expect(activityFor('run', {})).toBe(null);
    expect(activityFor(null, {})).toBe(null);
  });

  it('knows when a spot is near a run or a lift', () => {
    const resort = { trails: [{ pts: [0, 0, 1000, 0] }], lifts: [{ pts: [0, 500, 0, 1500] }] };
    expect(nearSkiing(resort, 500, 50)).toBe(true);
    expect(nearSkiing(resort, 30, 1000)).toBe(true);
    expect(nearSkiing(resort, 500, 300)).toBe(false);
    expect(nearSkiing({}, 0, 0)).toBe(false);
  });
});

describe('tracker with the phone sensors', () => {
  // a flat-coordinates stand-in for the map: 1 degree = 100 km, the ground falls 1 m per 10 m east
  const geo = { toLocal: (lat, lon) => [lon * 1e5, lat * 1e5], inBounds: () => true, elev: (x) => 2000 - x / 10 };
  const fixAt = (x, y, t, extra = {}) => ({ lat: y / 1e5, lon: x / 1e5, acc: 6, t, ...extra });

  it('does not count walking slowly downhill as a run when the phone says walking', () => {
    const plain = new Tracker(geo), walk = new Tracker(geo);
    // a steep village street: 1.4 m/s, 0.3 m down every second
    for (let i = 0; i < 300; i++) {
      plain.add(fixAt(i * 1.4, 0, i * 1000, { z: 2000 - i * 0.3 }));
      walk.add(fixAt(i * 1.4, 0, i * 1000, { z: 2000 - i * 0.3, act: 'walk' }));
    }
    expect(plain.stats.runCount).toBe(1);   // without the activity, 420 m down at walking pace looks like a run
    expect(walk.stats.runCount).toBe(0);
  });

  it('does not count driving down the road home', () => {
    const tr = new Tracker(geo);
    for (let i = 0; i < 120; i++) tr.add(fixAt(i * 15, 0, i * 1000, { act: 'car' }));
    expect(tr.stats.runCount).toBe(0);
    expect(tr.stats.skiDist).toBe(0);
  });

  it('standing still counts as idle, skiing past a "still" reading does not', () => {
    const tr = new Tracker(geo);
    for (let i = 0; i < 60; i++) tr.add(fixAt(i * 8, 0, i * 1000, { act: activityFor('still', { speed: 8 }) }));
    expect(tr.state).toBe(ST.SKI);
  });

  it('sees a lift ride sooner with barometer heights', () => {
    // standing at the bottom, then rising 1 m/s on a lift the map does not know
    const when = (steady) => {
      const tr = new Tracker(geo);
      let t = 0;
      for (let i = 0; i < 20; i++, t += 1000) tr.add(fixAt(0, 0, t, { z: 2000, steady }));
      for (let i = 1; i < 60; i++, t += 1000) {
        tr.add(fixAt(0, i * 3, t, { z: 2000 + i, steady }));
        if (tr.state === ST.LIFT) return i;
      }
      return Infinity;
    };
    const fast = when(true), slow = when(false);
    expect(fast).toBeLessThan(slow);
    expect(fast).toBeLessThanOrEqual(8);
  });

  it('gives steadier vertical metres with fused barometer heights than with the wobbly ground alone', () => {
    // a 300 m descent at 10 m/s along a 3 km slope, with the ground height wobbling ±3 m with each GPS position
    const ground = new Tracker(geo), fused = new Tracker(geo), h = new HeightFusion();
    for (let i = 0; i <= 300; i++) {
      const t = i * 1000, x = i * 10, truth = 2000 - x / 10, g = truth + noise(i, 6) - 3;
      h.baro(t, truth - 2000 + noise(i + 5, 0.3));
      const z = h.fix({ t, alt: NaN, ground: g });
      ground.add(fixAt(x, 0, t, { z: g }));
      fused.add(fixAt(x, 0, t, { z, steady: h.steadyAt(t) }));
    }
    const errGround = Math.abs(ground.stats.vert - 300), errFused = Math.abs(fused.stats.vert - 300);
    expect(errFused).toBeLessThan(15);
    expect(errFused).toBeLessThan(errGround / 3);
  });
});

describe('rider pose and motion activity', () => {
  it('the phone’s "standing still" stands the rider even when GPS drifts', () => {
    const pose = new RidePose();
    let riding = false;
    for (let i = 0; i < 30; i++) riding = pose.update({ t: i * 1000, x: (i % 2) * 20, y: 0, acc: 5, speed: null, still: true }).riding;
    expect(riding).toBe(false);
  });

  it('but not when the phone’s own speed says it is moving', () => {
    const pose = new RidePose();
    let riding = false;
    for (let i = 0; i < 10; i++) riding = pose.update({ t: i * 1000, x: i * 6, y: 0, acc: 5, speed: 6, still: true }).riding;
    expect(riding).toBe(true);
  });
});

describe('battery', () => {
  it('turns low at 20% and back above 25%, or when charging', () => {
    const b = new BatteryWatch();
    expect(b.update({ level: 0.5, charging: false }).low).toBe(false);
    expect(b.update({ level: 0.2, charging: false })).toMatchObject({ low: true, saver: true, changed: true });
    expect(b.update({ level: 0.23, charging: false })).toMatchObject({ low: true, changed: false });
    expect(b.update({ level: 0.26, charging: false }).low).toBe(false);
    b.update({ level: 0.1, charging: false });
    expect(b.update({ level: 0.1, charging: true }).low).toBe(false);
  });

  it('saves power in Low Power Mode without telling the group the battery is low', () => {
    const b = new BatteryWatch();
    expect(b.update({ level: 0.8, charging: false, lowPower: true })).toMatchObject({ low: false, saver: true });
    expect(b.update({ level: null, lowPower: null })).toMatchObject({ low: false, saver: false });
    expect(b.known).toBe(false);
  });

  it('asks for fewer positions while saving, and shares the flag only when switched on', () => {
    expect(gpsStep(false)).toBe(2);
    expect(gpsStep(true)).toBeGreaterThan(2);
    expect(shareLowBattery(true, false)).toBe(false);
    expect(shareLowBattery(true, true)).toBe(true);
    expect(shareLowBattery(false, true)).toBe(false);
  });

  it('the group keeps only the flag, never a level', () => {
    const room = newRoom('ABCDEF', 0);
    const id = applyMessage(room, null, { t: 'hello', id: 'member-0001', name: 'A', avatar: 'girl-ski', color: '#00aaff' }, 1).join;
    applyMessage(room, id, { t: 'share', on: true }, 2);
    applyMessage(room, id, { t: 'pos', lat: 44.9, lon: -72.5, lowBat: true, level: 0.12 }, 3);
    expect(room.members[id].pos.lowBat).toBe(true);
    expect(room.members[id].pos.level).toBeUndefined();
    expect(publicState(room, new Set([id]), 4).members.find((m) => m.id === id).pos.lowBat).toBe(true);
    applyMessage(room, id, { t: 'pos', lat: 44.9, lon: -72.5, lowBat: 'yes' }, 5);
    expect(room.members[id].pos.lowBat).toBeUndefined();
  });
});

describe('compass', () => {
  it('reads the iPhone’s own compass heading', () => {
    expect(headingFromOrientation({ webkitCompassHeading: 123 })).toBe(123);
    expect(headingFromOrientation({ webkitCompassHeading: 350 }, 90)).toBe(80);
  });

  it('works out the heading from absolute orientation, flat and held up', () => {
    const near = (a, b) => expect(Math.abs(((a - b + 540) % 360) - 180)).toBeLessThan(0.5);
    near(headingFromOrientation({ absolute: true, alpha: 0, beta: 0, gamma: 0 }), 0);     // flat, top to the north
    near(headingFromOrientation({ absolute: true, alpha: 90, beta: 0, gamma: 0 }), 270);  // alpha turns anticlockwise
    near(headingFromOrientation({ absolute: true, alpha: 270, beta: 90, gamma: 0 }), 90); // held up, the back to the east
    near(headingFromOrientation({ absolute: true, alpha: 180, beta: 80, gamma: 0 }), 180);   // held up, facing south
    expect(headingFromOrientation({ absolute: false, alpha: 10, beta: 0, gamma: 0 })).toBe(null);
    expect(headingFromOrientation({ absolute: true, alpha: null, beta: 0, gamma: 0 })).toBe(null);
  });

  it('smooths through north, ignores poor readings and draws only real turns', () => {
    const c = new CompassSmoother();
    c.update(0, 350);
    const d = c.update(100, 10);
    expect(d > 350 || d < 10).toBe(true);
    expect(c.update(200, 90, COMPASS.MAX_ACC + 10)).toBe(null);
    expect(c.turned()).toBe(true);
    c.update(300, d + 1);
    expect(c.turned()).toBe(false);
    expect(c.radAt(300 + COMPASS.FRESH_MS + 1)).toBe(null);
    expect(c.radAt(400)).toBeCloseTo((c.deg * Math.PI) / 180);
  });
});

describe('sensor switches: on by default (owner, 2026-12-17)', () => {
  it('a switch never touched is on, also for a skier who had the version where they started off', () => {
    // the earlier version never stored an "off" by itself: nothing stored means never touched
    expect(sensorOn(null)).toBe(true);
    expect(sensorOn(undefined)).toBe(true);
    expect(sensorOn(true)).toBe(true);
    expect(sensorOn(1765900000000)).toBe(true);      // motion: the time it was allowed
  });

  it('a switch the skier turned off stays off', () => {
    expect(sensorOn(false)).toBe(false);
  });

  it('motion sensors: on, the phone asked first; a no from the skier or the phone is kept', () => {
    expect(motionState(null)).toBe('ask');             // new skier, or never answered the old question
    expect(motionState(undefined)).toBe('ask');
    expect(motionState(1765900000000)).toBe('on');     // allowed (now or with the old two-button question)
    expect(motionState(false)).toBe('off');            // turned off, "No thanks", or the phone said no
  });

  it('on the website the compass question is answered, refused, or could not be asked', async () => {
    const ask = (requestPermission) => createSensors({}, { DeviceOrientationEvent: { requestPermission }, navigator: {} }).askCompass();
    expect(await ask(async () => 'granted')).toBe(true);
    expect(await ask(async () => 'denied')).toBe(false);
    expect(await ask(async () => { throw new Error('needs a tap'); })).toBe(null);
  });
});

describe('sensor switchboard', () => {
  function fakeNative() {
    const started = [], stopped = [];
    return {
      started, stopped,
      available: async () => ({ baro: true, activity: true, heading: true, battery: true }),
      askMotion: async () => ({ granted: true }),
      start: async (kind, opts, cb) => { started.push([kind, opts]); cb({ t: 1, kind }); return () => stopped.push(kind); },
    };
  }

  it('starts and stops each kind in the phone apps as asked', async () => {
    const native = fakeNative(), got = [];
    const on = { baro: (r) => got.push(r), activity: (r) => got.push(r), heading: () => {}, battery: () => {} };
    const s = createSensors(on, { SkiWithMeSensors: native });
    s.want({ motion: true, compass: true, battery: true, place: { lat: 45, lon: 7 } });
    s.want({ motion: true, compass: true, battery: true });        // asking again starts nothing twice
    await vi.waitFor(() => expect(native.started.length).toBe(4));
    expect(native.started.find(([k]) => k === 'heading')[1]).toEqual({ lat: 45, lon: 7 });
    s.want({ motion: false, compass: false, battery: true });
    await vi.waitFor(() => expect(native.stopped.sort()).toEqual(['activity', 'baro', 'heading']));
    expect(s.running()).toEqual(['battery']);
    expect(got.map((r) => r.kind).sort()).toEqual(['activity', 'baro']);
    expect(s.compassNeedsAsk()).toBe(false);
  });

  it('on the website: no motion sensors, the compass from orientation events, asked first on an iPhone', async () => {
    const listeners = {};
    const g = {
      addEventListener: (type, f) => { listeners[type] = f; },
      removeEventListener: (type) => { delete listeners[type]; },
      DeviceOrientationEvent: { requestPermission: async () => 'granted' },
      navigator: {},
      screen: { orientation: { angle: 0 } },
    };
    const headings = [];
    const s = createSensors({ heading: (r) => headings.push(r.deg) }, g);
    expect(s.native).toBe(false);
    expect(s.compassNeedsAsk()).toBe(true);
    expect(await s.askCompass()).toBe(true);
    expect((await s.askMotion()).granted).toBe(false);
    s.want({ motion: true, compass: true });
    expect(s.running()).toEqual(['heading']);
    listeners.deviceorientation({ webkitCompassHeading: 42 });
    expect(headings).toEqual([42]);
    s.want({ compass: false });
    await vi.waitFor(() => expect(listeners.deviceorientation).toBeUndefined());
  });

  it('Android Chrome: absolute orientation and the battery level', async () => {
    const listeners = {}, battery = { level: 0.15, charging: false, addEventListener: () => {}, removeEventListener: () => {} };
    const g = {
      ondeviceorientationabsolute: null,
      addEventListener: (type, f) => { listeners[type] = f; },
      removeEventListener: () => {},
      navigator: { getBattery: async () => battery },
    };
    const got = [];
    const s = createSensors({ battery: (r) => got.push(r), heading: () => {} }, g);
    s.want({ compass: true, battery: true });
    expect(listeners.deviceorientationabsolute).toBeTypeOf('function');
    await vi.waitFor(() => expect(got).toEqual([{ level: 0.15, charging: false, lowPower: null }]));
  });
});
