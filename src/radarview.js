// The radar card on the Mountain weather screen: where snow and rain are expected around the mountain over the next
// 12 hours (the weather model's "future radar"), led in by the last 40 minutes of live radar where a radar sees the
// mountain well enough. Pictures come from /api/radar (worker/radar.js); the maths is in src/radar.js.
// sheetWeather() puts radarCard()'s HTML on the page; paintRadar() then draws into it and keeps it up to date.
import { t } from './i18n.js';
import { box, project, coverage, toGrid, cellColour, describe, trend, outlook, dbzOfForecast, SIZE, HALF_KM, MIN_DBZ, FUTURE_HOURS } from './radar.js';

const FRESH_MS = 2 * 60e3, REFRESH_MS = 10 * 60e3, FRAME_MS = 650, FAST_MS = 230, HOLD_MS = 1600;   // time per picture while playing: live radar, forecast, and the wait at the end
let st = null;      // { id, cov, bx, frames: [{ time, layer (canvas), say, now | future }], i, playing, picked, init, sig, at, error, loading }
let lines = null;   // state and country borders and coasts as [lon, lat, ...] lists (from the globe's data), or false
let ctx = null;     // the newest options from paintRadar

/** The card's HTML for a mountain, or '' where there are no pictures worth showing (outside the lower 48 states). */
export function radarCard(place) {
  const cov = coverage(place);
  if (cov.tier === 'none') return '';
  const bar = (snow) => `<i class="rk" style="background:linear-gradient(90deg,${[0, 0.34, 0.67, 1].map((k) => { const c = cellColour(MIN_DBZ + k * (snow ? 28 : 45), snow); return `rgb(${c[0]},${c[1]},${c[2]})`; }).join(',')})"></i>`;
  const key = (snow) => `<div class="rk-col"><b>${t(snow ? 'Snow' : 'Rain')}</b>${bar(snow)}<div class="rk-steps"><span>${t('Light')}</span><span>${t('Moderate')}</span><span>${t('Heavy')}</span></div></div>`;
  const note = cov.tier === 'poor' ? t('Forecast only: no weather radar sees this mountain well.') : cov.tier === 'limited' ? t(cov.ridges ? 'Ridges block the lowest radar beams here: light snow from low clouds may not show on the live radar.' : 'Light snow from low clouds may not show on the live radar here.') : '';
  return `<div class="card radar" id="radar-card"><h3>${t('Radar · next {0} hours', FUTURE_HOURS)}</h3>
    <div class="radar-map"><canvas id="radar-cv" role="img" aria-label="${t('Radar')}"></canvas><span class="radar-time" id="radar-time"></span></div>
    <div class="radar-bar"><button class="radar-play" data-act="radar-play" aria-label="${t('Play the radar')}">▶</button>
      <div class="radar-track"><div class="radar-parts" id="radar-parts"></div><input type="range" id="radar-slide" min="0" max="0" step="0.01" value="0" aria-label="${t('Time')}"><div class="radar-ticks" id="radar-ticks"></div></div></div>
    <p class="radar-made" id="radar-made"></p>
    <p class="radar-say" id="radar-say">${t('Loading the radar…')}</p>
    <p class="radar-now sub" id="radar-now"></p>
    <div class="radar-key">${key(1)}${key(0)}</div>
    <div class="radar-marks"><span><i class="rm-me"></i>${t('This mountain')}</span><span><i class="rm-dot"></i>${t('Other mountains')}</span></div>
    <p class="radar-note">${t('Model forecast: timing and places are approximate.')}${note ? ' ' + note : ''} <a href="/legal/credits#wx-radar" target="_blank">${t('Credits')}</a></p>
  </div>`;
}

const bitmap = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`radar ${r.status}`);
  const bmp = await createImageBitmap(await r.blob());
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(bmp, 0, 0, SIZE, SIZE);
  return g.getImageData(0, 0, SIZE, SIZE).data;
};

/**
 * The ground picture for a mountain: the survey's grey shaded relief turned into the card's dark blue, hills lit
 * from the north-west. Null when it cannot be had (the weather is then drawn on plain blue, as before).
 */
async function loadGround(mine, at) {
  try {
    const r = await fetch(`/api/radar/img?l=g&${at}`);
    if (!r.ok) return;
    const bmp = await createImageBitmap(await r.blob()), c = document.createElement('canvas');
    c.width = bmp.width; c.height = bmp.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bmp, 0, 0);
    const img = g.getImageData(0, 0, c.width, c.height), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      // the relief is nearly white on flat ground (about 235) and darker on shaded slopes, with a few lit ones brighter
      const v = (d[i] + d[i + 1] + d[i + 2]) / 3, s = Math.max(-1, Math.min(1, (v - 236) / 60)), k = s < 0 ? 1 + s * 1.25 : 1 + s * 2.2;
      d[i] = Math.max(0, Math.min(255, 26 * k)); d[i + 1] = Math.max(0, Math.min(255, 46 * k)); d[i + 2] = Math.max(0, Math.min(255, 72 * k));
    }
    g.putImageData(img, 0, 0);
    if (st === mine) { mine.ground = c; draw(); }
  } catch { /* plain background */ }
}

/** One frame's own canvas: every cell in its snow or rain colour. */
function layerOf(grid, soft) {
  const c = document.createElement('canvas');
  c.width = c.height = grid.n;
  const g = c.getContext('2d'), img = g.createImageData(grid.n, grid.n);
  for (let i = 0; i < grid.dbz.length; i++) if (grid.dbz[i]) img.data.set(cellColour(grid.dbz[i], grid.snow[i]), i * 4);
  g.putImageData(img, 0, 0);
  if (!soft) return c;
  // the weather model works in 3 km squares: shrink and let the drawing stretch it back, so they blend instead of showing as blocks
  const small = document.createElement('canvas');
  small.width = small.height = Math.round(grid.n / 3);
  const sg = small.getContext('2d');
  sg.imageSmoothingEnabled = true; sg.imageSmoothingQuality = 'high';
  sg.drawImage(c, 0, 0, small.width, small.height);
  return small;
}

async function loadLines(bx) {
  if (lines !== null) return;
  lines = false;
  try {
    const [meta, buf] = await Promise.all([fetch('/data/globe.json').then((r) => r.json()), fetch('/data/globe.bin').then((r) => r.arrayBuffer())]);
    const bin = new Int16Array(buf), names = ['land', 'coast', 'borders', 'states', 'hiCoast', 'hiBorders', 'water', 'shores'], out = [];
    let o = 0;
    for (const name of names) for (const count of meta[name] || []) {
      // near the mountains with maps the country borders and coasts are in the detailed lists (hiBorders, hiCoast);
      // shores are the state edges along the Great Lakes
      if (name === 'states' || name === 'borders' || name === 'coast' || name === 'hiBorders' || name === 'hiCoast' || name === 'shores') {
        const a = new Float32Array(count * 2);
        let near = false;
        for (let i = 0; i < count * 2; i += 2) {
          a[i] = bin[o + i] / meta.scale; a[i + 1] = bin[o + i + 1] / meta.scale;
          const [x, y] = project(a[i + 1], a[i], bx);
          if (x > -1 && x < 2 && y > -1 && y < 2) near = true;
        }
        if (near) out.push(a);
      }
      o += count * 2;
    }
    lines = out;
    draw();
  } catch { /* the picture works without border lines */ }
}

async function load(place, data) {
  const cov = coverage(place), bx = box(place.lat, place.lon), st0 = st, same = st0?.id === place.id;
  // a refresh of the same mountain keeps what is on screen, the slider and a playing loop until the new pictures are in
  const mine = (st = { id: place.id, cov, bx, frames: same ? st0.frames : [], ground: same ? st0.ground : null, ext: place.ext, i: same ? st0.i : 0,
    playing: same && !!st0.playing, picked: same && !!st0.picked, last: same ? st0.last : null, held: same ? st0.held : 0,
    init: same ? st0.init : null, sig: same ? st0.sig : null, loading: true, at: Date.now() });
  if (!mine.frames.length) lines = null;
  try {
    const answer = data || (await fetch('/api/radar').then((r) => (r.ok ? r.json() : Promise.reject(new Error('radar')))));
    const { times = [], future } = answer;
    const at = `lat=${place.lat.toFixed(2)}&lon=${place.lon.toFixed(2)}`;
    if (!mine.ground) loadGround(mine, at);
    // live radar only where a radar sees the mountain: the newest picture and those 20 and 40 minutes before it
    const past = cov.tier === 'poor' ? [] : times.filter((_, k) => (times.length - 1 - k) % 2 === 0).slice(-3);
    const next = future?.frames || [];
    // snow or rain changes little in 40 minutes: the newest type picture serves every live frame
    const [type, refs, fut] = await Promise.all([
      past.length ? bitmap(`/api/radar/img?l=t&${at}&t=${past[past.length - 1]}`).catch(() => null) : null,
      Promise.all(past.map((time) => bitmap(`/api/radar/img?l=b&${at}&t=${time}`).catch(() => null))),
      Promise.all(next.map((f) => bitmap(`/api/radar/img?l=f&${at}&m=${f.m}&init=${future.init}`).catch(() => null))),
    ]);
    if (st !== mine) return;
    const keep = mine.picked ? timeAt(mine) : null;   // the time the slider is at now (it may have played on meanwhile)
    // a forecast frame keeps its grid and what it was coloured as, so Summit / Base can recolour it (recolour())
    const frame = (time, grid, extra) => ({ time, layer: layerOf(grid, extra.future), say: describe(grid), ...extra, ...(extra.future ? { grid, cold: !!grid.cold } : {}) });
    const frames = [
      ...past.map((time, k) => refs[k] && frame(time, toGrid(refs[k], type, SIZE, ctx.coldIn(0)), { now: k === past.length - 1 })),
      // a forecast picture has no snow-or-rain of its own: the hour's forecast temperature at the mountain decides
      ...next.map((f, k) => { if (!fut[k]) return null; const cold = !!ctx.coldIn((Date.parse(f.time) - Date.now()) / 3600e3), grid = toGrid(fut[k], null, SIZE, cold, dbzOfForecast); grid.cold = cold; return frame(f.time, grid, { future: true }); }),
    ].filter(Boolean);
    if (!frames.length) throw new Error('no pictures');
    // stay at the time the skier chose (or the nearest picture after it); otherwise show now
    let i = keep ? frames.findIndex((f) => Date.parse(f.time) >= keep) : -1;
    if (i < 0) i = Math.max(0, frames.findIndex((f) => f.now));
    Object.assign(mine, { frames, i, loading: false, error: false, init: future?.frames?.length ? future.init : null, sig: sigOf(answer) });
  } catch {
    if (st !== mine) return;
    Object.assign(mine, { loading: false, error: true });
  }
  draw();
  loadLines(bx);
}

/** What a /api/radar answer is made of: a refresh redraws only when the live pictures or the model run changed. */
const sigOf = (a) => `${(a?.times || []).at(-1) || ''}|${a?.future?.init || ''}`;

/**
 * Keep an open card up to date: every 10 minutes, and on coming back to the page, ask which pictures there are and
 * reload them when the live radar or the model run has moved on. Never while the page or the card is out of sight.
 */
let refreshTimer = null, checking = false;
function cardShown() { return !document.hidden && !!document.getElementById('radar-cv')?.offsetParent && st && ctx && st.id === ctx.place?.id; }
async function refresh(minAge) {
  if (checking || !cardShown() || st.loading || Date.now() - (st.checked || st.at) < minAge) return;
  checking = true;
  const mine = st;
  try {
    mine.checked = Date.now();
    const answer = await fetch('/api/radar').then((r) => (r.ok ? r.json() : null));
    if (answer && st === mine && cardShown() && sigOf(answer) !== mine.sig) await load(ctx.place, answer);
  } catch { /* try again next time */ } finally { checking = false; }
}
function keepFresh() {
  if (refreshTimer) return;
  refreshTimer = setInterval(() => {
    if (!document.getElementById('radar-cv')) { clearInterval(refreshTimer); refreshTimer = null; return; }
    refresh(REFRESH_MS);
  }, 60e3);
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(FRESH_MS); });

const DIR_TEXT = { N: 'north', NE: 'northeast', E: 'east', SE: 'southeast', S: 'south', SW: 'southwest', W: 'west', NW: 'northwest' };
/** What the live radar shows now ('' where there is none). */
function nowSentence() {
  const live = st.frames.filter((f) => !f.future), now = live[live.length - 1]?.say, far = (km) => (ctx.imperial ? `${Math.round(km / 1.609)} mi` : `${km} km`);
  if (!now) return '';
  // over the mountain itself, the temperature at the level the screen shows (summit or base) says snow or rain
  if (now.over) return t(ctx.coldIn(0) ? 'Snow is falling over the mountain now.' : 'Rain is falling over the mountain now.');
  if (now.nearKm == null) return t('Nothing on the radar within {0} of the mountain.', far(100));
  const tr = trend(now, live[0].say);
  return `${t(now.kind === 'snow' ? 'Nearest snow: {0} to the {1}.' : 'Nearest rain: {0} to the {1}.', far(now.nearKm), t(DIR_TEXT[now.dir]))}${tr ? ' ' + t(tr === 'closer' ? 'It moved closer in the last hour.' : 'It moved away in the last hour.') : ''}`;
}
/** What the forecast pictures say about the mountain ('' where there are none). */
function nextSentence() {
  const fut = st.frames.filter((f) => f.future), live = st.frames.filter((f) => !f.future);
  const o = outlook(fut, live.length ? live[live.length - 1].say.over : null);
  if (!o) return '';
  // falling now: snow or rain by the temperature at the level the screen shows; starting later: as its picture is coloured
  const snow = o.kind === 'starts' ? o.what === 'snow' : !!ctx.coldIn(0);
  const hrs = Math.max(1, Math.round((Date.parse(fut[fut.length - 1].time) - Date.now()) / 3600e3));
  if (o.kind === 'none') return t('No snow or rain is expected over the mountain in the next {0} hours.', hrs);
  if (o.kind === 'stays') return t(snow ? 'Snow is expected to keep falling over the mountain for the next {0} hours.' : 'Rain is expected to keep falling over the mountain for the next {0} hours.', hrs);
  if (o.kind === 'stops') return t(snow ? 'Snow over the mountain is expected to stop around {0}.' : 'Rain over the mountain is expected to stop around {0}.', ctx.clock(o.time));
  return t(snow ? 'Snow is expected over the mountain from about {0}.' : 'Rain is expected over the mountain from about {0}.', ctx.clock(o.time));
}

function draw() {
  const cv = document.getElementById('radar-cv');
  if (!cv || !st || !ctx) return;
  const say = document.getElementById('radar-say'), nowEl = document.getElementById('radar-now'), time = document.getElementById('radar-time'), btn = document.querySelector('.radar-play');
  const css = Math.round(cv.clientWidth) || 320, px = Math.round(css * Math.min(3, window.devicePixelRatio || 1));
  if (cv.width !== px) cv.width = cv.height = px;
  const g = cv.getContext('2d'), k = px / css, P = (lat, lon) => project(lat, lon, st.bx).map((v) => v * px);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.fillStyle = '#12233d'; g.fillRect(0, 0, px, px);
  if (st.ground) g.drawImage(st.ground, 0, 0, px, px);
  // the slider can rest between two pictures: they are blended there (a picture every 15 minutes is all the model gives)
  const n = st.frames.length, ia = Math.min(Math.max(0, n - 1), Math.floor(st.i)), ib = Math.min(n - 1, ia + 1), mix = n ? st.i - ia : 0;
  const f = st.frames[Math.round(st.i)];
  if (n) {
    g.globalAlpha = 0.88 * (ib === ia ? 1 : 1 - mix); g.drawImage(st.frames[ia].layer, 0, 0, px, px);
    if (ib !== ia && mix > 0) { g.globalAlpha = 0.88 * mix; g.drawImage(st.frames[ib].layer, 0, 0, px, px); }
    g.globalAlpha = 1;
  }
  // borders over the weather, so a state line stays readable under heavy snow
  g.lineWidth = 1 * k; g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath();
  for (const a of lines || []) for (let i = 0; i < a.length; i += 2) { const [x, y] = P(a[i + 1], a[i]); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.stroke();
  // distance rings
  const c = px / 2, perKm = px / (2 * HALF_KM), rings = ctx.imperial ? [[25, 40.2], [50, 80.5]] : [[50, 50], [100, 100]];
  g.font = `600 ${11 * k}px system-ui, sans-serif`; g.textAlign = 'center';
  for (const [label, km] of rings) {
    g.strokeStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(c, c, km * perKm, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.62)'; g.fillText(`${label} ${ctx.imperial ? 'mi' : 'km'}`, c, c - km * perKm - 3 * k);
  }
  // other mountains nearby as small dots
  g.fillStyle = 'rgba(255,255,255,.5)';
  for (const p of ctx.places || []) {
    if (p.id === st.id || !p.available) continue;
    const [x, y] = P(p.lat, p.lon);
    if (x > 4 && x < px - 4 && y > 4 && y < px - 4) { g.beginPath(); g.arc(x, y, 1.5 * k, 0, 7); g.fill(); }
  }
  // this mountain: a dotted line around the ski area (never drawn smaller than a fingertip can find), a peak inside
  const [ew = 4000, ns = 4000] = st.ext || [], rx = Math.max(11 * k, (ew / 2000) * perKm + 4 * k), ry = Math.max(11 * k, (ns / 2000) * perKm + 4 * k);
  g.lineCap = 'round'; g.setLineDash([0.1 * k, 4.2 * k]);
  g.lineWidth = 4.4 * k; g.strokeStyle = 'rgba(8,18,34,.85)'; g.beginPath(); g.ellipse(c, c, rx, ry, 0, 0, 7); g.stroke();
  g.lineWidth = 2.4 * k; g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(c, c, rx, ry, 0, 0, 7); g.stroke();
  g.setLineDash([]); g.lineCap = 'butt';
  g.fillStyle = '#fff'; g.strokeStyle = 'rgba(8,18,34,.85)'; g.lineWidth = 1.5 * k;
  g.beginPath(); g.moveTo(c, c - 5 * k); g.lineTo(c + 4.6 * k, c + 3.4 * k); g.lineTo(c - 4.6 * k, c + 3.4 * k); g.closePath(); g.stroke(); g.fill();

  if (btn) { btn.textContent = st.playing ? '❚❚' : '▶'; btn.disabled = st.frames.length < 2; }
  if (time) { time.textContent = f ? `${f.future ? t('Forecast') : f.now ? t('Now') : t('Radar')} · ${ctx.clock(new Date(Math.round(timeAt(st) / 300e3) * 300e3).toISOString())}` : ''; time.classList.toggle('future', !!f?.future); }
  slider();
  const put = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
  put(document.getElementById('radar-made'), st.init && st.frames.some((x) => x.future) ? t('Forecast made {0} · updated hourly', ctx.clock(st.init)) : '');
  const next = st.frames.length ? nextSentence() : '', live = st.frames.length ? nowSentence() : '';
  put(say, st.frames.length ? next || live : st.loading ? t('Loading the radar…') : t('The radar picture is not available right now.'));
  put(nowEl, next ? live : '');
}

/** The time slider under the picture: one stop per picture, labels under "Now" and every third forecast hour. */
function slider() {
  const el = document.getElementById('radar-slide'), ticks = document.getElementById('radar-ticks'), n = st.frames.length;
  if (!el) return;
  el.disabled = n < 2;
  if (+el.max !== Math.max(0, n - 1)) el.max = Math.max(0, n - 1);
  if (Math.abs(+el.value - st.i) > 0.004) el.value = st.i;
  el.style.setProperty('--at', n > 1 ? `${(st.i / (n - 1)) * 100}%` : '0%');
  if (!el.oninput) el.oninput = () => { st.playing = false; st.picked = true; cancelAnimationFrame(st.raf); st.i = Math.max(0, Math.min(st.frames.length - 1, +el.value)); draw(); };
  const key = `${st.id}:${n}:${st.frames[0]?.time}`;
  if (ticks && ticks.dataset.key !== key) {
    ticks.dataset.key = key;
    const firstFut = st.frames.findIndex((x) => x.future), last = n - 1;
    // where live radar ends and the forecast begins: the "Now" picture, or the start when there is no live radar
    const join = n < 2 || firstFut < 0 ? -1 : (Math.max(0, firstFut - 1) / last) * 100, parts = document.getElementById('radar-parts');
    el.style.setProperty('--now', `${Math.max(0, join)}%`);
    el.classList.toggle('has-live', join > 0);
    // labels above: Radar from the start, Forecast from the join (or just after the word Radar: the live part is short)
    if (parts) parts.innerHTML = join < 0 ? '' : `${join > 0 ? `<span class="rp-live" style="min-width:${join}%">${t('Radar')}</span><i class="rp-join" style="left:${join}%"></i>` : ''}<span class="rp-fut">${t('Forecast')}</span>`;
    ticks.innerHTML = n < 2 ? '' : st.frames.map((x, i) => {
      const d = new Date(x.time), label = x.now ? t('Now') : x.future && !d.getUTCMinutes() && d.getUTCHours() % 3 === 0 && i - Math.max(0, firstFut - 1) > 5 && i < last - 2 ? ctx.clock(x.time).replace(':00', '') : '';
      return label ? `<span style="left:${(i / last) * 100}%"${x.now ? ' class="now"' : ''}>${label}</span>` : '';
    }).join('');
  }
}

/** The time the slider is at (ms), between two pictures when it rests between them. */
function timeAt(s) {
  const n = s.frames.length;
  if (!n) return 0;
  const a = Math.min(n - 1, Math.floor(s.i)), b = Math.min(n - 1, a + 1), ta = Date.parse(s.frames[a].time);
  return ta + (Date.parse(s.frames[b].time) - ta) * (s.i - a);
}

function tick(at) {
  const mine = st;
  // stop when the card is gone or out of sight (a closed weather screen stays in the page) or shows another mountain
  if (!mine?.playing || !document.getElementById('radar-cv')?.offsetParent || mine.id !== ctx?.place?.id) { if (mine) mine.playing = false; return; }
  const last = mine.frames.length - 1, dt = Math.min(100, at - (mine.last ?? at));
  mine.last = at;
  if (mine.i >= last) {
    // rest on the last picture, then start again from the first
    mine.held = (mine.held || 0) + dt;
    if (mine.held >= HOLD_MS) { mine.held = 0; mine.i = 0; }
  } else {
    const a = Math.floor(mine.i), fast = mine.frames[a].future && mine.frames[a + 1].future;
    mine.i = Math.min(last, mine.i + dt / (fast ? FAST_MS : FRAME_MS));
  }
  draw();
  mine.raf = requestAnimationFrame(tick);
}

/** Play or pause. Play carries on from the time the slider is at (from the start when it is at the end); pause stays there. */
export function toggleRadar() {
  if (!st || st.frames.length < 2) return;
  cancelAnimationFrame(st.raf);
  st.playing = !st.playing;
  st.picked = true;
  if (st.playing) { st.last = null; st.held = st.i >= st.frames.length - 1 ? HOLD_MS : 0; st.raf = requestAnimationFrame(tick); }
  draw();
}

/** Snow or rain in the forecast pictures follows the temperature at the level the weather screen shows: redo those that changed. */
function recolour() {
  for (const f of st?.frames || []) {
    if (!f.future || !f.grid) continue;
    const cold = !!ctx.coldIn((Date.parse(f.time) - Date.now()) / 3600e3);
    if (cold === f.cold) continue;
    f.cold = f.grid.cold = cold;
    for (let i = 0; i < f.grid.dbz.length; i++) if (f.grid.dbz[i]) f.grid.snow[i] = +cold;
    f.layer = layerOf(f.grid, true);
    f.say = describe(f.grid);
  }
}

/**
 * Draw the card that is on the page (call after every render of the weather screen). Fetches the pictures the first
 * time, and again when they are over two minutes old or `force` is set; while the card stays open it checks every
 * 10 minutes for newer pictures (keepFresh).
 * opts: { place, places, imperial, coldIn(hours from now) -> is it freezing at the mountain then, clock(iso) -> text, force }
 */
export function paintRadar(opts) {
  ctx = opts;
  if (!document.getElementById('radar-cv')) return;
  // another mountain: its own pictures, always (a loop left playing on the last mountain used to keep its pictures here)
  const other = !st || st.id !== opts.place.id;
  if (other && st) { cancelAnimationFrame(st.raf); st.playing = false; }
  const stale = other || (!st.loading && (opts.force || Date.now() - st.at > FRESH_MS));
  if (stale && !st?.playing) load(opts.place);
  if (!other) recolour();
  draw();
  keepFresh();
}
