#!/usr/bin/env node
// The crew shots of the launch videos (docs/promo-launch/README.md): the real app running in headless Chromium, filmed
// one frame at a time on a fake clock (so every move is smooth whatever the machine's speed), at 1080 x 1920. Alex is
// the phone being filmed; Maya, Sam and Jo are made-up demo friends (crewlib.mjs) whose "phones" join Alex's group on
// the local group server and move along the app's own routes over the real runs and lifts.
//
//   npx vite --port 5311 --strictPort --host 127.0.0.1          (the app; maps on disk: node tools/maps_r2.mjs pull <id>)
//   node tools/embed.mjs --none && npx wrangler dev --port 8787 --var PAYWALL:off     (the local group server)
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/store/promo/crewcam.mjs <id> <shot> [--out dir] [--chrome map|app]
//
// Shots (each mountain's spots are in SPOTS below):
//   appear  wide view, the camera pushes toward a lift, then eases back while the friends' dots pop on as they join
//   meet    Alex taps a spot by the lodge and makes it the group's meeting point; the friends ski there (real routes)
//   follow  the camera follows Maya down a run, the others nearby
//   lost    Jo is far away: tap Jo, Directions, the route to Jo draws
//   level   Route preferences: blues only, then a route that cannot avoid a harder run and its real warning
//   replay  a saved ski day replayed on the map (History, Replay on map)
//   group   Group tab, Create a group: the code, the friends joining
//   pause   the Group screen's sharing switch turned off and on
//   mode    the 3D view turning into the 2D map and back
//
// Alex never moves fast in these shots: the app covers its screen while its owner skis ("Eyes on the snow"), and the
// videos never show a phone used while skiing. Alex is always stopped (at a lodge, at the top of a run).
/* global window, document */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { CREW, Friend, mountain } from './crewlib.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const ORIGIN = process.env.SHOTS_ORIGIN || 'http://127.0.0.1:5311', GROUPS = process.env.SHOTS_GROUPS || 'http://127.0.0.1:8787';
const LIVE = process.env.SHOTS_LIVE || 'https://skiwithme.cjmcg10.workers.dev';
const FILL = args.includes('--fill'), CHROME = opt('--chrome', ''), SECS = +opt('--secs', '0'), SPEED = +opt('--speed', '1');
const [ID, SHOT] = args.filter((a) => !a.startsWith('--'));
const OUT = opt('--out', `design/store/.crew/${ID}-${SHOT}`);
export const FPS = 30, W = 540, H = 960, SCALE = 2;
const M = mountain(ID);
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** Keyframes [[time s, [x, y, dist, compass angle, pitch]], ...]: one smooth curve through them (cubic Hermite);
 *  the camera starts and ends at rest, and a held pair (the same view twice) stays still. */
const keys = (ks) => {
  const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
  const tan = ks.map((k, i) => {
    if (i === 0 || i === ks.length - 1 || same(ks[i - 1][1], k[1]) || same(ks[i + 1][1], k[1])) return k[1].map(() => 0);
    return k[1].map((_, j) => (ks[i + 1][1][j] - ks[i - 1][1][j]) / (ks[i + 1][0] - ks[i - 1][0]));
  });
  return (t) => {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
      const h = ks[i][0] - ks[i - 1][0], u = (t - ks[i - 1][0]) / h, u2 = u * u, u3 = u2 * u;
      const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
      return ks[i][1].map((_, j) => h00 * ks[i - 1][1][j] + h10 * h * tan[i - 1][j] + h01 * ks[i][1][j] + h11 * h * tan[i][j]);
    }
    return ks[ks.length - 1][1];
  };
};

/** Where things happen at each mountain: Alex's spot, the friends' starts, the lift the camera looks at. */
const SPOTS = {
  stowe: {
    alex: { poi: 'Mansfield Base Lodge', dx: 25, dy: -30 },
    lodge: 'Mansfield Base Lodge',
    lift: 'FourRunner Quad',
    friends: { maya: ['lift', 'FourRunner Quad', 0.22], sam: ['trail', 'Lower Liftline', 0.3], jo: ['lift', 'Lookout Double', 0.3] },
    // the meeting point: everyone on a run that ends near the lodge
    meetAt: ['trail', 'Lower Lookout', 1],
    meetFriends: { maya: ['trail', 'Lower Lookout', 0.3], sam: ['trail', 'Lower Liftline', 0.25], jo: ['trail', 'Lower North Slope', 0.3] },
    follow: { name: 'maya', from: 'Gondola Skyride (top)', to: 'Mansfield Base Lodge' },
  },
};
const S = SPOTS[ID] || {};
const LIFT = opt('--lift', '') || S.lift || [...M.resort.lifts].filter((l) => !l.hide).sort((a, b) => b.len - a.len)[0].name;

const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];
const tz = M.resort.tz || 'America/New_York';
const live = (r) => {
  const u = new URL(r.request().url());
  try {
    const body = execFileSync('curl', ['-s', '-A', 'weski-build', LIVE + u.pathname + u.search], { maxBuffer: 1 << 26 });
    r.fulfill({ status: 200, contentType: body[0] === 0x7b || body[0] === 0x5b ? 'application/json' : body[0] === 0xff ? 'image/jpeg' : 'image/png', body });
  } catch { r.abort(); }
};
const HIDE_UI = `#app > *:not(#map) { visibility: hidden !important; } #toast, .toast { visibility: hidden !important; }`;

let browser;
async function phone({ hm = '11:20', store = {}, url = `/?skip=${ID}` } = {}) {
  const [la, lo] = M.latLon(0, 0);
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true,
    timezoneId: tz, locale: 'en-US', permissions: ['geolocation'], geolocation: { latitude: la, longitude: lo } });
  await context.addInitScript(([v, me, extra]) => {
    const put = (k, x) => localStorage.setItem('weski:' + k, JSON.stringify(x));
    put('installSeen', true); put('consent', { v, at: Date.now() }); put('trackNoteOff', true); put('profile', me); put('maxDiff', 1);
    put('ageGate', 'ok'); put('contribAsked', true);
    for (const k of Object.keys(extra)) put(k, extra[k]);
    window.Capacitor = { isNativePlatform: () => true };          // as the store apps behave: no pocket mode
    document.addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style');
      s.textContent = ':root{--sat:44px!important;--sab:26px!important}';   // a phone's status bar and home bar
      document.head.append(s);
    });
  }, [termsV, CREW.you, store]);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date());
  const off = new Date(`${today}T12:00:00Z`).toLocaleString('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).match(/GMT([+-]?)(\d*)(?::(\d+))?/);
  const offs = off[2] ? `${off[1]}${off[2].padStart(2, '0')}:${off[3] || '00'}` : '+00:00';
  await page.clock.install({ time: new Date(`${today}T${hm}:00${offs}`) });
  await page.route('**/api/weather**', live);
  await page.route('**/api/radar**', live);
  await page.goto(ORIGIN + url);
  if (url === '/') return { context, page, taps: [] };
  await page.waitForFunction(() => document.querySelector('[data-act="weather"]') && !document.querySelector('#app')?.classList.contains('hidden') && window.__map, null, { timeout: 240000 });
  await page.waitForTimeout(3000);
  return { context, page, taps: [] };
}
const where = async (c, p) => { const [latitude, longitude] = M.latLon(p.x, p.y); await c.context.setGeolocation({ latitude, longitude, accuracy: 5 }); };
async function gpsOn(c, p) {
  await where(c, p);
  await c.page.click('#elev'); await c.page.waitForTimeout(2500);
  await c.page.click('[data-act="maphelp"]:has-text("No thanks")').catch(() => {});
  await c.page.waitForFunction(() => !/Finding/.test(document.querySelector('#elev')?.textContent || ''), null, { timeout: 20000 }).catch(() => {});
  await c.page.waitForTimeout(800);
}
/** Camera: [x, y, distance m, compass angle of the camera seen from the target (degrees), pitch above the horizon]. */
async function view(page, [x, y, dist, ang, pitch], height = null) {
  await page.evaluate(([x, y, dist, ang, pitch, height]) => {
    const m = window.__map, c = m.controls, t = m.world(x, y, 0);
    t.y = height ?? m.groundY(t.x, t.z);
    const a = (ang * Math.PI) / 180, w = m.world(x + Math.sin(a) * 500, y + Math.cos(a) * 500, 0), dx = w.x - t.x, dz = w.z - t.z, L = Math.hypot(dx, dz);
    const r = Math.cos((pitch * Math.PI) / 180) * dist, h = Math.sin((pitch * Math.PI) / 180) * dist;
    m.camGo = null; c.target.copy(t); m.cam3.position.set(t.x + (dx / L) * r, t.y + h, t.z + (dz / L) * r); c.update(); m.needsRender = true;
  }, [x, y, dist, ang, pitch, height]);
}
/** The compass angle the app's own camera looks from (so shots keep the view the app opens with: up the fall line). */
const appAngle = (page) => page.evaluate(() => {
  const m = window.__map, t = m.controls.target, p = m.cam3.position, [tx, ty] = m.local(t.x, t.z), [px, py] = m.local(p.x, p.z);
  return (Math.atan2(px - tx, py - ty) * 180) / Math.PI;
});
/**
 * The camera [x, y, dist, ang, pitch] that shows every point (map metres) inside box (screen -1..1: left, bottom,
 * right, top), looking from compass angle ang at pitch: found by moving the target and distance until it fits.
 */
const fitView = (page, pts, ang, pitch, box = [-0.78, -0.62, 0.78, 0.55]) => page.evaluate(([pts, ang, pitch, box]) => {
  const m = window.__map, cam = m.cam3.clone();
  let x = pts.reduce((n, p) => n + p.x, 0) / pts.length, y = pts.reduce((n, p) => n + p.y, 0) / pts.length, d = 1500;
  const W = pts.map((p) => { const w = m.world(p.x, p.y, 0); w.y = m.groundY(w.x, w.z) + 4; return w; });
  for (let it = 0; it < 60; it++) {
    const t = m.world(x, y, 0); t.y = m.groundY(t.x, t.z);
    const a = (ang * Math.PI) / 180, w = m.world(x + Math.sin(a) * 500, y + Math.cos(a) * 500, 0), dx = w.x - t.x, dz = w.z - t.z, L = Math.hypot(dx, dz);
    const r = Math.cos((pitch * Math.PI) / 180) * d, h = Math.sin((pitch * Math.PI) / 180) * d;
    cam.position.set(t.x + (dx / L) * r, t.y + h, t.z + (dz / L) * r); cam.lookAt(t); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const P = W.map((q) => q.clone().project(cam));
    const x0 = Math.min(...P.map((v) => v.x)), x1 = Math.max(...P.map((v) => v.x)), y0 = Math.min(...P.map((v) => v.y)), y1 = Math.max(...P.map((v) => v.y));
    const s = Math.max((x1 - x0) / (box[2] - box[0]), (y1 - y0) / (box[3] - box[1]), 0.05);
    // move the target so the points' middle sits in the box's middle: how the screen moves per 100 m east and north
    const ox = ((x0 + x1) - (box[0] + box[2])) / 2, oy = ((y0 + y1) - (box[1] + box[3])) / 2;
    const pr = (px, py) => { const q = m.world(px, py, 0); q.y = t.y; return q.project(cam); };
    const c0 = pr(x, y), ce = pr(x + 100, y), cn = pr(x, y + 100);
    const j11 = (ce.x - c0.x) / 100, j12 = (cn.x - c0.x) / 100, j21 = (ce.y - c0.y) / 100, j22 = (cn.y - c0.y) / 100, det = j11 * j22 - j12 * j21;
    if (Math.abs(det) > 1e-12) { x += 0.7 * (j22 * ox - j12 * oy) / det; y += 0.7 * (-j21 * ox + j11 * oy) / det; }
    d = Math.min(30000, Math.max(250, d * Math.pow(s, 0.5)));
  }
  return [x, y, d, ang, pitch];
}, [pts, ang, pitch, box]);
/** A see-through ring where a finger tapped, fading out (the way screen recordings show touches). */
const ripple = (page, sx, sy) => page.evaluate(([sx, sy]) => {
  const r = document.createElement('div');
  r.style.cssText = `position:fixed;left:${sx - 26}px;top:${sy - 26}px;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.45);border:3px solid #fff;z-index:99999;pointer-events:none;transition:transform .5s ease-out,opacity .5s ease-out`;
  document.body.append(r);
  requestAnimationFrame(() => { r.style.transform = 'scale(1.6)'; r.style.opacity = '0'; });
  setTimeout(() => r.remove(), 700);
}, [sx, sy]);
async function screenOf(page, x, y, lift = 3) {
  return page.evaluate(([x, y, lift]) => {
    const m = window.__map, v = m.world(x, y, lift).project(m.camera), r = m.renderer.domElement.getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  }, [x, y, lift]);
}
async function tap(c, f, sx, sy) { c.taps.push({ f, x: sx, y: sy }); await ripple(c.page, sx, sy); await c.page.touchscreen.tap(sx, sy); }
async function tapEl(c, f, sel) { const b = await c.page.locator(sel).first().boundingBox(); await tap(c, f, b.x + b.width / 2, b.y + b.height / 2); }
async function createGroup(c) {
  await c.page.click('#tabs [data-tab="group"]');
  await c.page.click('[data-act="create-group"]');
  await c.page.waitForSelector('.bigcode', { timeout: 20000 }).catch(async (e) => { await c.page.screenshot({ path: OUT + '-fail.png' }); throw e; });
  const code = (await c.page.textContent('.bigcode')).trim();
  await c.page.click('[data-act="close-sheet"]'); await c.page.waitForTimeout(600);
  return code;
}
async function join(code, names) {
  const fr = {};
  for (const n of names) { fr[n] = new Friend(CREW[n], GROUPS, M); await fr[n].join(code); }
  return fr;
}
/** Each friend's start: on a lift or run, a share of the way along it. */
function startOf([kind, name, share]) { const p = M.path(kind, name); return p.at(p.len * share); }
/** A friend riding or skiing on from their start: a lift to its top, then the route down to the lodge. */
function onwards(spec, to, opts = {}) {
  const [kind, name, share] = spec;
  const p = M.path(kind, name), from = p.len * share;
  if (kind === 'lift') {
    const l = M.resort.lifts.find((q) => q.name === name && !q.hide), v = l?.dur ? l.len / l.dur : 4;
    const rideT = (p.len - from) / v, top = p.at(p.len), down = M.walker(top, to, opts);
    return { pos: (t) => (t < rideT ? { ...p.at(from + v * t), speed: v, lift: true } : down.pos(t - rideT)) };
  }
  return M.walker(p.at(from), to, opts);
}

/** The frames: the clock paused, and for each frame the step (positions, camera, taps), the clock moved on, a picture. */
async function record(c, n, step) {
  rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
  const now = await c.page.evaluate(() => Date.now());
  await c.page.clock.pauseAt(now + 1500);
  const started = Date.now();
  for (let f = 0; f < n; f++) {
    await step(f, f / FPS);
    await c.page.clock.runFor(1000 / FPS);
    await c.page.screenshot({ path: path.join(OUT, `${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93 });
    if (f % 90 === 0) console.log(`${ID} ${SHOT}: frame ${f}/${n} (${Math.round((Date.now() - started) / 1000)} s)`);
  }
  writeFileSync(path.join(OUT, 'shot.json'), JSON.stringify({ id: ID, shot: SHOT, frames: n, fps: FPS, taps: c.taps }));
  console.log(`${ID} ${SHOT}: ${n} frames in ${OUT} (${Math.round((Date.now() - started) / 1000)} s)`);
}
const done = async (c, fr = {}) => { for (const f of Object.values(fr)) f.close(); await c.context.close(); };
const alexAt = () => { const p = M.poi(S.alex.poi); return { x: p.x + (S.alex.dx || 0), y: p.y + (S.alex.dy || 0) }; };
/** Friends' positions sent every other frame, scene time sped up by SPEED. */
const send = (fr, plan, f, t) => { if (f % 2) return; for (const k of Object.keys(fr)) if (plan[k]) fr[k].at(plan[k].pos(t * SPEED)); };
/** The middle of a set of points and how far apart they are. */
const spread = (pts) => {
  const cx = pts.reduce((n, p) => n + p.x, 0) / pts.length, cy = pts.reduce((n, p) => n + p.y, 0) / pts.length;
  return { cx, cy, r: Math.max(...pts.map((p) => Math.hypot(p.x - cx, p.y - cy))) };
};

const SHOTS = {
  // The start screen: the globe turns, this mountain is picked from the list, Ski Here, and the app flies down into it.
  async globe() {
    const c = await phone({ hm: '08:30', url: '/', store: { lastResort: ID } });
    const pick = `[data-act="pick-resort"][data-id="${ID}"]`;
    await c.page.waitForSelector(pick, { timeout: 120000 });
    await c.page.waitForTimeout(12000);
    const N = Math.round((SECS || 10) * FPS), at1 = Math.round(+(opt('--pick', '1.6')) * FPS), at2 = at1 + 50;
    // --fill: no mountain is picked; a tap on the globe slides the list away so the globe fills the screen with every
    // mountain's dot, and a second tap zooms in toward the middle of it
    if (FILL) {
      // where the globe sits on the start screen, then (list slid away) where its middle is
      const g1 = opt('--tap1', '270,280').split(',').map(Number), t2 = opt('--tap2', ''), g2 = t2 && t2.split(',').map(Number);
      await record(c, N, async (f) => {
        if (f === 8) await tap(c, f, g1[0], g1[1]);
        if (g2 && f === 80) await tap(c, f, g2[0], g2[1]);
      });
      await done(c);
      return;
    }
    await record(c, N, async (f) => {
      if (f === at1) await tapEl(c, f, pick);
      if (f === at2) await tapEl(c, f, `[data-act="ski-here"][data-id="${ID}"]`);
    });
    await done(c);
  },
  // Close and low beside a lift, gliding up it: the chairs moving, the trees, the runs either side (no interface).
  async lift() {
    const c = await phone({ hm: '11:00' });
    await c.page.addStyleTag({ content: HIDE_UI });
    const l = M.path('lift', LIFT), N = Math.round((SECS || 6) * FPS), side = +(opt('--side', '1'));
    const camAt = (k) => {
      const d = l.len * (0.12 + 0.3 * k), p = l.at(d), hd = (p.heading * 180) / Math.PI;
      return [p.x, p.y, Math.min(520, 200 + l.len * 0.12), hd + 180 + side * (62 - 14 * k), 21 + 4 * k];
    };
    const cams = []; for (let f = 0; f < N; f++) cams.push(camAt(ease(f / (N - 1)) * 0.25 + (f / (N - 1)) * 0.75));
    for (let i = 1; i < cams.length; i++) cams[i][3] = cams[i - 1][3] + ((((cams[i][3] - cams[i - 1][3]) % 360) + 540) % 360) - 180;
    // the camera's height smoothed, so it glides over the bumps under the line
    const ground = await c.page.evaluate((pts) => pts.map(([x, y]) => { const m = window.__map, t = m.world(x, y, 0); return m.groundY(t.x, t.z); }), cams.map((q) => [q[0], q[1]]));
    const avg = (arr, i, r) => { const w = arr.slice(Math.max(0, i - r), i + r + 1); return w.reduce((n, q) => n + q, 0) / w.length; };
    for (let w = 0; w < 30; w++) await c.page.waitForTimeout(100);
    await view(c.page, cams[0], avg(ground, 0, 25));
    await record(c, N, async (f) => view(c.page, cams[f], avg(ground, f, 25)));
    await done(c);
  },
  // Wide, a push toward one lift, then back out while the friends pop on one by one as they join.
  async appear() {
    const c = await phone({ hm: '10:40' });
    const me = alexAt(); await gpsOn(c, me);
    const code = await createGroup(c);
    if (CHROME !== 'app') await c.page.addStyleTag({ content: HIDE_UI });
    const lodge = M.poi(S.lodge), plan = {};
    for (const [n, spec] of Object.entries(S.friends)) plan[n] = onwards(spec, lodge);
    const ang = await appAngle(c.page), lift = M.path('lift', S.lift), lp = lift.at(lift.len * 0.5);
    const N = Math.round((SECS || 8) * FPS), joinAt = { maya: 4.1, sam: 4.6, jo: 5.1 };
    const late = Object.keys(plan).map((k) => plan[k].pos((N / FPS) * SPEED));
    const wide = await fitView(c.page, [...Object.values(S.friends).map(startOf), me, lift.at(0), lift.at(lift.len)], ang, 34);
    const near = await fitView(c.page, [lift.at(lift.len * 0.12), lift.at(lift.len * 0.4)], ang - 8, 26);
    const end = await fitView(c.page, [...late, me], ang - 3, 36);
    // 0-2 s wide; 2-4 s in toward the lift; from 4 s back out to everyone
    const cam = keys([[0, wide], [1.9, mix(wide, near, 0.08)], [3.9, near], [6.6, end], [N / FPS, mix(end, [end[0], end[1], end[2] * 0.97, end[3] + 1, end[4]], 1)]]);
    const fr = {};
    await view(c.page, cam(0));
    await record(c, N, async (f, t) => {
      if (f % 10 === 0) await where(c, { x: me.x + (f % 20 ? 0.4 : 0), y: me.y });
      for (const [n, at] of Object.entries(joinAt)) if (!fr[n] && t >= at) { Object.assign(fr, await join(code, [n])); fr[n].at(plan[n].pos(t * SPEED)); }
      send(fr, plan, f, t);
      await view(c.page, cam(t));
    });
    await done(c, fr);
  },
  // Alex, at the lodge, taps a spot and makes it the meeting point; everyone heads there along real routes.
  async meet() {
    const c = await phone({ hm: '12:05' });
    const me = alexAt(); await gpsOn(c, me);
    const code = await createGroup(c);
    // the meeting point: the bottom of a run by the lodge (somewhere every route can reach); each friend stops a few
    // metres from it, so they do not stand on top of one another
    const spot = startOf(S.meetAt), plan = {}, by = { maya: [-9, 6], sam: [8, 9], jo: [2, -10] };
    for (const [n, spec] of Object.entries(S.meetFriends)) plan[n] = onwards(spec, { x: spot.x + by[n][0], y: spot.y + by[n][1] });
    const fr = await join(code, Object.keys(S.meetFriends));
    for (let t = 0; t < 6; t++) { send(fr, plan, 0, t); await c.page.waitForTimeout(1000); }
    const ang = await appAngle(c.page), N = Math.round((SECS || 12) * FPS), go = 2.2;
    const close = await fitView(c.page, [spot, me, { x: spot.x, y: spot.y + 120 }], ang - 6, 30, [-0.55, 0.05, 0.55, 0.5]);
    const at = async (t) => fitView(c.page, [...Object.keys(plan).map((k) => plan[k].pos(Math.max(0, t - go) * SPEED)), spot, me], ang + (t - 5) * 0.6, 36, [-0.72, -0.5, 0.5, 0.5]);
    const ks = [[0, close], [3.3, close]];
    for (const t of [5.2, 7.5, 9.8, N / FPS]) ks.push([t, await at(t)]);
    const cam = keys(ks);
    await view(c.page, cam(0));
    await record(c, N, async (f, t) => {
      if (f % 10 === 0) await where(c, { x: me.x + (f % 20 ? 0.4 : 0), y: me.y });
      if (f === 18) { const [sx, sy] = await screenOf(c.page, spot.x, spot.y, 0); await tap(c, f, sx, sy); }
      if (f === 54) await tapEl(c, f, '[data-act="meet-here"]');
      // the friends set off once the point is shared
      const tt = Math.max(0, t - go) * SPEED;
      if (f % 2 === 0) for (const k of Object.keys(fr)) fr[k].at(plan[k].pos(tt));
      await view(c.page, cam(t));
    });
    await done(c, fr);
  },
};

browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
try { await SHOTS[SHOT](); } finally { await browser.close(); }
process.exit(0);
