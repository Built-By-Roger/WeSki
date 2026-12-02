// The store video (App Store app preview, Google Play's YouTube video): the made-up crew's ski day at Stowe, taken from
// the app itself one frame at a time on a fake clock, so every movement is smooth whatever the machine's speed.
//
//   npx vite --port 5311 --strictPort            (the app; needs the map: node tools/maps_r2.mjs pull stowe)
//   node tools/embed.mjs --none && npx wrangler dev --port 8787 --var PAYWALL:off     (a local group server)
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/store/video.mjs [scene,scene]     (raw frames: design/store/.video/)
//   the radar scene runs at Niseko (node tools/maps_r2.mjs pull niseko-united); when the app's radar is newer than the
//   live server's, answer it from the code: VIDEO_RUN=radar RADAR_MODULE=$PWD/worker/radar.js npx vite-node tools/store/video.mjs
//   node tools/store/video_compose.mjs design/store/music.m4a                                    (captions, joins, sound: design/store/video/)
//
// Scenes run one after another in the order of SCENES, each for its number of frames at 30 a second (25.7 s in all,
// the length of the music). Each scene also keeps EXTRA frames past its end, for the cross-fade into the next one.
// Taps are recorded (frame and place) so the finished video can show a touch where the "finger" went down.
/* global window, document */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { CREW, Friend, path as route, latLon, resort } from './crew.mjs';
import { INSETS } from './frame.mjs';
import { Router } from '../../src/routing.js';
import { Geo } from '../../src/geo.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const ORIGIN = process.env.SHOTS_ORIGIN || 'http://localhost:5311', GROUPS = process.env.SHOTS_GROUPS || 'http://127.0.0.1:8787';
const LIVE = process.env.SHOTS_LIVE || 'https://skiwithme.cjmcg10.workers.dev';
export const FPS = 30, EXTRA = 10;
export const W = 443, H = 960, SCALE = 2;          // 886 x 1920: Apple's app preview size for 6.9" and 6.5" iPhones
/** Frames each scene fills, the time on its clock, and its caption (*teal*). */
export const SCENES = {
  crew: { frames: 120, at: '10:24', caption: 'Ski *together*', sub: 'Your whole crew, live on a 3D map', pos: 'bottom' },
  meet: { frames: 90, at: '12:06', caption: 'Meet up, *no texts*', sub: 'One meeting point for the group' },
  friend: { frames: 225, at: '13:41', caption: 'Find your *friends*', sub: 'Tap anyone to see where they are', caption2: { from: 92, caption: 'Directions at *your level*', sub: 'Blue runs only? It keeps you on them' } },
  stats: { frames: 99, at: '15:52', caption: 'Every run, *tracked*', sub: 'Vertical, speed and laps', pos: 'bottom' },
  radar: { frames: 111, at: null, caption: 'Know when it *snows*', sub: 'Live radar and the next hours', pos: 'bottom' },
  globe: { frames: 127, at: '08:12', caption: null, sub: null },
};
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
    put('installSeen', true); put('consent', { v, at: Date.now() }); put('trackNoteOff', true); put('profile', me); put('maxDiff', 1);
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
async function gpsOn(c, p) {
  await where(c, p);
  await c.page.click('#elev'); await c.page.waitForTimeout(2500);
  await c.page.click('[data-act="maphelp"]:has-text("No thanks")').catch(() => {});
  await c.page.waitForFunction(() => !/Finding/.test(document.querySelector('#elev')?.textContent || ''), null, { timeout: 20000 }).catch(() => {});
  await c.page.waitForTimeout(800);
}
/** Look at a map point from a direction (map metres), dist metres away, pitch degrees above the horizon. */
async function view(page, [tx, ty, dist, ax, ay, pitch]) {
  await page.evaluate(([tx, ty, dist, ax, ay, pitch]) => {
    const m = window.__map, c = m.controls, t = m.world(tx, ty, 0);
    t.y = m.groundY(t.x, t.z);
    const a = m.world(tx + ax, ty + ay, 0), dx = a.x - t.x, dz = a.z - t.z, L = Math.hypot(dx, dz);
    const r = Math.cos((pitch * Math.PI) / 180) * dist, h = Math.sin((pitch * Math.PI) / 180) * dist;
    c.target.copy(t); m.cam3.position.set(t.x + (dx / L) * r, t.y + h, t.z + (dz / L) * r); c.update(); m.needsRender = true;
  }, [tx, ty, dist, ax, ay, pitch]);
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
    if (plan.you && f % 3 === 0) await where(c, plan.you.pos(t));
    if (f % 2 === 0) for (const k of Object.keys(fr)) if (plan[k]) fr[k].at(plan[k].pos(t), { speed: plan[k].speed, lift: plan[k].kind === 'lift' });
    await step(f, t);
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
  // The crew on Spruce Peak: Sam and Jo share a chair, Maya skis beside the lift, you above her. The camera drifts in.
  async crew() {
    const c = await phone('crew', '/?skip=stowe'); await mapReady(c.page);
    const plan = {
      you: route('trail', 'Lower West Run', { from: 210, speed: 6 }),
      maya: route('trail', 'Lower Smugglers', { from: 285, speed: 7 }),
      sam: route('lift', 'Sunny Spruce Quad', { from: 420, speed: 2.4 }),
      jo: route('lift', 'Sunny Spruce Quad', { from: 420, speed: 2.4, offset: [1, 0] }),
    };
    await gpsOn(c, plan.you.pos(-WARM));
    const fr = await crew(c, ['maya', 'sam', 'jo']);
    await play(c, fr, plan, WARM);
    const a = [2990, 3590, 860, 152, 19], b = [2995, 3610, 740, 140, 16];
    await view(c.page, camAt(a));
    await record(c, fr, plan, async (f) => view(c.page, camAt(mix(a, b, ease(f / (SCENES.crew.frames + EXTRA))))));
    await done(c, fr);
  },
  // Lunch: Maya has set the meeting point at the lodge; the others ski down to it; its card opens.
  async meet() {
    const c = await phone('meet', '/?skip=stowe'); await mapReady(c.page);
    const lodge = resort.pois.find((p) => p.name === 'The Lodge at Spruce Peak');
    const plan = {
      you: route('trail', 'Slalom Hill', { from: 120, speed: 6 }),
      maya: { kind: 'trail', speed: 0, pos: () => ({ x: lodge.x + 18, y: lodge.y + 40, heading: Math.PI }) },
      sam: route('trail', 'West Slope', { from: 150, speed: 7 }),
      jo: route('trail', 'West Slope', { from: 128, speed: 7, offset: [12, 4] }),
    };
    await gpsOn(c, plan.you.pos(-WARM));
    const fr = await crew(c, ['maya', 'sam', 'jo']);
    fr.maya.meet(lodge.x, lodge.y, lodge.name);
    await play(c, fr, plan, WARM);
    const ang = (Math.atan2(-120, 600) * 180) / Math.PI;
    const a = [lodge.x - 40, lodge.y + 230, 900, ang - 8, 28], b = [lodge.x - 40, lodge.y + 190, 700, ang, 25];
    await view(c.page, camAt(a));
    await record(c, fr, plan, async (f) => {
      await view(c.page, camAt(mix(a, b, ease(f / 70))));
      if (f === 34) { const [sx, sy] = await screenOf(c.page, lodge.x, lodge.y, 6); await tap(c, f, sx, sy); }
    });
    await done(c, fr);
  },
  // Tap Maya to see where she is, then Directions to her: the route on blue runs only.
  async friend() {
    const c = await phone('friend', '/?skip=stowe'); await mapReady(c.page);
    const mayaAt = route('trail', 'East Run', { from: 360, speed: 0 }).pos(0);
    const plan = {
      you: route('trail', 'West Run', { from: 15, speed: 0 }),
      maya: { kind: 'trail', speed: 0, pos: () => mayaAt },
      sam: route('trail', 'Lower Smugglers', { from: 110, speed: 3.5 }),
      jo: route('trail', 'Lower Smugglers', { from: 95, speed: 3.5, offset: [8, 0] }),
    };
    await gpsOn(c, plan.you.pos(0));
    const fr = await crew(c, ['maya', 'sam', 'jo']);
    await play(c, fr, plan, 8, 0);
    const ang = (Math.atan2(-300, 600) * 180) / Math.PI;
    const a = [3150, 3900, 980, ang + 6, 32], b = [3125, 3880, 900, ang, 30], c2 = [3110, 3850, 1050, ang - 10, 38];
    await view(c.page, camAt(a));
    await record(c, fr, plan, async (f) => {
      const k = f < 90 ? ease(f / 90) : 1, k2 = f < 96 ? 0 : ease((f - 96) / 140);
      await view(c.page, camAt(mix(mix(a, b, k), c2, k2)));
      if (f === 18) { const [sx, sy] = await screenOf(c.page, mayaAt.x, mayaAt.y, 4); await tap(c, f, sx, sy); }
      if (f === 84) await tapEl(c, f, `[data-act="nav-friend"][data-id="${CREW.maya.id}"]`);
    });
    await done(c, fr);
  },
  // The end of the day: laps tracked by the app (fed in on the fake clock), saved, then the day's numbers scroll by.
  async stats() {
    const day = skiDay();
    const c = await phone('stats', '/?skip=stowe', { time: new Date(at(SCENES.stats.at).getTime() - day.length * 4000 - 60000) });
    await mapReady(c.page);
    await gpsOn(c, day[0]);
    await c.page.click('#tabs [data-tab="track"]'); await c.page.waitForTimeout(800);
    await c.page.click('[data-act="start-track"]'); await c.page.waitForTimeout(800);
    await c.page.click('[data-act="modal-cancel"]').catch(() => {});
    let t0 = await c.page.evaluate(() => Date.now());
    for (const p of day) { t0 += 4000; await c.page.clock.setSystemTime(t0); await where(c, p); await c.page.waitForTimeout(25); }
    await c.page.waitForTimeout(2000);
    c.page.once('dialog', (d) => d.accept());
    await c.page.click('[data-act="end-track"]');
    await c.page.waitForTimeout(4000);
    await c.page.click('button:has-text("Skip")').catch(() => {});
    await c.page.waitForTimeout(2500);
    const room = await c.page.evaluate(() => { const b = document.querySelector('#sheet-body'); return b ? b.scrollHeight - b.clientHeight : 0; });
    const to = Math.min(room, 150);
    await record(c, {}, {}, async (f) => {
      const k = ease((f - 30) / 70);
      await c.page.evaluate((y) => { const b = document.querySelector('#sheet-body'); if (b) b.scrollTop = y; }, Math.round(to * k));
    });
    await done(c);
  },
  // Mountain weather: the radar card plays the last 40 minutes and the forecast hours.
  async radar() {
    // at Niseko, where the radar shows snow more often than not in winter (Stowe's may be empty on the day)
    const id = process.env.RADAR_AT || 'niseko-united';
    const c = await phone('radar', `/?skip=${id}`); await mapReady(c.page);
    const r = JSON.parse(readFileSync(`public/data/${id}/resort.json`, 'utf8')), g = new Geo(r, null), t = r.trails.filter((x) => !x.hide).sort((a, b) => b.len - a.len)[0];
    const [latitude, longitude] = g.toLatLon(t.pts[0], t.pts[1]);
    await c.context.setGeolocation({ latitude, longitude, accuracy: 5 });
    await c.page.click('#elev'); await c.page.waitForTimeout(2500);
    await c.page.click('[data-act="maphelp"]:has-text("No thanks")').catch(() => {});
    await c.page.waitForTimeout(1500);
    await c.page.click('[data-act="weather"]'); await c.page.waitForSelector('.wx-hero', { timeout: 30000 });
    await c.page.waitForSelector('#radar-card', { timeout: 30000 });
    await c.page.waitForFunction(() => !/Loading/.test(document.getElementById('radar-say')?.textContent || ''), null, { timeout: 60000 });
    await c.page.waitForTimeout(2000);
    // where the card will sit once scrolled to (it scrolls into place during the first second)
    const target = await c.page.evaluate(() => {
      const card = document.getElementById('radar-card'), b = card.closest('#sheet-body') || document.querySelector('#sheet-body');
      return Math.max(0, card.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - 12);
    });
    await record(c, {}, {}, async (f) => {
      if (f <= 26) await c.page.evaluate((y) => { document.querySelector('#sheet-body').scrollTop = y; }, Math.round(target * ease(f / 26)));
      if (f === 24) await tapEl(c, f, '.radar-play');
    });
    await done(c);
  },
  // The start screen: the globe turning under the name.
  async globe() {
    const c = await phone('globe', '/');
    await c.page.waitForTimeout(14000);
    await record(c, {}, {});
    await done(c);
  },
};

/** A ski day of blue laps from the Spruce Peak base: every 4 s of the day, where the skier is. */
function skiDay() {
  const r = new Router(resort), out = [];
  const spot = (name) => resort.pois.find((p) => p.name === name);
  const stops = ['Sunny Spruce Quad (base)', 'FourRunner Quad (top)', 'FourRunner Quad (base)', 'FourRunner Quad (top)', 'FourRunner Quad (base)',
    'FourRunner Quad (top)', 'FourRunner Quad (base)', 'Gondola Skyride (base)', 'Gondola Skyride (top)', 'Gondola Skyride (base)', 'Gondola Skyride (top)', 'Gondola Skyride (base)', 'Sunny Spruce Quad (top)', 'Sunny Spruce Quad (base)', 'Sunny Spruce Quad (top)', 'Sunny Spruce Quad (base)', 'Sunny Spruce Quad (top)', 'The Lodge at Spruce Peak']
    .map((n) => n.endsWith('(top)') && !spot(n) ? spot(n.replace('(top)', '(base)')) : spot(n)).filter(Boolean);
  let fast = 0;
  for (let i = 1; i < stops.length; i++) {
    const res = r.route({ x: stops[i - 1].x, y: stops[i - 1].y }, { x: stops[i].x, y: stops[i].y }, { maxDiff: 1 });
    if (!res?.ok) continue;
    for (const s of res.steps) {
      const pts = []; for (let k = 0; k < res.pts.length; k += 2) pts.push([res.pts[k], res.pts[k + 1]]);
      const leg = pts.slice(s.i0 / 2);
      const len = s.dist; let d = 0;
      if (s.kind === 'lift') {
        const lift = resort.lifts[s.ref], v = lift.len / (lift.dur || lift.len / 4);
        for (let w = 0; w < 120; w += 4) out.push(along(leg, 0, 1.5));
        while (d < len) { out.push(along(leg, d)); d += v * 4; }
      } else {
        fast++;
        const top = s.kind === 'walk' ? 1.1 : 8 + (fast % 3) * 2.2;
        while (d < len) { const v = s.kind === 'walk' ? top : top * (0.75 + 0.35 * Math.sin(d / 90)); out.push(along(leg, d)); d += v * 4; }
      }
    }
  }
  return out;
}
function along(pts, d, jitter = 0) {
  let left = d;
  for (let i = 1; i < pts.length; i++) {
    const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (left <= L) { const f = L ? left / L : 0; return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f + (Math.random() - 0.5) * jitter, y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f + (Math.random() - 0.5) * jitter }; }
    left -= L;
  }
  const p = pts[pts.length - 1]; return { x: p[0], y: p[1] };
}

if (import.meta.url === `file://${process.argv[1]}` || process.env.VIDEO_RUN) {
  const only = (process.env.VIDEO_RUN && process.env.VIDEO_RUN !== "1" ? process.env.VIDEO_RUN : process.argv[2] || '').split(',').filter(Boolean);
  browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const name of Object.keys(SCENES)) if (!only.length || only.includes(name)) await SCENE_RUN[name]();
  await browser.close();
}
