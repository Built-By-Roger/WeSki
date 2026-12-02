// Store pictures for the App Store and Google Play (docs/STORE_RELEASE.md, issue #282), taken from the app itself.
//
//   npx vite --port 5311 --strictPort            (the app; needs the map: node tools/maps_r2.mjs pull stowe)
//   node tools/embed.mjs --none && npx wrangler dev --port 8787 --var PAYWALL:off     (a local group server)
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/store/shots.mjs [iphone,google,tablet7,tablet10] [scene,scene] [--raw]
//
// One ski day with a crew at Stowe, eight pictures in the order people decide in (see "Pictures" in the doc). Every
// screen is the real app, behaving as the iPhone and Android apps do (no pocket mode), with the room a phone keeps for
// its status bar. The friends are made up: tools/store/crew.mjs sends their positions through the local group server
// the way their phones would. Each scene runs at its own time of day on a fake clock (Playwright), so the status bar,
// the group's "updated" times and the ski day's stats agree. The weather and radar are the live site's, of the day the
// pictures are taken. tools/store/frame.mjs puts each screen in the phone frame with its caption.
/* global window, document */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { CREW, Friend, path as route, latLon, resort } from './crew.mjs';
import { pictureHtml, LAYOUTS, INSETS } from './frame.mjs';
import { Router } from '../../src/routing.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const ORIGIN = process.env.SHOTS_ORIGIN || 'http://localhost:5311', GROUPS = process.env.SHOTS_GROUPS || 'http://127.0.0.1:8787';
const LIVE = process.env.SHOTS_LIVE || 'https://skiwithme.cjmcg10.workers.dev';   // the same app; this address is on the cloud environment's allowed hosts
/** The phone (or tablet) each picture set is taken on: CSS size, pixel scale, and the frame it goes in. */
const DEVICES = {
  iphone: { w: 440, h: 956, scale: 3, phone: 'iphone' },       // iPhone 6.9"
  google: { w: 412, h: 915, scale: 2.625, phone: 'android' },  // a Pixel-sized Android phone
  tablet7: { w: 600, h: 960, scale: 2, phone: 'tablet' },
  tablet10: { w: 600, h: 960, scale: 8 / 3, phone: 'tablet' },   // at 800 px wide the app keeps a phone-width column; a denser screen shows the tablet layout
};
/** Caption (*teal*), the small line under it, and the time of day the scene happens. */
const SCENES = {
  crew: { caption: 'Ski *together*, even when you’re apart', sub: 'Your whole crew, live on a 3D map', at: '10:24' },
  meet: { caption: 'Lunch at the lodge? *Everyone* knows where', sub: 'Set a meeting point for the group', at: '12:06' },
  friend: { caption: 'Catch up with Maya on runs *you like*', sub: 'Directions that match your level', at: '13:41' },
  mountains: { caption: 'More than *200* mountains', sub: 'USA, Canada, the Alps and Japan', at: '08:12' },
  stats: { caption: 'Every run, every foot of *vertical*', sub: 'Your ski day, tracked', at: '15:52' },
  map: { caption: 'Know every run *before* you drop in', sub: 'Real terrain and every run’s rating', at: '11:08' },
  weather: { caption: 'Fresh snow overnight? *You’ll know first*', sub: 'Summit and base weather, radar in the US', at: null },   // the live radar is stamped with the real time
  forecast: { caption: 'Pick the *best day* for your trip', sub: 'Ski-day scores for every mountain', at: null },   // live scores: a made-up time could fall on another day
};
const ORDER = Object.keys(SCENES);
const WATCH = [
  { id: 'stowe', name: 'Stowe', region: 'Vermont', country: 'United States', tz: 'America/New_York', lat: 44.5376, lon: -72.8142, baseLat: 44.5107, baseLon: -72.7674, top: 1116, base: 399, missing: [] },
  { id: 'jay-peak', name: 'Jay Peak', region: 'Vermont', country: 'United States', tz: 'America/New_York', lat: 44.9241, lon: -72.5262, baseLat: 44.9359, baseLon: -72.5008, top: 1166, base: 560, missing: [] },
  { id: 'sugarbush', name: 'Sugarbush', region: 'Vermont', country: 'United States', tz: 'America/New_York', lat: 44.1606, lon: -72.9291, baseLat: 44.1767, baseLon: -72.8996, top: 1238, base: 461, missing: [] },
  { id: 'killington', name: 'Killington', region: 'Vermont', country: 'United States', tz: 'America/New_York', lat: 43.605, lon: -72.8192, baseLat: 43.6146, baseLon: -72.7568, top: 1278, base: 356, missing: [] },
];

const args = process.argv.slice(2), flags = args.filter((a) => a.startsWith('--')), rest = args.filter((a) => !a.startsWith('--'));
const sets = (rest[0] || 'iphone').split(',').filter((s) => DEVICES[s]);
const only = (rest[1] || '').split(',').filter(Boolean);
const want = (n) => !only.length || only.includes(n);
const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());   // YYYY-MM-DD at Stowe
const off = (() => {
  const m = new Date(`${today}T12:00:00Z`).toLocaleString('en-US', { timeZone: 'America/New_York', timeZoneName: 'shortOffset' }).match(/GMT([+-])(\d+)/);
  return `${m[1]}${m[2].padStart(2, '0')}:00`;
})();
const at = (hm) => new Date(`${today}T${hm}:00${off}`);

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const live = (r) => {
  const u = new URL(r.request().url());
  try {
    const body = execFileSync('curl', ['-s', '-A', 'weski-build', LIVE + u.pathname + u.search], { maxBuffer: 1 << 26 });
    r.fulfill({ status: 200, contentType: body[0] === 0x7b || body[0] === 0x5b ? 'application/json' : body[0] === 0xff ? 'image/jpeg' : 'image/png', body });
  } catch { r.abort(); }
};

/** A phone running the app at a time of day, as the store apps behave. */
async function phone(dev, scene, url, { store = {}, time = null } = {}) {
  const D = DEVICES[dev], inset = INSETS[D.phone];
  const context = await browser.newContext({ viewport: { width: D.w, height: D.h }, deviceScaleFactor: +(process.env.SHOTS_SCALE || D.scale), isMobile: true, hasTouch: true,
    timezoneId: 'America/New_York', locale: 'en-US', permissions: ['geolocation'], geolocation: { latitude: 44.53, longitude: -72.78 } });
  await context.addInitScript(([v, me, extra, ins]) => {
    const put = (k, x) => localStorage.setItem('weski:' + k, JSON.stringify(x));
    put('installSeen', true); put('consent', { v, at: Date.now() }); put('trackNoteOff', true); put('profile', me); put('maxDiff', 1);
    for (const k of Object.keys(extra)) put(k, extra[k]);
    window.Capacitor = { isNativePlatform: () => true };          // what the store apps report: no pocket mode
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
  await page.route('**/api/radar**', live);
  await page.goto(ORIGIN + url);
  return { context, page, dev, scene };
}
const mapReady = async (page) => {
  await page.waitForFunction(() => document.querySelector('[data-act="weather"]') && !document.querySelector('#app')?.classList.contains('hidden') && window.__map, null, { timeout: 240000 });
  await page.waitForTimeout(3000);
};
const where = async (c, p) => { const [latitude, longitude] = latLon(p.x, p.y); await c.context.setGeolocation({ latitude, longitude, accuracy: 5 }); };
/** Until the header shows a GPS fix (the first fix sometimes comes late): set the position again and wait. */
async function fixed(c, p) {
  // the app shows "Finding GPS" again when fixes stop coming, and a standing phone sends none: keep them coming
  for (let i = 0; i < 8; i++) {
    await where(c, { ...p, x: p.x + (i % 2) * 0.6 }); await c.page.waitForTimeout(1000);
    if (i >= 3 && !/Finding/.test(await c.page.textContent('#elev'))) return;
  }
  console.log('  no GPS fix shown');
}
/** Turn on location at a point (the elevation chip asks for it) and say no to map help, as a first-time skier would. */
async function gpsOn(c, p) {
  await where(c, p);
  await c.page.click('#elev'); await c.page.waitForTimeout(2500);
  await c.page.click('[data-act="maphelp"]:has-text("No thanks")').catch(() => {});
  await c.page.waitForFunction(() => !/Finding/.test(document.querySelector('#elev')?.textContent || ''), null, { timeout: 20000 }).catch(() => {});
  await c.page.waitForTimeout(800);
}
/** Look at a map point from a direction (map metres), dist metres away, pitch degrees above the horizon. */
async function view(page, [tx, ty], dist, [ax, ay], pitch) {
  await page.evaluate(([tx, ty, dist, ax, ay, pitch]) => {
    const m = window.__map, c = m.controls, t = m.world(tx, ty, 0);
    t.y = m.groundY(t.x, t.z);
    const a = m.world(tx + ax, ty + ay, 0), dx = a.x - t.x, dz = a.z - t.z, L = Math.hypot(dx, dz);
    const r = Math.cos((pitch * Math.PI) / 180) * dist, h = Math.sin((pitch * Math.PI) / 180) * dist;
    c.target.copy(t); m.cam3.position.set(t.x + (dx / L) * r, t.y + h, t.z + (dz / L) * r); c.update(); m.needsRender = true;
  }, [tx, ty, dist, ax, ay, pitch]);
}
/** Tap the map where a map point shows on screen. */
async function tapMap(page, x, y, lift = 3) {
  const [sx, sy] = await page.evaluate(([x, y, lift]) => {
    const m = window.__map, v = m.world(x, y, lift).project(m.camera), r = m.renderer.domElement.getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  }, [x, y, lift]);
  await page.touchscreen.tap(sx, sy);
}
/** Start a group on this phone and bring the friends in. */
async function crew(c, names) {
  await c.page.click('#tabs [data-tab="group"]');
  await c.page.click('[data-act="create-group"]'); await c.page.waitForSelector('.bigcode', { timeout: 20000 });
  const code = (await c.page.textContent('.bigcode')).trim();
  await c.page.click('[data-act="close-sheet"]');
  const fr = {};
  for (const n of names) { fr[n] = new Friend(CREW[n], GROUPS); await fr[n].join(code); }
  return fr;
}
/**
 * Play a scene for T seconds of real time: "you" moves on the photographed phone each second, friends send every 2 s,
 * as phones do. plan: {you, maya, ...} paths from crew.mjs; a path with speed 0 stands still.
 */
async function play(c, fr, plan, T) {
  for (let t = 0; t <= T; t++) {
    if (plan.you) await where(c, plan.you.pos(t));
    if (t % 2 === 0) for (const k of Object.keys(fr)) if (plan[k]) fr[k].at(plan[k].pos(t), { speed: plan[k].speed, lift: plan[k].kind === 'lift' });
    await c.page.waitForTimeout(1000);
  }
}
const shots = {};
async function take(c, name) {
  const dir = path.join('design/store/.raw', c.dev); mkdirSync(dir, { recursive: true });
  const file = path.join(dir, name + '.png');
  const time = await c.page.evaluate(() => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/ ?[AP]M$/, ''));
  await c.page.screenshot({ path: file });
  shots[c.dev + '/' + name] = { file, time };
  writeFileSync(path.join(dir, name + '.json'), JSON.stringify({ time }));
  console.log('taken', c.dev, name, time);
}
const done = async (c, fr = {}) => { for (const f of Object.values(fr)) f.close(); await c.context.close(); };
const T = 24;
const [VX, VY, VD, VAX, VAY, VP] = (process.env.MEETVIEW || '-40,190,720,-120,600,25').split(',').map(Number);   // seconds a scene plays before the picture, so everyone is moving, facing their way, and seated on lifts

const SCENE_RUN = {
  // 1. The crew mid-morning on Spruce Peak: Sam and Jo share a chair, Maya skis beside the lift, you above her.
  async crew(dev) {
    const c = await phone(dev, 'crew', '/?skip=stowe'); await mapReady(c.page);
    const plan = {
      you: route('trail', 'Lower West Run', { from: 250 - 6 * T, speed: 6 }),
      maya: route('trail', 'Lower Smugglers', { from: 330 - 7 * T, speed: 7 }),
      sam: route('lift', 'Sunny Spruce Quad', { from: 440 - 2.4 * T, speed: 2.4 }),
      jo: route('lift', 'Sunny Spruce Quad', { from: 440 - 2.4 * T, speed: 2.4, offset: [1, 0] }),
    };
    await gpsOn(c, plan.you.pos(0));
    const fr = await crew(c, ['maya', 'sam', 'jo']);
    await play(c, fr, plan, T);
    await view(c.page, [2990, 3620], dev.startsWith('tablet') ? 760 : 650, [250, -450], 14);
    await play(c, fr, { ...plan, you: { ...plan.you, pos: () => plan.you.pos(T) } }, 4);
    await take(c, 'crew'); await done(c, fr);
  },
  // 2. Lunch: Maya has set the meeting point at the lodge; the others ski down to it. Its card is open.
  async meet(dev) {
    const c = await phone(dev, 'meet', '/?skip=stowe'); await mapReady(c.page);
    const lodge = resort.pois.find((p) => p.name === 'The Lodge at Spruce Peak');
    const plan = {
      you: route('trail', 'Slalom Hill', { from: 250 - 6 * T, speed: 6 }),
      maya: { kind: 'trail', speed: 0, pos: () => ({ x: lodge.x + 18, y: lodge.y + 40, heading: Math.PI }) },
      sam: route('trail', 'West Slope', { from: 300 - 7 * T, speed: 7 }),
      jo: route('trail', 'West Slope', { from: 275 - 7 * T, speed: 7, offset: [12, 4] }),
    };
    await gpsOn(c, plan.you.pos(0));
    const fr = await crew(c, ['maya', 'sam', 'jo']);
    fr.maya.meet(lodge.x, lodge.y, lodge.name);
    await play(c, fr, plan, T);
    await view(c.page, [lodge.x + VX, lodge.y + VY], VD, [VAX, VAY], VP);
    await play(c, fr, { ...plan, you: { ...plan.you, pos: () => plan.you.pos(T) } }, 3);
    await tapMap(c.page, lodge.x, lodge.y, 6);
    await c.page.waitForTimeout(2500);
    await take(c, 'meet'); await done(c, fr);
  },
  // 3. Directions to Maya, blues only: you at the top of Sunny Spruce, Maya waiting lower down.
  async friend(dev) {
    const c = await phone(dev, 'friend', '/?skip=stowe'); await mapReady(c.page);
    const plan = {
      you: route('trail', 'West Run', { from: 15, speed: 0 }),
      maya: { kind: 'trail', speed: 0, pos: () => { const p = route('trail', 'East Run', { from: 360, speed: 0 }).pos(0); return { ...p, heading: p.heading }; } },
      sam: route('trail', 'Lower Smugglers', { from: 110, speed: 3.5 }),
      jo: route('trail', 'Lower Smugglers', { from: 95, speed: 3.5, offset: [8, 0] }),
    };
    await gpsOn(c, plan.you.pos(0));
    const fr = await crew(c, ['maya', 'sam', 'jo']);
    await play(c, fr, plan, 6);
    await c.page.click('#tabs [data-tab="group"]'); await c.page.waitForTimeout(1500);
    await c.page.click(`[data-act="nav-friend"][data-id="${CREW.maya.id}"]`);
    await c.page.waitForTimeout(4000);
    await c.page.click('[data-act="close-sheet"]').catch(() => {});
    await play(c, fr, plan, 8);
    await view(c.page, [3125, 3880], dev.startsWith('tablet') ? 1050 : 900, [-300, 600], 30);
    await play(c, fr, plan, 4);
    await take(c, 'friend'); await done(c, fr);
  },
  // 4. The start screen: the globe and "Find your mountain".
  async mountains(dev) {
    const c = await phone(dev, 'mountains', '/');
    await c.page.waitForTimeout(14000);
    await take(c, 'mountains'); await done(c);
  },
  // 5. The end of the day: a day of laps tracked by the app (fed in at real speeds on the fake clock), then saved.
  async stats(dev) {
    const day = skiDay();
    const c = await phone(dev, 'stats', '/?skip=stowe', { time: new Date(at(SCENES.stats.at).getTime() - day.length * 4000 - 60000) });
    await mapReady(c.page);
    await gpsOn(c, day[0]);
    await c.page.click('#tabs [data-tab="track"]'); await c.page.waitForTimeout(800);
    await c.page.click('[data-act="start-track"]'); await c.page.waitForTimeout(800);
    await c.page.click('[data-act="modal-cancel"]').catch(() => {});
    console.log('ski day fixes:', day.length);
    let t0 = await c.page.evaluate(() => Date.now());
    for (const [i, p] of day.entries()) {
      if (i % 200 === 0) console.log('  fix', i);
      // move the clock without running every frame in between (fastForward drew ~240 frames per fix: 2,000 fixes took an hour)
      t0 += 4000; await c.page.clock.setSystemTime(t0);
      await where(c, p);
      await c.page.waitForTimeout(25);
    }
    await c.page.waitForTimeout(2000);
    c.page.once('dialog', (d) => d.accept());
    await c.page.click('[data-act="end-track"]');
    await c.page.waitForTimeout(4000);
    await c.page.click('button:has-text("Skip")').catch(() => {});      // the optional "How was it?" question
    await c.page.waitForTimeout(2500);
    await take(c, 'stats'); await done(c);
  },
  // 6. All of Stowe in 3D, you on it, a run's card open.
  async map(dev) {
    const c = await phone(dev, 'map', '/?skip=stowe'); await mapReady(c.page);
    await gpsOn(c, route('trail', 'Gondolier', { from: 300, speed: 0 }).pos(0));
    const [mx, my, md, max, may, mp] = (process.env.MAPVIEW || '1500,2750,3300,1000,-350,32').split(',').map(Number);
    await view(c.page, [mx, my], dev.startsWith('tablet') ? md * 1.15 : md, [max, may], mp);
    await c.page.waitForTimeout(8000);
    await fixed(c, route('trail', 'Gondolier', { from: 300, speed: 0 }).pos(0));
    await take(c, 'map'); await done(c);
  },
  async weather(dev) {
    const c = await phone(dev, 'weather', '/?skip=stowe'); await mapReady(c.page);
    await gpsOn(c, route('trail', 'Gondolier', { from: 300, speed: 0 }).pos(0));
    await c.page.click('[data-act="weather"]'); await c.page.waitForSelector('.wx-hero', { timeout: 30000 });
    await c.page.waitForTimeout(9000);
    await fixed(c, route('trail', 'Gondolier', { from: 300, speed: 0 }).pos(0));
    await take(c, 'weather'); await done(c);
  },
  async forecast(dev) {
    const c = await phone(dev, 'forecast', '/?skip=stowe', { store: { fcList: WATCH } }); await mapReady(c.page);
    await gpsOn(c, route('trail', 'Gondolier', { from: 300, speed: 0 }).pos(0));
    await c.page.click('#tabs [data-tab="forecast"]'); await c.page.waitForTimeout(15000);
    await fixed(c, route('trail', 'Gondolier', { from: 300, speed: 0 }).pos(0));
    await take(c, 'forecast'); await done(c);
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
      let len = s.dist, d = 0;
      if (s.kind === 'lift') {
        const lift = resort.lifts[s.ref], v = lift.len / (lift.dur || lift.len / 4);
        for (let w = 0; w < 120; w += 4) out.push(along(leg, 0, 1.5));      // the line at the bottom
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

if (!flags.includes('--compose')) for (const dev of sets) for (const name of ORDER.filter(want)) await SCENE_RUN[name](dev);   // --compose: frame the screens already taken

// ---- the finished pictures
if (!flags.includes('--raw')) {
  const font = await browser.newContext();
  for (const dev of sets) {
    const D = DEVICES[dev], layout = dev, out = path.resolve('design/store', dev === 'iphone' ? 'iphone' : 'google');
    mkdirSync(out, { recursive: true });
    for (const name of ORDER.filter(want)) {
      const dir = path.join('design/store/.raw', dev), file = path.join(dir, name + '.png');
      if (!existsSync(file)) continue;
      const { time } = JSON.parse(readFileSync(path.join(dir, name + '.json'), 'utf8'));
      const shot = 'data:image/png;base64,' + readFileSync(file).toString('base64');
      const { html, W, H } = pictureHtml({ layout, shot, cw: D.w, ch: D.h, caption: SCENES[name].caption, sub: SCENES[name].sub, time });
      const page = await font.newPage(); await page.setViewportSize({ width: W, height: H });
      await page.setContent(html); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
      const pre = dev.startsWith('tablet') ? dev + '-' : '';
      const dest = path.join(out, `${pre}${ORDER.indexOf(name) + 1}-${name}.jpg`);
      writeFileSync(dest, await page.screenshot({ type: 'jpeg', quality: 92 }));
      await page.close();
      console.log('saved', path.relative('.', dest), LAYOUTS[layout].W + 'x' + LAYOUTS[layout].H);
    }
  }
}
await browser.close();
