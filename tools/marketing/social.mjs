// Short vertical videos for TikTok, Instagram Reels and Stories (1080 x 1920, 30 fps, H.264 + AAC), made from the
// real app so the owners can post every day without filming (docs/MARKETING_VIDEOS.md, issue #603):
//
//   weather   a 15 s flyover of one mountain with today's weather card (summit and base, wind, new snow, snow to come)
//   guess     a 15 s flyover with no name anywhere: "Is it A or B?", the answer is on the story
//   reveal    the matching 7 s story clip: "The answer: A"
// Every video ends on the app's card (logo, "Free on the App Store and Google Play", "Link in bio"): 3 s, 2 s on a story.
//
//   node tools/maps_r2.mjs pull stowe killington jay-peak        (read only: the maps are not in git)
//   npx vite --port 5311 --strictPort                            (the app; no group server needed)
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/marketing/social.mjs --weather stowe,killington --guess stowe:jay-peak
//
// Options: --out <folder> (default marketing-videos/, not in git), --guess <real>[:<other>] (other left out: a similar
// mountain nearby is picked), --music <file> (default design/store/music.m4a; --no-music for silence), --stills (a few
// pictures of each video instead of the video, to check a layout quickly), --safe (the zone words must stay in,
// SAFE, drawn on the picture; words outside it are reported whether or not it is drawn), --tomorrow (the weather card
// shows tomorrow whatever the time at the mountain, so a western mountain can be made before 3 pm there).
//
// How it stays smooth and sharp: the page runs on a fake clock and every frame is drawn on purpose (camera set, clock
// moved on 1/30 s, picture taken), so nothing depends on the machine's speed. The app's own speed-saving is switched off
// for the recording: full quality step, full sharpness while the camera moves (the app softens moving pictures on
// phones), and haze pushed back so the mountain is crisp. The weather is the app's own (/api/weather and /api/history of
// the live site), fetched once when the video is made.
/* global window, document, getComputedStyle, NodeFilter */
import { createRequire } from 'node:module';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { describeCode } from '../../src/weather.js';

const ORIGIN = process.env.SHOTS_ORIGIN || 'http://localhost:5311';
const LIVE = process.env.SHOTS_LIVE || 'https://skiwithme.cjmcg10.workers.dev';   // the live app (on the cloud environment's allowed hosts)
export const FPS = 30, W = 540, H = 960, SCALE = 2;                              // 1080 x 1920
/** Seconds: the flyover, then the end card. A story reveal is shorter. */
/**
 * Where words may go (owner, 2026-12-20): TikTok's and Instagram's own buttons, name and caption cover the edges, so
 * every word, card and badge stays inside x 200..880, y 260..1500 of the 1080 x 1920 video (measured on the owner's iPhone,
 * 2026-12-21; the same margin left and right so the layout stays centred). In CSS pixels (half).
 */
export const SAFE = { x0: 100, x1: 440, y0: 130, y1: 750 };

/** In the page: the words, pictures and cards of the overlay (#mk; the cover's own words are left out) that are on
 *  screen (`all`: whatever their opacity) and outside the zone, as [what, left, top, right, bottom]. */
export function safeCheck([z, all]) {
  const root = document.getElementById('mk'), out = [];
  if (!root || root.classList.contains('cover')) return out;
  const shown = (el) => {
    let o = 1;
    for (let e = el; e && e !== root.parentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      o *= Number(cs.opacity);
    }
    return all || o > 0.9;
  };
  const test = (what, box, el) => {
    // what shows of it: a frame that crops (like the Google Play badge's) cuts its box down
    const r = { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
    for (let e = el.parentElement; e && e !== root.parentElement; e = e.parentElement) {
      if (getComputedStyle(e).overflow !== 'hidden') continue;
      const c = e.getBoundingClientRect();
      r.left = Math.max(r.left, c.left); r.top = Math.max(r.top, c.top); r.right = Math.min(r.right, c.right); r.bottom = Math.min(r.bottom, c.bottom);
    }
    r.width = r.right - r.left; r.height = r.bottom - r.top;
    if (r.width < 1 || r.height < 1 || !shown(el)) return;
    if (r.left < z.x0 - 1 || r.right > z.x1 + 1 || r.top < z.y0 - 1 || r.bottom > z.y1 + 1) out.push([what.slice(0, 40), Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]);
  };
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    if (!t.textContent.trim() || t.parentElement.closest('.cov, svg')) continue;
    const rg = document.createRange(); rg.selectNodeContents(t);
    test(t.textContent.trim(), rg.getBoundingClientRect(), t.parentElement);
  }
  for (const el of root.querySelectorAll('img, svg, .card, .opt, .tile, .drow, .chip, .hook, .fcap, .callout, .story, .legend, .badges')) {
    if (!el.closest('.cov') && !el.parentElement.closest('svg')) test(el.className?.baseVal ?? el.className ?? el.tagName, el.getBoundingClientRect(), el);
  }
  return out;
}

/** A title's font size: its CSS size, made smaller when its longest word (a title breaks only at spaces and hyphens)
 *  would not fit the width (Bowlby One letters are about 0.72 em wide); fitTitles then fits it exactly in the page. */
export const fitTitle = (name, px, width = SAFE.x1 - SAFE.x0) => {
  const word = Math.max(...String(name).split(/\s+|(?<=-)/).map((w) => w.length));
  return Math.min(px, Math.floor(width / (word * 0.72)));
};
const h1s = (name, px, width) => (fitTitle(name, px, width) < px ? ` style="font-size:${fitTitle(name, px, width)}px"` : '');

/** In the page, once the fonts are in: each title of the overlay (not the cover's) a pixel smaller at a time until no
 *  word spills out of its box, as letters differ in width (an M is twice an i). */
export function fitTitles() {
  for (const h of document.querySelectorAll('#mk h1')) {
    if (h.closest('.cov')) continue;
    let px = parseFloat(getComputedStyle(h).fontSize);
    while (h.scrollWidth > h.clientWidth + 0.5 && px > 16) { px -= 1; h.style.fontSize = `${px}px`; }
  }
}

/** The zone drawn on the picture (--safe), to check a new layout by eye. */
export const SAFE_OUTLINE = `<div id="mk-safe" style="position:fixed;left:${SAFE.x0}px;top:${SAFE.y0}px;width:${SAFE.x1 - SAFE.x0}px;height:${SAFE.y1 - SAFE.y0}px;outline:2px dashed #ff3b30;z-index:100000;pointer-events:none"></div>`;

/** Runs safeCheck now and then while a video is made; tells each word outside the zone once. */
export function safeWatch(name) {
  const seen = new Set();
  return async (page, f) => {
    for (const v of await page.evaluate(safeCheck, [SAFE, false])) {
      const k = v[0];
      if (!seen.has(k)) { seen.add(k); console.warn(`${name}: outside the safe zone at frame ${f}:`, JSON.stringify(v)); }
    }
    return seen.size;
  };
}

export const LENGTHS = { weather: [14.4, 4], guess: [12, 4], reveal: [7, 4], flyover: [6.5, 4] };
// the flyover's camera (owner, 2026-12-21), as on the Killington flyover: facing the mountain's front (the way its lifts
// go up) about FLY_PITCH degrees down, at FLY_NEAR times the distance that fills the picture with the runs, turning
// FLY_SWEEP radians each way round them; the variables override them to try other values
const FLY_PITCH = Number(process.env.FLY_PITCH || 24), FLY_NEAR = Number(process.env.FLY_NEAR || 1.02), FLY_SWEEP = Number(process.env.FLY_SWEEP || 0.42);
const FADE = 40;          // frames before the flyover's end: its words fade out (20 frames), then the end card comes in softly over 1 s, whole at the flyover's end

import { loadForecast, bandOf } from '../../src/forecast/data.js';

// read when first needed, so the tests can import this file without the maps or the store badges
let _index, _byId, _termsV, _assets;
function loadIndex() {
  if (!_index) {
    _index = JSON.parse(readFileSync('public/data/index.json', 'utf8'));
    _byId = Object.fromEntries(_index.map((r) => [r.id, r]));
  }
  return { index: _index, byId: _byId };
}
/** The terms version of the app being filmed (SHOTS_ORIGIN), so its terms screen stays away: the dev server's own
 *  src/main.js when it serves one (the app at another version than this branch, e.g. the live release), else ours. */
export function loadTermsV(origin = ORIGIN) {
  if (!_termsV) {
    const served = spawnSync('curl', ['-s', '--max-time', '20', '-A', 'weski-build', `${origin}/src/main.js`], { encoding: 'utf8', maxBuffer: 64 << 20 });
    const m = /TERMS_V = '([^']+)'/.exec(served.status === 0 ? served.stdout : '') || /TERMS_V = '([^']+)'/.exec(readFileSync('src/main.js', 'utf8'));
    _termsV = m[1];
  }
  return _termsV;
}
function loadAssets() {
  if (!_assets) {
    _assets = {
      icon: 'data:image/png;base64,' + readFileSync('public/icons/icon-512.png').toString('base64'),
      google: 'data:image/png;base64,' + readFileSync('design/store/badges/google-play.png').toString('base64'),
      apple: readFileSync('design/store/badges/app-store-black.svg', 'utf8').replace(/<\?xml[^>]*>/, '').replace(/width="119.66407" height="40"/, 'class="apple"'),
    };
  }
  return _assets;
}

// ---------- terrain & weather attribution (public/legal/credits.html)

const countryOf = (r) => (r?.region || '').split(',').at(-1).trim();

const TERRAIN_CREDIT = {
  USA: 'terrain USGS 3DEP',
  Switzerland: 'terrain swissALTI3D © swisstopo',
  Italy: 'terrain TINITALY / INGV (CC BY 4.0)',
  France: 'terrain IGN RGE ALTI (Licence Ouverte)',
  Austria: 'terrain BEV / Austrian ALS (CC BY 4.0)',
  Japan: 'terrain GSI Japan',
  Canada: 'terrain NRCan HRDEM/MRDEM (OGL-Canada)',
};

/** Required map + terrain attribution for one resort, matching public/legal/credits.html. */
export function terrainCredit(r) {
  const c = TERRAIN_CREDIT[countryOf(r)] || 'terrain Copernicus GLO-30';
  return `Map © OpenStreetMap contributors · ${c}`;
}

/** The end card's licence line: the map, and the terrain of mountains outside the US (US terrain is public domain). */
// With two options (a guess) and one outside the US, both are named, so the line never points at the answer.
export function screenCredit(resorts) {
  const abroad = resorts.some((r) => countryOf(r) !== 'USA');
  const t = [...new Set(resorts.filter((r) => abroad && (resorts.length > 1 || countryOf(r) !== 'USA')).map((r) => TERRAIN_CREDIT[countryOf(r)] || 'terrain Copernicus GLO-30'))];
  return t.length ? `Map © OpenStreetMap contributors · ${t.join(' · ')}` : '';
}

/**
 * The credit lines a caption ends with (owner, 2026-12-20): the map always; the terrain outside the US; the weather
 * only where its licence asks (MET Norway and the other European and Canadian services; nothing for the US services,
 * which are public domain). `sources`: the weather card's raw source ids.
 */
const CAPTION_WX = {
  met: 'MET Norway', frost: 'MET Norway', meteoswiss: 'MeteoSwiss', smn: 'MeteoSwiss', geosphere: 'GeoSphere Austria', tawes: 'GeoSphere Austria',
  inca: 'GeoSphere Austria', snowgrid: 'GeoSphere Austria', meteofrance: 'Météo-France', swob: 'Environment and Climate Change Canada',
  imis: 'WSL Institute SLF', amedas: 'Japan Meteorological Agency',
};
export function captionCredits(resorts, sources = null) {
  const lines = ['Map data © OpenStreetMap contributors'];
  const abroad = resorts.some((r) => countryOf(r) !== 'USA');
  const t = [...new Set(resorts.filter((r) => abroad && (resorts.length > 1 || countryOf(r) !== 'USA')).map((r) => (TERRAIN_CREDIT[countryOf(r)] || 'terrain Copernicus GLO-30').replace(/^terrain /, '')))];
  if (t.length) lines.push(`Terrain: ${t.join(' · ')}`);
  if (sources) {
    const w = [...new Set([sources.forecast, sources.fill, ...(sources.measured || [])].map((k) => CAPTION_WX[k]).filter(Boolean))];
    if (w.length) lines.push(`Weather: ${w.join(' · ')}`);
  }
  return lines.join('\n');
}

// ---------- the weather card's numbers

export function live(p) {
  if (!/^https?:\/\//.test(LIVE)) throw new Error(`SHOTS_LIVE must be an http(s) URL: ${LIVE}`);
  return JSON.parse(execFileSync('curl', ['-sf', '--max-time', '60', '-A', 'weski-build', '--', LIVE + p], { maxBuffer: 1 << 26 }).toString());
}
export const weatherUrl = (r) => `/api/weather?lat=${r.lat}&lon=${r.lon}&blat=${r.baseLat ?? r.lat}&blon=${r.baseLon ?? r.lon}`
  + `&top=${Math.round(r.top)}&base=${Math.round(r.base)}&tz=${encodeURIComponent(r.tz)}&id=${encodeURIComponent(r.id)}`;
const num = (x) => typeof x === 'number' && Number.isFinite(x);
const minus = (n) => String(n).replace('-', '−');
const F = (c) => (num(c) ? minus(Math.round((c * 9) / 5 + 32)) : '—');
const C = (c) => (num(c) ? minus(Math.round(c)) : '—');
const mph = (ms) => (num(ms) ? String(Math.round(ms * 2.23694)) : '—');
const kmh = (ms) => (num(ms) ? String(Math.round(ms * 3.6)) : '—');
/** Snow in inches as a skier reads it (0, 0.4, 2.5, 14) and in centimetres. */
const inch = (cm) => { if (!num(cm)) return '—'; const i = cm / 2.54; return i < 0.05 ? '0' : i < 3 ? i.toFixed(1).replace(/\.0$/, '') : String(Math.round(i)); };
const cmOf = (cm) => (!num(cm) ? '—' : cm < 0.5 ? (cm >= 0.127 ? '<1' : '0') : String(Math.round(cm)));      // 0 exactly when the inches say 0
/** Parse local ISO hour "YYYY-MM-DDTHH:MM" as UTC ms (safe for differences within the same resort timezone). */
const localMs = (iso) => (typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(iso) ? Date.parse(`${iso.slice(0, 16)}:00Z`) : NaN);

/** Credits the weather's licences ask for (public/legal/credits.html), by the server's source names. */
const FORECAST_CREDIT = { nws: 'US National Weather Service', met: 'MET Norway (CC BY 4.0)', meteoswiss: 'Source: MeteoSwiss (CC BY 4.0)', geosphere: 'Datenquelle: GeoSphere Austria (CC BY 4.0)' };
const MEASURED_CREDIT = {
  'nws-obs': 'NWS stations', snotel: 'USDA NRCS SNOTEL', ghcn: 'NOAA NCEI GHCN-Daily', swob: 'Data Source: Environment and Climate Change Canada',
  amedas: 'Japan Meteorological Agency', tawes: 'Datenquelle: GeoSphere Austria (CC BY 4.0)', inca: 'Datenquelle: GeoSphere Austria (CC BY 4.0)',
  snowgrid: 'Datenquelle: GeoSphere Austria (CC BY 4.0)', smn: 'Source: MeteoSwiss (CC BY 4.0)', imis: 'WSL Institute SLF (CC BY 4.0)',
  meteofrance: 'Source : Météo-France', frost: 'MET Norway (CC BY 4.0)',
};

/**
 * The next five days from the card's day, scored by the app's own engine (the Forecast tab's loadForecast, same history
 * and resort status): weekday, summit high and low, snow expected at the summit, the day score with its word and band.
 * A field the forecast lacks is left out.
 */
export async function fiveDays(r, wx, hist, status, from) {
  const fc = await loadForecast(r, false, async () => wx, async () => status, Date.now(), () => (hist ? { data: hist } : null));
  const d = wx.summit.daily, out = [];
  for (const day of fc.scored.days.filter((x) => x.date >= from).slice(0, 5)) {
    const i = d.time.indexOf(day.date);
    const hi = i < 0 ? null : d.temperature_2m_max[i], lo = i < 0 ? null : d.temperature_2m_min[i], sn = i < 0 ? null : d.snowfall_sum?.[i];
    const b = day.score == null ? null : bandOf(day.score);
    out.push({
      date: day.date, wd: new Date(`${day.date}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }), dn: Number(day.date.slice(8)),
      hi: hi == null ? null : F(hi), lo: lo == null ? null : F(lo), snow: sn == null ? null : inch(sn), score: b && { n: b.shown, band: b.band, word: b.label },
    });
  }
  const best = Math.max(...out.map((x) => x.score?.n ?? -1));
  const bi = out.findIndex((x) => x.score?.n === best);
  if (bi >= 0 && best >= 0) out[bi].best = true;
  return out;
}

/** The card for one mountain: the day shown (today, or tomorrow once it is 3 pm there), its highs and lows. */
export function weatherCard(r, wx, hist, { day: forceDay } = {}) {
  const s = wx?.summit, b = wx?.base, now = s?.current?.time;                      // local time at the mountain, "YYYY-MM-DDTHH:00"
  if (!s?.daily?.time?.length || !b?.daily || !s?.hourly?.time?.length || typeof now !== 'string') {
    throw new Error(`incomplete weather data for ${r.id}`);
  }
  // --tomorrow always shows tomorrow, so a mountain in a later time zone can be made before 3 pm there
  const day = s.daily.time.length > 1 && (forceDay ?? (Number(now.slice(11, 13)) >= 15 ? 1 : 0)) ? 1 : 0;
  const date = s.daily.time[day];
  const parsedDate = new Date(`${date}T12:00:00Z`);
  if (!date || Number.isNaN(parsedDate.getTime())) throw new Error(`invalid forecast date "${date}" for ${r.id}`);
  const hi = Math.max(0, s.hourly.time.findIndex((t) => t.slice(0, 13) === now.slice(0, 13)));
  const sumVals = (a, from, n) => {
    let total = 0, seen = 0;
    for (let i = Math.max(0, from); i < Math.min(a.length, from + n); i++) {
      if (num(a[i])) { total += a[i]; seen++; }
    }
    return { total, seen };
  };
  // new snow: the app's history (measured where a station has it) within the 72 hours ending at `now` ("Last 3 days",
  // owner 2026-12-19); rows outside the window are ignored
  const WINDOW = 72;
  let past = null;
  const measured = [];
  const nowMs = localMs(now), hh = hist?.summit?.hourly;
  if (hh?.time?.length && Number.isFinite(nowMs)) {
    const startMs = nowMs - WINDOW * 3600e3;
    let total = 0, seen = 0, newest = -Infinity;
    for (let i = 0; i < hh.time.length; i++) {
      const t = localMs(hh.time[i]);
      if (t > startMs && t <= nowMs && num(hh.snowfall?.[i])) {
        total += hh.snowfall[i]; seen++;
        if (t > newest) newest = t;
      }
    }
    // require recent coverage (at least 12 hours within the window and data within 6 hours of now)
    if (seen >= 12 && nowMs - newest <= 6 * 3600e3) {
      past = total;
      for (const k of hist.measuredSources || []) {
        if (MEASURED_CREDIT[k]) measured.push(k);
        else console.warn(`unknown measured source "${k}" for ${r.id}`);
      }
    }
  }
  // without recent history, the forecast model's past hours, when at least 12 of them are there
  if (past == null && hi >= 12) {
    const start = Math.max(0, hi - WINDOW);
    const fb = sumVals(s.hourly.snowfall || [], start, hi - start);
    if (fb.seen >= 12) { past = fb.total; console.log(`${r.name}: no recent history, new snow from the forecast model`); }
  }
  const nextRes = sumVals(s.hourly.snowfall || [], hi, 72);
  const next = nextRes.seen > 0 ? nextRes.total : null;
  const sources = [...new Set([FORECAST_CREDIT[wx.source] || 'National weather service', wx.fillSource && FORECAST_CREDIT[wx.fillSource], ...measured.map((k) => MEASURED_CREDIT[k])].filter(Boolean))];
  const dayName = parsedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const site = (w) => ({ hiF: F(w.daily.temperature_2m_max?.[day]), loF: F(w.daily.temperature_2m_min?.[day]), hiC: C(w.daily.temperature_2m_max?.[day]), loC: C(w.daily.temperature_2m_min?.[day]) });
  const code = s.daily.weather_code?.[day];
  return {
    // the main mountain goes by the resort's name: the full one breaks badly over three lines
    name: r.name.replace(/^Sun Valley - Bald Mountain$/, 'Sun Valley'), region: r.region.replace(/, USA$/, ''), date, dayName, today: day === 0,
    short: parsedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', ''),
    sky: num(code) ? describeCode(code)[0] : 'Mountain weather',
    summit: site(s), base: site(b), topFt: Math.round(r.top * 3.28084), baseFt: Math.round(r.base * 3.28084),
    wind: { mph: mph(s.daily.wind_speed_10m_max?.[day]), kmh: kmh(s.daily.wind_speed_10m_max?.[day]), gust: mph(s.daily.wind_gusts_10m_max?.[day]) },
    past: { in: inch(past), cm: cmOf(past) }, next: { in: inch(next), cm: cmOf(next) },
    // the day's own snowfall, as the app's 7-day view shows it (the captions lead with it)
    daySnow: { in: inch(s.daily.snowfall_sum?.[day]), cm: cmOf(s.daily.snowfall_sum?.[day]) },
    // the raw source ids, for captions.json (the posting tool picks the credits from them)
    sources: { forecast: wx.source || null, fill: wx.fillSource || null, measured },
    credit: `Weather: ${sources.join(' · ')}, adjusted to summit and base heights`,
  };
}

// ---------- the flyover's numbers (the map as the app draws it)

/** Summit, vertical, lifts, and the runs on the map by rating: each named run once, at the rating of most of its length. */
export function mountainStats(r, R) {
  const by = new Map();
  for (const t of R.trails) {
    if (!t.name) continue; // hidden runs too, as the mountain card (index.json "trails") counts them
    const m = by.get(t.name) || {}; m[t.d] = (m[t.d] || 0) + t.len; by.set(t.name, m);
  }
  const runs = [0, 0, 0, 0];
  for (const m of by.values()) runs[Number(Object.entries(m).sort((a, b) => b[1] - a[1])[0][0])]++;
  const ft = (m) => Math.round(m * 3.28084).toLocaleString('en-US');
  return { name: r.name, region: r.region.replace(/, USA$/, ''), summit: ft(R.summary.top), vert: ft(R.summary.top - R.summary.base), runs, total: by.size, lifts: R.lifts.length };
}

// ---------- picking the other mountain for "guess the mountain"

const km = (a, b) => { const R = 6371, d = Math.PI / 180, x = (b.lon - a.lon) * d * Math.cos(((a.lat + b.lat) / 2) * d), y = (b.lat - a.lat) * d; return R * Math.hypot(x, y); };
/** A believable other answer: a mountain of the same size nearby, in the same country. */
export function similar(a, list = loadIndex().index) {
  const vert = (r) => r.top - r.base;
  function score(r) { return km(a, r) / 120 + Math.abs(vert(r) - vert(a)) / 250 + Math.abs(Math.log(Math.max(1, r.trails) / Math.max(1, a.trails))); }
  const sameCountry = list.filter((r) => r.id !== a.id && countryOf(r) === countryOf(a));
  let ok = sameCountry.filter((r) => r.trails >= 20 && km(a, r) < 500);
  if (!ok.length) ok = sameCountry.filter((r) => r.trails >= 10);
  if (!ok.length) ok = sameCountry;
  ok.sort((p, q) => score(p) - score(q));
  return ok[0];
}

// ---------- recording

const escH = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const CSS = `
  body > :not(#app):not(#mk), #app > :not(#map) { display: none !important; }
  #map .map-overlay { display: none !important; }
  #mk { position: fixed; inset: 0; z-index: 99999; pointer-events: none; font-family: "Nunito Sans Variable", system-ui, sans-serif; color: #fff; }
  #mk * { box-sizing: border-box; }
  #mk .shade-t { position: absolute; left: 0; right: 0; top: 0; height: 330px; background: linear-gradient(#020e1fe6 0%, #020e1fb0 45%, #020e1f00 100%); }
  #mk .shade-b { position: absolute; left: 0; right: 0; bottom: 0; height: 520px; background: linear-gradient(#020e1f00 0%, #020e1f99 35%, #020e1fe0 75%, #020e1ff2 100%); }
  #mk .head { position: absolute; left: 100px; right: 100px; top: 137px; text-align: center; }
  #mk .kick { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; font-weight: 900; font-size: 13px; letter-spacing: 2px; text-transform: uppercase; color: #8ff5e1; }
  #mk .kick::before, #mk .kick::after { content: ''; width: 16px; height: 2px; border-radius: 2px; background: linear-gradient(90deg, #3ee6c400, #3ee6c4); }
  #mk .kick::after { transform: scaleX(-1); }
  #mk h1 { margin: 10px 0 0; font: 400 48px/1.02 "Bowlby One", sans-serif; letter-spacing: .2px; text-wrap: balance;
    text-shadow: 0 1px 0 #3ee6c4, 0 2px 0 #2fcdae, 0 3px 0 #189a80, 0 6px 16px #000a; }
  #mk .sub { margin-top: 10px; font-weight: 700; font-size: 17px; color: #d6e6f5; text-shadow: 0 2px 10px #000c; }
  #mk .bot { position: absolute; left: 40px; right: 40px; bottom: 210px; transform: scale(0.735); transform-origin: 50% 100%; }
  #mk .card { padding: 14px 14px 12px; border-radius: 26px;
    background: linear-gradient(160deg, #0d2e52e8, #061a33ee); border: 1px solid #ffffff22; box-shadow: 0 18px 50px #000a, inset 0 1px 0 #ffffff1a; }
  #mk .row { display: grid; gap: 10px; }
  #mk .row + .row { margin-top: 10px; }
  #mk .r2 { grid-template-columns: 1fr 1fr; } #mk .r3 { grid-template-columns: 1fr 1fr 1fr; }
  #mk .tile { border-radius: 18px; background: #ffffff0d; border: 1px solid #ffffff14; padding: 11px 12px 10px; }
  #mk .tile .l { font-weight: 900; font-size: 11.5px; letter-spacing: 1.8px; text-transform: uppercase; color: #9fb8d2; white-space: nowrap; }
  #mk .tile .v { margin-top: 3px; font-weight: 900; font-size: 44px; line-height: 1; letter-spacing: -1px; white-space: nowrap; color: #fff; }
  #mk .tile .l i { font-style: normal; color: #7cf2dc; }
  #mk .tile .v small { font-size: 22px; letter-spacing: 0; margin-left: 1px; color: #cfe0f1; }
  #mk .tile .v em { font-style: normal; font-size: 16px; font-weight: 800; letter-spacing: 0; margin-left: 9px; color: #9fb8d2; }
  #mk .tile .s { margin-top: 5px; font-weight: 700; font-size: 13.5px; color: #c4d6ea; white-space: nowrap; }
  #mk .r3 .tile .v { font-size: 33px; }
  #mk .r3 .tile .v small { font-size: 16px; }
  #mk .tile.snow .v { color: #7cf2dc; }
  #mk .cred { margin-top: 9px; text-align: center; font-weight: 600; font-size: 10.5px; line-height: 1.35; color: #ffffffb8; text-shadow: 0 1px 4px #000; }
  #mk .ask { font: 400 30px/1.1 "Bowlby One", sans-serif; text-shadow: 0 4px 14px #000b; }
  #mk .opts { display: flex; gap: 12px; justify-content: center; margin-top: 16px; }
  #mk .opt { flex: 1; max-width: 230px; display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 20px;
    background: linear-gradient(160deg, #0d2e52f0, #061a33f2); border: 1.5px solid #ffffff2a; box-shadow: 0 14px 40px #0009; text-align: left; }
  #mk .opt b { flex: none; width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; font: 400 19px "Bowlby One", sans-serif; color: #04213b; background: #3ee6c4; }
  #mk .opt span { font-weight: 900; font-size: 21px; line-height: 1.1; }
  #mk .cta { margin-top: 20px; font-weight: 800; font-size: 18px; line-height: 1.35; color: #e8f2fb; text-shadow: 0 2px 10px #000; }
  #mk .cta em { font-style: normal; color: #7cf2dc; }
  #mk .story { display: inline-flex; align-items: center; gap: 8px; margin-top: 10px; padding: 8px 15px 8px 9px; border-radius: 999px; background: #ffffff16; border: 1px solid #ffffff26; font-weight: 800; font-size: 15px; }
  #mk .story i { width: 24px; height: 24px; border-radius: 50%; background: conic-gradient(#ffd34e, #ff5f6d, #c13584, #ffd34e); position: relative; }
  #mk .story i::after { content: ''; position: absolute; inset: 3px; border-radius: 50%; background: #0b2440; }
  #mk .ans h1 { font-size: 60px; }
  #mk .wx .card { background: linear-gradient(160deg, #0b2a4cb0, #061a33c4); }
  #mk .wx .tile, #mk .drow { background: #ffffff08; }
  #mk .wx { height: 420px; }
  #mk .wx .pane { position: absolute; left: 0; right: 0; bottom: 30px; opacity: 0; }
  #mk .wx .cred { position: absolute; left: 0; right: 0; bottom: 0; }
  #mk .ph { display: flex; align-items: baseline; justify-content: space-between; padding: 2px 6px 10px; font: 400 22px/1 "Bowlby One", sans-serif; }
  #mk .ph span { font: 800 12px/1 "Nunito Sans Variable", sans-serif; letter-spacing: 1.4px; text-transform: uppercase; color: #9fb8d2; }
  #mk .drow { display: grid; grid-template-columns: 74px 1fr 82px 92px; align-items: center; gap: 6px; height: 60px; padding: 0 10px; border-radius: 16px; opacity: 0; }
  #mk .drow + .drow { margin-top: 5px; }
  #mk .drow { background: #ffffff0a; border: 1px solid #ffffff10; }
  #mk .drow.best { background: #3ee6c41c; border-color: #3ee6c466; }
  #mk .dd b { display: block; font-weight: 900; font-size: 19px; line-height: 1; } #mk .dd span { font-weight: 700; font-size: 13px; color: #9fb8d2; }
  #mk .dt { font-weight: 900; font-size: 25px; } #mk .dt i { font-style: normal; font-weight: 800; font-size: 17px; color: #9fb8d2; margin-left: 4px; }
  #mk .ds { font-weight: 900; font-size: 23px; color: #7cf2dc; } #mk .ds small { font-size: 13px; margin-left: 2px; color: #cfe0f1; }
  #mk .dc { display: flex; justify-content: flex-end; }
  #mk .chip { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 72px; height: 46px; border-radius: 12px; line-height: 1.05; }
  #mk .chip b { font-weight: 900; font-size: 21px; } #mk .chip span { font-weight: 700; font-size: 11px; }
  #mk .chip.b5 { background: rgba(62, 230, 196, .16); color: #3ee6c4; box-shadow: inset 0 0 0 2px #3ee6c4; }
  #mk .chip.b4 { background: #173a43; color: #c6f3ea; } #mk .chip.b3 { background: #16304a; color: #9fd0ff; }
  #mk .chip.b2 { background: #2a2a1c; color: #e9d27a; } #mk .chip.b1 { background: #122033; color: #a3b5c7; }
  #mk .pass { margin-top: 9px; text-align: center; font-weight: 800; font-size: 13.5px; color: #c8f6ee; }
  #mk .fly h1 { font-size: 56px; }
  #mk .facts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  #mk .facts.f3 { grid-template-columns: repeat(3, 1fr); gap: 10px; } #mk .facts.f3 .tile .v { font-size: 36px; } #mk .facts.f3 .tile .v small { font-size: 17px; } #mk .facts.f3 .tile .l { font-size: 12px; }
  #mk .facts .tile { padding: 10px 6px 9px; text-align: center; }
  #mk .facts .tile .v { font-size: 27px; letter-spacing: -.5px; }
  #mk .facts .tile .v small { font-size: 14px; }
  #mk .facts .tile .l { font-size: 10.5px; letter-spacing: 1.4px; }
  #mk .rates { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 8px; }
  #mk .rate { border-radius: 16px; background: #ffffff0d; border: 1px solid #ffffff14; padding: 9px 4px 8px; text-align: center; }
  #mk .sym { display: inline-flex; align-items: center; justify-content: center; gap: 1px; background: #f4f8fc; border-radius: 7px; padding: 2px 6px; line-height: 1; font-size: 17px; height: 26px; min-width: 30px; box-shadow: 0 1px 4px #0006; }
  #mk .sym.sm { font-size: 11px; height: 18px; min-width: 20px; padding: 1px 4px; border-radius: 5px; }
  #mk .legend b.lift { width: 18px; height: 4px; border-radius: 2px; background: #e03131; box-shadow: 0 0 0 1px #fff8; }
  #mk .rate .n { margin-top: 4px; font-weight: 900; font-size: 30px; line-height: 1; }
  #mk .rate .t { margin-top: 3px; font-weight: 800; font-size: 11px; letter-spacing: 1px; text-transform: uppercase; color: #c4d6ea; white-space: nowrap; }
  #mk .legend { display: flex; justify-content: center; gap: 12px; padding: 10px 16px; border-radius: 999px; margin: 0 auto; width: max-content;
    background: #061a33d8; border: 1px solid #ffffff22; font-weight: 800; font-size: 14px; }
  #mk .legend span { display: inline-flex; align-items: center; gap: 5px; }
  #mk .sym i { font-style: normal; }
  #mk .endc { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0;
    background: radial-gradient(ellipse at 50% 36%, #0e3a66d0 0%, #06223fe0 45%, #010c1bf2 85%); }
  #mk .endc .in { position: absolute; left: 100px; right: 100px; top: 140px; display: flex; flex-direction: column; align-items: center; }
  #mk .endc img.logo { width: 196px; height: 196px; border-radius: 22%; box-shadow: 0 0 0 2px #ffffff1c, 0 20px 60px #000b, 0 0 90px #2ee6c544; }
  #mk .endc h2 { margin: 26px 0 0; font: 400 52px/1 "Bowlby One", sans-serif; color: #f6fbff;
    text-shadow: 0 1px 0 #3ee6c4, 0 2px 0 #2fcdae, 0 3px 0 #23b497, 0 4px 0 #189a80, 0 5px 0 #0f7f69, 0 9px 18px #000a; }
  #mk .endc .slo { display: flex; align-items: center; gap: 8px; white-space: nowrap; margin-top: 16px; font-weight: 900; font-size: 14px; letter-spacing: 2px; text-transform: uppercase; color: #c8f6ee; }
  #mk .endc .slo::before, #mk .endc .slo::after { content: ''; width: 16px; height: 2px; border-radius: 2px; background: linear-gradient(90deg, #3ee6c400, #3ee6c4); }
  #mk .endc .slo::after { transform: scaleX(-1); }
  #mk .endc .dlt { position: absolute; left: 100px; right: 100px; top: 513px; text-align: center; font: 400 31px/1 "Bowlby One", sans-serif; color: #fff; text-shadow: 0 3px 0 #0b3c5d, 0 6px 20px #000a; }
  #mk .endc .dlb { position: absolute; left: 100px; right: 100px; top: 566px; display: flex; flex-direction: column; align-items: center; }
  #mk .endc .badges { display: flex; gap: 14px; align-items: center; }
  #mk .endc .badges svg.apple { height: 50px; width: auto; display: block; }
  #mk .endc .gp { position: relative; overflow: hidden; height: 50px; width: ${(50 * 564) / 168}px; border-radius: 8px; }
  #mk .endc .gp img { position: absolute; height: ${(50 * 250) / 168}px; left: ${(-50 * 41) / 168}px; top: ${(-50 * 41) / 168}px; }
  #mk .endc .bio { display: inline-flex; align-items: center; gap: 7px; margin-top: 22px; font-weight: 800; font-size: 15px; color: #c8f6ee; }
  #mk .endc .bio svg { width: 14px; height: 14px; }
  #mk .cov { display: none; position: absolute; inset: 0; }
  #mk.cover > :not(.cov) { visibility: hidden !important; }
  #mk.cover .cov { display: block; }
  #mk .cshade { position: absolute; inset: 0; background: linear-gradient(#020e1f00 0%, #020e1fc8 12%, #020e1f40 34%, #020e1f00 50%, #020e1f30 62%, #020e1fd0 88%, #020e1f00 100%); }
  #mk .ctop { position: absolute; left: 28px; right: 28px; top: 150px; text-align: center; }
  #mk .ctop h1 { font-size: 60px; }
  #mk .cov.g .ctop h1 { font-size: 37px; white-space: nowrap; }
  #mk .cbot { position: absolute; left: 28px; right: 28px; bottom: 150px; }
  #mk .hl { text-align: center; padding: 4px 0 2px; }
  #mk .hl .l { font-weight: 900; font-size: 15px; letter-spacing: 2.4px; text-transform: uppercase; color: #9fb8d2; }
  #mk .hl .v { margin-top: 4px; font-weight: 900; font-size: 88px; line-height: 1; letter-spacing: -2px; color: #7cf2dc; }
  #mk .hl .v small { font-size: 36px; letter-spacing: 0; margin-left: 2px; color: #cfe0f1; }
  #mk .hl .s { margin-top: 6px; font-weight: 800; font-size: 17px; color: #e8f2fb; }
  #mk .hl .ab { display: flex; justify-content: center; align-items: center; gap: 18px; }
  #mk .hl .ab b { width: 74px; height: 74px; border-radius: 50%; display: grid; place-items: center; font: 400 38px "Bowlby One", sans-serif; color: #04213b; background: #3ee6c4; letter-spacing: 0; }
  #mk .hl .ab i { font-style: normal; font-size: 26px; font-weight: 800; color: #cfe0f1; letter-spacing: 0; }
  #mk .endc .fine { position: absolute; top: 694px; left: 100px; right: 100px; text-align: center; font-size: 10px; font-weight: 600; color: #ffffff80; }
`;

/** The end card, the same after every video (owner, 2026-12-20): the logo, its name and slogan, then "Download free
 *  on" with the stores' official badges (a moment later), fading in over the blurred picture; `link`: a small "Link in
 *  bio" under them (the guess posts). */
// `credit`: the map's licence line in the small print (a mountain outside the US adds its terrain's credit)
export function endCard(small, { link = false, credit = '', assets = loadAssets() } = {}) {
  const mapLine = small ? '' : `${credit ? escH(credit) : 'Map data © OpenStreetMap contributors'}. `;
  return `<div class="endc" id="mk-end"><div class="in" id="mk-endin">
  <img class="logo" id="mk-logo" src="${assets.icon}"><h2 id="mk-name">SkiWithMe</h2><div class="slo" id="mk-slo">Your mountain. Your crew.</div></div>
  <div class="dlt" id="mk-dlt">Download free on</div>
  <div class="dlb" id="mk-dlb"><div class="badges">${assets.apple}<div class="gp"><img src="${assets.google}"></div></div>
  ${link ? '<div class="bio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>Link in bio</div>' : ''}</div>
  <div class="fine">${mapLine}Apple and the Apple logo are trademarks of Apple Inc. Google Play is a trademark of Google LLC. SkiWithMe is not affiliated with the resorts shown.</div></div>`;
}

/** The end card's parts coming in, e frames after it starts: the card, the logo and words, then the badges 0.25 s on. */
export const endAnim = (doc, e) => {
  const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
  const set = (id, k, dy) => { const el = doc.getElementById(id); if (el) { el.style.opacity = String(ease(k)); el.style.transform = `translateY(${(1 - ease(k)) * dy}px)`; } };
  set('mk-endin', (e - 4) / 12, 22); set('mk-dlt', (e - 8) / 12, 18); set('mk-dlb', (e - 16) / 12, 18);
};

/** The weather panels, in the page: panel 1 in at 0.5 s, the swipe at 6.5 to 7 s, panel 2 to 11 s, panel 2's rows dropping in 0.1 s apart. */
export const wxAnim = (doc, f, out) => {
  const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
  const p1 = doc.getElementById('wx1'), p2 = doc.getElementById('wx2');
  if (!p1) return;
  const a = ease((f - 15) / 12), sw = ease((f - 195) / 15);
  p1.style.opacity = String(a * (1 - sw) * (1 - out)); p1.style.transform = `translate(${-sw * 560}px, ${(1 - a) * 16}px)`;
  p2.style.opacity = String(sw * (1 - out)); p2.style.transform = `translateX(${(1 - sw) * 560}px)`;
  for (let k = 0; k < 5; k++) {
    const r = doc.getElementById('wxr' + k); if (!r) continue;
    const e = ease((f - 206 - k * 3) / 7);
    r.style.opacity = String(e); r.style.transform = `translateY(${(1 - e) * -14}px)`;
  }
};

/** The overlay of each kind of video: its HTML, and which parts come in when (frame, from the video's start). */
export function overlay(job, assets = loadAssets()) { return overlayBody(job, assets) + coverHtml(job); }

/** The headline number of a weather cover, by rule: snow on the way (1 in or more), else new snow in the last 3 days
 *  (1 in or more), else the day's ski score, else the summit's high. */
export function weatherHeadline(w, days = []) {
  const n = (x) => Number.parseFloat(x);
  if (n(w.next.in) >= 1) return { v: `${w.next.in}<small>in</small>`, l: 'Snow on the way', s: `Next 3 days · ${w.next.cm} cm` };
  if (n(w.past.in) >= 1) return { v: `${w.past.in}<small>in</small>`, l: 'New snow', s: `Last 3 days · ${w.past.cm} cm` };
  const d = days.find((x) => x.date === w.date);
  if (d?.score) return { v: String(d.score.n), l: 'Ski score', s: d.score.word };
  return { v: `${w.summit.hiF}<small>°F</small>`, l: 'Summit high', s: `${w.summit.hiC}°C` };
}

/** The cover's own words (shown only on the cover picture, #mk.cover): all inside the middle 1080 x 1440. */
function coverHtml(job) {
  if (job.kind === 'reveal') return '';
  let kick, title, sub = '', card;
  if (job.kind === 'flyover') {
    const s = job.stats;
    kick = 'Every run. Every lift. In 3D.'; title = escH(s.name); sub = escH(s.region);
    card = `<div class="facts f3"><div class="tile"><div class="l">Runs</div><div class="v">${s.total}</div></div>
      <div class="tile"><div class="l">Lifts</div><div class="v">${s.lifts}</div></div>
      <div class="tile"><div class="l">Vertical</div><div class="v">${s.vert}<small>ft</small></div></div></div>`;
  } else if (job.kind === 'weather') {
    const w = job.card, h = weatherHeadline(w, job.days);
    kick = w.today ? 'Today at' : 'Tomorrow at'; title = escH(w.name); sub = escH(w.dayName);
    card = `<div class="hl"><div class="l">${h.l}</div><div class="v">${h.v}</div><div class="s">${escH(h.s)}</div></div>`;
  } else {
    // no name, no place: the cover is seen before the answer
    kick = 'Can you tell from the terrain?'; title = 'Guess the mountain';
    card = '<div class="hl"><div class="v ab"><b>A</b><i>or</i><b>B</b></div><div class="s">Answer on our story</div></div>';
  }
  return `<div class="cov${job.kind === 'guess' ? ' g' : ''}"><div class="cshade"></div><div class="ctop"><div class="kick">${kick}</div><h1${job.kind === 'guess' ? '' : h1s(title, 60, 484)}>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>
    <div class="cbot"><div class="card">${card}</div></div></div>`;
}

function overlayBody(job, assets) {
  // no sources on screen (owner, 2026-12-19): they go in the caption; outside the US the end card's small print carries
  // the terrain's licence credit
  // a guess credits the terrain of both options, so the small print never gives the answer away
  const credit = screenCredit(job.kind === 'guess' ? job.options : [job.resort]);
  if (job.kind === 'weather') {
    // two panels that swipe: today's five numbers (0.5 to 6.5 s), then the next five days with the app's day scores
    // (7 to 11 s); window.__wxAnim moves them (see wxAnim)
    const w = job.card;
    const temp = (label, ft, t) => `<div class="tile"><div class="l">${label} · ${ft.toLocaleString('en-US')} ft</div>
      <div class="v">${escH(t.hiF)}<small>°F</small><em>${escH(t.hiC)}°C</em></div><div class="s">Low ${escH(t.loF)}°F (${escH(t.loC)}°C)</div></div>`;
    const row = (d, k) => `<div class="drow${d.best ? ' best' : ''}" id="wxr${k}"><div class="dd"><b>${d.wd}</b><span>${d.dn}</span></div>
      <div class="dt">${d.hi != null ? `${d.hi}°<i>/ ${d.lo}°</i>` : ''}</div>
      <div class="ds">${d.snow != null ? `<b>${d.snow}</b><small>in</small>` : ''}</div>
      <div class="dc">${d.score ? `<span class="chip b${d.score.band}"><b>${d.score.n}</b><span>${d.score.word}</span></span>` : ''}</div></div>`;
    return `<div class="shade-t" data-in="0"></div>
      <div class="head">${w.today ? '' : '<div class="kick" data-in="0">Tomorrow at</div>'}<h1 data-in="0"${h1s(w.name, 48)}>${escH(w.name)}</h1><div class="sub" data-in="3">${escH(w.short)}</div></div>
      <div class="bot wx">
        <div class="card pane" id="wx1"><div class="ph">${w.today ? 'Today' : 'Tomorrow'}<span>${escH(w.sky)}</span></div>
          <div class="row r2">${temp('Summit', w.topFt, w.summit)}${temp('Base', w.baseFt, w.base)}</div>
          <div class="row r3">
            <div class="tile"><div class="l">Summit wind</div><div class="v">${escH(w.wind.mph)}<small>mph</small></div><div class="s">Gusts ${escH(w.wind.gust)} · ${escH(w.wind.kmh)} km/h</div></div>
            <div class="tile snow"><div class="l">Last 3 days</div><div class="v">${escH(w.past.in)}<small>in</small></div><div class="s">New snow · ${escH(w.past.cm)} cm</div></div>
            <div class="tile snow"><div class="l">Next 3 days</div><div class="v">${escH(w.next.in)}<small>in</small></div><div class="s">Snow · ${escH(w.next.cm)} cm</div></div>
          </div></div>
        <div class="card pane" id="wx2"><div class="ph">Next 5 days<span>Summit °F · snow · ski score</span></div>
          ${(job.days || []).map(row).join('')}
          <div class="pass">Full 7-day forecast with a SkiWithMe Pass</div></div></div>${endCard(false, { credit, assets })}`;
  }
  if (job.kind === 'guess') {
    const [p, q] = job.options;
    return `<div class="shade-t" data-in="0"></div><div class="shade-b" data-in="16"></div>
      <div class="head"><div class="kick" data-in="8">Can you tell from the terrain?</div><h1 data-in="14">Guess the mountain</h1></div>
      <div class="bot" style="text-align:center"><div class="ask" data-in="36">Is it…</div>
        <div class="opts"><div class="opt" data-in="46"><b>A</b><span>${escH(p.name)}</span></div><div class="opt" data-in="56"><b>B</b><span>${escH(q.name)}</span></div></div>
        <div class="cta" data-in="120">Comment your guess 👇</div>
        <div class="story" data-in="132"><i></i>Answer on our story</div></div>${endCard(false, { link: true, credit, assets })}`;
  }
  if (job.kind === 'flyover') {
    // the style of the best-performing post: a short close flight, the name on top, three numbers below
    const s = job.stats;
    return `<div class="shade-t" data-in="0"></div><div class="shade-b" data-in="3"></div>
      <div class="head fly"><div class="kick" data-in="3">Every run. Every lift. In 3D.</div><h1 data-in="0"${h1s(s.name, 56)}>${escH(s.name)}</h1>
        <div class="sub" data-in="3">${escH(s.region)}</div></div>
      <div class="bot"><div class="card" data-in="3"><div class="facts f3">
          <div class="tile"><div class="l">Runs</div><div class="v">${s.total}</div></div>
          <div class="tile"><div class="l">Lifts</div><div class="v">${s.lifts}</div></div>
          <div class="tile"><div class="l">Vertical</div><div class="v">${s.vert}<small>ft</small></div></div></div></div></div>${endCard(false, { credit, assets })}`;
  }
  const a = job.answer;
  return `<div class="shade-t" data-in="-12"></div><div class="shade-b" data-in="-12"></div>
    <div class="head ans"><div class="kick" data-in="4">The answer</div><h1 data-in="12"${h1s(a.name, 60)}>${escH(a.name)}</h1><div class="sub" data-in="20">${escH(a.region.replace(/, USA$/, ''))}</div></div>
    <div class="bot" style="text-align:center"><div class="cta" data-in="30">Did you get it right?<br><em>Tell us in the comments.</em></div></div>${endCard(false, { link: true, credit, assets })}`;
}

const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

/** One video: open the mountain, hide the app's own screen, put the overlay on, and take every frame. `cover`: where to
 *  save the post's cover picture (see coverAt), or null. */
async function recordJob(browser, job, dir, stills, cover = null, safe = false) {
  const r = job.resort;
  const [flyS, endS] = LENGTHS[job.kind], fly = Math.round(flyS * FPS), total = Math.round((flyS + endS) * FPS);
  // the time on the page's clock: late morning at the mountain (windows light up in the evening)
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: r.tz }).format(new Date());
  const offset = new Date(`${date}T12:00:00Z`).toLocaleString('en-US', { timeZone: r.tz, timeZoneName: 'longOffset' }).match(/GMT([+-]\d\d:\d\d)?/)[1] || '+00:00';
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true, timezoneId: r.tz, locale: 'en-US' });
  try {
    await context.addInitScript((v) => {
      const put = (k, x) => localStorage.setItem('weski:' + k, JSON.stringify(x));
      put('installSeen', true); put('ageGate', 'ok'); put('consent', { v, at: Date.now() }); put('trackNoteOff', true); put('contribAsked', false);
      window.Capacitor = { isNativePlatform: () => true };
    }, loadTermsV());
    const page = await context.newPage();
    page.on('pageerror', (e) => console.log('page error:', e.message));
    await page.clock.install({ time: new Date(`${date}T11:00:00${offset}`) });
    // the app asks the server for more than the map; only the weather is answered (with what the card shows), the rest
    // refused: none of it shows on a hidden screen
    await page.route('**/api/**', (rt) => {
      const u = new URL(rt.request().url());
      if (job.wx && u.pathname === '/api/weather') return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(job.wx) });
      return rt.abort();
    });
    await page.goto(`${ORIGIN}/?skip=${encodeURIComponent(r.id)}`);
    await page.waitForFunction((wantId) => {
      const modal = document.querySelector('#modal:not(.hidden)');
      if (modal && /could not|failed|error/i.test(modal.textContent || '')) throw new Error(`app boot failed: ${modal.textContent.trim().slice(0, 120)}`);
      return window.__map?.resort?.id === wantId && document.querySelector('[data-act="weather"]') && !document.body.classList.contains('flying');
    }, r.id, { timeout: 240000 });
    await page.waitForTimeout(4000);
    await page.addStyleTag({ content: CSS });
    await page.evaluate(([html]) => { const d = document.createElement('div'); d.id = 'mk'; d.innerHTML = html; document.body.append(d); }, [overlay(job) + (safe ? SAFE_OUTLINE : '')]);
    const watch = safeWatch(job.name);
    await page.evaluate(() => document.fonts.load('400 40px "Bowlby One"').then(() => document.fonts.ready));
    await page.evaluate(fitTitles);
    // the camera's path, worked out in the page from the mountain's runs and lifts (see camSetup)
    console.log(job.name, 'camera', JSON.stringify(await page.evaluate(camSetup, { kind: job.kind, seed: job.seed, flyPitch: FLY_PITCH, flyNear: FLY_NEAR, flySweep: FLY_SWEEP })));
    await page.evaluate(`window.__endAnim = ${endAnim.toString()}; window.__wxAnim = ${wxAnim.toString()}`);
    const now = await page.evaluate(() => Date.now());
    await page.clock.pauseAt(now + 1000);
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const pick = stills ? (job.kind === 'flyover' ? [0, 15, Math.round(fly / 2), fly - 12, fly - 1, total - 1] : job.kind === 'weather' ? [0, 15, 120, 200, 210, 300, fly - 41, fly - 15, fly - 1, total - 1] : [0, 40, Math.round(fly / 2), fly - 1, total - 1]) : null;
    const coverF = cover ? coverAt(job.kind, fly, total) : -1;
    const started = Date.now();
    for (let f = 0; f < total; f++) {
      // every video: the words fade out, then the end card fades in softly over the last second (owner, 2026-12-20)
      // the camera keeps drifting to the last frame, behind the end card too (owner, 2026-12-24); the soft stop comes at
      // the video's end, as on the weather report
      const out = ease((f - (fly - FADE)) / 20), end = ease(ease((f - (fly - 30)) / 30));
      await page.evaluate(([k, f, out, end, endF]) => {
        window.__mkCam(k);
        for (const el of document.querySelectorAll('#mk [data-in]')) {
          const a = Math.max(0, Math.min(1, (f - Number(el.dataset.in)) / 12)), e = a * a * (3 - 2 * a);
          const o = el.dataset.out ? Math.max(0, Math.min(1, (f - Number(el.dataset.out)) / 18)) : 0;
          // the dark shading at the top and bottom stays until the end card covers it, handing over to the card so
          // the picture only darkens to the card's own see-through look and stays there (owner, 2026-12-24: it went
          // bright, then a solid blue, then back to see-through); s = the shading whose cover, under the card's, keeps
          // what shows through the same (both about 85% dark)
          const sh = el.classList.contains('shade-t') || el.classList.contains('shade-b');
          const hand = Math.max(0, Math.min(1, (1 - 0.15 / (1 - 0.85 * end)) / 0.85));
          el.style.opacity = String(sh ? e * hand : e * (1 - out) * (1 - o * o * (3 - 2 * o))); el.style.transform = sh ? '' : `translateY(${(1 - e) * 16}px)`;
        }
        const E = document.getElementById('mk-end'); E.style.opacity = String(end);
        window.__endAnim(document, endF + 4); window.__wxAnim(document, f, out);
        // no blur on the map: it blurred to a solid blue while the card came in, then snapped back sharp under it
      }, [f / (total - 1), f, out, end, f - (fly - 8)]);
      await page.clock.runFor(1000 / FPS);
      if (f === coverF) await shootCover(page, cover);
      if (f % 15 === 0 || pick?.includes(f)) await watch(page, f);
      if (pick && !pick.includes(f)) continue;
      await page.screenshot({ path: path.join(dir, `${String(f).padStart(4, '0')}.${stills ? 'png' : 'jpg'}`), type: stills ? 'png' : 'jpeg', ...(stills ? {} : { quality: 95 }) });
    }
    console.log(`${job.name}: ${total} frames in ${Math.round((Date.now() - started) / 1000)} s`);
    return total;
  } finally {
    await context.close();
  }
}

/**
 * The cover's frame, by a fixed rule (owner, 2026-12-20): the middle of the flight, where the camera's arc is level
 * and the mountain sits in the middle of the picture (camSetup aims the middle of the arc at the runs' centre).
 * A story has no cover. A flyover's arc now runs to the video's last frame, so its middle is half the whole video.
 */
export const coverAt = (kind, fly, total = fly) => (kind === 'reveal' ? -1 : Math.round((kind === 'flyover' ? total : fly) / 2));

/** The cover: the video's words swapped for the cover's own (#mk .cov), kept inside the middle 1080 x 1440 so the
 *  profile grid's 3:4 crop shows them whole. */
export async function shootCover(page, file) {
  await page.evaluate(() => document.getElementById('mk').classList.add('cover'));
  await page.screenshot({ path: file, type: 'jpeg', quality: 92 });
  await page.evaluate(() => document.getElementById('mk').classList.remove('cover'));
  console.log('cover', file);
}

/**
 * In the page: the mountain's runs and lifts give the camera its target (their middle), its distance (all of them
 * in the picture between the title and the card) and its direction (the app's own opening view, which faces the
 * runs); window.__mkCam(k) then puts the camera at k (0 to 1) along a slow arc past the mountain face.
 */
export function camSetup({ kind, seed, flyPitch = 24, flyNear = 1.02, flySweep = 0.42 }) {
  const m = window.__map, c = m.controls, cam = m.cam3;
  // full quality for the recording: the best step, full sharpness while moving, no haze over the mountain
  m.autoQuality = false; m.setQuality(0);
  m.movingSharpness = () => false;
  m.drawOverlay = () => {};                       // the app's 2D labels are hidden in the videos: not drawn at all
  m.renderer.setPixelRatio(m.sharpPr);
  c.maxDistance = 60000; c.enableDamping = false;
  const pts = [];
  for (const t of m.resort.trails) if (!t.hide) for (let i = 0; i < t.pts.length; i += 2) pts.push([t.pts[i], t.pts[i + 1]]);
  for (const l of m.resort.lifts) for (let i = 0; i < l.pts.length; i += 2) pts.push([l.pts[i], l.pts[i + 1]]);
  const step = Math.max(1, Math.floor(pts.length / 2500));
  const wp = pts.filter((_, i) => i % step === 0).map(([x, y]) => m.world(x, y, 0));
  const q = (a, p) => { const s = [...a].sort((u, v) => u - v); return s[Math.floor((s.length - 1) * p)]; };
  const xs = wp.map((v) => v.x), zs = wp.map((v) => v.z);
  // the close views (flyover, weather) measure every point on the ground: points at height 0 look smaller from close
  // up than the runs really are, so the mountain overflowed the frame; the farther views keep their measure
  const near = kind === 'flyover' || kind === 'weather';
  if (near) for (const v of wp) v.y = m.groundY(v.x, v.z);
  const keep = near ? wp : wp.filter((v) => v.x >= q(xs, 0.02) && v.x <= q(xs, 0.98) && v.z >= q(zs, 0.02) && v.z <= q(zs, 0.98));
  // the target on the ground: the app pulls an orbit target that is above or below the ground towards it a little on
  // every frame it draws, which made the picture jump whenever a video frame got one drawing more than the others
  const T = cam.position.clone().set((q(xs, 0.03) + q(xs, 0.97)) / 2, 0, (q(zs, 0.03) + q(zs, 0.97)) / 2);
  T.y = m.groundY(T.x, T.z);
  const glide = (k) => 0.35 * k + 0.65 * (k * k * (3 - 2 * k));     // steady speed with a soft start and stop
  const d0 = cam.position.clone().sub(c.target); d0.y = 0; d0.normalize();
  const az0 = Math.atan2(d0.x, d0.z);
  // the arc: guess sweep 26° past the face; the reveal comes in from the other side
  // the flyover and the weather report: a short slow drift (12°) in a close three-quarter view
  const close = kind === 'flyover' || kind === 'weather';
  const swing = ((kind === 'flyover' ? 30 : close ? 12 : 26) * Math.PI) / 180, dir = seed % 2 ? 1 : -1;
  const pitchOf = (k) => (kind === 'flyover' ? 24 - 10 * k : close ? 32 - 2 * k : (kind === 'reveal' ? 26 : 25) - 4 * k) * Math.PI / 180;
  const azOf = (k) => az0 + dir * swing * (kind === 'reveal' ? 0.6 - k : k - 0.5);
  const place = (az, pitch, dist, lift) => {
    const t = T.clone(); t.y += lift;
    c.target.copy(t);
    cam.position.set(t.x + Math.sin(az) * Math.cos(pitch) * dist, t.y + Math.sin(pitch) * dist, t.z + Math.cos(az) * Math.cos(pitch) * dist);
    cam.lookAt(t); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  };
  // where the runs fall on screen at a camera: the box of their projections (0 to 1)
  // the flyover frames the main face: the outer few percent of points (long lift lines, far runs) may leave the frame
  const box = () => {
    const xs = [], ys = [];
    for (const v of keep) { const p = v.clone().project(cam); xs.push((p.x + 1) / 2); ys.push((1 - p.y) / 2); }
    if (!close) return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    return { x0: q(xs, 0.008), x1: q(xs, 0.992), y0: q(ys, 0.01), y1: q(ys, 0.99) };
  };
  // the band the mountain should fill: below the title, above the weather card or question
  const band = kind === 'reveal' ? [0.27, 0.64] : kind === 'guess' ? [0.25, 0.53] : close ? [0.2, 0.74] : [0.17, 0.39], bw = close ? 0.98 : 0.9;
  // distance and height so the whole area fits the band at every point of the arc
  let dist = 3000, lift = 0;
  for (const k of kind === 'flyover' ? [0] : close ? [0, 0.2, 0.4, 0.6, 0.8, 1] : [0, 0.5, 1]) {
    for (let i = 0; i < 40; i++) {
      place(azOf(k), pitchOf(k), dist, lift);
      const b = box();
      if (b.x1 - b.x0 > bw || b.y1 - b.y0 > band[1] - band[0]) dist *= 1.04; else break;
    }
  }
  // the mountain's middle in the band's middle: a view offset moves the picture without changing the view
  { const k0 = kind === 'flyover' ? 0 : 0.5; place(azOf(k0), pitchOf(k0), dist, lift); }
  const b = box(), shift = ((b.y0 + b.y1) / 2 - (band[0] + band[1]) / 2) * m.h, side = ((b.x0 + b.x1) / 2 - 0.5) * m.w;
  cam.setViewOffset(m.w, m.h, side, shift, m.w, m.h); cam.updateProjectionMatrix();
  cam.setViewOffset(m.w, m.h, side, shift, m.w, m.h); cam.updateProjectionMatrix();
  // the flyover and the weather report pan along the mountain's long side, from one end to the other (owner,
  // 2026-12-19): the camera starts past one end looking in across the runs, tracks over the whole area, and ends past
  // the other end looking back, so every part of a long or split mountain (Sugarbush) is seen close up
  let P = null;
  if (close) {
    const n = keep.length;
    let cx = 0, cz = 0; for (const v of keep) { cx += v.x; cz += v.z; } cx /= n; cz /= n;
    let sxx = 0, szz = 0, sxz = 0; for (const v of keep) { const dx = v.x - cx, dz = v.z - cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
    const th = 0.5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(th), uz = Math.sin(th);
    let nx = -uz, nz = ux; if (nx * d0.x + nz * d0.z < 0) { nx = -nx; nz = -nz; }         // the side the app's own view faces
    const ss = keep.map((v) => (v.x - cx) * ux + (v.z - cz) * uz), ts = keep.map((v) => (v.x - cx) * nx + (v.z - cz) * nz);
    const L = q(ss, 0.98) - q(ss, 0.02), D = q(ts, 0.98) - q(ts, 0.02);
    let a = q(ss, 0.16), e = q(ss, 0.84); if (dir < 0) [a, e] = [e, a];
    const hf = Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect);
    const w = Math.sign(ux * nz - uz * nx) || 1;                                             // which way a turn moves the camera along the mountain
    P = { cx, cz, ux, uz, nx, nz, a, e, mid: (q(ts, 0.1) + q(ts, 0.9)) / 2, azN: Math.atan2(nx, nz), turn: Math.sign(a - e) * w };
    dist = Math.max(0.5 * L, 1.1 * D) / 2 / Math.tan(hf);
    const PITCH = 40, DROP = 4;
    P.hy = q(keep.map((v) => v.y), 0.5);
    P.at = (g) => { const sv = P.a + (P.e - P.a) * (0.15 + 0.7 * g); T.set(P.cx + P.ux * sv + P.nx * P.mid, P.hy, P.cz + P.uz * sv + P.nz * P.mid); };
    P.go = (g) => {
      P.at(g);
      const az = P.azN + 0.5 * (1 - 2 * g) * P.turn, pitch = ((PITCH - DROP * g) * Math.PI) / 180, r = dist * (1 - 0.05 * g);
      cam.position.set(T.x + Math.sin(az) * Math.cos(pitch) * r, T.y + Math.sin(pitch) * r, T.z + Math.cos(az) * Math.cos(pitch) * r);
      cam.lookAt(T); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      // the app keeps its orbit target on the ground (a fifth of the way each drawing): put it on the ground along the
      // same line of sight, so the view is exactly this smooth one and the pull has nothing to do
      const dx = T.x - cam.position.x, dy = T.y - cam.position.y, dz = T.z - cam.position.z;
      let lo = 0, hi = 3;
      for (let i = 0; i < 40; i++) { const s = (lo + hi) / 2, x = cam.position.x + dx * s, z = cam.position.z + dz * s; if (cam.position.y + dy * s > m.groundY(x, z)) lo = s; else hi = s; }
      c.target.set(cam.position.x + dx * lo, cam.position.y + dy * lo, cam.position.z + dz * lo); c.target.y = m.groundY(c.target.x, c.target.z);
    };
    // the runs at the middle of the band below the title
    cam.clearViewOffset(); cam.updateProjectionMatrix(); P.go(0.5);
    const pt = T.clone().project(cam);
    cam.setViewOffset(m.w, m.h, 0, ((1 - pt.y) / 2 - (band[0] + band[1]) / 2 - 0.08) * m.h, m.w, m.h); cam.updateProjectionMatrix();
  }
  // the flyover (owner, 2026-12-21), made as the Killington flyover was (tools/store/promo/fly.mjs, shot "orbit"): it
  // faces the mountain's front, the way its lifts go up, from the distance at which the runs fill the space between the
  // title and the card, and turns flySweep each way round them at an even height
  if (kind === 'flyover') {
    const Y = T.clone().set(0, 1, 0);
    let fx = 0, fz = 0;
    for (const l of m.resort.lifts) {
      if (l.hide || l.pts.length < 4) continue;
      const a = m.world(l.pts[0], l.pts[1], 0), b = m.world(l.pts[l.pts.length - 2], l.pts[l.pts.length - 1], 0);
      const s = m.groundY(b.x, b.z) >= m.groundY(a.x, a.z) ? 1 : -1;            // bottom to top, weighted by length
      fx += s * (b.x - a.x); fz += s * (b.z - a.z);
    }
    const u = Y.clone().set(fx, 0, fz);
    if (u.lengthSq() < 1) u.set(-d0.x, 0, -d0.z);                              // no lifts: the app's own view
    u.normalize();
    const pitch0 = (flyPitch * Math.PI) / 180, region = [-0.95, -0.3, 0.95, 0.5];   // between the title and the card (NDC)
    cam.clearViewOffset(); cam.updateProjectionMatrix();
    const centre = keep.reduce((acc, v) => acc.add(v), Y.clone().set(0, 0, 0)).multiplyScalar(1 / keep.length);
    const tgt = centre.clone(), right = u.clone().cross(Y).normalize();
    let d = 4000;
    for (let it = 0; it < 60; it++) {
      cam.position.copy(tgt).addScaledVector(u, -d * Math.cos(pitch0)).addScaledVector(Y, d * Math.sin(pitch0));
      cam.lookAt(tgt); cam.updateMatrixWorld();
      const xs = [], ys = [];
      for (const v of keep) { const p = v.clone().project(cam); if (p.z < 1) { xs.push(p.x); ys.push(p.y); } }
      const bx0 = q(xs, 0.01), bx1 = q(xs, 0.99), by0 = q(ys, 0.01), by1 = q(ys, 0.99);
      const sc = xs.length < keep.length * 0.98 ? 1.5 : Math.max((bx1 - bx0) / (region[2] - region[0]), (by1 - by0) / (region[3] - region[1]));
      const hh = d * Math.tan((cam.fov * Math.PI) / 360), hw = hh * cam.aspect;
      const camUp = Y.clone().applyQuaternion(cam.quaternion), camRight = right.clone().set(1, 0, 0).applyQuaternion(cam.quaternion);
      tgt.addScaledVector(camRight, ((bx0 + bx1 - region[0] - region[2]) / 2) * hw * 0.8).addScaledVector(camUp, ((by0 + by1 - region[1] - region[3]) / 2) * hh * 0.8);
      d = Math.min(40000, Math.max(500, d * Math.pow(sc, 0.6)));
    }
    dist = d * flyNear;
    P = {
      go: (g) => {
        const view = u.clone().applyAxisAngle(Y, flySweep * (2 * g - 1) * dir);
        cam.position.copy(tgt).addScaledVector(view, -dist * Math.cos(pitch0)).addScaledVector(Y, dist * Math.sin(pitch0));
        const lo = m.groundY(cam.position.x, cam.position.z) + 150;
        if (Number.isFinite(lo) && cam.position.y < lo) cam.position.y = lo;
        cam.lookAt(tgt); cam.updateMatrixWorld();
        const away = cam.position.distanceTo(tgt);
        m.scene.fog.near = Math.max(7000, away * 1.5); m.scene.fog.far = Math.max(24000, away * 4.5);
        cam.far = Math.max(60000, away * 6); cam.updateProjectionMatrix();
        // the app pulls an orbit target that is off the ground towards it on every drawing, which bounced the picture:
        // the target goes on the ground along the same line of sight, so the view is the same and nothing moves it
        const dx = tgt.x - cam.position.x, dy = tgt.y - cam.position.y, dz = tgt.z - cam.position.z;
        let lo2 = 0, hi2 = 3;
        for (let i = 0; i < 40; i++) { const s = (lo2 + hi2) / 2; if (cam.position.y + dy * s > m.groundY(cam.position.x + dx * s, cam.position.z + dz * s)) lo2 = s; else hi2 = s; }
        c.target.set(cam.position.x + dx * lo2, cam.position.y + dy * lo2, cam.position.z + dz * lo2); c.target.y = m.groundY(c.target.x, c.target.z);
      },
    };
  }
  cam.far = Math.max(cam.far, dist * 3.5);
  const fog = m.scene.fog; if (kind !== 'flyover') { fog.near = dist * 1.05; fog.far = dist * 3.2; }
  window.__mkCam = (k) => {
    const g = glide(k);
    if (P) P.go(g);
    else place(azOf(g), pitchOf(g), dist * (1.04 - 0.1 * g), lift);
    c.update(); m.camGo = null; m.needsRender = true;
    // counted as a touch: the app then draws every animation frame; untouched it draws only every 48 ms, which on the
    // video's 33 ms frames leaves some frames showing the camera's previous place (a stutter every eighth frame)
    m.lastInput = performance.now();
  };
  window.__mkCam(0);
  return { dist, shift, T: T.toArray().map(Math.round), b, n: keep.length, az0 };
}

/** Parse ffmpeg loudnorm JSON from stderr into a clamped dB gain (0 on silent/-inf tracks). */
export function parseLoudnormGain(stderr) {
  const hit = /\{[^{}]*"input_i"[^{}]*\}/.exec(stderr || '');
  if (!hit) throw new Error(`ffmpeg loudnorm output missing JSON: ${(stderr || '').slice(-300)}`);
  const m = JSON.parse(hit[0]);
  const i = Number(m.input_i), tp = Number(m.input_tp);
  if (!Number.isFinite(i) || !Number.isFinite(tp)) return 0;
  return Math.max(-24, Math.min(24, Math.min(-16 - i, -1.5 - tp)));
}

const gainCache = new Map();

/** Frames to a finished video: H.264 high profile, a high bit rate (the apps compress again), the music faded out. */
export function encode(dir, frames, out, music, { fadeAt, db = 0 } = {}) {
  const len = (frames / FPS).toFixed(3);
  if (music && !existsSync(music)) throw new Error(`music file not found: ${music}`);
  const audio = music ? ['-i', music] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'];
  let gain = 0;
  if (music) {
    const cacheKey = `${path.resolve(music)}:${len}`;
    if (gainCache.has(cacheKey)) {
      gain = gainCache.get(cacheKey);
    } else {
      const meas = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-t', len, '-i', music, '-af', 'loudnorm=I=-16:TP=-1.5:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
      if (meas.error) throw new Error(`ffmpeg loudnorm failed: ${meas.error.message}`);
      if (meas.status !== 0) throw new Error(`ffmpeg loudnorm exited ${meas.status}: ${(meas.stderr || '').slice(-300)}`);
      gain = parseLoudnormGain(meas.stderr);
      gainCache.set(cacheKey, gain);
    }
  }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%04d.jpg'), ...audio,
    '-filter_complex', `[1:a]apad,atrim=0:${len},afade=t=out:st=${(fadeAt ?? frames / FPS - 1).toFixed(3)}:d=${(frames / FPS - (fadeAt ?? frames / FPS - 1)).toFixed(3)},volume=${(gain + db).toFixed(2)}dB,aresample=48000[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '15',
    '-maxrate', '24M', '-bufsize', '48M', '-r', String(FPS), '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-movflags', '+faststart', '-t', len, out], { stdio: 'inherit' });
}

// ---------- the command

export function parseArgs(argv) {
  const o = { weather: [], guess: [], flyover: [], out: 'marketing-videos', music: existsSync('design/store/music.m4a') ? 'design/store/music.m4a' : null, stills: false, safe: false, tomorrow: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const v = () => {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) throw new Error(`missing value for ${a}`);
      return argv[++i];
    };
    if (a === '--weather') o.weather.push(...v().split(',').filter(Boolean));
    else if (a === '--flyover') o.flyover.push(...v().split(',').filter(Boolean));
    else if (a === '--guess') o.guess.push(...v().split(',').filter(Boolean));
    else if (a === '--out') o.out = v();
    else if (a === '--music') o.music = v();
    else if (a === '--no-music') o.music = null;
    else if (a === '--stills') o.stills = true;
    else if (a === '--safe') o.safe = true;
    else if (a === '--tomorrow') o.tomorrow = true;
    else throw new Error(`unknown option ${a}`);
  }
  return o;
}

export function plan(o, { byId = loadIndex().byId, list = loadIndex().index, hasMap = (id) => existsSync(`public/data/${id}/resort.json`), rand = Math.random, readMap = (id) => JSON.parse(readFileSync(`public/data/${id}/resort.json`, 'utf8')) } = {}) {
  const need = (id) => {
    const r = byId[id];
    if (!r) throw new Error(`no mountain "${id}" in public/data/index.json`);
    if (!hasMap(id)) throw new Error(`map of ${id} not downloaded: node tools/maps_r2.mjs pull ${id}`);
    return r;
  };
  const jobs = [], seen = new Set();
  const push = (job) => {
    if (seen.has(job.name)) throw new Error(`duplicate video job "${job.name}"`);
    seen.add(job.name);
    jobs.push(job);
  };
  for (const id of o.weather || []) push({ kind: 'weather', name: `weather-${id}`, resort: need(id), seed: jobs.length });
  for (const id of o.flyover || []) {
    const r = need(id);
    push({ kind: 'flyover', name: `flyover-${id}`, resort: r, stats: mountainStats(r, readMap(id)), seed: jobs.length });
  }
  for (const g of o.guess || []) {
    // <real>:<other>:a or :b puts the answer first or second (random without it)
    const parts = g.split(':');
    if (parts.length > 3 || !parts[0] || (parts.length >= 2 && !parts[1]) || (parts.length === 3 && !/^[ab]$/.test(parts[2]))) throw new Error(`invalid guess pair "${g}"`);
    const [a, b, at] = parts, real = need(a), other = b ? byId[b] : similar(real, list);
    if (!other) throw new Error(b ? `no mountain "${b}" in public/data/index.json` : `could not find a similar mountain for "${a}" — pass ${a}:<other>`);
    if (other.id === real.id) throw new Error(`guess pair must use two different mountains: "${g}"`);
    const first = at === 'a' ? true : at === 'b' ? false : rand() < 0.5;
    const options = first ? [real, other] : [other, real];
    push({ kind: 'guess', name: `guess-${a}`, resort: real, options, seed: jobs.length });
    push({ kind: 'reveal', name: `guess-${a}-story`, resort: real, answer: real, seed: jobs.length });
  }
  return jobs;
}

const tagOf = (name) => name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();

/**
 * The caption to paste with each video (owner, 2026-12-20): in the brand's voice, a question or a call to comment, the
 * hashtags, then the licence credits last. A guess caption never holds the answer: it is in the story, and the reveal's
 * own note says which. A pass feature says so ("with a SkiWithMe Pass"): an ad never suggests the free app does it.
 */
export function caption(job) {
  return `${captionText(job)}\n\n${captionCredits(job.kind === 'guess' ? job.options : [job.resort], job.kind === 'weather' ? job.card.sources : null)}`;
}
// every caption also names the app's main uses (owner, 2026-12-21): live tracking of you and your friends in 3D, ski
// stats, groups, directions and weather, with what is free and what needs the pass as in docs/PAID_TIER.md
function captionText(job) {
  if (job.kind === 'weather') {
    // the lead (owner, 2026-12-21): the day's snowfall as the 7-day view shows it ("dry" when none), the summit's high,
    // the next 3 days, then the day's ski score with its word; the last 3 days only after that
    const w = job.card, when = w.today ? 'Today' : 'Tomorrow', v = (x) => parseFloat(String(x).replace('−', '-'));
    const snowy = v(w.daySnow?.in) > 0, temp = w.summit.hiF !== '—' && `${w.summit.hiF}°F up top`;
    const facts = [snowy ? `${w.daySnow.in}" of snow expected` : w.daySnow && w.daySnow.in !== '—' && 'dry', temp,
      v(w.next.in) > 0 && `${w.next.in}" over the next 3 days`].filter(Boolean);
    if (!snowy && temp && facts[0] === 'dry') [facts[0], facts[1]] = [facts[1], facts[0]];     // dry: the temperature first
    const list = facts.length > 1 ? `${facts.slice(0, -1).join(', ')} and ${facts.at(-1)}` : facts[0] || '';
    const sc = job.days?.find((d) => d.date === w.date)?.score;
    const past = v(w.past.in) >= 1 ? ` ${w.past.in}" fell in the last 3 days.` : '';
    return `${when} at ${w.name}${list ? `: ${list}` : ''}.${sc ? ` Ski score ${sc.n}, ${sc.word}` : ''} ${snowy ? '❄️' : '🏔️'}${past} Who's heading up? Tag the friend you're skiing with 👇\n`
      + `Plan your day with the mountain weather and ${w.today ? "today's" : "tomorrow's"} ski score, then track your runs, your ski stats and your friends live on the 3D map, all in SkiWithMe. `
      + 'The map, tracking, stats and weather are free; the full week\'s forecast, directions and creating a group come with a SkiWithMe Pass. Link in bio.\n'
      + `#skiing #snowboarding #skiforecast #${tagOf(w.name)}${v(w.daySnow?.in) >= 2 ? " #powderday" : ""}`;   // #powderday only with 2" or more that day
  }
  if (job.kind === 'flyover') {
    const s = job.stats;
    return `${s.name} from the air: ${s.total} runs, ${s.lifts} lifts and ${s.vert} ft of vertical on our map, every run coloured by its rating. What's your favourite run here? 👇\n`
      + 'Explore every run in 3D, then ski it with SkiWithMe: track yourself, your friends and your ski stats live on the map, with the mountain weather and directions to any run. '
      + `The map, tracking and stats are free; directions and creating a group come with a SkiWithMe Pass. Link in bio.\n#skiing #snowboarding #${tagOf(s.name)} #skitok #${tagOf(s.region)}skiing`;
  }
  if (job.kind === 'guess') {
    return `Guess the mountain 🏔️ Is it ${job.options[0].name} or ${job.options[1].name}? Drop your answer in the comments, then check our story for the answer.\n`
      + 'Every mountain in 3D, plus live tracking of you, your crew and your ski stats, free in SkiWithMe. Link in bio.\n'
      + `#skiing #guessthemountain #skitok #snowboarding`;
  }
  return `Story only, post it at the same time as the guess: the answer is ${job.resort.name}. Add a link sticker to the app.`;
}

/** Adds videos' captions to the out folder without losing the ones already there (social.mjs and features.mjs share one
 *  folder): captions.json keeps one entry per video file (a new one replaces an old one), captions.txt is rebuilt from it,
 *  and each video also gets its own `<video>.txt`. */
export function saveCaptions(out, add) {
  const jf = path.join(out, 'captions.json');
  let list = [];
  try { list = JSON.parse(readFileSync(jf, 'utf8')); } catch { /* none yet, or unreadable: start again */ }
  if (!Array.isArray(list)) list = [];
  for (const e of add) {
    const at = list.findIndex((x) => x.file === e.file);
    if (at >= 0) list[at] = e; else list.push(e);
    writeFileSync(path.join(out, e.file.replace(/\.mp4$/, '') + '.txt'), e.caption + '\n');
  }
  writeFileSync(jf, JSON.stringify(list, null, 2) + '\n');
  writeFileSync(path.join(out, 'captions.txt'), list.map((e) => `== ${e.file}\n${e.caption}\n`).join('\n'));
  return list;
}

/** The entry of captions.json for one video: what the posting tool needs, with the weather's raw source ids. */
export function captionEntry(job, file, cover) {
  return {
    file, kind: job.kind, id: job.resort.id, caption: caption(job), cover: cover || null,
    sources: job.kind === 'weather' ? job.card.sources : { forecast: null, fill: null, measured: [] },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const o = parseArgs(process.argv.slice(2));
  const jobs = plan(o);
  if (!jobs.length) { console.log('usage: node tools/marketing/social.mjs --weather stowe,killington --flyover jay-peak --guess stowe:jay-peak [--out folder] [--music file | --no-music] [--stills] [--safe] [--tomorrow]'); process.exit(1); }
  const out = path.resolve(o.out), raw = path.join(out, '.frames');
  mkdirSync(out, { recursive: true });
  for (const j of jobs) if (j.kind === 'weather') {
    const id = encodeURIComponent(j.resort.id);
    j.wx = live(weatherUrl(j.resort));
    try { j.hist = live(`/api/history/${id}`); } catch (e) { console.warn(`history fetch failed for ${j.resort.id}:`, e?.message || e); j.hist = null; }
    try { j.status = live(`/api/resort-status/${id}`); } catch { j.status = null; }
    j.card = weatherCard(j.resort, j.wx, j.hist, o.tomorrow ? { day: 1 } : {});
    j.days = await fiveDays(j.resort, j.wx, j.hist, j.status, j.card.date);
    j.name = `weather-${j.resort.id}-${j.card.date}`;
    console.log(j.name, JSON.stringify(j.days));
  }
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const entries = [];
  const save = () => { if (entries.length) saveCaptions(out, entries); };
  try {
    for (const j of jobs) {
      const dir = path.join(raw, j.name);
      try {
        const cover = coverAt(j.kind, 1) < 0 || o.stills ? null : `${j.name}-cover.jpg`;
        const frames = await recordJob(browser, j, dir, o.stills, cover && path.join(out, cover), o.safe);
        if (o.stills) { console.log('stills:', dir); continue; }
        const file = `${j.name}.mp4`;
        encode(dir, frames, path.join(out, file), o.music, j.kind === 'flyover' ? { fadeAt: frames / FPS - 1.4, db: -4 } : {});
        entries.push(captionEntry(j, file, cover));
        save();
        console.log('saved', path.join(out, file));
      } finally {
        if (!o.stills) rmSync(dir, { recursive: true, force: true });
      }
    }
  } finally {
    await browser.close();
    save();
    if (!o.stills) rmSync(raw, { recursive: true, force: true });
  }
}
