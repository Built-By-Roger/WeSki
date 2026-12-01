// The radar card on the Mountain weather screen: where snow and rain are falling around the mountain now, and how it
// moved over the last hour. Pictures come from /api/radar (worker/radar.js); the maths is in src/radar.js.
// sheetWeather() puts radarCard()'s HTML on the page; paintRadar() then draws into it and keeps it up to date.
import { t } from './i18n.js';
import { box, project, coverage, toGrid, cellColour, describe, trend, SIZE, HALF_KM, MIN_DBZ } from './radar.js';

const FRESH_MS = 2 * 60e3, FRAME_MS = 550, HOLD_MS = 1600;
let st = null;      // { id, cov, bx, frames: [{ time, layer (canvas), say }], i, playing, timer, at, error, loading }
let lines = null;   // state and country borders and coasts as [lon, lat, ...] lists (from the globe's data), or false
let ctx = null;     // the newest options from paintRadar

/** The card's HTML for a mountain, or '' where there is no radar worth showing (outside the lower 48 states). */
export function radarCard(place) {
  const cov = coverage(place);
  if (cov.tier === 'none') return '';
  if (cov.tier === 'poor') return `<div class="card radar-none"><h3>${t('Radar')}</h3><p class="sub">${t('No radar picture here: the nearest weather radar is too far away to see low snow clouds over this mountain, so a picture would mislead.')}</p></div>`;
  const key = (snow) => `<i class="rk" style="background:linear-gradient(90deg,${[0, 0.34, 0.67, 1].map((k) => { const c = cellColour(MIN_DBZ + k * (snow ? 28 : 45), snow); return `rgb(${c[0]},${c[1]},${c[2]})`; }).join(',')})"></i>`;
  return `<div class="card radar" id="radar-card"><h3>${t('Radar · last hour')}</h3>
    <div class="radar-map"><canvas id="radar-cv" role="img" aria-label="${t('Radar')}"></canvas><button class="radar-play" data-act="radar-play" aria-label="${t('Play the last hour')}">▶</button><span class="radar-time" id="radar-time"></span><div class="radar-dots" id="radar-dots"></div></div>
    <p class="radar-say" id="radar-say">${t('Loading the radar…')}</p>
    <div class="radar-key"><span>${t('Snow')}</span>${key(1)}<span>${t('Rain')}</span>${key(0)}<small>${t('light to heavy')}</small></div>
    <p class="radar-src"><a href="https://www.weather.gov/" target="_blank" rel="noopener">${t('Radar: US National Weather Service')}</a></p>
    ${cov.tier === 'limited' ? `<p class="sub radar-note">${t('The nearest weather radar is far from this mountain, so light snow from low clouds may not show. Heavier snow and rain do.')}</p>` : ''}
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

/** One frame's own canvas: every cell in its snow or rain colour. */
function layerOf(grid) {
  const c = document.createElement('canvas');
  c.width = c.height = grid.n;
  const g = c.getContext('2d'), img = g.createImageData(grid.n, grid.n);
  for (let i = 0; i < grid.dbz.length; i++) if (grid.dbz[i]) img.data.set(cellColour(grid.dbz[i], grid.snow[i]), i * 4);
  g.putImageData(img, 0, 0);
  return c;
}

async function loadLines(bx) {
  if (lines !== null) return;
  lines = false;
  try {
    const [meta, buf] = await Promise.all([fetch('/data/globe.json').then((r) => r.json()), fetch('/data/globe.bin').then((r) => r.arrayBuffer())]);
    const bin = new Int16Array(buf), names = ['land', 'coast', 'borders', 'states', 'hiCoast', 'hiBorders', 'water'], out = [];
    let o = 0;
    for (const name of names) for (const count of meta[name] || []) {
      if (name === 'states' || name === 'borders' || name === 'coast') {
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

async function load(place, cold) {
  const cov = coverage(place), bx = box(place.lat, place.lon);
  const mine = (st = { id: place.id, cov, bx, frames: st?.id === place.id ? st.frames : [], i: 0, playing: false, loading: true, at: Date.now() });
  if (!mine.frames.length) lines = null;
  mine.i = Math.max(0, mine.frames.length - 1);
  try {
    const { times } = await fetch('/api/radar').then((r) => (r.ok ? r.json() : Promise.reject(new Error('radar'))));
    const q = (l, time) => `/api/radar/img?l=${l}&lat=${place.lat.toFixed(2)}&lon=${place.lon.toFixed(2)}&t=${time}`;
    // snow or rain changes little in an hour: the newest type picture serves every frame
    const [type, ...refs] = await Promise.all([bitmap(q('t', times[times.length - 1])).catch(() => null), ...times.map((time) => bitmap(q('b', time)).catch(() => null))]);
    if (st !== mine) return;
    const frames = times.map((time, k) => { if (!refs[k]) return null; const grid = toGrid(refs[k], type, SIZE, cold); return { time, layer: layerOf(grid), say: describe(grid) }; }).filter(Boolean);
    if (!frames.length || frames[frames.length - 1].time !== times[times.length - 1]) throw new Error('no newest picture');
    Object.assign(mine, { frames, i: frames.length - 1, loading: false, error: false });
  } catch {
    if (st !== mine) return;
    Object.assign(mine, { loading: false, error: true });
  }
  draw();
  loadLines(bx);
}

const DIR_TEXT = { N: 'north', NE: 'northeast', E: 'east', SE: 'southeast', S: 'south', SW: 'southwest', W: 'west', NW: 'northwest' };
function sentence() {
  const now = st.frames[st.frames.length - 1].say, far = (km) => (ctx.imperial ? `${Math.round(km / 1.609)} mi` : `${km} km`);
  if (now.over) return t(now.over === 'snow' ? 'Snow is falling over the mountain now.' : 'Rain is falling over the mountain now.');
  if (now.nearKm == null) return t('Nothing on the radar within {0} of the mountain.', far(100));
  const tr = trend(now, st.frames[0].say);
  return `${t(now.kind === 'snow' ? 'Nearest snow: {0} to the {1}.' : 'Nearest rain: {0} to the {1}.', far(now.nearKm), t(DIR_TEXT[now.dir]))}${tr ? ' ' + t(tr === 'closer' ? 'It moved closer in the last hour.' : 'It moved away in the last hour.') : ''}`;
}

function draw() {
  const cv = document.getElementById('radar-cv');
  if (!cv || !st || !ctx) return;
  const say = document.getElementById('radar-say'), time = document.getElementById('radar-time'), dots = document.getElementById('radar-dots'), btn = document.querySelector('.radar-play');
  const css = Math.round(cv.clientWidth) || 320, px = Math.round(css * Math.min(2, window.devicePixelRatio || 1));
  if (cv.width !== px) cv.width = cv.height = px;
  const g = cv.getContext('2d'), k = px / css, P = (lat, lon) => project(lat, lon, st.bx).map((v) => v * px);
  g.fillStyle = '#0b1b33'; g.fillRect(0, 0, px, px);
  const f = st.frames[st.i];
  if (f) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(f.layer, 0, 0, px, px); }
  // borders over the weather, so a state line stays readable under heavy snow
  g.lineWidth = 1 * k; g.strokeStyle = 'rgba(255,255,255,.34)'; g.beginPath();
  for (const a of lines || []) for (let i = 0; i < a.length; i += 2) { const [x, y] = P(a[i + 1], a[i]); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.stroke();
  // distance rings
  const c = px / 2, perKm = px / (2 * HALF_KM), rings = ctx.imperial ? [[25, 40.2], [50, 80.5]] : [[50, 50], [100, 100]];
  g.font = `${11 * k}px system-ui, sans-serif`; g.textAlign = 'center';
  for (const [label, km] of rings) {
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.setLineDash([3 * k, 4 * k]); g.beginPath(); g.arc(c, c, km * perKm, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText(`${label} ${ctx.imperial ? 'mi' : 'km'}`, c, c - km * perKm - 3 * k);
  }
  // other mountains nearby as small dots, this one as the marker
  g.fillStyle = 'rgba(255,255,255,.55)';
  for (const p of ctx.places || []) {
    if (p.id === st.id || !p.available) continue;
    const [x, y] = P(p.lat, p.lon);
    if (x > 4 && x < px - 4 && y > 4 && y < px - 4) { g.beginPath(); g.arc(x, y, 1.6 * k, 0, 7); g.fill(); }
  }
  g.fillStyle = '#fff'; g.strokeStyle = '#0b1b33'; g.lineWidth = 2 * k;
  g.beginPath(); g.moveTo(c, c - 8 * k); g.lineTo(c + 7 * k, c + 5 * k); g.lineTo(c - 7 * k, c + 5 * k); g.closePath(); g.stroke(); g.fill();

  if (btn) { btn.textContent = st.playing ? '❚❚' : '▶'; btn.classList.toggle('hidden', st.frames.length < 2); }
  if (time) time.textContent = f ? ctx.clock(f.time) : '';
  if (dots) dots.innerHTML = st.frames.length > 1 ? st.frames.map((_, i) => `<i class="${i === st.i ? 'on' : ''}"></i>`).join('') : '';
  if (say) {
    const text = st.frames.length ? sentence() : st.loading ? t('Loading the radar…') : t('The radar picture is not available right now.');
    if (say.textContent !== text) say.textContent = text;
  }
}

function tick() {
  if (!st?.playing || !document.getElementById('radar-cv')) { if (st) st.playing = false; return; }
  st.i = (st.i + 1) % st.frames.length;
  draw();
  st.timer = setTimeout(tick, st.i === st.frames.length - 1 ? HOLD_MS : FRAME_MS);
}

/** Play or pause the loop of the last hour. */
export function toggleRadar() {
  if (!st || st.frames.length < 2) return;
  clearTimeout(st.timer);
  st.playing = !st.playing;
  if (st.playing) { st.i = st.frames.length - 1; tick(); } else { st.i = st.frames.length - 1; draw(); }
}

/**
 * Draw the card that is on the page (call after every render of the weather screen). Fetches the pictures the first
 * time, and again when they are over two minutes old or `force` is set.
 * opts: { place, places, imperial, cold (freezing at the mountain), clock(iso) -> text, force }
 */
export function paintRadar(opts) {
  ctx = opts;
  if (!document.getElementById('radar-cv')) return;
  const stale = !st || st.id !== opts.place.id || (!st.loading && (opts.force || Date.now() - st.at > FRESH_MS));
  if (stale && !st?.playing) load(opts.place, opts.cold);
  draw();
}
