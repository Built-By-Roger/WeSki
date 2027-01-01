// Feature videos for TikTok and Reels (1080 x 1920, 30 fps): the real app on screen doing one thing, as a screen
// recording would show it, with a one-line hook, then the "Download free on" end card (docs/MARKETING_VIDEOS.md).
// Every screen is the app's own; the weather is the live site's, fetched when the video is made.
//
//   node tools/maps_r2.mjs pull killington stowe sugarbush sunday-river
//   npx vite --port 5311 --strictPort
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/marketing/features.mjs forecast [--out marketing-videos] [--music file] [--stills] [--safe]
//   --safe draws the safe zone (docs/MARKETING_VIDEOS.md) on the picture, for checking stills
/* global window, document, getComputedStyle */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { CSS, endCard, endAnim, encode, captionCredits, saveCaptions, FPS, W, H, SCALE, SAFE_OUTLINE, safeWatch, loadTermsV } from './social.mjs';
import { crewInit } from './crew.mjs';
import { Geo } from '../../src/geo.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const ORIGIN = process.env.SHOTS_ORIGIN || 'http://localhost:5311';
const LIVE = process.env.SHOTS_LIVE || 'https://skiwithme.cjmcg10.workers.dev';
const index = JSON.parse(readFileSync('public/data/index.json', 'utf8'));
const termsV = loadTermsV(ORIGIN);   // the filmed app's own terms version (see social.mjs)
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

/** In the page: where a friend's figure is on screen (on a lift, the figure follows its chair). */
const friendSpot = (name) => {
  const m = window.__map, f = [...m.friends.values()].find((x) => x.data.name === name);
  if (!f) return { none: true, names: [...m.friends.values()].map((x) => x.data.name) };
  const v = f.obj.position.clone(); v.y += 4; const q = v.project(m.cam3);
  return { x: ((q.x + 1) / 2) * window.innerWidth, y: ((1 - q.y) / 2) * window.innerHeight };
};
const tapFriend = (name) => async (page) => ({ xy: await page.evaluate(friendSpot, name) });
/** Tap the ground at a map point (local metres). */
const tapAt = (pt) => async (page) => ({ xy: await page.evaluate(([x, y]) => {
  const m = window.__map, v = m.world(x, y, 0); v.y = m.groundY(v.x, v.z); const q = v.project(m.cam3);
  return { x: ((q.x + 1) / 2) * window.innerWidth, y: ((1 - q.y) / 2) * window.innerHeight };
}, pt) });
const MEET = [2146.6, 3167];   // Killington: on Superstar, just above where it meets Highlander and Flume by the K-1 Lodge

// Simulated friends (videos about groups): first names only, the app's own colours and characters, riding and skiing
// real lifts and runs (tools/marketing/crew.mjs). Nobody real, and nothing sent to a group server.
const JAKE = { id: 'sim-jake-01', name: 'Jake', avatar: 'boy-ski', color: '#ff9f0a' };
const EMMA = { id: 'sim-emma-02', name: 'Emma', avatar: 'girl-ski', color: '#ff2d92' };
const SAM = { id: 'sim-sam-003', name: 'Sam', avatar: 'boy-board', color: '#34c759' };
const ME = { id: 'sim-me-0004', name: 'Alex', avatar: 'girl-board', color: '#0a84ff' };

/**
 * The videos. Each: the mountain opened, the Forecast list, how long the app part lasts (s), the hook, the captions
 * ({from, to, h, p} in seconds; shown at the top) and the steps ({at} in seconds, run between frames).
 */
const FEATURES = {
  friend: {
    id: 'killington', length: 10.0, hookTo: 1.5, db: -4,
    hook: 'Get me to<br><b>my friend</b>',
    caption: 'Where did they go? 📍 Tap a friend on the 3D map and SkiWithMe shows every lift and run between you and them. Directions to a friend are free for everyone in the group while the group\'s creator has a SkiWithMe Pass. Who would you go find first? 👇 Plus live tracking, your ski stats and the mountain weather, all in one app. Link in bio.\n#skiing #snowboarding #skitok #killington #skitrip',
    cover: 8.0,
    crew: { code: 'K7M2QP', me: [990, 1860], friends: [
      { ...JAKE, legs: [{ lift: 'K-1 Express Gondola' }], at: 200 },
      { ...EMMA, legs: [{ run: 'Bear Cub' }], speed: 7, at: 240 },
      { ...SAM, legs: [{ run: 'Great Northern' }], speed: 9, at: 10 },
    ] },
    caps: [
      { from: 1.8, to: 4.4, h: 'Tap a <b>friend</b>', p: 'Wherever they are on the mountain' },
      { from: 4.8, to: 9.6, h: 'The way <b>to them</b>', p: 'Every lift and run, from you to them', small: 'Free for the group with the creator\'s SkiWithMe Pass', low: true },
    ],
    steps: [
      { at: 2.4, tap: tapFriend('Emma') },
      { at: 4.6, tap: '#sheet [data-act="nav-friend"]' },
    ],
    // after the tap, the camera comes down over the way from you to Emma
    zoom: { between: ['me', 'Emma'], from: 5.0, to: 7.6, dist: 7000, pitch: 50, turn: 80, drift: 3, shift: 0, shiftX: 0.1 },
  },
  meet: {
    id: 'killington', length: 16.2, hookTo: 1.5,
    hook: 'Meet up<br><b>here</b>',
    caption: 'Meet up here 📍 Drop a meeting point on the 3D map and your whole group sees it. Meeting points are free; directions to them are free for everyone in the group while the group\'s creator has a SkiWithMe Pass. Where does your crew always meet up? 👇 Plus live tracking of your crew, your ski stats and the mountain weather, all in one app. Link in bio.\n#skiing #snowboarding #skitok #killington #skitrip',
    cover: 7.5,
    crew: { code: 'K7M2QP', me: [990, 1860], friends: [
      { ...JAKE, legs: [{ run: 'Superstar', until: MEET }], speed: 10, at: 81 },
      { ...EMMA, legs: [{ run: 'Highlander' }, { to: MEET }], speed: 8, at: 64 },
      { ...SAM, legs: [{ run: 'Flume' }, { to: MEET }], speed: 10, at: 68 },
    ] },
    zoom: { run: 'Superstar', frac: 0.82, from: 1.4, to: 4.0, dist: 1500, pitch: 44, turn: 14, drift: 5, shift: 0.1 },
    caps: [
      { from: 1.8, to: 6.6, h: 'Drop a <b>meeting point</b>', p: 'Tap the map, then share it with your group' },
      { from: 7.0, to: 11.6, h: 'Everyone <b>sees it</b>', p: 'The flag shows on every phone in the group' },
      { from: 12.0, to: 15.8, h: 'Directions <b>for all</b>', p: 'Every member gets directions there' },
    ],
    steps: [
      { at: 4.2, tap: tapAt(MEET) },
      { at: 6.2, tap: '#sheet [data-act="meet-here"]' },
      { at: 12.0, tap: tapAt(MEET) },
    ],
  },
  crew: {
    id: 'killington', length: 13.6, hookTo: 1.5,
    hook: 'Lost your<br><b>crew?</b>',
    caption: 'Lost your crew? 👀 In a SkiWithMe group everyone shows up live on the 3D map: who\'s on a lift, who\'s skiing, and which run they\'re on. Joining a friend\'s group is free; creating one comes with a SkiWithMe Pass. Tag the friend who always disappears 👇 Plus your own ski stats and the mountain weather, all in one app. Link in bio.\n#skiing #snowboarding #skitok #killington #skitrip',
    cover: 11.0,
    // me: where the viewer's own phone is (local metres); share: their sharing is on
    crew: { code: 'K7M2QP', me: [990, 1860], friends: [
      { ...JAKE, legs: [{ lift: 'Superstar Six' }, { run: 'Superstar' }], at: 95 },
      { ...EMMA, legs: [{ run: 'Superstar' }], speed: 8, at: 28 },
      { ...SAM, legs: [{ run: 'Skyelark - Upper' }, { run: 'Bittersweet' }], speed: 9, at: 70 },
    ] },
    zoom: { run: 'Superstar', frac: 0.5, from: 1.4, to: 4.0, dist: 2600, pitch: 46, turn: 14, drift: 5, shift: 0.1 },
    caps: [
      { from: 1.8, to: 5.4, h: 'Your crew, <b>live</b>', p: 'Everyone in your group on the 3D map' },
      { from: 5.8, to: 9.2, h: 'Tap a <b>friend</b>', p: 'Where they are and when they were last seen' },
      { from: 9.6, to: 13.2, h: 'The whole <b>group</b>', p: 'Who is skiing and who is on a lift' },
    ],
    steps: [
      { at: 5.9, tap: tapFriend('Emma') },
      { at: 9.4, tap: '#tabs [data-tab="group"]', scroll: { sel: '.member', from: 9.4, to: 9.4 } },
    ],
  },
  forecast: {
    id: 'killington', list: ['killington', 'stowe', 'sugarbush', 'sunday-river'], length: 9.5,
    hook: 'Where should we<br>ski <b>this weekend?</b>',
    caption: 'Where should we ski this weekend? 🤔 SkiWithMe scores every mountain for every day, so the best pick comes first. Today\'s and tomorrow\'s score are free; the full 7-day forecast for every mountain comes with a SkiWithMe Pass. Where are you skiing this weekend? 👇 Plus live tracking of you and your friends on the 3D map and your ski stats, all in one app. Link in bio.\n#skiing #snowboarding #skiforecast #vermont #newengland',
    cover: 6.2,
    weather: true,
    caps: [
      { from: 2.2, to: 6.6, h: 'Every mountain, <b>scored</b>', p: 'Sort by any day: the top pick comes first', small: 'Full 7-day forecast with a SkiWithMe Pass' },
      // the day's figures are a forecast: say so, with the date (from the app's "Sorted by" line); gone before the end-card fade (8.5 s)
      { from: 6.9, to: 8.5, low: true, h: 'Forecast for <b class="fcday">the weekend</b>' },
    ],
    steps: [
      { at: 1.6, tap: '#tabs [data-tab="forecast"]' },
      // the weekend's next day (tomorrow when today is Saturday): the app sorts the list by it
      { at: 4.2, tap: async (page) => ({ sel: '#sheet [data-act="fc-sort"]', nth: await page.evaluate(weekendCol) }) },
      // the day the list is sorted by, for the last caption (the list stays: a day's detail can show warnings that
      // read badly beside a high score in an ad)
      { at: 6.0, run: (page) => page.evaluate(() => {
        const m = /Sorted by ([A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2})/.exec(document.querySelector('#sheet').textContent);
        if (!m) throw new Error('forecast: no "Sorted by" date on screen');
        document.querySelectorAll('#mk .fcday').forEach((b) => { b.textContent = m[1]; });
      }) },
    ],
  },
  offline: {
    id: 'killington', list: ['killington', 'stowe'], length: 12.4,
    hook: 'No signal<br><b>on the mountain?</b>',
    caption: 'No signal on the mountain? 📵 The mountain you open stays on your phone that day: the 3D map, which run you\'re on and the emergency numbers keep working without signal. Downloading whole mountains ahead of time and the forecast come with a SkiWithMe Pass. Where do you always lose signal? 👇 Plus live tracking of you and your friends, your ski stats and the mountain weather, all in one app. Link in bio.\n#skiing #snowboarding #skitok #killington',
    cover: 9.5,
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
    caption: 'Which run am I on? 🗺️ Tap any run on the 3D map and SkiWithMe shows its name and difficulty, from the resort\'s own trail map. Free in the app. What\'s the run you always mix up? 👇 Plus live tracking of you and your friends, your ski stats and the mountain weather, all in one app. Link in bio.\n#skiing #snowboarding #killington #skitok',
    cover: 7.5,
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

const opt = { out: 'marketing-videos', music: null, stills: false, safe: false, which: [] };
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i], v = () => process.argv[++i];
  if (a === '--out') opt.out = v(); else if (a === '--music') opt.music = v(); else if (a === '--stills') opt.stills = true;
  else if (a === '--safe') opt.safe = true;
  else if (FEATURES[a]) opt.which.push(a); else throw new Error(`unknown option ${a}`);
}
if (!opt.which.length) { console.log(`usage: node tools/marketing/features.mjs ${Object.keys(FEATURES).join('|')} [--out folder] [--music file] [--stills] [--safe]`); process.exit(1); }

// the app stays on screen: social.mjs's rules that hide it are left out
const MYCSS = CSS.replace(/^\s*body > :not\(#app\).*$/m, '').replace(/^\s*#map \.map-overlay.*$/m, '') + `
  #mk.cover .fcap, #mk.cover .callout, #mk.cover .ring { visibility: hidden !important; }
  #mk.cover .hook { visibility: visible !important; opacity: 1 !important; transform: none !important; }
  #mk .fcap { position: absolute; left: 100px; right: 100px; top: 137px; text-align: center; padding: 13px 16px 14px; border-radius: 22px;
    background: linear-gradient(160deg, #0d2e52f2, #061a33f5); border: 1px solid #ffffff26; box-shadow: 0 14px 40px #000a; }
  #mk .fcap.low { top: auto; bottom: 210px; }
  #mk .fcap h1 { margin: 0; font: 400 31px/1.08 "Bowlby One", sans-serif; text-shadow: 0 3px 0 #0b3c5d; }
  #mk .fcap h1 b, #mk .hook b { color: #3ee6c4; font-weight: 400; }
  #mk .fcap p { margin: 6px 0 0; font-weight: 800; font-size: 15px; color: #d6e6f5; }
  #mk .fcap small { display: block; margin-top: 5px; font-weight: 700; font-size: 11.5px; color: #9fb6cc; }
  #mk .hook { position: absolute; left: 100px; right: 100px; top: 270px; text-align: center; padding: 20px 14px 22px; border-radius: 26px;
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
  let geo = null;
  if (F.crew) {   // the viewer's phone stands still at crew.me
    const [latitude, longitude] = new Geo(JSON.parse(readFileSync(`public/data/${F.id}/resort.json`, 'utf8')), null).toLatLon(...F.crew.me);
    geo = { geolocation: { latitude, longitude, accuracy: 5 }, permissions: ['geolocation'] };
  }
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true, timezoneId: R.tz, locale: 'en-US', ...geo });
  await context.addInitScript(([v, fc]) => {
    const put = (k, x) => localStorage.setItem('weski:' + k, JSON.stringify(x));
    put('installSeen', true); put('ageGate', 'ok'); put('consent', { v, at: Date.now() }); put('trackNoteOff', true); put('contribAsked', false);
    if (fc) put('fcList', fc);
    window.Capacitor = { isNativePlatform: () => true };
  }, [termsV, F.list ? F.list.map(listed) : null]);
  if (F.crew) {
    await context.addInitScript(crewInit, { code: F.crew.code, resort: F.id, friends: F.crew.friends });
    await context.addInitScript(([code, resort, me]) => {   // in the group already: the app opens the mountain and rejoins
      if (sessionStorage.getItem('mk-crew')) return;
      sessionStorage.setItem('mk-crew', '1');
      localStorage.setItem('weski:group', JSON.stringify({ code, sharing: false, resort }));
      localStorage.setItem('weski:profile', JSON.stringify(me));
    }, [F.crew.code, F.id, ME]);
  }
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
  if (F.crew) {   // sharing on, as a skier in a group has it: the Group tab's switch
    await page.waitForFunction(() => window.__crew?.room, null, { timeout: 60000 });
    await page.click('#tabs [data-tab="group"]'); await page.waitForTimeout(1500);
    await page.click('#f-share + i').catch(() => page.click('#f-share', { force: true }));
    await page.waitForTimeout(2500);
    await page.click('[data-act="close-sheet"]').catch(() => {}); await page.click('#tabs [data-tab="map"]').catch(() => {}); await page.waitForTimeout(2000);
  }
  await page.addStyleTag({ content: MYCSS });
  const html = `<div class="hook" id="hook" style="opacity:0">${F.hook}</div>
    ${F.caps.map((c, i) => `<div class="fcap${c.low ? ' low' : ''}" id="cap${i}" style="opacity:0"><h1>${c.h}</h1>${c.p ? `<p>${c.p}</p>` : ''}${c.small ? `<small>${c.small}</small>` : ''}</div>`).join('')}
    <div class="callout" id="callout"></div><div class="ring" id="ring"></div>${endCard()}${opt.safe ? SAFE_OUTLINE : ''}`;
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
    if (Z?.between) {
      const w = window.__crew.where(Z.between[1]), me = m.me;   // halfway between you and that friend
      L = m.world((w.x + me.x) / 2, (w.y + me.y) / 2, 0); L.y = m.groundY(L.x, L.z);
      z = { ...Z, pitch: (Z.pitch * Math.PI) / 180, turn: (Z.turn * Math.PI) / 180, drift: (Z.drift * Math.PI) / 180 };
    } else if (Z) {
      const t = m.resort.trails.filter((x) => x.name === Z.run && !x.hide).sort((a, b) => b.pts.length - a.pts.length)[0];
      const i = Math.floor((t.pts.length / 2) * Z.frac) * 2;
      L = m.world(t.pts[i], t.pts[i + 1], 0); L.y = m.groundY(L.x, L.z);
      z = { ...Z, pitch: (Z.pitch * Math.PI) / 180, turn: (Z.turn * Math.PI) / 180, drift: (Z.drift * Math.PI) / 180 };
    }
    const look = cam.position.clone(), pos = cam.position.clone();
    window.__fcCam = (s) => {                      // s: seconds into the video
      let a = az + ((-10 + 20 * (s / len)) * Math.PI) / 180, p = pitch, D = dist * (1 - 0.06 * (s / len)), sh = 0, sx = 0;
      look.copy(T);
      if (z) {
        const g = ease((s - z.from) / (z.to - z.from)), k = Math.max(0, s - z.to) / (len - z.to);
        const a0 = az + ((-10 + 20 * Math.min(s, z.from) / len) * Math.PI) / 180, a1 = az + z.turn + z.drift * k;
        a = a0 + (a1 - a0) * g;
        p = pitch + (z.pitch - pitch) * g; D = Math.exp(Math.log(dist) + (Math.log(z.dist) - Math.log(dist)) * g); sh = z.shift * g; sx = (z.shiftX || 0) * g;
        look.lerpVectors(T, L, g);
      }
      pos.set(look.x + Math.sin(a) * Math.cos(p) * D, look.y + Math.sin(p) * D, look.z + Math.cos(a) * Math.cos(p) * D);
      cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld();
      cam.setViewOffset(m.w, m.h, sx * m.w, sh * m.h, m.w, m.h); cam.updateProjectionMatrix();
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
  const coverF = Math.min(appF - SOFT - 1, fr(F.cover ?? (F.steps.at(-1).at + 1.5)));
  const dir = path.resolve(opt.out, '.frames', `feature-${name}`);
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const pick = opt.stills ? [...new Set([fr(0.8), ...steps.map((s) => s.f + 20), ...caps.map((c) => c.from + 25), appF - SOFT - 2, appF - 12, total - 1])].sort((a, b) => a - b) : null;
  const now = await page.evaluate(() => Date.now());
  const watch = safeWatch(`feature-${name}`);
  await page.clock.pauseAt(now + 1000);
  for (let f = 0; f < total; f++) {
    for (const s of steps.filter((x) => x.f === f)) {
      if (s.scroll) await page.evaluate(([sc, f0, f1]) => { window.__scroll = { ...sc, f0, f1 }; }, [s.scroll, fr(s.scroll.from), fr(s.scroll.to)]);
      if (s.run) { await s.run(page); continue; }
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
    await page.evaluate(([f, k, caps, taps, end, endF, hook, callout]) => {
      if (k <= 1) window.__fcCam(f / 30);
      if (window.__crew) { if (f === 0) window.__crew.go(); window.__crew.tick(); }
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
      const co = document.getElementById('callout'), sub = callout ? document.querySelector('#sheet .sub') : null;
      const sym = sub?.querySelector('span[class^="d"]'), on = sub && /On (.+?) ·/.exec(sub.textContent);
      if (sym && on && co.dataset.k !== on[1]) {
        const lv = { d0: 'Easier · green circle', d1: 'More difficult · blue square', d2: 'Most difficult · black diamond', d3: 'Extreme terrain · double black' }[sym.className.split(' ')[0]] || '';
        co.dataset.k = on[1]; co.dataset.f = String(f);
        co.innerHTML = `${sym.outerHTML}${on[1].replace(/[<&]/g, '')}<small>${lv}</small>`;
      }
      if (sub && !on && co.dataset.k) { co.dataset.k = ''; co.dataset.f = ''; co.style.opacity = '0'; }
      if (co.dataset.f) { const v = ease((f - Number(co.dataset.f)) / 6); co.style.opacity = String(v * (1 - end)); co.style.transform = `translateX(-50%) scale(${0.9 + 0.1 * v})`; }
    }, [f, f / (appF - 1), caps, taps, endE, f - (appF - 8), F.hookTo ? fr(F.hookTo) : steps[0] ? steps[0].f : fr(1.5), !!F.callout]);
    // a phone standing still still gets a fix every few seconds; the browser sends one only when the position changes
    if (geo && f % 45 === 0) { const j = (f / 45) % 2 ? 2e-6 : -2e-6; await context.setGeolocation({ ...geo.geolocation, latitude: geo.geolocation.latitude + j }); }
    await page.clock.runFor(1000 / FPS);
    // the cover (docs/MARKETING_VIDEOS.md): the hook over the feature's own screen, at the entry's `cover` second
    // (default: 1.5 s after the last tap); the hook sits inside the middle 1080 x 1440
    if (!opt.stills && f === coverF) {
      await page.evaluate(() => document.getElementById('mk').classList.add('cover'));
      await page.screenshot({ path: path.resolve(opt.out, `feature-${name}-cover.jpg`), type: 'jpeg', quality: 92 });
      await page.evaluate(() => document.getElementById('mk').classList.remove('cover'));
    }
    if (f % 15 === 0 || (pick && pick.includes(f))) await watch(page, f);
    if (pick && !pick.includes(f)) continue;
    await page.screenshot({ path: path.join(dir, `${String(f).padStart(4, '0')}.${opt.stills ? 'png' : 'jpg'}`), type: opt.stills ? 'png' : 'jpeg', ...(opt.stills ? {} : { quality: 95 }) });
  }
  await context.close();
  if (opt.stills) { console.log('stills:', dir); return; }
  const file = path.resolve(opt.out, `feature-${name}.mp4`);
  encode(dir, total, file, opt.music, { fadeAt: total / FPS - 1.4, db: F.db || 0 }); rmSync(dir, { recursive: true, force: true });
  console.log('saved', file);
}

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const name of opt.which) await record(browser, name, FEATURES[name]);
await browser.close();
if (!opt.stills) {
  // the credits last, only those a licence asks for (docs/MARKETING_VIDEOS.md); the mountains are in the US, whose
  // weather and terrain need none
  const text = (n) => `${FEATURES[n].caption}\n\n${captionCredits([index.find((r) => r.id === FEATURES[n].id)])}`;
  saveCaptions(path.resolve(opt.out), opt.which.map((n) => ({ file: `feature-${n}.mp4`, kind: 'feature', id: FEATURES[n].id, caption: text(n), cover: `feature-${n}-cover.jpg`, sources: { forecast: null, fill: null, measured: [] } })));
  console.log('captions:', path.resolve(opt.out, 'captions.txt'));
}
