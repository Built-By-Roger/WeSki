// The store video (App Store app preview, Google Play's YouTube video): the made-up crew's day at Stowe, taken from the
// app itself one frame at a time on a fake clock, so every movement is smooth whatever the machine's speed.
//
//   npx vite --port 5311 --strictPort            (the app; needs the map: node tools/maps_r2.mjs pull stowe)
//   node tools/embed.mjs --none && npx wrangler dev --port 8787 --var PAYWALL:off     (a local group server)
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/store/video.mjs [scene,scene]     (raw frames: design/store/.video/)
//   node tools/store/video_compose.mjs design/store/music.m4a     (captions, joins, end card, the owner's music: design/store/video/)
//
// Script (owner, 2026-12-02): the app's own start screen dives into Stowe; a group is created and the crew joins; the
// crew live on the map (on the music's drop); finding Maya and skiing the route to her; your ski day tracked live; the logo.
// Scene lengths are whole bars of the music (a bar is 1.924 s, BAR), so every cut lands on a bar line: the cut to the
// live map is the drop. Each scene keeps EXTRA frames past its end, for the cross-fade into the next one. Taps are
// recorded (frame and place) so the finished video can show a touch where the "finger" went down.
/* global window, document */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { CREW, Friend, path as route, latLon, resort, skiDay, tapFixes, replayFixes } from './crew.mjs';
import { INSETS } from './frame.mjs';
import { Router } from '../../src/routing.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const ORIGIN = process.env.SHOTS_ORIGIN || 'http://localhost:5311', GROUPS = process.env.SHOTS_GROUPS || 'http://127.0.0.1:8787';
const LIVE = process.env.SHOTS_LIVE || 'https://skiwithme.cjmcg10.workers.dev';
export const FPS = 30, EXTRA = 10, BAR = 1.924;
export const W = 443, H = 960, SCALE = 2;          // 886 x 1920: Apple's app preview size for 6.9" and 6.5" iPhones
/** Where the music's drop falls in the video (seconds; the scenes are cut to a 124.75 beats-a-minute grid); the
 *  scene that starts there cuts in hard, on the beat. */
export const DROP = 6 * BAR + 0.073;
const bars = (n) => Math.round(n * BAR * FPS);
/**
 * Frames each scene fills (whole bars, so the cuts land on the music's bar lines), the time on its clock, and its
 * captions (*teal*): pos top or bottom, from/to in the scene's own frames.
 */
export const SCENES = {
  open: { frames: Math.round((DROP - 2 * BAR) * FPS), at: '08:58', caps: [] },
  group: { frames: bars(2), at: '09:02', caps: [{ caption: 'Start a group *in seconds*', sub: 'Share the code, your crew joins', pos: 'top', shade: 520 }] },
  crew: { frames: bars(2), at: '10:24', cut: true, caps: [{ caption: 'See your whole crew, *live*', sub: 'Everyone on one 3D map', pos: 'bottom' }] },
  friend: { frames: bars(3.5), at: '11:41', gps: 1, caps: [
    { caption: 'Find them *in seconds*', sub: 'Tap a friend to see where they are', pos: 'top', to: 92 },
    { caption: 'Directions at *your level*', sub: 'Blue runs only? It keeps you on them', pos: 'bottom', from: 98 }] },
  // gps: you move every frame (not every third), so the follow camera stays smooth
  stats: { frames: bars(2.5), at: '12:20', gps: 1, caps: [{ caption: 'Your ski day, *tracked*', sub: 'Speed, vertical and every run as you ski', pos: 'top', shade: 560 }] },
};
/** The end card (drawn by video_compose.mjs): the last bar of the music and its ring-out. */
export const END_FRAMES = Math.round(29.8 * FPS) - Object.values(SCENES).reduce((n, s) => n + s.frames, 0);
const OUT = 'design/store/.video';

const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
const off = (() => {
  const m = new Date(`${today}T12:00:00Z`).toLocaleString('en-US', { timeZone: 'America/New_York', timeZoneName: 'shortOffset' }).match(/GMT([+-])(\d+)/);
  return `${m[1]}${m[2].padStart(2, '0')}:00`;
})();
const at = (hm) => new Date(`${today}T${hm}:00${off}`);
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

let browser;
const live = (r) => {
  const u = new URL(r.request().url());
  try {
    const body = execFileSync('curl', ['-s', '-A', 'weski-build', LIVE + u.pathname + u.search], { maxBuffer: 1 << 26 });
    r.fulfill({ status: 200, contentType: body[0] === 0x7b || body[0] === 0x5b ? 'application/json' : body[0] === 0xff ? 'image/jpeg' : 'image/png', body });
  } catch { r.abort(); }
};

async function phone(scene, url, { store = {}, time = null } = {}) {
  const inset = INSETS.iphone;
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true,
    timezoneId: 'America/New_York', locale: 'en-US', permissions: ['geolocation'], geolocation: { latitude: 44.53, longitude: -72.78 } });
  await context.addInitScript(([v, me, extra, ins]) => {
    const put = (k, x) => localStorage.setItem('weski:' + k, JSON.stringify(x));
    put('installSeen', true); put('ageGate', 'ok'); put('consent', { v, at: Date.now() }); put('trackNoteOff', true); put('profile', me); put('maxDiff', 1);
    for (const k of Object.keys(extra)) put(k, extra[k]);
    window.Capacitor = { isNativePlatform: () => true };
    document.addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style');
      s.textContent = `:root{--sat:${ins.top}px!important;--sab:${ins.bottom}px!important}`;
      document.head.append(s);
    });
  }, [termsV, CREW.you, store, inset]);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await page.clock.install({ time: time || (SCENES[scene].at ? at(SCENES[scene].at) : new Date()) });
  await page.route('**/api/weather**', live);
  // RADAR_MODULE: a worker/radar.js to answer radar requests here (when the app is newer than the live server's radar)
  await page.route('**/api/radar**', process.env.RADAR_MODULE ? async (r) => {
    const { radarResponse } = await import(process.env.RADAR_MODULE);
    const res = await radarResponse(new URL(r.request().url()));
    r.fulfill({ status: res.status, contentType: res.headers.get('content-type') || 'application/json', body: Buffer.from(await res.arrayBuffer()) });
  } : live);
  await page.goto(ORIGIN + url);
  return { context, page, scene, taps: [] };
}
const mapReady = async (page) => {
  await page.waitForFunction(() => document.querySelector('[data-act="weather"]') && !document.querySelector('#app')?.classList.contains('hidden') && window.__map, null, { timeout: 240000 });
  await page.waitForTimeout(3000);
};
const where = async (c, p) => { const [latitude, longitude] = latLon(p.x, p.y); await c.context.setGeolocation({ latitude, longitude, accuracy: 5 }); };
/**
 * A GPS fix handed straight to the app (needs tapFixes before GPS is turned on) with the direction of travel and the
 * speed, as a phone gives them while skiing: the skier then faces down the run instead of keeping an old heading
 * (setGeolocation has no heading, and the app only works one out from moves of more than 3 m).
 */
async function fixAt(c, pos, t) {
  const p = pos(t), q = pos(t + 0.25), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
  const ahead = d > 0.05 ? [dx, dy] : (() => { const r = pos(t + 6); return [r.x - p.x, r.y - p.y]; })();
  const heading = ((Math.atan2(ahead[0], ahead[1]) * 180) / Math.PI + 360) % 360, speed = d > 0.05 ? d / 0.25 : 1.2;
  const [latitude, longitude] = latLon(p.x, p.y);
  await c.page.evaluate(([latitude, longitude, heading, speed]) => window.__onFix?.({ coords: { latitude, longitude, accuracy: 5, altitude: null, heading, speed }, timestamp: Date.now() }), [latitude, longitude, heading, speed]);
}
async function gpsOn(c, p) {
  await where(c, p);
  await c.page.click('#elev'); await c.page.waitForTimeout(2500);
  await c.page.click('[data-act="maphelp"]:has-text("No thanks")').catch(() => {});
  await c.page.waitForFunction(() => !/Finding/.test(document.querySelector('#elev')?.textContent || ''), null, { timeout: 20000 }).catch(() => {});
  await c.page.waitForTimeout(800);
}
/** Look at a map point from a direction (map metres), dist metres away, pitch degrees above the horizon. */
async function view(page, [tx, ty, dist, ax, ay, pitch], height = null) {
  await page.evaluate(([tx, ty, dist, ax, ay, pitch, height]) => {
    const m = window.__map, c = m.controls, t = m.world(tx, ty, 0);
    // the orbit target on the ground (the app pulls a target off the ground towards it on every drawing, which jolts
    // a frame that gets one drawing more than its neighbours); a given height only sets where the camera sits
    t.y = m.groundY(t.x, t.z);
    const a = m.world(tx + ax, ty + ay, 0), dx = a.x - t.x, dz = a.z - t.z, L = Math.hypot(dx, dz);
    const r = Math.cos((pitch * Math.PI) / 180) * dist, h = Math.sin((pitch * Math.PI) / 180) * dist;
    c.target.copy(t); m.cam3.position.set(t.x + (dx / L) * r, (height ?? t.y) + h, t.z + (dz / L) * r); c.update(); m.needsRender = true;
  }, [tx, ty, dist, ax, ay, pitch, height]);
}
/** A camera move: [target x, y, distance, compass angle of the camera from the target (degrees), pitch]. */
const camAt = ([x, y, d, ang, pitch]) => [x, y, d, Math.sin((ang * Math.PI) / 180) * 500, Math.cos((ang * Math.PI) / 180) * 500, pitch];
async function screenOf(page, x, y, lift = 3) {
  return page.evaluate(([x, y, lift]) => {
    const m = window.__map, v = m.world(x, y, lift).project(m.camera), r = m.renderer.domElement.getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  }, [x, y, lift]);
}
/** Tap at a screen point and remember it for the finished video. */
async function tap(c, f, sx, sy) { c.taps.push({ f, x: sx, y: sy }); await c.page.touchscreen.tap(sx, sy); }
async function tapEl(c, f, sel) {
  const b = await c.page.locator(sel).first().boundingBox();
  await tap(c, f, b.x + b.width / 2, b.y + b.height / 2);
}
async function crew(c, names) {
  await c.page.click('#tabs [data-tab="group"]');
  await c.page.click('[data-act="create-group"]'); await c.page.waitForSelector('.bigcode', { timeout: 20000 });
  const code = (await c.page.textContent('.bigcode')).trim();
  await c.page.click('[data-act="close-sheet"]');
  const fr = {};
  for (const n of names) { fr[n] = new Friend(CREW[n], GROUPS); await fr[n].join(code); }
  return fr;
}
/** Real-time warm-up: everyone moving (and seated on lifts) before the frames start. */
async function play(c, fr, plan, T, t0 = -T) {
  for (let t = 0; t <= T; t++) {
    if (plan.you) await where(c, plan.you.pos(t0 + t));
    for (const k of Object.keys(fr)) if (plan[k]) fr[k].at(plan[k].pos(t0 + t), { speed: plan[k].speed, lift: plan[k].kind === 'lift' });
    await c.page.waitForTimeout(1000);
  }
}
/**
 * The frames: pause the page's clock, then for each frame run the scene's step (positions, camera, taps), move the
 * clock on by one frame and take the screen.
 */
async function record(c, fr, plan, step = async () => {}) {
  const n = SCENES[c.scene].frames + EXTRA, dir = path.join(OUT, c.scene);
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const now = await c.page.evaluate(() => Date.now());
  await c.page.clock.pauseAt(now + 1500);
  const started = Date.now();
  for (let f = 0; f < n; f++) {
    const t = f / FPS;
    if (plan.you && f % (SCENES[c.scene].gps || 3) === 0) await (plan.you.facing ? fixAt(c, plan.you.pos, t) : where(c, plan.you.pos(t)));
    if (f % 2 === 0) for (const k of Object.keys(fr)) if (plan[k]) fr[k].at(plan[k].pos(t), { speed: plan[k].speed, lift: plan[k].kind === 'lift' });
    await step(f, t);
    // counted as a touch, so the app draws every frame (untouched it skips some, and a frame shows the last place)
    await c.page.evaluate(() => { if (window.__map) window.__map.lastInput = performance.now(); });
    await c.page.clock.runFor(1000 / FPS);
    await c.page.screenshot({ path: path.join(dir, `${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 94 });
  }
  const time = await c.page.evaluate(() => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/ ?[AP]M$/, ''));
  writeFileSync(path.join(dir, 'scene.json'), JSON.stringify({ frames: n, taps: c.taps, time }));
  console.log(`${c.scene}: ${n} frames in ${Math.round((Date.now() - started) / 1000)} s`);
}
const done = async (c, fr = {}) => { for (const f of Object.values(fr)) f.close(); await c.context.close(); };
const WARM = 20;

const SCENE_RUN = {
  // The app's start screen: SkiWithMe over the globe; Stowe (last visited, first in the list) is picked, Ski Here, and
  // the globe flies in and dives onto the mountain.
  async open() {
    // contribAsked: the map-help question was answered on an earlier day (it would cover the map otherwise)
    const c = await phone('open', '/', { store: { lastResort: 'stowe', contribAsked: false } });
    await where(c, route('trail', 'Lower West Run', { from: 150, speed: 0 }).pos(0));
    await c.page.waitForSelector('[data-act="pick-resort"][data-id="stowe"]', { timeout: 60000 });
    await c.page.waitForTimeout(12000);
    // "Near me" on, as in the pictures (owner, 2026-12-13): A to Z the list starts with names like "3-5 Pigadia"
    await c.page.click('[data-act="near-me"]'); await c.page.waitForTimeout(4000);
    let gps = false;
    await record(c, {}, {}, async (f) => {
      // a moment on the start screen, Stowe; the globe turns to it, then Ski Here
      if (f === 38) await tapEl(c, f, '[data-act="pick-resort"][data-id="stowe"]');
      if (f === 88) await tapEl(c, f, '[data-act="ski-here"][data-id="stowe"]');
      // as the map's buttons come in, the location button turns GPS on (the pill shows the elevation instead of
      // "GPS off"); the scene stays on the whole mountain rather than gliding in to you. No tap mark is drawn for it:
      // the viewer should not see the elevation pill being pressed
      if (!gps && f > 100 && await c.page.evaluate(() => !document.body.classList.contains('flying') && !!document.querySelector('#elev')?.offsetParent)) {
        gps = true; await c.page.evaluate(() => document.querySelector('#elev').click());
      }
      if (gps) await c.page.evaluate(() => { window.__map.camGo = null; });
    });
    await done(c);
  },
  // Group tab, Create Group: the code comes up and Maya, Sam and Jo join one after another.
  async group() {
    const c = await phone('group', '/?skip=stowe'); await mapReady(c.page);
    const plan = { you: route('trail', 'Lower West Run', { from: 150, speed: 0 }) };
    await gpsOn(c, plan.you.pos(0));
    const fr = {}; let code = null;
    await record(c, fr, plan, async (f) => {
      if (f === 6) await tapEl(c, f, '#tabs [data-tab="group"]');
      if (f === 20) await tapEl(c, f, '[data-act="create-group"]');
      if (!code && f > 20) code = (await c.page.textContent('.bigcode').catch(() => null))?.trim() || null;
      for (const [n, at] of [['maya', 42], ['sam', 58], ['jo', 74]]) {
        if (f === at && code) { fr[n] = new Friend(CREW[n], GROUPS); await fr[n].join(code); fr[n].at(route('trail', 'Lower Smugglers', { from: 200, speed: 0 }).pos(0)); }
      }
    });
    await done(c, fr);
  },
  // The crew on Spruce Peak: Sam and Jo share a chair, Maya skis beside the lift, you above her. The camera drifts in.
  async crew() {
    const c = await phone('crew', '/?skip=stowe'); await mapReady(c.page);
    const plan = {
      // you cruise slowly (under the motion lock's 3 m/s, src/motionlock.js), so the screen stays as the app shows it
      you: route('trail', 'Lower West Run', { from: 200, speed: 2.5 }),
      maya: route('trail', 'Lower Smugglers', { from: 270, speed: 7 }),
      sam: route('lift', 'Sunny Spruce Quad', { from: 410, speed: 2.4 }),
      jo: route('lift', 'Sunny Spruce Quad', { from: 410, speed: 2.4, offset: [1, 0] }),
    };
    await gpsOn(c, plan.you.pos(-WARM));
    const fr = await crew(c, ['maya', 'sam', 'jo']);
    await play(c, fr, plan, WARM);
    // aimed at the middle of the crew halfway through the scene (not fixed map metres, which move when the map is rebuilt)
    const half = (SCENES.crew.frames + EXTRA) / FPS / 2, ps = [plan.you, plan.maya, plan.sam].map((q) => q.pos(half));
    const cx = ps.reduce((n, p) => n + p.x, 0) / ps.length, cy = ps.reduce((n, p) => n + p.y, 0) / ps.length;
    const a = [cx, cy - 25, 880, 160, 19], b = [cx + 5, cy, 740, 138, 16];
    await view(c.page, camAt(a));
    await record(c, fr, plan, async (f) => view(c.page, camAt(mix(a, b, ease(f / (SCENES.crew.frames + EXTRA))))));
    await done(c, fr);
  },
  // Tap Maya to see where she is, Directions to her (blue runs only), then ski the route until you reach her.
  async friend() {
    const c = await phone('friend', '/?skip=stowe'); await mapReady(c.page);
    const mayaAt = route('trail', 'Lower Switchback', { from: 40, speed: 0 }).pos(0);
    // you start far up the mountain (1.3 km of blue runs away, three of them), so the directions have real work to do
    const start = route('trail', 'Perry Merrill', { from: 15, speed: 0 }).pos(0);
    const res = new Router(resort).route({ x: start.x, y: start.y }, { x: mayaAt.x, y: mayaAt.y }, { maxDiff: 1 });
    const way = []; for (let k = 0; k < res.pts.length; k += 2) way.push([res.pts[k], res.pts[k + 1]]);
    // you stand at the top while asking, then ski off at real speed (building to about 12 m/s); the scene ends on the way
    // pushing off late enough that the scene ends before 3 s at 3 m/s or faster, when the app's motion lock would start
    const go = 110, dist = (t) => { const T = Math.max(0, t - go / FPS); return T < 2 ? 3 * T * T : 12 + 12 * (T - 2); };
    const youAt = (t) => alongLine(way, dist(t));
    const plan = {
      you: { kind: 'trail', speed: 0, pos: youAt, facing: true },
      maya: { kind: 'trail', speed: 0, pos: () => mayaAt },
      sam: route('trail', 'Lower Switchback', { from: 110, speed: 3.5 }),
      jo: route('trail', 'Lower Switchback', { from: 95, speed: 3.5, offset: [8, 0] }),
    };
    await tapFixes(c.page);
    await gpsOn(c, youAt(0));
    const fr = await crew(c, ['maya', 'sam', 'jo']);
    await play(c, fr, { ...plan, you: null }, 8, 0);
    // the whole way from you to Maya, held while you ski off (a steady view, no follow camera)
    const N = SCENES.friend.frames + EXTRA, ang = (Math.atan2(mayaAt.x - start.x, mayaAt.y - start.y) * 180) / Math.PI + 180 + 12;
    const sep = Math.hypot(start.x - mayaAt.x, start.y - mayaAt.y);
    const camOf = (f) => [(start.x + mayaAt.x) / 2, (start.y + mayaAt.y) / 2, 300 + sep * 1.5, ang - 4 * ease(f / N), 36];
    const cams = []; for (let f = 0; f < N; f++) cams.push(camOf(f));
    // the camera's height smoothed over a second, so it glides over the bumpy ground under you
    const ground = await c.page.evaluate((pts) => pts.map(([x, y]) => { const m = window.__map, t = m.world(x, y, 0); return m.groundY(t.x, t.z); }), cams.map((q) => [q[0], q[1]]));
    const heights = ground.map(() => ground[0]);   // one height: the view only turns slowly about its middle
    await view(c.page, camAt(cams[0]), heights[0]);
    await record(c, fr, plan, async (f) => {
      await view(c.page, camAt(cams[f]), heights[f]);
      if (f === 16) { const [sx, sy] = await screenOf(c.page, mayaAt.x, mayaAt.y, 4); await tap(c, f, sx, sy); }
      // the app glides the camera to the route; here the scene's own camera carries on instead
      if (f === 58) { await tapEl(c, f, `[data-act="nav-friend"][data-id="${CREW.maya.id}"]`); await c.page.evaluate(() => { window.__map.camGo = null; }); await view(c.page, camAt(cams[f]), heights[f]); }
    });
    await done(c, fr);
  },
  // Your ski day: a morning of laps already tracked; you ski the next run while the Stats screen counts it live
  // (at real speed, as the skier would see it).
  async stats() {
    const morning = skiDay(10), t0 = at(SCENES.stats.at).getTime() - morning.length * 4000 - 30000;
    const c = await phone('stats', '/?skip=stowe', { time: new Date(t0) }); await mapReady(c.page);
    // the morning ends at the top of the gondola; the run filmed is the blue way back down from there
    const top = resort.pois.find((p) => p.name === 'Gondola Skyride (top)'), base = resort.pois.find((p) => p.name === 'Gondola Skyride (base)');
    const res = new Router(resort).route({ x: top.x, y: top.y }, { x: base.x, y: base.y }, { maxDiff: 1 });
    const way = []; for (let k = 0; k < res.pts.length; k += 2) way.push([res.pts[k], res.pts[k + 1]]);
    // real speed: standing for a moment, pushing off and building to about 27 mph (12 m/s) over two seconds
    // (the push-off comes late enough that the scene ends before the motion lock's 3 s at 3 m/s, src/motionlock.js)
    const GO = 1.75, youAt = (t) => { const T = Math.max(0, t - GO); return alongLine(way, 60 + (T < 2 ? 3 * T * T : 12 + 12 * (T - 2))); };
    await tapFixes(c.page);
    await gpsOn(c, morning[0]);
    await c.page.click('#tabs [data-tab="track"]'); await c.page.waitForTimeout(800);
    await c.page.click('[data-act="start-track"]'); await c.page.waitForTimeout(800);
    let tt = await replayFixes(c.page, morning);
    // the walk over to the top of the run, then a few seconds standing there
    for (let i = 0; i < 6; i++) { tt += 4000; await c.page.clock.setSystemTime(tt); await where(c, youAt(-1)); await c.page.waitForTimeout(40); }
    await c.page.waitForTimeout(1500);
    const plan = { you: { kind: 'trail', speed: 12, pos: youAt, facing: true } };
    // the camera follows from behind: its direction looks along the next 40 m of the run (not the skier's every turn)
    const camOf = (f) => { const p = youAt(f / FPS), d = alongLine(way, 60 + 12 * Math.max(0, f / FPS - GO) + 40), h = (Math.atan2(d.x - p.x, d.y - p.y) * 180) / Math.PI;
      return [p.x, p.y, 430, h + 180 + 12, 30]; };
    const cams = []; for (let f = 0; f < SCENES.stats.frames + EXTRA; f++) cams.push(camOf(f));
    for (let i = 1; i < cams.length; i++) cams[i][3] = cams[i - 1][3] + ((((cams[i][3] - cams[i - 1][3]) % 360) + 540) % 360) - 180;   // no jumps at ±180°
    // smooth the camera's direction over three seconds so it never swings with the run's bends
    const avg = (arr, i, r) => { const w = arr.slice(Math.max(0, i - r), i + r + 1); return w.reduce((n, q) => n + q, 0) / w.length; };
    const heads = cams.map((q) => q[3]), smooth = cams.map((q, i) => [q[0], q[1], q[2], avg(heads, i, 45), q[4]]);
    // and its height over a second: the ground under the skier is bumpy, the camera should not be
    const ground = await c.page.evaluate((pts) => pts.map(([x, y]) => { const m = window.__map, t = m.world(x, y, 0); return m.groundY(t.x, t.z); }), smooth.map((q) => [q[0], q[1]]));
    const heights = ground.map((_, i) => avg(ground, i, 30));
    // the Stats panel at the app's shorter panel height, so the run shows above it
    await c.page.addStyleTag({ content: '#sheet { max-height: calc(var(--app-h) * .46) !important; }' });
    // and the camera's picture moved up to match: you sit in the middle of the map left above the panel
    await c.page.evaluate(() => { const m = window.__map, w = window.innerWidth, h = window.innerHeight; m.cam3.setViewOffset(w, h, 0, h * 0.15, w, h); m.cam3.updateProjectionMatrix(); });
    await view(c.page, camAt(smooth[0]), heights[0]);
    await record(c, {}, plan, async (f) => view(c.page, camAt(smooth[f]), heights[f]));
    await done(c);
  },
};

/** The point d metres along a line of [x, y], with its heading. */
function alongLine(pts, d) {
  let left = Math.max(0, d);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0);
    if (left <= L || i === pts.length - 1) { const f = L ? Math.min(1, left / L) : 0; return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, heading: Math.atan2(x1 - x0, y1 - y0) }; }
    left -= L;
  }
  return { x: pts[0][0], y: pts[0][1], heading: 0 };
}

if (import.meta.url === `file://${process.argv[1]}` || process.env.VIDEO_RUN) {
  const only = (process.env.VIDEO_RUN && process.env.VIDEO_RUN !== "1" ? process.env.VIDEO_RUN : process.argv[2] || '').split(',').filter(Boolean);
  browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const name of Object.keys(SCENES)) if (!only.length || only.includes(name)) await SCENE_RUN[name]();
  await browser.close();
}
