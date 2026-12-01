// Store screenshots for the App Store and Google Play (docs/STORE_RELEASE.md), taken from the app itself.
//
//   npx vite --port 5311 --strictPort            (the app; needs the maps: node tools/maps_r2.mjs pull stowe)
//   node tools/embed.mjs --none && npx wrangler dev --port 8787 --var PAYWALL:off     (a local group server)
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/store/shots.mjs [iphone|google] [scene,scene]
//
// Writes design/store/<set>/<n>-<scene>.jpg at the size each store asks for: the app's screen with a caption above
// it. The skiers in the group picture are made up (four browser windows with invented positions on a Stowe run);
// nothing leaves this machine except the weather and radar the pictures show, read from the live site.
/* global window, document */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
const { chromium } = createRequire(import.meta.url)('playwright');

const SETS = { iphone: { w: 440, h: 956, scale: 3 }, google: { w: 414, h: 736, scale: 3 } };   // 1320 x 2868, 1242 x 2208
const CAPTIONS = {
  group: 'Find your friends on the mountain', start: 'More than 200 mountains in 3D', map: 'Every run and every lift',
  directions: 'Directions that match your level', weather: 'Summit and base weather', forecast: 'Pick the best day to ski',
};
const ORDER = Object.keys(CAPTIONS);
const ORIGIN = process.env.SHOTS_ORIGIN || 'http://localhost:5311', LIVE = 'https://skiwithme.builtbyroger.app';
const set = SETS[process.argv[2]] ? process.argv[2] : 'iphone';
const only = (process.argv[3] || '').split(',').filter(Boolean);
const want = (n) => !only.length || only.includes(n);
const { w, h, scale } = SETS[set];
const out = path.resolve('design/store', set), tmp = path.join(out, '.raw');
mkdirSync(tmp, { recursive: true });
const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];
const SKIERS = [
  { id: 'p1aaaaaaaa', name: 'Alex', avatar: 'boy-ski', color: '#0a84ff', at: [1163.9, 3431.6] },
  { id: 'p2bbbbbbbb', name: 'Maya', avatar: 'girl-ski', color: '#ff2d92', at: [1218.4, 3415.3] },
  { id: 'p3cccccccc', name: 'Sam', avatar: 'boy-board', color: '#ff9f0a', at: [1117.6, 3405.2] },
  { id: 'p4dddddddd', name: 'Jo', avatar: 'girl-board', color: '#34c759', at: [1092.7, 3454.6] },
];
const WATCH = [
  { id: 'stowe', name: 'Stowe', region: 'Vermont', country: 'United States', tz: 'America/New_York', lat: 44.5376, lon: -72.8142, baseLat: 44.5107, baseLon: -72.7674, top: 1116, base: 399, missing: [] },
  { id: 'jay-peak', name: 'Jay Peak', region: 'Vermont', country: 'United States', tz: 'America/New_York', lat: 44.9241, lon: -72.5262, baseLat: 44.9359, baseLon: -72.5008, top: 1166, base: 560, missing: [] },
  { id: 'sugarbush', name: 'Sugarbush', region: 'Vermont', country: 'United States', tz: 'America/New_York', lat: 44.1606, lon: -72.9291, baseLat: 44.1767, baseLon: -72.8996, top: 1238, base: 461, missing: [] },
  { id: 'killington', name: 'Killington', region: 'Vermont', country: 'United States', tz: 'America/New_York', lat: 43.605, lon: -72.8192, baseLat: 43.6146, baseLon: -72.7568, top: 1278, base: 356, missing: [] },
];

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const live = (route) => {
  const u = new URL(route.request().url());
  try {
    const body = execFileSync('curl', ['-s', '-A', 'weski-build', LIVE + u.pathname + u.search], { maxBuffer: 1 << 26 });
    route.fulfill({ status: 200, contentType: body[0] === 0x7b || body[0] === 0x5b ? 'application/json' : body[0] === 0xff ? 'image/jpeg' : 'image/png', body });
  } catch { route.abort(); }
};
async function open(url, { person, small, store = {} } = {}) {
  const context = await browser.newContext({ viewport: small ? { width: 360, height: 640 } : { width: w, height: h }, hasTouch: true, isMobile: true,
    deviceScaleFactor: small ? 1 : scale, permissions: ['geolocation'], geolocation: { latitude: 44.53, longitude: -72.78 } });
  await context.addInitScript(([v, p, extra]) => {
    const put = (k, x) => localStorage.setItem('weski:' + k, JSON.stringify(x));
    put('installSeen', true); put('consent', { v, at: Date.now() }); put('trackNoteOff', true);
    if (p) put('profile', { id: p.id, name: p.name, avatar: p.avatar, color: p.color });
    for (const k of Object.keys(extra)) put(k, extra[k]);
  }, [termsV, person || null, store]);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await page.route('**/api/weather**', live);
  await page.route('**/api/radar**', live);
  await page.goto(ORIGIN + url);
  return { context, page };
}
const mapReady = async (page) => {
  await page.waitForFunction(() => document.querySelector('[data-act="weather"]') && !document.querySelector('#app')?.classList.contains('hidden') && window.__map, null, { timeout: 180000 });
  await page.waitForTimeout(4000);
};
/** Put this window's skier at a point of the map (map metres) and show them. */
async function stand(c, at) {
  const [lat, lon] = await c.page.evaluate(([x, y]) => window.__map.geo.toLatLon(x, y), at);
  Object.assign(c, { lat, lon });
  await c.context.setGeolocation({ latitude: lat, longitude: lon, accuracy: 5 });
  await c.page.click('#elev');
  await c.page.waitForTimeout(2500);
  await c.page.click('[data-act="maphelp"]:has-text("No thanks")').catch(() => {});
  await c.page.waitForTimeout(1500);
}
/** The browser only reports a position when it changes: keep every window's moving by a hair. */
async function nudge(all, n) {
  for (let i = 0; i < n; i++) {
    for (const c of all) await c.context.setGeolocation({ latitude: c.lat + (i % 2) * 2e-6, longitude: c.lon, accuracy: 5 });
    await all[0].page.waitForTimeout(1000);
  }
}
const raw = async (page, name) => { await page.screenshot({ path: path.join(tmp, name + '.png') }); console.log('taken', name); };

if (want('group')) {
  const all = [await open('/?skip=stowe', { person: SKIERS[0] })];
  await mapReady(all[0].page); await stand(all[0], SKIERS[0].at);
  await all[0].page.click('#tabs [data-tab="group"]');
  await all[0].page.click('[data-act="create-group"]'); await all[0].page.waitForSelector('.bigcode', { timeout: 20000 });
  const code = (await all[0].page.textContent('.bigcode')).trim();
  for (const p of SKIERS.slice(1)) {
    const f = await open('/?skip=stowe', { person: p, small: true }); all.push(f);
    await mapReady(f.page); await stand(f, p.at);
    await f.page.click('#tabs [data-tab="group"]');
    await f.page.fill('#f-code', code); await f.page.click('[data-act="join-group"]');
  }
  await nudge(all, 6);
  await all[0].page.click('[data-act="close-sheet"]');
  await nudge(all, 8);
  await raw(all[0].page, 'group');
  for (const c of all) await c.context.close();
}
if (want('start')) {
  const c = await open('/');
  await c.page.waitForTimeout(12000);
  await raw(c.page, 'start');
  await c.context.close();
}
if (want('map')) {
  const c = await open('/?skip=stowe');
  await mapReady(c.page);
  // closer than the opening view, which shows the whole valley
  await c.page.mouse.move(w / 2, h * 0.55);
  for (let i = 0; i < 7; i++) { await c.page.mouse.wheel(0, -240); await c.page.waitForTimeout(500); }
  await c.page.waitForTimeout(7000);
  await raw(c.page, 'map');
  await c.context.close();
}
if (want('directions')) {
  const c = await open('/?skip=stowe');
  await mapReady(c.page); await stand(c, SKIERS[0].at);
  await c.page.click('#searchbtn'); await c.page.waitForTimeout(1200);
  await c.page.fill('#sheet input', 'Sunny Spruce'); await c.page.waitForTimeout(1200);
  await c.page.click('.srow'); await c.page.waitForTimeout(2500);
  await c.page.click('[data-act^="nav-"]'); await c.page.waitForTimeout(3000);
  await nudge([c], 8);
  await raw(c.page, 'directions');
  await c.context.close();
}
if (want('weather')) {
  const c = await open('/?skip=stowe');
  await mapReady(c.page); await stand(c, SKIERS[0].at);
  await c.page.click('[data-act="weather"]'); await c.page.waitForSelector('.wx-hero', { timeout: 30000 });
  await nudge([c], 9);
  await raw(c.page, 'weather');
  await c.context.close();
}
if (want('forecast')) {
  const c = await open('/?skip=stowe', { store: { fcList: WATCH } });
  await mapReady(c.page);
  await c.page.click('#tabs [data-tab="forecast"]'); await c.page.waitForTimeout(15000);
  await raw(c.page, 'forecast');
  await c.context.close();
}

// ---- the finished pictures: caption above the screen, on the app's navy
const W = w * scale, H = h * scale;
const font = 'data:font/woff2;base64,' + readFileSync('public/fonts/bowlby-one.woff2').toString('base64');
const frame = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
for (const name of ORDER.filter(want)) {
  const img = 'data:image/png;base64,' + readFileSync(path.join(tmp, name + '.png')).toString('base64');
  await frame.setContent(`<style>
    @font-face { font-family: Bowlby; src: url(${font}); }
    html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: linear-gradient(180deg, #06223f 0%, #010c1b 55%); }
    h1 { position: absolute; left: 6%; right: 6%; top: 0; height: 17.5%; margin: 0; display: flex; align-items: center; justify-content: center; text-align: center;
      font: ${Math.round(W * 0.073)}px/1.12 Bowlby, sans-serif; color: #fff; text-shadow: 0 ${W * 0.004}px 0 #0b3c5d; letter-spacing: .01em; }
    h1 b { color: #2ee6c5; font-weight: 400; }
    img { position: absolute; left: 9%; width: 82%; top: 17.5%; border-radius: ${W * 0.05}px; box-shadow: 0 0 0 ${W * 0.008}px #1b3a5c, 0 ${W * 0.02}px ${W * 0.08}px #000a; }
  </style><h1><span>${CAPTIONS[name]}</span></h1><img src="${img}">`);
  await frame.evaluate(() => document.fonts.ready);
  await frame.waitForTimeout(400);
  const file = path.join(out, `${ORDER.indexOf(name) + 1}-${name}.jpg`);
  writeFileSync(file, await frame.screenshot({ type: 'jpeg', quality: 92 }));
  console.log('saved', path.relative('.', file));
}
await browser.close();
