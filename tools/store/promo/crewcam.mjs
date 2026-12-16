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
const FILL = args.includes('--fill'), STEPS = +opt('--steps', '0'), CHROME = opt('--chrome', ''), SECS = +opt('--secs', '0'), SPEED = +opt('--speed', '1');
const [ID, SHOT] = args.filter((a) => !a.startsWith('--'));
const OUT = opt('--out', `design/store/.crew/${ID}-${SHOT}`);
// --device: promo (1080 x 1920, a phone's status and home bars), iphone (886 x 1920, Apple's preview size, iPhone
// insets), android (1080 x 1920, Android insets)
const DEV = { promo: [540, 960, 44, 26], iphone: [443, 960, 62, 34], android: [540, 960, 36, 20] }[opt('--device', 'promo')];
// --zoom z --zc x,y: a closer frame than the app's nearest zoom: rendered z times sharper and cropped round x,y (CSS px)
// to the same frame size, so it stays crisp
const ZOOM = +opt('--zoom', '1'), ZC = opt('--zc', '').split(',').map(Number);
export const FPS = +opt('--fps', '30'), W = DEV[0], H = DEV[1], SCALE = 2 * ZOOM;
const CLIP = ZOOM > 1 ? (() => { const w = W / ZOOM, h = H / ZOOM, cx = ZC[0] || W / 2, cy = ZC[1] || H / 2;
  return { x: Math.max(0, Math.min(W - w, cx - w / 2)), y: Math.max(0, Math.min(H - h, cy - h / 2)), width: w, height: h }; })() : undefined;
/** A frame number written for 30 fps, at this recording's frame rate (taps keep their time at --fps 60). */
const FR = (k) => Math.round((k * FPS) / 30);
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
    // the split group: Maya and Sam riding the gondola, Jo on another lift, Alex at a third lift's bottom
    groupFriends: { maya: ['lift', 'Gondola Skyride', 0.32], sam: ['lift', 'Gondola Skyride', 0.3], jo: ['lift', 'FourRunner Quad', 0.4] },
    // the meeting point: everyone on a run that ends near the lodge
    meetAt: ['trail', 'Lower Lookout', 1],
    // the v04 story: four friends spread far apart high on Mansfield, Alex waiting at the FourRunner Quad (Stowe's main
    // lift, beside Mansfield Base Lodge) makes its bottom the meeting point, and everyone skis there to arrive together
    // starts on runs high on Mansfield whose blue routes to the lift are runs only (no walking links)
    story: { lift: 'FourRunner Quad', lodge: 'Mansfield Base Lodge', starts: { maya: ['trail', 'Ridgeview', 0.7], sam: ['trail', 'Ridgeview', 0.02], jo: ['trail', "Jake's Ride", 0.05] } },
    day: ['FourRunner Quad', 'FourRunner Quad', 'Gondola Skyride', 'Gondola Skyride', 'Sunny Spruce Quad', 'FourRunner Quad'],
    meetFriends: { maya: ['trail', 'Lower Lookout', 0.3], sam: ['trail', 'Lower Liftline', 0.25], jo: ['trail', 'Lower North Slope', 0.3] },
    follow: { name: 'maya', from: 'Gondola Skyride (top)', to: 'Mansfield Base Lodge' },
  },
  'park-city': {
    alex: { poi: 'Legacy Lodge', dx: 25, dy: -25 },
    lodge: 'Legacy Lodge',
    lift: 'Payday Hi-Speed Six-Pack',
    friends: { maya: ['lift', 'Payday Hi-Speed Six-Pack', 0.22], sam: ['trail', "King's Crown", 0.3], jo: ['lift', 'Crescent Hi-Speed Quad', 0.25] },
    // four friends, three lifts: Alex at the lodge, the others on three different lifts
    groupFriends: { maya: ['lift', 'Payday Hi-Speed Six-Pack', 0.35], sam: ['lift', 'Crescent Hi-Speed Quad', 0.4], jo: ['lift', 'Eagle Lift', 0.45] },
    meetAt: ['trail', 'PayDay', 1],
    day: ['Payday Hi-Speed Six-Pack', 'Crescent Hi-Speed Quad', 'Payday Hi-Speed Six-Pack', 'Bonanza Hi-Speed Six-Pack', 'Payday Hi-Speed Six-Pack'],
    meetFriends: { maya: ['trail', 'PayDay', 0.8], sam: ['trail', "King's Crown", 0.55], jo: ['trail', 'First Time', 0.3] },
  },
  killington: {
    alex: { poi: 'K-1 Express Gondola (top)', dx: 15, dy: -20 },
    lodge: 'K-1 Lodge',
    // directions at a blue limit: from the top of the gondola to K-1 Lodge (all within blue); and a real warning,
    // from the top of the Snowdon Six to Cooper Lodge (the only way includes Ridge Run, above a blue limit)
    level: { from: 'K-1 Express Gondola (top)', to: 'K-1 Lodge' },
    warn: { from: 'Snowdon Six (top)', to: 'Cooper Lodge' },
  },
  'jay-peak': {
    alex: { poi: 'Tramside Base Lodge', dx: 25, dy: -20 },
    lodge: 'Tramside Base Lodge',
    lift: 'Flyer Express Quad',
    friends: { maya: ['lift', 'Flyer Express Quad', 0.25], sam: ['trail', 'Interstate', 0.45], jo: ['lift', 'Bonaventure Quad', 0.3] },
    // two pairs split: Maya and Sam on the tram, Jo on the Flyer, Alex at the base
    groupFriends: { maya: ['lift', 'Aerial Tram', 0.4], sam: ['lift', 'Aerial Tram', 0.38], jo: ['lift', 'Flyer Express Quad', 0.45] },
    meetAt: ['trail', 'Interstate', 1],
    level: { from: 'Flyer Express Quad (top)', to: 'Tramside Base Lodge' },
    // two pairs on two neighbouring runs (Interstate and Harmony Lane run side by side, 40 to 160 m apart) skiing to
    // the bottom of the Flyer, where Alex waits
    pairs: { wait: 'Flyer Express Quad (base)', a: ['trail', 'Interstate'], b: ['trail', 'Harmony Lane'] },
    meetFriends: { maya: ['trail', 'Harmony Lane', 0.35], sam: ['trail', 'Full Moon', 0.3], jo: ['trail', 'Quarter Moon', 0.3] },
    // the follow camera: Maya skis from the top of the Flyer down the app's blue route; Sam and Jo ski the same way
    follow: { from: ['lift', 'Flyer Express Quad', 1] },
    day: ['Flyer Express Quad', 'Bonaventure Quad', 'Flyer Express Quad', 'Aerial Tram', 'Flyer Express Quad', 'Jet Triple Chair'],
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
/**
 * --clean, for ads: nothing a viewer should not see. No group code (the pill, the big code, the Group sheet's title),
 * no status pills (GPS, tracking, sharing), no toasts, no Block / Remove / Report on a friend's card, no elevation
 * chip (it says "GPS off" or "Finding"). --bare also hides the map's buttons, the info bar and the tab bar.
 */
const CLEAN_CSS = `#group-pill, #gps-pill, #free-pill, #toast, #elev, .bigcode, [data-act="share-code"],
  [data-act="block-member"], [data-act="remove-member"], [data-act="report-member"], [data-act="report-open"], [data-act="report-member"] ~ .note { display: none !important; }`;
const BARE_CSS = `#fabs, #infobar, #tabs, #topbar, #searchbtn { visibility: hidden !important; }`;
const CLEAN = args.includes('--clean') || args.includes('--bare'), BARE = args.includes('--bare');
/** Keeps the group's code out of the Group sheet's title ("Group ABC123" reads "Group"). */
const unCode = () => {
  const strip = () => { const t = document.getElementById('sheet-title'); if (t && /^Group [A-Z0-9]{6}$/.test(t.textContent.trim())) t.textContent = 'Group'; };
  new MutationObserver(strip).observe(document.body, { subtree: true, childList: true, characterData: true }); strip();
};
/**
 * --light golden | morning: the light of fly.mjs's golden hour (warm low sun, peach haze, a dusk-blue sky) or a clear
 * morning (cool bright sun from the east, pale blue haze). Only the scene's lights, haze and sky change.
 */
const LIGHT = opt('--light', 'day');
function setLight(light) {
  const m = window.__map, golden = light === 'golden';
  const u = m.up2.clone(), Y = u.clone().set(0, 1, 0), right = u.clone().cross(Y).normalize();
  m.scene.background = null; m.renderer.setClearColor(0x000000, 0);
  m.scene.fog.color.set(golden ? '#f4c590' : '#cfe2f3');
  for (const o of m.scene.children) {
    if (o.isHemisphereLight) { o.color.set(golden ? '#dfe6ff' : '#eaf4ff'); o.groundColor.set(golden ? '#646f8e' : '#7c8aa0'); o.intensity = golden ? 0.92 : 1.0; }
    if (o.isDirectionalLight) {
      o.color.set(golden ? '#ffc890' : '#fff6e8'); o.intensity = golden ? 2.35 : 2.6;
      const az = u.clone().multiplyScalar(-0.55).add(right.clone().multiplyScalar(-0.83));
      o.position.copy(az.normalize().multiplyScalar(Math.cos(golden ? 0.3 : 0.55))).setY(Math.sin(golden ? 0.3 : 0.55));
    }
  }
  const st = document.createElement('style');
  st.textContent = golden ? '#map { background: linear-gradient(180deg, #1c3358 0%, #5d6f9c 30%, #d9a98a 62%, #f4c590 80%) !important; }'
    : '#map { background: linear-gradient(180deg, #3f7fc4 0%, #8fbde6 45%, #cfe2f3 80%) !important; }';
  document.head.append(st);
  m.needsRender = true;
}
const HIDE_UI = `#app > *:not(#map) { visibility: hidden !important; } #toast, .toast { visibility: hidden !important; }`;

let browser;
async function phone({ hm = '11:20', store = {}, url = `/?skip=${ID}`, back = 0 } = {}) {
  const [la, lo] = M.latLon(0, 0);
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true,
    timezoneId: tz, locale: 'en-US', permissions: ['geolocation'], geolocation: { latitude: la, longitude: lo } });
  await context.addInitScript(([v, me, extra, dev]) => {
    const put = (k, x) => localStorage.setItem('weski:' + k, JSON.stringify(x));
    put('installSeen', true); put('consent', { v, at: Date.now() }); put('trackNoteOff', true); put('profile', me); put('maxDiff', 1);
    put('ageGate', 'ok'); put('contribAsked', true);
    for (const k of Object.keys(extra)) put(k, extra[k]);
    window.Capacitor = { isNativePlatform: () => true };          // as the store apps behave: no pocket mode
    document.addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style');
      s.textContent = `:root{--sat:${dev[2]}px!important;--sab:${dev[3]}px!important}`;   // a phone's status bar and home bar
      document.head.append(s);
    });
  }, [termsV, CREW.you, store, DEV]);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date());
  const off = new Date(`${today}T12:00:00Z`).toLocaleString('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).match(/GMT([+-]?)(\d*)(?::(\d+))?/);
  const offs = off[2] ? `${off[1]}${off[2].padStart(2, '0')}:${off[3] || '00'}` : '+00:00';
  await page.clock.install({ time: hm === 'now' ? new Date(Date.now() - back * 1000) : new Date(new Date(`${today}T${hm}:00${offs}`).getTime() - back * 1000) });
  await page.route('**/api/weather**', live);
  await page.route('**/api/radar**', live);
  await page.route('**/api/elevation**', live);
  await page.route('**/api/resort-status**', live);
  await page.goto(ORIGIN + url);
  if (url === '/') return { context, page, taps: [] };
  await page.waitForFunction(() => document.querySelector('[data-act="weather"]') && !document.querySelector('#app')?.classList.contains('hidden') && window.__map, null, { timeout: 240000 });
  await page.waitForTimeout(3000);
  if (CLEAN) { await page.addStyleTag({ content: CLEAN_CSS + (BARE ? BARE_CSS : '') }); await page.evaluate(unCode); }
  if (LIGHT !== 'day') await page.evaluate(setLight, LIGHT);
  return { context, page, taps: [] };
}
const where = async (c, p) => { const [latitude, longitude] = M.latLon(p.x, p.y); await c.context.setGeolocation({ latitude, longitude, accuracy: 5 }); };
async function gpsOn(c, p) {
  await where(c, p);
  await c.page.evaluate(() => document.querySelector('#elev').click()); await c.page.waitForTimeout(2500);   // works when --clean hides it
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
  await c.page.evaluate(() => document.querySelector('#tabs [data-tab="group"]').click()); await c.page.waitForTimeout(800);
  await c.page.click('[data-act="create-group"]');
  await c.page.waitForSelector('.bigcode', { timeout: 20000, state: 'attached' }).catch(async (e) => { await c.page.screenshot({ path: OUT + '-fail.png' }); throw e; });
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
async function record(c, n, step, dir = OUT) {
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const now = await c.page.evaluate(() => Date.now());
  await c.page.clock.pauseAt(now + 1500);
  const started = Date.now();
  for (let f = 0; f < n; f++) {
    await step(f, f / FPS);
    await c.page.clock.runFor(1000 / FPS);
    await c.page.screenshot({ path: path.join(dir, `${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93, clip: CLIP });
    if (f % 90 === 0) console.log(`${ID} ${SHOT}: frame ${f}/${n} (${Math.round((Date.now() - started) / 1000)} s)`);
  }
  writeFileSync(path.join(dir, 'shot.json'), JSON.stringify({ id: ID, shot: SHOT, frames: n, fps: FPS, taps: c.taps }));
  c.taps = [];
  console.log(`${ID} ${SHOT}: ${n} frames in ${dir} (${Math.round((Date.now() - started) / 1000)} s)`);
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

/** Alex, the group made and everyone in it (positions sent for a few seconds first, so the riders sit on their lifts). */
async function crewReady(c, specs, to) {
  const me = alexAt(); await gpsOn(c, me);
  const code = await createGroup(c), plan = {};
  for (const [n, spec] of Object.entries(specs)) plan[n] = onwards(spec, to);
  const fr = await join(code, Object.keys(specs));
  for (let t = 0; t < 6; t++) { send(fr, plan, 0, t); await c.page.waitForTimeout(1000); }
  return { me, plan, fr };
}

/** Hand GPS fixes straight to the app (as crew.mjs does for the store pictures): a whole day in a moment. */
const tapFixes = (page) => page.evaluate(() => {
  const g = navigator.geolocation, watch = g.watchPosition.bind(g);
  g.watchPosition = (onFix, ...rest) => { window.__onFix = onFix; return watch(onFix, ...rest); };
});
async function replayFixes(page, pts, stepMs = 4000) {
  const end = await page.evaluate(([fixes, stepMs]) => {
    const now = Date.now; let t = now(); Date.now = () => t;
    try { for (const [latitude, longitude] of fixes) { t += stepMs; window.__onFix({ coords: { latitude, longitude, accuracy: 5, altitude: null, heading: null, speed: null }, timestamp: t }); } } finally { Date.now = now; }
    return t;
  }, [pts.map((p) => M.latLon(p.x, p.y)), stepMs]);
  await page.clock.setSystemTime(end);
  return end;
}
/** A ski day tracked by the app: the day's laps fed in at their real times (tracking left running). */
async function trackedDay(c, day) {
  await tapFixes(c.page);
  await gpsOn(c, day[0]);
  await c.page.click('#tabs [data-tab="track"]'); await c.page.waitForTimeout(800);
  await c.page.click('[data-act="start-track"]'); await c.page.waitForTimeout(800);
  await c.page.click('[data-act="modal-cancel"]').catch(() => {});
  await replayFixes(c.page, day);
  for (let i = 0; i < 6; i++) { await where(c, { ...day.at(-1), x: day.at(-1).x + (i % 2) * 0.5 }); await c.page.waitForTimeout(800); }
}
// Standing still: one fix a second, wandering a few centimetres. (Fixes 0.4 m apart six times a second read as 2.4 m/s
// to the app, above its 1.2 m/s riding threshold in onFix, so Alex's rider looked as if skiing.)
const stand = (c, p, f) => (f % FPS === 0 ? where(c, { ...p, x: p.x + ((f / FPS) % 2 ? 0.15 : 0) }) : null);

/** This mountain (and any others named) as Forecast watchlist entries, from the app's own index. */
function watch(ids) {
  const idx = JSON.parse(readFileSync('public/data/index.json', 'utf8')), list = idx.resorts || idx;
  return ids.map((id) => {
    const r = list.find((x) => x.id === id), [region, country] = (r.region || '').split(',').map((x) => x.trim());
    return { id, name: r.name, region, country: country === 'USA' ? 'United States' : country, tz: r.tz, lat: r.lat, lon: r.lon, baseLat: r.baseLat, baseLon: r.baseLon, top: r.top, base: r.base, missing: [] };
  });
}

const SHOTS = {
  /**
   * Any app screen, filmed: --do "click:<sel>;wait:<ms>;..." opens it before the frames start; --taps "<s>:<sel>,..."
   * taps during them (seconds); --scroll <px> scrolls the open sheet that far from --scroll-at s over --scroll-for s.
   * --watch id,id puts mountains on the Forecast list.
   */
  async screen() {
    const fc = opt('--watch', '');
    const c = await phone({ hm: opt('--hm', '10:30'), store: fc ? { fcList: watch(fc.split(',')) } : {} });
    if (S.alex) await gpsOn(c, alexAt());
    for (const st of opt('--do', '').split(';').filter(Boolean)) {
      const [k, ...v] = st.split(':'), arg = v.join(':');
      if (k === 'click') await c.page.click(arg); else if (k === 'wait') await c.page.waitForTimeout(+arg);
      else if (k === 'eval') await c.page.evaluate(arg);
    }
    const N = Math.round((SECS || 5) * FPS), taps = opt('--taps', '').split(',').filter(Boolean).map((x) => { const [t, ...q] = x.split(':'); return [Math.round(+t * FPS), q.join(':')]; });
    const px = +opt('--scroll', '0'), s0 = +opt('--scroll-at', '1') * FPS, s1 = +opt('--scroll-for', '2') * FPS;
    const scroller = opt('--scroller', ''), hx = +opt('--hscroll', '0');
    await record(c, N, async (f) => {
      if (S.alex && f % 10 === 0) await where(c, { ...alexAt(), x: alexAt().x + (f % 20 ? 0.4 : 0) });
      for (const [at, sel] of taps) if (f === at) await tapEl(c, f, sel);
      if (px && f >= s0) await c.page.evaluate(([y, sel]) => {
        const el = (sel && document.querySelector(sel)) || [...document.querySelectorAll('#sheet *, #app *')].find((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY));
        if (el) el.scrollTop = y;
      }, [px * ease((f - s0) / s1), scroller]);
      if (hx && f >= s0) await c.page.evaluate((x) => {
        const el = [...document.querySelectorAll('#sheet *, #app *')].find((e) => e.scrollWidth > e.clientWidth + 40 && /auto|scroll/.test(getComputedStyle(e).overflowX));
        if (el) el.scrollLeft = x;
      }, hx * ease((f - s0) / s1));
    });
    await done(c);
  },
  // A ski day: the Stats tab while it is tracked, then its replay on the map from History (<out>-replay).
  async day() {
    const fixes = M.skiDay(S.day), last = fixes.at(-1);
    console.log(`${ID}: a day of ${S.day.length} laps, ${fixes.length} fixes (${Math.round(fixes.length * 4 / 60)} min)`);
    const c = await phone({ hm: opt('--hm', '15:40'), back: fixes.length * 4 + 120 });
    await trackedDay(c, fixes);
    // the Stats tab while the day is still being tracked (the saved day's page also lists lift lines: never shown)
    if (!(await c.page.$('#live-stats'))) await c.page.evaluate(() => document.querySelector('#tabs [data-tab="track"]').click());
    await c.page.waitForTimeout(1500);
    await record(c, Math.round((SECS || 5) * FPS), async (f) => stand(c, last, f));
    // End & save, then History: the day, Replay on map (tapped before filming starts, so its page never shows)
    c.page.once('dialog', (d) => d.accept());
    await c.page.evaluate(() => document.querySelector('[data-act="end-track"]').click()); await c.page.waitForTimeout(4000);
    await c.page.click('button:has-text("Skip")').catch(() => {}); await c.page.waitForTimeout(2000);
    await c.page.click('[data-act="close-sheet"]').catch(() => {});
    await c.page.click('#tabs [data-tab="history"]'); await c.page.waitForTimeout(1500);
    await c.page.click('[data-act="open-session"]'); await c.page.waitForTimeout(1500);
    await c.page.click('[data-act="replay"]'); await c.page.waitForTimeout(1500);
    const rate = opt('--rate', '180'), clicks = { 5: 3, 20: 0, 60: 1, 180: 2 }[rate] ?? 1;
    for (let k = 0; k < clicks; k++) await c.page.click('[data-act="play-rate"]');
    await record(c, Math.round(+(opt('--replay', '10')) * FPS), async (f) => stand(c, last, f), OUT + '-replay');
    await done(c);
  },
  // The Group screen with the demo crew in it (scrolled down to the members: --scroll px).
  async crewscreen() {
    const c = await phone({ hm: '10:20' });
    const { me, plan, fr } = await crewReady(c, S.groupFriends || S.friends, M.poi(S.lodge));
    await c.page.evaluate(() => document.querySelector('#tabs [data-tab="group"]').click()); await c.page.waitForTimeout(2000);
    const px = +opt('--scroll', '0'), N = Math.round((SECS || 4) * FPS);
    const scrollTo = (y) => c.page.evaluate((y) => { const el = [...document.querySelectorAll('#sheet *')].find((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (el) el.scrollTop = y; }, y);
    await scrollTo(px * 0.6);
    await record(c, N, async (f, t) => { await stand(c, me, f); send(fr, plan, f, t); await scrollTo(px * (0.6 + 0.4 * ease(f / N))); });
    await done(c, fr);
  },
  // The 3D map with its buttons, turning slowly around the base (--dist m, --turn degrees).
  async orbit() {
    const c = await phone({ hm: '10:05' });
    // with no spots for this mountain: the middle of its runs, and no location
    const me = S.alex && !args.includes('--nogps') ? alexAt() : null; if (me) await gpsOn(c, me);
    const pts = M.resort.trails.filter((t) => !t.hide).map((t) => ({ x: t.pts[0], y: t.pts[1] }));
    const mid = { x: pts.reduce((n, p) => n + p.x, 0) / pts.length, y: pts.reduce((n, p) => n + p.y, 0) / pts.length };
    const ang = await appAngle(c.page), N = Math.round((SECS || 5) * FPS), lodge = S.lodge ? M.poi(S.lodge) : mid, dist = +opt('--dist', '2600'), turn = +opt('--turn', '40');
    const [p0, p1] = opt('--pitch', '30,34').split(',').map(Number);
    const at = (k) => [lodge.x, lodge.y, dist * (1 - 0.1 * k), ang - turn / 2 + turn * k, p0 + (p1 - p0) * k];
    await view(c.page, at(0));
    await record(c, N, async (f) => { if (me) await stand(c, me, f); await view(c.page, at(ease(f / (N - 1)) * 0.4 + (f / (N - 1)) * 0.6)); });
    await done(c);
  },
  /**
   * Route preferences: blue as the most difficult (tapped on camera, <out>-prefs), then Directions from where Alex
   * stands to a lodge: the route the app finds within that limit draws on the map (<out>). --warn uses the spot where
   * no route within blue exists, so the app's own warning shows.
   */
  async level() {
    const L = args.includes('--warn') ? S.warn : S.level, from = M.poi(L.from), to = M.poi(L.to);
    const c = await phone({ hm: '10:50', store: { maxDiff: 3 } });
    const [ox, oy] = (opt('--at', '0,0')).split(',').map(Number), me = { x: from.x + ox, y: from.y + oy }; await gpsOn(c, me);
    await c.page.evaluate(() => document.querySelector('#tabs [data-tab="more"]').click()); await c.page.waitForTimeout(1200);
    await c.page.click('[data-act="open-sheet"][data-s="routeprefs"]'); await c.page.waitForTimeout(1500);
    await record(c, Math.round(+(opt('--prefs', '4')) * FPS), async (f) => { await stand(c, me, f); if (f === FR(36)) await tapEl(c, f, '[data-act="max-diff"][data-v="1"]'); }, OUT + '-prefs');
    await c.page.evaluate(() => document.querySelector('[data-act="close-sheet"]')?.click()); await c.page.waitForTimeout(1000);
    const res = M.router.route({ x: me.x, y: me.y }, { x: to.x, y: to.y }, { maxDiff: 1 });
    console.log(`${ID}: ${L.from} to ${L.to}: ${Math.round(res.dist)} m, above blue: ${res.over.map((q) => q.name).join(', ') || 'none'}`);
    const pts = []; for (let k = 0; k < res.pts.length; k += 6) pts.push({ x: res.pts[k], y: res.pts[k + 1] });
    const ang = await appAngle(c.page);
    const wide = await fitView(c.page, [...pts, me, to], ang, 40, [-0.7, -0.05, 0.62, 0.6]);
    const near = await fitView(c.page, [me, to], ang, 38, [-0.6, -0.05, 0.6, 0.6]);
    const N = Math.round((SECS || 9) * FPS);
    const cam = keys([[0, near], [1.6, near], [4.2, wide], [N / FPS, [wide[0], wide[1], wide[2] * 0.95, wide[3] + 3, wide[4]]]]);
    await view(c.page, cam(0));
    await record(c, N, async (f, t) => {
      await stand(c, me, f);
      if (f === FR(12)) { const [sx, sy] = await screenOf(c.page, to.x, to.y, 6); await tap(c, f, sx, sy); }
      if (f === FR(40)) await tapEl(c, f, '[data-act="nav-poi"]');
      if (STEPS && f === Math.round(STEPS * FPS)) await tapEl(c, f, '[data-act="steps"]');
      await c.page.evaluate(() => { window.__map.camGo = null; });
      await view(c.page, cam(t));
    });
    await done(c);
  },
  // The camera follows Maya down from the top of a lift (the app's own route, blues at most); Sam and Jo ski a little
  // behind her; Alex waits at the lodge (no interface).
  async follow() {
    const c = await phone({ hm: '11:30' });
    const lodge = M.poi(S.lodge), from = startOf(S.follow.from);
    const ski = (lead, v) => { const w = M.walker(from, lodge, { ski: v }); return { pos: (t) => w.pos(t + lead) }; };
    const plan0 = { maya: ski(4, 10), sam: ski(0, 9.6), jo: ski(-1.5, 9.2) };
    const me = alexAt(); await gpsOn(c, me);
    const code = await createGroup(c), fr = await join(code, Object.keys(plan0));
    for (let t = 0; t < 4; t++) { send(fr, plan0, 0, 0); await c.page.waitForTimeout(1000); }
    if (!BARE) await c.page.addStyleTag({ content: HIDE_UI });
    const N = Math.round((SECS || 8) * FPS), T0 = +opt('--from', '20');   // seconds into the run the shot starts
    const at = (f) => plan0.maya.pos(T0 + (f / FPS) * SPEED);
    const cams = [];
    for (let f = 0; f < N; f++) { const p = at(f), q = at(f + 45); cams.push([p.x, p.y, +opt('--dist', '420'), (Math.atan2(q.x - p.x, q.y - p.y) * 180) / Math.PI + 180 + +opt('--side-deg', '14'), +opt('--pitch', '30')]); }
    for (let i = 1; i < cams.length; i++) cams[i][3] = cams[i - 1][3] + ((((cams[i][3] - cams[i - 1][3]) % 360) + 540) % 360) - 180;
    const avg = (arr, i, r) => { const w = arr.slice(Math.max(0, i - r), i + r + 1); return w.reduce((n, q) => n + q, 0) / w.length; };
    const heads = cams.map((q) => q[3]), sm = cams.map((q, i) => [q[0], q[1], q[2], avg(heads, i, 45), q[4]]);
    const ground = await c.page.evaluate((pts) => pts.map(([x, y]) => { const m = window.__map, t = m.world(x, y, 0); return m.groundY(t.x, t.z); }), sm.map((q) => [q[0], q[1]]));
    await view(c.page, sm[0], avg(ground, 0, 30));
    await record(c, N, async (f, t) => {
      await stand(c, me, f);
      if (f % 2 === 0) for (const k of Object.keys(fr)) fr[k].at(plan0[k].pos(T0 + t * SPEED));
      await view(c.page, sm[f], avg(ground, f, 30));
    });
    await done(c, fr);
  },
  // Customize rider, Costumes: in a group (costumes show there), two costumes tried on (--looks 3,7).
  async look() {
    const c = await phone({ hm: '09:10' });
    const { me, plan, fr } = await crewReady(c, S.groupFriends || S.friends, M.poi(S.lodge));
    await c.page.evaluate(() => document.querySelector('#tabs [data-tab="group"]').click()); await c.page.waitForTimeout(1500);
    await c.page.evaluate(() => document.querySelector('[data-act="edit-profile"]')?.click()); await c.page.waitForTimeout(1200);
    await c.page.evaluate(() => document.querySelector('[data-act="open-sheet"][data-s="customize"]').click()); await c.page.waitForTimeout(1500);
    await c.page.click('[data-act="cust-tab"][data-v="outfit"]'); await c.page.waitForTimeout(2500);
    const [a, b] = opt('--looks', '3,7').split(',');
    await record(c, Math.round((SECS || 5) * FPS), async (f, t) => {
      await stand(c, me, f); send(fr, plan, f, t);
      if (f === FR(24)) await tapEl(c, f, `[data-act="look"][data-k="outfit"][data-v="${a}"]`);
      if (f === FR(90)) await tapEl(c, f, `[data-act="look"][data-k="outfit"][data-v="${b}"]`);
    });
    await done(c, fr);
  },
  /**
   * Two pairs on neighbouring runs: Maya and Sam down one, Jo and Ben down the other, at real speed, to the bottom of
   * a lift where Alex (the filmed phone) waits. --at s: how far into their runs the shot starts. --cam drift (low,
   * alongside, then a slow rise that shows both pairs; use with --bare) or --cam watch (the app on the phone: a gentle
   * push-in on all four dots and You; --tap s taps Maya, whose rider waves and whose card opens; --close s closes it).
   */
  async pairs() {
    const P = S.pairs, wait = M.poi(P.wait), c = await phone({ hm: '13:05' });
    const me = { x: wait.x + 14, y: wait.y - 10 };
    const AT = +opt('--at', '20'), cam = opt('--cam', 'drift');
    const run = (spec, share, lead, dx, end) => { const r = M.path(...spec), w = M.walker(r.at(r.len * share), { x: wait.x + end[0], y: wait.y + end[1] }, { ski: 8.6 });
      return { pos: (t) => { const p = w.pos(t + lead); return { ...p, x: p.x + dx * Math.cos(p.heading || 0), y: p.y - dx * Math.sin(p.heading || 0) }; } }; };
    const plan = { maya: run(P.a, 0.15, 1.2, 4, [-12, 8]), sam: run(P.a, 0.15, 0, -5, [-4, 12]), jo: run(P.b, 0.12, 0.8, 4, [6, 10]), ben: run(P.b, 0.12, -0.6, -5, [12, 4]) };
    await gpsOn(c, me);
    const code = await createGroup(c), fr = await join(code, Object.keys(plan));
    for (let t = 0; t < 5; t++) { for (const k of Object.keys(fr)) fr[k].at(plan[k].pos(AT - 5 + t)); await c.page.waitForTimeout(1000); }
    if (!BARE && cam === 'drift') await c.page.addStyleTag({ content: HIDE_UI });
    const N = Math.round((SECS || 6) * FPS), T = N / FPS, ang = await appAngle(c.page);
    const at = (t) => Object.keys(plan).map((k) => plan[k].pos(AT + t));
    let camF;
    if (cam === 'drift') {
      // low beside Maya and Sam, looking across at both runs, drifting down with them; then rising to show all four
      const side = +opt('--side', '1');
      const lowAt = (t) => { const m = plan.maya.pos(AT + t), q = plan.maya.pos(AT + t + 3), h = (Math.atan2(q.x - m.x, q.y - m.y) * 180) / Math.PI;
        return [m.x, m.y, 150, h + 180 + side * 70, 9]; };
      const hi = await fitView(c.page, [...at(T), me], ang, 34, [-0.75, -0.55, 0.62, 0.5]);
      const rise = +opt('--rise', '0.55') * T;
      camF = (t) => (t < rise ? lowAt(t) : mix(lowAt(t), hi, ease((t - rise) / (T - rise))));
    } else if (cam === 'push') {
      // from all four and You to close on Maya and Sam, their name pills large
      const a = await fitView(c.page, [...at(0), me], ang, 38, [-0.7, -0.45, 0.62, 0.5]);
      const b = await fitView(c.page, [plan.maya.pos(AT + T), plan.sam.pos(AT + T)], ang - 8, 30, [-0.35, -0.2, 0.35, 0.25]);
      camF = (t) => mix(a, b, ease(t / T));
    } else {
      const a = await fitView(c.page, [...at(0), ...at(T), me], ang, 36, [-0.7, -0.4, 0.62, 0.5]);
      camF = (t) => [a[0], a[1], a[2] * (1 - 0.12 * ease(t / T)), a[3] + 3 * (t / T), a[4]];
    }
    const tapAt = Math.round(+opt('--tap', '0') * FPS), closeAt = Math.round(+opt('--close', '0') * FPS);
    await view(c.page, camF(0));
    await record(c, N, async (f, t) => {
      await stand(c, me, f);
      if (f % FR(2) === 0) for (const k of Object.keys(fr)) fr[k].at(plan[k].pos(AT + t));
      if (tapAt && f === tapAt) { const p = plan.maya.pos(AT + t), [sx, sy] = await screenOf(c.page, p.x, p.y, 4); await tap(c, f, sx, sy); }
      if (closeAt && f === closeAt) await c.page.evaluate(() => document.querySelector('[data-act="close-sheet"]')?.click());
      await c.page.evaluate(() => { window.__map.camGo = null; });
      await view(c.page, camF(t));
    });
    await done(c, fr);
  },
  /**
   * The v05 story at Stowe, one part per run (--part). Three friends: Maya and Sam skiing Ridgeview together, Jo alone
   * on Jake's Ride on the other side of the mountain; Alex stands still between Mansfield Base Lodge and the FourRunner
   * Quad. pin (the app: everyone at once from high up, then in to Alex, who drops a pin at the lift's base, a little
   * closer to it than he is, and makes it the group meeting point); arrive (low behind Alex: the three ski in and stop
   * round the pin, then each rider waves, the app's own wave, which turns them to face the viewer). --T s is the
   * story's clock; Maya reaches the pin at END, Jo 2 s before her, Sam 1.2 s after.
   */
  async story() {
    const P = S.story, part = opt('--part', 'pin'), T0 = +opt('--T', '0');
    // the pin: beside the lift's bottom station, off the lift line (18 m to the side, 8 m behind); Alex 30% of the way
    // from it to the lodge
    const L = M.path('lift', P.lift), base = L.at(0), up = L.at(30), ux = (up.x - base.x) / 30, uy = (up.y - base.y) / 30;
    const lodge = M.poi(P.lodge), s0 = { x: base.x + uy * 18 - ux * 8, y: base.y - ux * 18 - uy * 8 };
    // --pin-in m: the pin moved that far from there toward the lodge, onto the open snow
    const pinIn = +opt('--pin-in', '13'), l0 = Math.hypot(lodge.x - s0.x, lodge.y - s0.y);
    const spot = { x: s0.x + ((lodge.x - s0.x) / l0) * pinIn, y: s0.y + ((lodge.y - s0.y) / l0) * pinIn };
    const me = { x: spot.x + (lodge.x - spot.x) * 0.3, y: spot.y + (lodge.y - spot.y) * 0.3 };
    // a loose cluster round the pin, side by side as Alex sees them: [across, away from him] in metres
    const fl = Math.hypot(spot.x - me.x, spot.y - me.y), fx = (spot.x - me.x) / fl, fy = (spot.y - me.y) / fl;
    const rel = { jo: [-4.4, 0.6], maya: [0, 1.6], sam: [4.2, -0.2] };
    const by = Object.fromEntries(Object.entries(rel).map(([n, [a, d]]) => [n, [fy * a + fx * d, -fx * a + fy * d]]));
    // each friend sets off as their reply comes in (story clock: the pin shot starts at 0); speeds are solved so Jo
    // arrives 2 s before Maya and Sam 1.2 s after her
    const off = { sam: 5.3, jo: 7.5, maya: 9.7 }, arr = { jo: -2, maya: 0, sam: 1.2 }, phase = { maya: 0, sam: 23, jo: 41 };
    const route = (n, v) => M.skier(startOf(P.starts[n]), s0, { ski: v, phase: phase[n] });
    const routes = { maya: route('maya', +opt('--maya-v', '9.0')) };
    const END = off.maya + routes.maya.secs;
    for (const n of ['sam', 'jo']) {
      let v = 9, w = route(n, v);
      for (let i = 0; i < 4; i++) { v *= w.secs / (END + arr[n] - off[n]); w = route(n, v); }
      routes[n] = w; console.log(`  ${n}: ${v.toFixed(1)} m/s`);
    }
    // each routes to the pin itself (so the route stays on the runs: it ends where they meet the lift's bottom station),
    // and over its last 7 s (--glide) bears off it to its own place in the cluster while slowing to a stop, so no one
    // skis past the station building
    const GLIDE = +opt('--glide', '7'), GL = { jo: 2.2, maya: 1.5, sam: 1.3 };   // those passing nearer the station bear off sooner
    const plan = Object.fromEntries(Object.entries(routes).map(([n, w]) => [n, { pos: (t) => {
      const tt = t - off[n], p = w.pos(tt), e = w.pos(w.secs), g = GLIDE * (GL[n] || 1), k = ease(Math.max(0, Math.min(1, 1 - (w.secs - tt) / g)));
      return { ...p, x: p.x + (spot.x + by[n][0] - e.x) * k, y: p.y + (spot.y + by[n][1] - e.y) * k };
    } }]));
    for (const [n, w] of Object.entries(routes)) {
      const t0 = off[n], bad = M.clash((t) => plan[n].pos(t + t0), 0, w.secs, 0.1), walk = w.legs.filter((l) => l.kind !== 'ski').reduce((x, l) => x + l.len, 0);
      let near = 1e9; for (let t = off[n] + w.secs - 20; t <= off[n] + w.secs; t += 0.1) { const q = plan[n].pos(t); near = Math.min(near, Math.hypot(q.x - base.x, q.y - base.y)); }
      console.log(`  ${n}: closest to the lift's bottom station ${near.toFixed(1)} m`);
      console.log(`  ${n}: sets off at ${Math.round(t0)} s, ${Math.round(w.secs)} s, ${Math.round(w.total)} m, on foot ${Math.round(walk)} m, ${bad.length ? 'CLASHES ' + JSON.stringify(bad.slice(0, 4)) : 'clear of towers and buildings'}`);
    }
    console.log(`story: Maya reaches the pin at ${END.toFixed(1)} s on the story clock; Alex ${Math.round(Math.hypot(me.x - spot.x, me.y - spot.y))} m from it`);
    const c = await phone({ hm: '11:50' });
    await gpsOn(c, me);
    const code = await createGroup(c), fr = await join(code, Object.keys(plan));
    for (let t = 0; t < 4; t++) { for (const k of Object.keys(fr)) fr[k].at(plan[k].pos(T0 - 4 + t)); await where(c, me); await c.page.waitForTimeout(1000); }
    if (part !== 'pin') { fr.maya.meet(spot.x, spot.y, 'Meeting point'); await c.page.waitForTimeout(1500); }
    if (!BARE && !CLEAN) await c.page.addStyleTag({ content: HIDE_UI });
    const N = Math.round((SECS || 4) * FPS), T = N / FPS, ang = await appAngle(c.page);
    const at = (t) => Object.keys(plan).map((k) => plan[k].pos(T0 + t));
    let camF, step = async () => {};
    if (part === 'pin') {
      // close on Alex: he drops the pin at the lift's base and makes it the meeting point; then out to everyone high on
      // the mountain, where the replies come in as notifications at the top of the screen and each friend sets off
      const b = await fitView(c.page, [spot, me, base], ang - 4, 40, [-0.42, -0.1, 0.42, 0.4]);
      const a = await fitView(c.page, [...Object.keys(plan).map((k) => plan[k].pos(0)), me, base], ang, 40, [-0.72, -0.05, 0.62, 0.5]);
      const z0 = 2.6, z1 = 4.4;
      camF = (t) => { const k = ease(Math.max(0, Math.min(1, (t - z0) / (z1 - z0)))), m = mix(b, a, k);
        return t <= z1 ? m : [a[0], a[1], a[2] * (1 - 0.02 * (t - z1)), a[3] + 0.5 * (t - z1), a[4]]; };
      const notes = [['Sam', 'on my way', off.sam - 0.5], ['Jo', 'omw 👍', off.jo - 0.5], ['Maya', 'coming down', off.maya - 0.5]];
      await c.page.addStyleTag({ content: `#promo-note { position: fixed; z-index: 99999; left: 9px; right: 9px; top: 68px; border-radius: 20px; padding: 11px 14px;
        background: rgba(246,248,251,.94); box-shadow: 0 6px 24px rgba(0,0,0,.28); display: flex; gap: 11px; align-items: center; font-family: var(--font-body); word-spacing: normal; letter-spacing: normal;
        color: #14202e; transform: translateY(-200px); visibility: hidden; pointer-events: none; }
        #promo-note .ic { width: 38px; height: 38px; border-radius: 10px; background: linear-gradient(160deg, #18a08a, #0f7a6a); flex: none; display: grid; place-items: center; }
        #promo-note .ic i { width: 18px; height: 14px; border-radius: 7px 7px 7px 2px; background: #fff; display: block; }
        #promo-note .hd { font-size: 11.5px; color: #6b7a8a; font-weight: 600; display: flex; justify-content: space-between; }
        #promo-note .tx { font-size: 15px; font-weight: 600; margin-top: 2px; } #promo-note .tx b { font-weight: 800; }
        #promo-note .bd { flex: 1; }` });
      await c.page.evaluate(() => { const d = document.createElement('div'); d.id = 'promo-note';
        d.innerHTML = '<div class="ic"><i></i></div><div class="bd"><div class="hd"><span>Saturday crew</span><span>now</span></div><div class="tx"></div></div>'; document.body.appendChild(d); });
      let shown = -1;
      step = async (f, t) => {
        if (f === Math.round(0.6 * FPS)) { const [sx, sy] = await screenOf(c.page, spot.x, spot.y, 0); await tap(c, f, sx, sy); }
        if (f === Math.round(1.6 * FPS)) await tapEl(c, f, '[data-act="meet-here"]');
        // one banner at a time: slides down, stays, slides back up
        const i = notes.findIndex(([, , at]) => t >= at && t < at + 2.3), n = notes[i];
        // hidden (fully off the top, out of sight) until it drops in
        const y = n ? (() => { const u = t - n[2], k = Math.min(1, u / 0.35, (2.3 - u) / 0.35); return -200 * (1 - ease(Math.max(0, k))); })() : -200;
        await c.page.evaluate(([y, who, text, set]) => { const d = document.getElementById('promo-note'); d.style.transform = `translateY(${y}px)`; d.style.visibility = y <= -199 ? 'hidden' : 'visible';
          if (set) d.querySelector('.tx').innerHTML = `<b>${who}:</b> ${text}`; }, [y, n?.[0], n?.[1], !!n && shown !== i]);
        if (n) shown = i;
      };
    } else {
      // arrive: low behind Alex, looking past him at the pin and the lift; each friend waves once all three have stopped
      const h = (Math.atan2(spot.x - me.x, spot.y - me.y) * 180) / Math.PI, mid = { x: me.x + (spot.x - me.x) * 0.82, y: me.y + (spot.y - me.y) * 0.82 };
      const az = +opt('--az', '180'), d0 = +opt('--dist', '44'), pitch = +opt('--pitch', '12');
      camF = (t) => [mid.x, mid.y, d0 - 12 * ease(t / T), h + az + 8 - 10 * ease(t / T), pitch + 2 * (t / T)];
      // the three wave together just after Sam, the last, stops (END + 1.2); Alex waves back at them a moment later.
      // The app's wave turns a rider to face the camera; Alex's is turned toward his friends at the pin instead.
      const waves = { jo: 1.5, maya: 1.6, sam: 1.7, me: 1.85 };
      await c.page.evaluate(([x, y]) => {
        const m = window.__map, orig = m.waveStep.bind(m); m.__faceAt = m.world(x, y, 0);
        m.waveStep = (obj, stop) => {
          if (obj !== m.meObj) return orig(obj, stop);
          const cam = m.camera.position, keep = cam.clone(); cam.copy(m.__faceAt); try { orig(obj, stop); } finally { cam.copy(keep); }
        };
      }, [spot.x, spot.y]);
      step = async (f) => {
        for (const [n, dt] of Object.entries(waves)) if (f === Math.round((END - T0 + dt) * FPS)) await c.page.evaluate((id) => window.__map.wave(id), n === 'me' ? 'me' : fr[n].p.id);
      };
    }
    await view(c.page, camF(0));
    await record(c, N, async (f, t) => {
      await stand(c, me, f);
      if (f % FR(2) === 0) for (const k of Object.keys(fr)) fr[k].at(plan[k].pos(T0 + t));
      await step(f, t);
      await c.page.evaluate(() => { window.__map.camGo = null; });
      await view(c.page, camF(t));
    });
    await done(c, fr);
  },
  // The group split over two lifts, from high above, moving (no interface).
  async group() {
    const c = await phone({ hm: '10:15' });
    const { me, plan, fr } = await crewReady(c, S.groupFriends || S.friends, M.poi(S.lodge));
    if (CHROME !== 'app') await c.page.addStyleTag({ content: HIDE_UI });
    const ang = await appAngle(c.page), N = Math.round((SECS || 4) * FPS);
    const a = await fitView(c.page, [...Object.keys(plan).map((k) => plan[k].pos(0)), me], ang - 6, 44, [-0.7, -0.6, 0.7, 0.45]);
    const b = await fitView(c.page, [...Object.keys(plan).map((k) => plan[k].pos((N / FPS) * SPEED)), me], ang + 4, 42, [-0.7, -0.6, 0.7, 0.45]);
    const cam = keys([[0, a], [N / FPS, [b[0], b[1], b[2] * 0.94, b[3], b[4]]]]);
    await view(c.page, cam(0));
    await record(c, N, async (f, t) => {
      if (f % FR(10) === 0) await where(c, { x: me.x + (f % 20 ? 0.4 : 0), y: me.y });
      send(fr, plan, f, t); await view(c.page, cam(t));
    });
    await done(c, fr);
  },
  // The real app: Alex taps Maya's rider on the map and her card opens (where she is, live).
  async friend() {
    const c = await phone({ hm: '10:16' });
    const { me, plan, fr } = await crewReady(c, S.groupFriends || S.friends, M.poi(S.lodge));
    const ang = await appAngle(c.page), N = Math.round((SECS || 3) * FPS), who = opt('--who', 'maya');
    const p0 = plan[who].pos(0);
    const cam = await fitView(c.page, [p0, me], ang, 38, [-0.6, 0.0, 0.6, 0.3]);
    await view(c.page, cam);
    await record(c, N, async (f, t) => {
      if (f % FR(10) === 0) await where(c, { x: me.x + (f % 20 ? 0.4 : 0), y: me.y });
      send(fr, plan, f, t);
      await view(c.page, [cam[0], cam[1], cam[2] * (1 - 0.04 * t), cam[3] + t, cam[4]]);
      if (f === FR(12)) { const p = plan[who].pos(t * SPEED), [sx, sy] = await screenOf(c.page, p.x, p.y, 6); await tap(c, f, sx, sy); }
    });
    await done(c, fr);
  },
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
        if (f === FR(8)) await tap(c, f, g1[0], g1[1]);
        if (g2 && f === FR(80)) await tap(c, f, g2[0], g2[1]);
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
    // The camera glides up the line at half the chairs' own speed, so they visibly climb past it. (It used to cover
    // 30% of the line in the shot, about 90 m/s at Stowe's FourRunner against the chairs' 5 m/s: on screen the
    // chairs then slid downhill, which looked like the lift running backwards.)
    const info = M.resort.lifts.find((q) => q.name === LIFT && !q.hide), v = info?.dur ? info.len / info.dur : 4;
    const travel = Math.min(l.len * 0.3, 0.5 * v * (N / FPS));
    const camAt = (k) => {
      const d = l.len * 0.15 + travel * k, p = l.at(d), hd = (p.heading * 180) / Math.PI;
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
      if (f % FR(10) === 0) await where(c, { x: me.x + (f % 20 ? 0.4 : 0), y: me.y });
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
      if (f % FR(10) === 0) await where(c, { x: me.x + (f % 20 ? 0.4 : 0), y: me.y });
      if (f === FR(18)) { const [sx, sy] = await screenOf(c.page, spot.x, spot.y, 0); await tap(c, f, sx, sy); }
      if (f === FR(54)) await tapEl(c, f, '[data-act="meet-here"]');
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
