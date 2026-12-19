// A short feature video for TikTok and Reels (1080 x 1920, 30 fps): the real app on screen, as a screen recording would
// show it. The 3D map with its runs coloured by rating, then the mountain's weather, then the Forecast tab, then the
// end card. Everything shown is the app's own screen; the weather is the live site's, fetched when the video is made.
// No GPS position and no friends: those would need made-up positions (docs/MARKETING_VIDEOS.md).
//
//   node tools/maps_r2.mjs pull killington stowe sugarbush sunday-river
//   npx vite --port 5311 --strictPort
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/marketing/feature.mjs --id killington --out marketing-videos [--music file] [--stills]
/* global window, document, getComputedStyle */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { CSS, endCard, encode, FPS, W, H, SCALE } from './social.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const ORIGIN = process.env.SHOTS_ORIGIN || 'http://localhost:5311';
const LIVE = process.env.SHOTS_LIVE || 'https://skiwithme.cjmcg10.workers.dev';
const index = JSON.parse(readFileSync('public/data/index.json', 'utf8'));
const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];

const opt = { id: 'killington', watch: 'killington,stowe,sugarbush,sunday-river', out: 'marketing-videos', music: null, stills: false };
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i], v = () => process.argv[++i];
  if (a === '--id') opt.id = v(); else if (a === '--watch') opt.watch = v(); else if (a === '--out') opt.out = v();
  else if (a === '--music') opt.music = v(); else if (a === '--stills') opt.stills = true; else throw new Error(`unknown option ${a}`);
}
const R = index.find((r) => r.id === opt.id);
const watch = opt.watch.split(',').map((id) => index.find((r) => r.id === id)).map((r) => ({ id: r.id, name: r.name, region: r.region.split(',')[0],
  country: 'United States', tz: r.tz, lat: r.lat, lon: r.lon, baseLat: r.baseLat, baseLon: r.baseLon, top: r.top, base: r.base, missing: [] }));

// the scenes, in seconds: map, weather, forecast, end card
const S = { map: 0, weather: 8.5, forecast: 17, end: 25, total: 28 };
const fr = (s) => Math.round(s * FPS);
const CAPS = [
  { from: fr(0.3), to: fr(S.weather) - 6, h: 'Every run in <b>3D</b>', p: 'Coloured green, blue and black by difficulty' },
  { from: fr(S.weather + 0.7), to: fr(S.forecast) - 6, h: 'Today\'s <b>weather</b>', p: 'Summit and base: snow, wind and radar' },
  { from: fr(S.forecast + 0.7), to: fr(S.end) - 4, h: 'Pick the <b>best day</b>', p: 'A 7-day ski score for your mountains' },
];
const TAPS = [];       // { f, x, y } filled while recording

// the app stays on screen: social.mjs's rules that hide it are left out
const MYCSS = CSS.replace(/^\s*body > :not\(#app\).*$/m, '').replace(/^\s*#map \.map-overlay.*$/m, '') + `
  #mk .fcap { position: absolute; left: 22px; right: 22px; top: 82px; text-align: center; padding: 13px 16px 14px; border-radius: 22px;
    background: linear-gradient(160deg, #0d2e52f2, #061a33f5); border: 1px solid #ffffff26; box-shadow: 0 14px 40px #000a; }
  #mk .fcap h1 { margin: 0; font: 400 33px/1.08 "Bowlby One", sans-serif; text-shadow: 0 3px 0 #0b3c5d; }
  #mk .fcap h1 b { color: #3ee6c4; font-weight: 400; }
  #mk .fcap p { margin: 6px 0 0; font-weight: 800; font-size: 15.5px; color: #d6e6f5; }
  #mk .ring { position: absolute; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; border: 3px solid #fff; background: #ffffff40; box-shadow: 0 0 12px #0008; opacity: 0; }
  #mk .credf { position: absolute; left: 16px; right: 16px; bottom: 64px; text-align: center; font-weight: 600; font-size: 9.5px; color: #ffffffb0; text-shadow: 0 1px 3px #000; }
`;
const overlay = () => `${CAPS.map((c, i) => `<div class="fcap" id="cap${i}" style="opacity:0"><h1>${c.h}</h1><p>${c.p}</p></div>`).join('')}
  <div class="ring" id="ring"></div>${endCard()}`;

const live = (rt) => {
  const u = new URL(rt.request().url());
  if (!/^\/api\/(weather|history\/|radar)/.test(u.pathname)) return rt.abort();
  try {
    const body = execFileSync('curl', ['-sf', '--max-time', '60', '-A', 'weski-build', LIVE + u.pathname + u.search], { maxBuffer: 1 << 26 });
    return rt.fulfill({ status: 200, contentType: body[0] === 0x7b || body[0] === 0x5b ? 'application/json' : body[0] === 0xff ? 'image/jpeg' : 'image/png', body });
  } catch { return rt.abort(); }
};

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true, timezoneId: R.tz, locale: 'en-US' });
await context.addInitScript(([v, fc]) => {
  const put = (k, x) => localStorage.setItem('weski:' + k, JSON.stringify(x));
  put('installSeen', true); put('ageGate', 'ok'); put('consent', { v, at: Date.now() }); put('trackNoteOff', true); put('contribAsked', false); put('fcList', fc);
  window.Capacitor = { isNativePlatform: () => true };
}, [termsV, watch]);
const page = await context.newPage();
page.on('pageerror', (e) => console.log('page error:', e.message));
await page.clock.install({ time: new Date() });
await page.route('**/api/**', live);
await page.goto(`${ORIGIN}/?skip=${R.id}`);
await page.waitForFunction(() => window.__map && document.querySelector('[data-act="weather"]') && !document.body.classList.contains('flying'), null, { timeout: 240000 });
await page.waitForTimeout(4000);
// warm-up: open the weather and the forecast once, so their live data is in the app before the frames start
await page.click('[data-act="weather"]'); await page.waitForSelector('.wx-hero', { timeout: 60000 }); await page.waitForTimeout(6000);
await page.click('[data-act="close-sheet"]'); await page.waitForTimeout(1500);
await page.click('#tabs [data-tab="forecast"]'); await page.waitForTimeout(20000);
await page.click('[data-act="close-sheet"]').catch(() => {}); await page.click('#tabs [data-tab="map"]').catch(() => {}); await page.waitForTimeout(2000);
await page.addStyleTag({ content: MYCSS });
await page.evaluate((html) => { const d = document.createElement('div'); d.id = 'mk'; d.innerHTML = html; document.body.append(d); }, overlay());
await page.evaluate(() => document.fonts.load('400 40px "Bowlby One"').then(() => document.fonts.ready));

// the map's camera: the app's opening view of the whole mountain, turned slowly about a point on the ground
console.log('camera', JSON.stringify(await page.evaluate(() => {
  const m = window.__map, c = m.controls, cam = m.cam3;
  m.autoQuality = false; m.setQuality(0); m.movingSharpness = () => false; m.renderer.setPixelRatio(m.sharpPr); c.enableDamping = false;
  const T = c.target.clone(); T.y = m.groundY(T.x, T.z);
  const d = cam.position.clone().sub(T), dist = d.length(), pitch = Math.asin(d.y / dist), az = Math.atan2(d.x, d.z);
  const fog = m.scene.fog; if (fog) { fog.near = dist * 1.1; fog.far = dist * 3.2; }
  window.__fcCam = (k) => {
    const a = az + (-12 + 24 * k) * Math.PI / 180, D = dist * (1 - 0.08 * k);
    c.target.copy(T); cam.position.set(T.x + Math.sin(a) * Math.cos(pitch) * D, T.y + Math.sin(pitch) * D, T.z + Math.cos(a) * Math.cos(pitch) * D);
    cam.lookAt(T); c.update(); m.camGo = null; m.needsRender = true; m.overlayDirty = true;
  };
  window.__fcCam(0);
  return { dist: Math.round(dist), pitch: Math.round(pitch * 57.3) };
})));

const tapAt = async (f, sel) => {
  const b = await page.locator(sel).first().boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  TAPS.push({ f, x, y });
  await page.touchscreen.tap(x, y);
};
const total = fr(S.total), mapEnd = fr(S.forecast);
const dir = path.resolve(opt.out, '.frames', `feature-${R.id}`);
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const pick = opt.stills ? [10, 120, fr(S.weather) + 20, fr(S.weather) + 200, fr(S.forecast) + 30, fr(S.forecast) + 200, total - 1] : null;
const now = await page.evaluate(() => Date.now());
await page.clock.pauseAt(now + 1000);
for (let f = 0; f < total; f++) {
  if (f === fr(S.weather)) await tapAt(f, '[data-act="weather"]');
  if (f === fr(S.forecast) - 12) await page.evaluate(() => document.querySelector('[data-act="close-sheet"]')?.click());
  if (f === fr(S.forecast)) await tapAt(f, '#tabs [data-tab="forecast"]');
  await page.evaluate(([f, k, caps, taps, sw, ew, endF, scrollK]) => {
    if (f < ew) window.__fcCam(k);
    window.__map.lastInput = performance.now();
    // CSS transitions (the sheet sliding in) follow the video's clock, not the machine's
    for (const a of document.getAnimations()) { if (a.__mk == null) { a.__mk = a.currentTime || 0; a.pause(); } a.__mk += 1000 / 30; a.currentTime = a.__mk; }
    const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    caps.forEach((c, i) => {
      const el = document.getElementById('cap' + i), v = Math.min(ease((f - c.from) / 10), ease((c.to - f) / 8));
      el.style.opacity = String(Math.max(0, v)); el.style.transform = `translateY(${(1 - ease((f - c.from) / 10)) * -14}px)`;
    });
    const ring = document.getElementById('ring'), t = taps.findLast((q) => f >= q.f - 2 && f < q.f + 14);
    if (t) { const d = (f - t.f + 2) / 16; ring.style.left = t.x + 'px'; ring.style.top = t.y + 'px'; ring.style.opacity = String(1 - d); ring.style.transform = `scale(${0.7 + 0.6 * d})`; } else ring.style.opacity = '0';
    // in the weather sheet, a slow scroll down to the radar and back
    if (scrollK != null) {
      const sh = document.querySelector('#sheet'), el = sh && [sh, ...sh.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 40 && getComputedStyle(e).overflowY !== 'visible');
      if (el) el.scrollTop = scrollK * Math.min(420, el.scrollHeight - el.clientHeight);
    }
    const end = ease((f - endF) / 10), E = document.getElementById('mk-end'), I = document.getElementById('mk-endin');
    E.style.opacity = String(end); I.style.opacity = String(ease((f - endF - 4) / 12)); I.style.transform = `translateY(${(1 - ease((f - endF - 4) / 12)) * 22}px)`;
  }, [f, f / (mapEnd - 1), CAPS, TAPS, fr(S.weather), mapEnd, fr(S.end) - 4,
    f > fr(S.weather + 3) && f < fr(S.forecast - 1) ? (() => { const x = (f - fr(S.weather + 3)) / fr(4.5); return x < 0.55 ? (x / 0.55) ** 2 * (3 - 2 * x / 0.55) : 1; })() : null]);
  await page.clock.runFor(1000 / FPS);
  if (pick && !pick.includes(f)) continue;
  await page.screenshot({ path: path.join(dir, `${String(f).padStart(4, '0')}.${opt.stills ? 'png' : 'jpg'}`), type: opt.stills ? 'png' : 'jpeg', ...(opt.stills ? {} : { quality: 95 }) });
}
await browser.close();
if (opt.stills) console.log('stills:', dir);
else {
  const file = path.resolve(opt.out, `feature-${R.id}.mp4`);
  encode(dir, total, file, opt.music); rmSync(dir, { recursive: true, force: true });
  console.log('saved', file);
}
