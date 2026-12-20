// Feature videos for TikTok and Reels (1080 x 1920, 30 fps): the real app on screen doing one thing, as a screen
// recording would show it, with a one-line hook, then the "Download free on" end card (docs/MARKETING_VIDEOS.md).
// Every screen is the app's own; the weather is the live site's, fetched when the video is made.
//
//   node tools/maps_r2.mjs pull killington stowe sugarbush sunday-river
//   npx vite --port 5311 --strictPort
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/marketing/features.mjs forecast [--out marketing-videos] [--music file] [--stills]
/* global window, document, getComputedStyle */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { CSS, endCard, endAnim, encode, FPS, W, H, SCALE } from './social.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const ORIGIN = process.env.SHOTS_ORIGIN || 'http://localhost:5311';
const LIVE = process.env.SHOTS_LIVE || 'https://skiwithme.cjmcg10.workers.dev';
const index = JSON.parse(readFileSync('public/data/index.json', 'utf8'));
const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];
const fr = (s) => Math.round(s * FPS);
const END = 4;          // the end card, in seconds
const SOFT = 30;        // frames over which the app fades into the end card

/** A mountain as the Forecast tab's list keeps it. */
const listed = (id) => { const r = index.find((x) => x.id === id); return { id: r.id, name: r.name, region: r.region.split(',')[0], country: 'United States', tz: r.tz, lat: r.lat, lon: r.lon, baseLat: r.baseLat, baseLon: r.baseLon, top: r.top, base: r.base, missing: [] }; };

/** In the page: the Forecast table's column of the weekend's next day (not today). */
const weekendCol = () => Math.max(1, [...document.querySelectorAll('#sheet [data-act="fc-sort"]')].findIndex((h, k) => k > 0 && /^(Sat|Sun)/.test(h.textContent.trim())));

/** In the page: a spot on the run called `name` to tap, on screen above the sheet and as far as possible from every
 *  other run, so the app's own lookup (the nearest run) finds this one. */
const runSpot = (name) => {
  const m = window.__map, R = m.resort, mine = R.trails.filter((t) => t.name === name && !t.hide);
  const others = [];
  for (const t of [...R.trails.filter((x) => !x.hide && x.name !== name), ...R.lifts]) for (let i = 0; i < t.pts.length; i += 2) others.push([t.pts[i], t.pts[i + 1]]);
  let best = null;
  for (const t of mine) for (let i = 0; i < t.pts.length; i += 2) {
    const n = t.pts.length / 2, j = i / 2; if (n < 6 || j < n * 0.2 || j > n * 0.8) continue;      // inside the run, never its ends
    const x = t.pts[i], y = t.pts[i + 1];
    let d = 1e9; for (const [a, b] of others) { const q = (a - x) ** 2 + (b - y) ** 2; if (q < d) d = q; }
    const v = m.world(x, y, 0); v.y = m.groundY(v.x, v.z); const q = v.project(m.cam3);
    const sx = ((q.x + 1) / 2) * window.innerWidth, sy = ((1 - q.y) / 2) * window.innerHeight;
    if (sx < 34 || sx > window.innerWidth - 92 || sy < 230 || sy > 470 || q.z > 1) continue;
    if (!best || d > best.d) best = { d, x: sx, y: sy };
  }
  if (!best) {                                  // for the log: where the run's points fell
    const ps = mine.flatMap((t) => { const o = []; for (let i = 0; i < t.pts.length; i += 2) { const v = m.world(t.pts[i], t.pts[i + 1], 0); v.y = m.groundY(v.x, v.z); const q = v.project(m.cam3); o.push([Math.round(((q.x + 1) / 2) * window.innerWidth), Math.round(((1 - q.y) / 2) * window.innerHeight)]); } return o; });
    return { none: true, n: ps.length, some: ps.filter((_, i) => i % 10 === 0).slice(0, 12) };
  }
  return { x: best.x, y: best.y, clear: Math.round(Math.sqrt(best.d)) };
};
/** Tap the first of these runs that has a clear spot on screen. */
const tapRun = (...names) => async (page) => {
  let xy = null;
  for (const n of names) { xy = await page.evaluate(runSpot, n); if (xy && !xy.none && xy.clear >= 35) return { xy: { ...xy, run: n } }; }
  return { xy };
};

/**
 * The videos. Each: the mountain opened, the Forecast list, how long the app part lasts (s), the hook, the captions
 * ({from, to, h, p} in seconds; shown at the top) and the steps ({at} in seconds, run between frames).
 */
const FEATURES = {
  forecast: {
    id: 'killington', list: ['killington', 'stowe', 'sugarbush', 'sunday-river'], length: 9.5,
    hook: 'Where should we<br>ski <b>this weekend?</b>',
    caption: 'Where should we ski this weekend? SkiWithMe scores every mountain for every day, so the top pick comes first. Full 7-day forecast with a SkiWithMe Pass, link in bio.\n#skiing #snowboarding #skiforecast #vermont #newengland',
    weather: true,
    caps: [{ from: 2.2, to: 6.6, h: 'Every mountain, <b>scored</b>', p: 'Sort by any day: the top pick comes first', small: 'Full 7-day forecast with a SkiWithMe Pass' }],
    steps: [
      { at: 1.6, tap: '#tabs [data-tab="forecast"]' },
      // the weekend's next day (tomorrow when today is Saturday): the app sorts the list by it
      { at: 4.2, tap: async (page) => ({ sel: '#sheet [data-act="fc-sort"]', nth: await page.evaluate(weekendCol) }) },
      // the top pick's score on that day (the first row now): the day's detail opens
      { at: 6.8, tap: async (page) => ({ sel: '#sheet [data-act="fc-day"]', nth: await page.evaluate(weekendCol) }) },
    ],
  },
  offline: {
    id: 'killington', list: ['killington', 'stowe'], length: 12.4,
    hook: 'No signal<br><b>on the mountain?</b>',
    caption: 'No signal on the mountain? The mountain you open stays on your phone that day: the 3D map, which run you are on, saved forecasts and the emergency numbers all work offline. Free, link in bio.\n#skiing #snowboarding #skitok #killington',
    zoom: { run: 'Superstar', frac: 0.3, from: 5.6, to: 7.4, dist: 2900, pitch: 46, turn: 14, drift: 4, shift: 0.1 },
    callout: true,
    caps: [
      { from: 2.2, to: 4.6, h: 'Saved on <b>your phone</b>', p: 'The mountain you open stays there all day' },
      { from: 5.0, to: 12.0, h: 'No signal? <b>Still works</b>', p: 'Map, runs, forecast and emergency numbers' },
    ],
    steps: [
      { at: 1.7, tap: '#tabs [data-tab="more"]', scroll: { sel: '[data-act="download"]', from: 1.7, to: 1.7 } },
      { at: 4.6, offline: true },
      { at: 4.7, tap: '#tabs [data-tab="forecast"]' },
      { at: 7.0, tap: '#tabs [data-tab="map"]' },
      { at: 8.0, tap: tapRun('Superstar') },
      { at: 10.2, tap: '#sos-btn' },
    ],
  },
  runs: {
    id: 'killington', length: 11.5,
    hook: 'Which run<br><b>am I on?</b>',
    caption: 'Which run am I on? Tap any run on the 3D map: SkiWithMe shows its name and difficulty, from the resort\'s own trail map. Free, link in bio.\n#skiing #snowboarding #killington #skitok',
    // the camera comes down close over Superstar's area, then drifts slowly
    zoom: { run: 'Superstar', frac: 0.3, from: 1.4, to: 4.0, dist: 2900, pitch: 46, turn: 14, drift: 5, shift: 0.1 },
    callout: true,
    caps: [{ from: 4.0, to: 11.0, h: 'Tap <b>any run</b>', p: 'Its name and difficulty, right away' }],
    steps: [
      { at: 4.4, tap: tapRun('Superstar') },
      { at: 6.7, tap: tapRun('Skyelark - Upper', 'Bittersweet', 'Launch Pad', 'Low Road') },
      { at: 9.0, tap: tapRun('Great Eastern', 'Highlander') },
    ],
  },
};

// the sources' credits go in the post's text, not on screen (docs/MARKETING_VIDEOS.md)
const MAP_CREDIT = 'Map © OpenStreetMap contributors · terrain USGS 3DEP';
const WX_CREDIT = 'Weather: US National Weather Service · MET Norway (CC BY 4.0) · NWS stations';

const opt = { out: 'marketing-videos', music: null, stills: false, which: [] };
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i], v = () => process.argv[++i];
  if (a === '--out') opt.out = v(); else if (a === '--music') opt.music = v(); else if (a === '--stills') opt.stills = true;
  else if (FEATURES[a]) opt.which.push(a); else throw new Error(`unknown option ${a}`);
}
if (!opt.which.length) { console.log(`usage: node tools/marketing/features.mjs ${Object.keys(FEATURES).join('|')} [--out folder] [--music file] [--stills]`); process.exit(1); }

// the app stays on screen: social.mjs's rules that hide it are left out
const MYCSS = CSS.replace(/^\s*body > :not\(#app\).*$/m, '').replace(/^\s*#map \.map-overlay.*$/m, '') + `
  #mk .fcap { position: absolute; left: 22px; right: 22px; top: 78px; text-align: center; padding: 13px 16px 14px; border-radius: 22px;
    background: linear-gradient(160deg, #0d2e52f2, #061a33f5); border: 1px solid #ffffff26; box-shadow: 0 14px 40px #000a; }
  #mk .fcap h1 { margin: 0; font: 400 31px/1.08 "Bowlby One", sans-serif; text-shadow: 0 3px 0 #0b3c5d; }
  #mk .fcap h1 b, #mk .hook b { color: #3ee6c4; font-weight: 400; }
  #mk .fcap p { margin: 6px 0 0; font-weight: 800; font-size: 15px; color: #d6e6f5; }
  #mk .fcap small { display: block; margin-top: 5px; font-weight: 700; font-size: 11.5px; color: #9fb6cc; }
  #mk .hook { position: absolute; left: 26px; right: 26px; top: 270px; text-align: center; padding: 20px 14px 22px; border-radius: 26px;
    font: 400 35px/1.14 "Bowlby One", sans-serif; color: #fff; text-shadow: 0 3px 0 #0b3c5d;
    background: linear-gradient(160deg, #0d2e52f2, #061a33f5); border: 1px solid #ffffff26; box-shadow: 0 18px 50px #000b; }
  #mk .callout { position: absolute; left: 50%; top: 492px; transform: translateX(-50%); white-space: nowrap; padding: 10px 20px 11px;
    border-radius: 999px; background: #061a33f2; border: 1px solid #ffffff30; box-shadow: 0 10px 30px #000a; opacity: 0;
    font: 400 26px/1 "Bowlby One", sans-serif; color: #fff; }
  #mk .callout span { margin-right: 8px; }
  #mk .callout small { display: block; margin-top: 5px; text-align: center; font: 800 13px/1 Nunito, sans-serif; color: #c6d6e6; }
  #mk .ring { position: absolute; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; border: 3px solid #fff; background: #ffffff40; box-shadow: 0 0 12px #0008; opacity: 0; }
`;

const live = (rt) => {
  const u = new URL(rt.request().url());
  if (!/^\/api\/(weather|history\/|radar|resort-status\/)/.test(u.pathname)) return rt.abort();
  try {
    const body = execFileSync('curl', ['-sf', '--max-time', '60', '-A', 'weski-build', LIVE + u.pathname + u.search], { maxBuffer: 1 << 26 });
    return rt.fulfill({ status: 200, contentType: body[0] === 0x7b || body[0] === 0x5b ? 'application/json' : body[0] === 0xff ? 'image/jpeg' : 'image/png', body });
  } catch { return rt.abort(); }
};

async function record(browser, name, F) {
  const R = index.find((r) => r.id === F.id);
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true, timezoneId: R.tz, locale: 'en-US' });
  await context.addInitScript(([v, fc]) => {
    const put = (k, x) => localStorage.setItem('weski:' + k, JSON.stringify(x));
    put('installSeen', true); put('ageGate', 'ok'); put('consent', { v, at: Date.now() }); put('trackNoteOff', true); put('contribAsked', false);
    if (fc) put('fcList', fc);
    window.Capacitor = { isNativePlatform: () => true };
  }, [termsV, F.list ? F.list.map(listed) : null]);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('page error:', e.message));
  await page.clock.install({ time: new Date() });
  await page.route('**/api/**', live);
  await page.goto(`${ORIGIN}/?skip=${R.id}`);
  await page.waitForFunction(() => window.__map && document.querySelector('#tabs [data-tab="forecast"]') && !document.body.classList.contains('flying'), null, { timeout: 240000 });
  await page.waitForTimeout(4000);
  if (F.list) {   // warm-up: the forecast's live data in the app before the frames start
    await page.click('#tabs [data-tab="forecast"]'); await page.waitForTimeout(25000);
    await page.click('[data-act="close-sheet"]').catch(() => {}); await page.click('#tabs [data-tab="map"]').catch(() => {}); await page.waitForTimeout(2500);
  }
  await page.addStyleTag({ content: MYCSS });
  const html = `<div class="hook" id="hook" style="opacity:0">${F.hook}</div>
    ${F.caps.map((c, i) => `<div class="fcap" id="cap${i}" style="opacity:0"><h1>${c.h}</h1>${c.p ? `<p>${c.p}</p>` : ''}${c.small ? `<small>${c.small}</small>` : ''}</div>`).join('')}
    <div class="callout" id="callout"></div><div class="ring" id="ring"></div>${endCard()}`;
  await page.evaluate((h) => { const d = document.createElement('div'); d.id = 'mk'; d.innerHTML = h; document.body.append(d); }, html);
  await page.evaluate(`window.__endAnim = ${endAnim.toString()}`);
  await page.evaluate(() => document.fonts.load('400 40px "Bowlby One"').then(() => document.fonts.ready));
  // the map's camera: the app's opening view of the whole mountain, turned slowly; with `zoom`, then a smooth glide down
  // close over one run. The camera looks at a point that moves smoothly; the app's orbit target is put where that line
  // of sight meets the ground, so the app's pull of its target to the ground changes nothing (docs/MARKETING_VIDEOS.md)
  await page.evaluate(([Z, len]) => {
    const m = window.__map, c = m.controls, cam = m.cam3;
    m.autoQuality = false; m.setQuality(0); m.movingSharpness = () => false; m.renderer.setPixelRatio(m.sharpPr); c.enableDamping = false;
    const T = c.target.clone(); T.y = m.groundY(T.x, T.z);
    const d = cam.position.clone().sub(T), dist = d.length(), pitch = Math.asin(d.y / dist), az = Math.atan2(d.x, d.z);
    const fog = m.scene.fog; if (fog) { fog.near = dist * 1.1; fog.far = dist * 3.2; }
    const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    let L = T, z = null;
    if (Z) {
      const t = m.resort.trails.filter((x) => x.name === Z.run && !x.hide).sort((a, b) => b.pts.length - a.pts.length)[0];
      const i = Math.floor((t.pts.length / 2) * Z.frac) * 2;
      L = m.world(t.pts[i], t.pts[i + 1], 0); L.y = m.groundY(L.x, L.z);
      z = { ...Z, pitch: (Z.pitch * Math.PI) / 180, turn: (Z.turn * Math.PI) / 180, drift: (Z.drift * Math.PI) / 180 };
    }
    const look = cam.position.clone(), pos = cam.position.clone();
    window.__fcCam = (s) => {                      // s: seconds into the video
      let a = az + ((-10 + 20 * (s / len)) * Math.PI) / 180, p = pitch, D = dist * (1 - 0.06 * (s / len)), sh = 0;
      look.copy(T);
      if (z) {
        const g = ease((s - z.from) / (z.to - z.from)), k = Math.max(0, s - z.to) / (len - z.to);
        const a0 = az + ((-10 + 20 * Math.min(s, z.from) / len) * Math.PI) / 180, a1 = az + z.turn + z.drift * k;
        a = a0 + (a1 - a0) * g;
        p = pitch + (z.pitch - pitch) * g; D = Math.exp(Math.log(dist) + (Math.log(z.dist) - Math.log(dist)) * g); sh = z.shift * g;
        look.lerpVectors(T, L, g);
      }
      pos.set(look.x + Math.sin(a) * Math.cos(p) * D, look.y + Math.sin(p) * D, look.z + Math.cos(a) * Math.cos(p) * D);
      cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld();
      cam.setViewOffset(m.w, m.h, 0, sh * m.h, m.w, m.h); cam.updateProjectionMatrix();
      const dx = look.x - pos.x, dy = look.y - pos.y, dz = look.z - pos.z;
      let lo = 0, hi = 3;
      for (let j = 0; j < 40; j++) { const q = (lo + hi) / 2; if (pos.y + dy * q > m.groundY(pos.x + dx * q, pos.z + dz * q)) lo = q; else hi = q; }
      c.target.set(pos.x + dx * lo, 0, pos.z + dz * lo); c.target.y = m.groundY(c.target.x, c.target.z);
      c.update(); m.camGo = null; m.needsRender = true; m.overlayDirty = true;
    };
    window.__fcCam(0);
  }, [F.zoom || null, F.length]);

  const appF = fr(F.length), total = appF + fr(END), taps = [];
  const caps = F.caps.map((c) => ({ from: fr(c.from), to: fr(c.to) }));
  const steps = F.steps.map((s) => ({ ...s, f: fr(s.at) }));
  const dir = path.resolve(opt.out, '.frames', `feature-${name}`);
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const pick = opt.stills ? [...new Set([fr(0.8), ...steps.map((s) => s.f + 20), ...caps.map((c) => c.from + 25), appF - SOFT - 2, appF - 12, total - 1])].sort((a, b) => a - b) : null;
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 1000);
  for (let f = 0; f < total; f++) {
    for (const s of steps.filter((x) => x.f === f)) {
      if (s.scroll) await page.evaluate(([sc, f0, f1]) => { window.__scroll = { ...sc, f0, f1 }; }, [s.scroll, fr(s.scroll.from), fr(s.scroll.to)]);
      if (s.offline) { await context.setOffline(true); await page.evaluate(() => window.dispatchEvent(new Event('offline'))); continue; }
      let sel = s.tap, nth = 0, xy = null;
      if (typeof sel === 'function') ({ sel, nth, xy } = await sel(page));
      if (xy?.none) { console.log(name, 'no spot on screen at', s.at, JSON.stringify(xy)); continue; }
      const b = xy ? { x: xy.x, y: xy.y, width: 0, height: 0 } : await page.locator(sel).nth(nth).boundingBox();
      if (!b) { console.log(name, 'nothing to tap at', s.at, sel, nth); continue; }
      const x = b.x + b.width / 2, y = b.y + b.height / 2;
      if (xy) console.log(name, 'tap at', s.at, JSON.stringify(xy));
      taps.push({ f, x, y });
      await page.touchscreen.tap(x, y);
    }
    const end = Math.max(0, Math.min(1, (f - (appF - SOFT)) / SOFT)), endE = end * end * (3 - 2 * end);
    await page.evaluate(([f, k, caps, taps, end, endF, hook]) => {
      if (k <= 1) window.__fcCam(f / 30);
      window.__map.lastInput = performance.now();
      // CSS transitions (a sheet sliding in) follow the video's clock, not the machine's
      for (const a of document.getAnimations()) { if (a.__mk == null) { a.__mk = a.currentTime || 0; a.pause(); } a.__mk += 1000 / 30; a.currentTime = a.__mk; }
      const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
      const hk = document.getElementById('hook'), hv = Math.min(ease((f - 3) / 9), ease((hook - f) / 8));
      hk.style.opacity = String(hv); hk.style.transform = `scale(${0.92 + 0.08 * ease((f - 3) / 9)})`;
      caps.forEach((c, i) => {
        const el = document.getElementById('cap' + i), v = Math.min(ease((f - c.from) / 10), ease((c.to - f) / 8));
        el.style.opacity = String(Math.max(0, v) * (1 - end)); el.style.transform = `translateY(${(1 - ease((f - c.from) / 10)) * -14}px)`;
      });
      const ring = document.getElementById('ring'), t = taps.findLast((q) => f >= q.f - 2 && f < q.f + 14);
      if (t) { const d = (f - t.f + 2) / 16; ring.style.left = t.x + 'px'; ring.style.top = t.y + 'px'; ring.style.opacity = String(1 - d); ring.style.transform = `scale(${0.7 + 0.6 * d})`; } else ring.style.opacity = '0';
      // the soft change to the end card: the app blurs and dims while the card fades in over it
      document.getElementById('mk-end').style.opacity = String(end);
      const app = document.getElementById('app'); if (app) app.style.filter = end > 0 ? `blur(${(end * 10).toFixed(2)}px) saturate(${1 - 0.3 * end})` : '';
      window.__endAnim(document, endF);
      // a smooth scroll of the open sheet, so that the card `sel` ends near the sheet's top (the sheet opens already there,
      // so no other row of it shows)
      const sc = window.__scroll;
      if (sc && f >= sc.f0) {
        const sh = document.querySelector('#sheet'), el = sh && [sh, ...sh.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 40 && getComputedStyle(e).overflowY !== 'visible');
        const tg = sh?.querySelector(sc.sel)?.closest('.card');
        if (el && tg) {
          if (sc.px == null) sc.px = Math.max(0, tg.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 8);
          el.scrollTop = sc.px;
        }
      }
      // test-only words that the released app does not show (src/testtools.js): its own wording instead
      for (const el of document.querySelectorAll('#sheet small')) if (el.textContent === 'Dark or light, units, frame rate, simulated location') el.textContent = 'Dark or light, units, frame rate';
      const co = document.getElementById('callout'), sub = document.querySelector('#sheet .sub');
      const sym = sub?.querySelector('span[class^="d"]'), on = sub && /On (.+?) ·/.exec(sub.textContent);
      if (sym && on && co.dataset.k !== on[1]) {
        const lv = { d0: 'Easier · green circle', d1: 'More difficult · blue square', d2: 'Most difficult · black diamond', d3: 'Extreme terrain · double black' }[sym.className.split(' ')[0]] || '';
        co.dataset.k = on[1]; co.dataset.f = String(f);
        co.innerHTML = `${sym.outerHTML}${on[1].replace(/[<&]/g, '')}<small>${lv}</small>`;
      }
      if (sub && !on && co.dataset.k) { co.dataset.k = ''; co.dataset.f = ''; co.style.opacity = '0'; }
      if (co.dataset.f) { const v = ease((f - Number(co.dataset.f)) / 6); co.style.opacity = String(v * (1 - end)); co.style.transform = `translateX(-50%) scale(${0.9 + 0.1 * v})`; }
    }, [f, f / (appF - 1), caps, taps, endE, f - (appF - 8), steps[0] ? steps[0].f : fr(1.5)]);
    await page.clock.runFor(1000 / FPS);
    if (pick && !pick.includes(f)) continue;
    await page.screenshot({ path: path.join(dir, `${String(f).padStart(4, '0')}.${opt.stills ? 'png' : 'jpg'}`), type: opt.stills ? 'png' : 'jpeg', ...(opt.stills ? {} : { quality: 95 }) });
  }
  await context.close();
  if (opt.stills) { console.log('stills:', dir); return; }
  const file = path.resolve(opt.out, `feature-${name}.mp4`);
  encode(dir, total, file, opt.music, { fadeAt: total / FPS - 1.4 }); rmSync(dir, { recursive: true, force: true });
  console.log('saved', file);
}

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const name of opt.which) await record(browser, name, FEATURES[name]);
await browser.close();
if (!opt.stills) {
  const file = path.resolve(opt.out, 'captions.txt'), old = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const add = opt.which.map((n) => `== feature-${n}.mp4\n${FEATURES[n].caption}\n\n${FEATURES[n].weather ? `${WX_CREDIT} · ` : ''}${MAP_CREDIT}\n`).join('\n');
  writeFileSync(file, (old ? old + '\n' : '') + add);
  console.log('captions:', file);
}
