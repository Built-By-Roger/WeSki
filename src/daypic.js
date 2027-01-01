// The picture of a ski day to share (issue #1015): 1080 x 1920 for phone stories, drawn on the phone on a canvas. It says
// the mountain, the date, vertical, runs, distance and ski time, over the 3D map with only what was ridden on it
// (src/daymap.js), or over a drawn mountain where the 3D view is not to be had. Never a speed, a name or a group
// code, and the track shows only skiing and lift rides close to the mountain's own runs and lifts, turned so that uphill is
// at the top, with no start or end mark: where someone came from or stays cannot be read from it.
import { t } from './i18n.js';
import { esc } from './safetext.js';
import { nearSkiing } from './activity.js';

export const W = 1080, H = 1920;
/** Where the track is kept on the picture of the map: between the date and the numbers. */
export const FRAME = { w: W, h: H, mid: 900, half: 400 };
const NEAR_M = 60, STEP_M = 15;

/**
 * The parts of a day's track that may be drawn: [{lift: bool, pts: [[x, y, z]…]}…], from the finished runs and lift rides
 * only, a point about every 15 m, broken wherever it is not within 60 m of a run or lift of the mountain.
 */
export function trackParts(points, stats, resort) {
  const out = [];
  const add = (r, lift) => {
    let part = [], last = null;
    const cut = () => { if (part.length > 1) out.push({ lift, pts: part }); part = []; };
    const end = Math.min(r.i1, points.length - 1);
    for (let i = Math.max(0, r.i0); i <= end; i++) {
      const p = points[i];
      if (p[5]) { cut(); last = null; }
      if (last && i < end && Math.hypot(p[1] - last[1], p[2] - last[2]) < STEP_M) continue;
      last = p;
      if (nearSkiing(resort, p[1], p[2], NEAR_M)) part.push([p[1], p[2], p[3]]); else cut();
    }
    cut();
  };
  for (const l of stats?.lifts || []) if (l.i1 > l.i0) add(l, true);
  for (const r of stats?.runs || []) if (r.i1 > r.i0) add(r, false);
  return out;
}

/**
 * How the mountain is seen: from the valley at a slant, uphill at the top, heights raised a little, scaled so that the
 * parts fill the box. Returns {project(x, y, z): [px, py], ground(right, up): [x, y], k (pixels a metre), r and u: the parts'
 * extent to the right and uphill, in metres}, or null without a track.
 */
export function viewOf(parts, box) {
  let ux = 0, uy = 0;
  for (const { lift, pts } of parts) {
    const a = pts[0], b = pts[pts.length - 1], s = lift ? 1 : -1;
    ux += s * (b[0] - a[0]); uy += s * (b[1] - a[1]);
  }
  const n = Math.hypot(ux, uy);
  if (n) { ux /= n; uy /= n; } else uy = 1;
  const r = [Infinity, -Infinity], u = [Infinity, -Infinity], v = [Infinity, -Infinity];
  const grow = (e, x) => { if (x < e[0]) e[0] = x; if (x > e[1]) e[1] = x; };
  const right = (x, y) => x * uy - y * ux, up = (x, y) => x * ux + y * uy, high = (x, y, z) => up(x, y) * 0.75 + (z || 0) * 0.9;
  for (const { pts } of parts) for (const [x, y, z] of pts) { grow(r, right(x, y)); grow(u, up(x, y)); grow(v, high(x, y, z)); }
  if (!Number.isFinite(r[0])) return null;
  const k = Math.min(box.w / Math.max(r[1] - r[0], 1), box.h / Math.max(v[1] - v[0], 1), 1.2);   // a short day stays small
  const mx = box.x + box.w / 2, my = box.y + box.h / 2, r0 = (r[0] + r[1]) / 2, v0 = (v[0] + v[1]) / 2;
  return { k, r, u, r0, project: (x, y, z) => [mx + (right(x, y) - r0) * k, my - (high(x, y, z) - v0) * k], ground: (a, b) => [a * uy + b * ux, b * uy - a * ux] };
}

/** The parts as they lie on the picture. */
export function layTrack(parts, box, view = viewOf(parts, box)) {
  return parts.map((p) => ({ lift: p.lift, pts: p.pts.map(([x, y, z]) => view.project(x, y, z)) }));
}

/** Words split over at most `max` lines that fit; the last line is cut with … when it does not. Text without spaces
 *  (Japanese, Chinese) breaks anywhere. */
export function wrap(text, width, measure, max = 2) {
  const cjk = /[\u3040-\u30ff\u3400-\u9fff]/.test(text), words = cjk ? [...text] : text.split(/\s+/), gap = cjk ? '' : ' ', lines = [''];
  for (const w of words) {
    const at = lines.length - 1, longer = lines[at] ? lines[at] + gap + w : w;
    if (!lines[at] || measure(longer) <= width || lines.length === max) lines[at] = longer; else lines.push(w);
  }
  return lines.map((l) => {
    if (measure(l) <= width) return l;
    let s = l;
    while (s.length > 1 && measure(`${s}…`) > width) s = s.slice(0, -1);
    return `${s.trimEnd()}…`;
  });
}

/** The credit of the ground's source for the picture: whole, over at most two lines. The shares of each model at the end
 *  ("(30 m 100%)") are left out: no licence asks for them. */
export const creditLines = (credit, measure) => wrap(credit.replace(/\s*\((?:[^()]|\([^()]*\))*\d%\)$/, ''), 960, measure);

/** The map's credits in full, however long: their licences ask for every word. Smaller where six lines are not enough. */
export function creditFit(text, width, measureAt, size = 15, least = 10) {
  for (; ; size--) {
    const lines = wrap(text, width, measureAt(size), Infinity);
    if (lines.length <= 6 || size <= least) return { size, lines };
  }
}

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif';
const poly = (c, pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };

const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;

/** The sky, and under the track the mountain itself under snow, from the ground heights the 3D map is drawn with. */
function backdrop(c, view, geo) {
  const sky = c.createLinearGradient(0, 0, 0, 1300);
  for (const [at, col] of [[0, '#06121f'], [0.45, '#14405f'], [1, '#5f9dbd']]) sky.addColorStop(at, col);
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  if (view && geo) {
    const cols = 200, rows = 260, half = W / 2 / view.k + 1, deep = Math.max(view.u[1] - view.u[0], 600 / view.k);
    const u0 = view.u[0] - deep * 0.9, u1 = view.u[1] + deep * 0.45, da = (2 * half) / cols, du = (u1 - u0) / rows;
    const row = (j) => Array.from({ length: cols + 1 }, (_, i) => { const [x, y] = view.ground(view.r0 - half + i * da, u0 + j * du), z = geo.elev(x, y);
      return [...view.project(x, y, z), z, Math.min(1, Math.max(0, Math.min(x, y, geo.W - x, geo.H - y) / 250))]; });   // last: 0 past the edge of the map
    let far = row(rows);
    for (let j = rows - 1; j >= 0; j--) {        // from the far side to the near one, so that ridges cover what is behind
      const near = row(j);
      for (let i = 0; i < cols; i++) {
        const a = near[i], b = near[i + 1], d = far[i], e = far[i + 1];
        const east = (b[2] - a[2] + e[2] - d[2]) / 2 / da, north = (d[2] - a[2] + e[2] - b[2]) / 2 / du;   // light from the upper left
        const col = mix([92, 134, 167], [251, 253, 255], Math.min(1, Math.max(0, 0.66 + (east * 1.05 - Math.max(0, north - 0.35) * 0.5) * a[3])));
        poly(c, [a, b, e, d], col); c.strokeStyle = col; c.lineWidth = 1; c.stroke();
      }
      far = near;
    }
  }
  const fade = (y0, y1, from, to) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, from); g.addColorStop(1, to); c.fillStyle = g; };
  fade(330, 640, 'rgba(10,30,47,1)', 'rgba(20,64,95,0)'); c.fillRect(0, 330, W, 310);   // high ground behind never reaches the name
  fade(0, 330, '#06121f', 'rgb(10,30,47)'); c.fillRect(0, 0, W, 331);
  fade(1180, 1420, 'rgba(8,24,39,0)', 'rgba(8,24,39,1)'); c.fillRect(0, 1180, W, H - 1180);
}

function drawTrack(c, laid) {
  c.lineJoin = c.lineCap = 'round';
  const line = (list, width, colour, dash = []) => {
    c.setLineDash(dash); c.lineWidth = width; c.strokeStyle = colour;
    for (const { pts } of list) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
    c.setLineDash([]);
  };
  const lifts = laid.filter((p) => p.lift), runs = laid.filter((p) => !p.lift);
  line(lifts, 6, 'rgba(8,34,56,.8)', [3, 14]);
  line(runs, 18, '#ffffff');
  line(runs, 10, '#f4511e');   // no colour of a run rating
}

/** The picture of the map, darker behind the words above and below it. */
function photo(c, shot) {
  c.drawImage(shot, 0, 0);
  for (const [y0, y1, a, b] of [[0, 330, 0.9, 0.72], [330, 560, 0.72, 0], [1180, 1350, 0, 0.72], [1350, H, 0.72, 0.96]]) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, `rgba(8,24,39,${a})`); g.addColorStop(1, `rgba(8,24,39,${b})`);
    c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
  }
}

/**
 * Draw the picture on a 1080 x 1920 canvas. d: {mountain, date, sim, track: from trackParts, facts: [[label, value, unit]
 * x 4], geo: the map's ground (src/geo.js), credit:
 * where that ground comes from, mapCredit: all the sources of the 3D map}, logo: a loaded image or null, shot: the 3D map
 * with the day on it (src/daymap.js) or null.
 */
export function drawDay(canvas, d, logo, shot = null) {
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d');
  const box = { x: 130, y: 640, w: 820, h: 560 }, view = viewOf(d.track, box);
  if (shot) photo(c, shot); else backdrop(c, view, d.geo);
  const font = (size, weight = 800) => { c.font = `${weight} ${size}px ${FONT}`; };
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  // stories lay their own buttons over the top and bottom 250 px or so: nothing that matters goes there
  const width = (s) => c.measureText(s).width;
  font(84);
  const big = width(d.mountain) <= 940, step = 70, first = big ? 290 : 235;   // a long name: smaller, over two lines
  if (!big) font(60);
  const lines = wrap(d.mountain, 940, width);
  c.fillStyle = '#ffffff';
  lines.forEach((l, i) => c.fillText(l, W / 2, first + i * step));
  let y = first + (lines.length - 1) * step + 64;
  font(42, 600); c.fillStyle = '#c7deee';
  c.fillText(wrap(d.date, 940, width, 1)[0], W / 2, y);
  if (d.sim) { y += 54; font(36, 700); c.fillStyle = '#ffb547'; c.fillText(d.sim, W / 2, y); }
  if (!shot) drawTrack(c, layTrack(d.track, box, view));
  d.facts.forEach(([label, value, unit], i) => {
    const x = W / 2 + (i % 2 ? 235 : -235), top = 1350 + Math.floor(i / 2) * 172;
    c.fillStyle = 'rgba(40,80,112,.62)'; c.beginPath(); c.roundRect?.(x - 220, top, 440, 152, 30); c.fill();
    c.fillStyle = '#a9c8dc';
    let size = 34;
    do font(size--, 600); while (size > 20 && c.measureText(label).width > 400);
    c.fillText(label, x, top + 50);
    c.fillStyle = '#ffffff';
    const text = unit ? `${value} ${unit}` : String(value);
    size = 66;
    do font(size -= 2); while (size > 30 && c.measureText(text).width > 400);
    c.fillText(text, x, top + 122);
  });
  c.font = '400 50px "Bowlby One", system-ui, sans-serif';
  const w = c.measureText('SkiWithMe').width, left = (W - w - (logo ? 92 : 0)) / 2;
  if (logo) c.drawImage(logo, left, 1712, 76, 76);
  c.textAlign = 'left'; c.fillStyle = '#ffffff';
  c.fillText('SkiWithMe', left + (logo ? 92 : 0), 1768);
  if (shot) {
    c.textAlign = 'center'; c.fillStyle = 'rgba(199,222,238,.75)';
    const credit = creditFit(d.mapCredit, 1000, (size) => { font(size, 500); return width; }, 21, 13);
    credit.lines.forEach((l, i) => c.fillText(l, W / 2, 1822 + i * credit.size * 1.25));
  } else if (view && d.credit) {      // the ground's source, whose licence may ask for the credit
    c.textAlign = 'center'; c.fillStyle = 'rgba(199,222,238,.6)'; font(22, 500);
    creditLines(d.credit, width).forEach((l, i) => c.fillText(l, W / 2, 1832 + i * 28));
  }
}

const toBase64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });

/**
 * Hand the picture (or the video, src/dayvideo.js) on: the Android app's own share sheet (window.SkiWithMeShare, ios-beta/native.js), else the browser's
 * where it takes files (iPhone Safari, the iPhone app's web view, Chrome on Android), else a download.
 * Returns 'shared', 'cancelled', 'saved' or 'failed'. Call it straight from a tap: share sheets need one.
 */
export async function sharePicture(blob, name, { nav = globalThis.navigator, native = globalThis.SkiWithMeShare, inApp = false } = {}) {
  if (native) { try { await native.picture(await toBase64(blob), blob.type); return 'shared'; } catch { return 'failed'; } }
  const files = [new File([blob], name, { type: blob.type })];
  if (nav?.share && nav.canShare?.({ files })) {
    try { await nav.share({ files }); return 'shared'; } catch (e) { if (e?.name === 'AbortError' || e?.name === 'InvalidStateError') return 'cancelled'; }
  }
  if (inApp) return 'failed';   // an app's web view cannot save a download
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'saved';
}

/** The "Picture of the day" panel. ctx: {data(id): what drawDay needs plus {alt, shoot(style): the 3D map with the day on it, or null}, or null; redraw(); toast(text); inApp}. */
export function createDayPicture(ctx) {
  let cur = { id: null, url: null, blob: null, alt: '', failed: false }, style = 'rating';
  const clear = (id) => { if (cur.url) URL.revokeObjectURL(cur.url); cur = { id, url: null, blob: null, alt: '', failed: false }; };
  async function make(id) {
    clear(id);
    const me = cur;
    try {
      const d = ctx.data(id);
      if (!d) throw new Error('no such day');
      const logo = new Image();
      logo.src = '/icons/icon-192.png';
      await Promise.all([logo.decode().catch(() => { me.noLogo = true; }), document.fonts?.load('50px "Bowlby One"').catch(() => {})]);
      const canvas = document.createElement('canvas');
      let shot = null;
      if (cur !== me) return;
      try { shot = d.shoot?.(style) ?? null; } catch (e) { console.warn('day picture: no 3D map', e); }
      me.choice = !!shot;
      drawDay(canvas, d, me.noLogo ? null : logo, shot);
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.92));
      if (!blob) throw new Error('no picture');
      if (cur !== me) return;
      Object.assign(me, { blob, url: URL.createObjectURL(blob), alt: d.alt });
    } catch (e) { console.warn('day picture', e); me.failed = true; }
    if (cur === me) ctx.redraw();
  }
  return {
    /** Start on a day's picture; the panel shows it when it is ready. */
    open(id) { make(id); },
    /** 'rating': the runs in the colours of their ratings; 'one': all in one colour. */
    setStyle(v) { if (v === style) return; style = v; make(cur.id); ctx.redraw(); },
    sheet() {
      const { url, alt, failed, choice } = cur;
      const styles = choice ? `<div class="seg" role="group" aria-label="${t('Run colors')}">${[['rating', t('By difficulty')], ['one', t('One color')]].map(([k, l]) => `<button data-act="daypic-style" data-v="${k}" class="${style === k ? 'on' : ''}" aria-pressed="${style === k}">${l}</button>`).join('')}</div>` : '';
      return [t('Picture of the day'), `${failed ? `<p class="sub">${t('The picture could not be made.')}</p>` : url ? `<img class="daypic" src="${esc(url)}" alt="${esc(alt)}" />` : `<p class="sub">${t('Making the picture…')}</p>`}
        ${styles}${failed ? '' : `<button class="btn" data-act="daypic-share" ${url ? '' : 'disabled'}>${t('Share picture')}</button>`}
        <p class="note">${t('Made on this phone. It shows only runs and lifts you rode on the mountain: no speed, no names, and nothing of the way there.')}</p>`];
    },
    async share() {
      if (!cur.blob) return;
      const how = await sharePicture(cur.blob, 'skiwithme-day.jpg', { inApp: ctx.inApp });
      if (how === 'saved') ctx.toast(t('Picture saved.'));
      if (how === 'failed') ctx.toast(globalThis.SkiWithMeShare ? t('Sharing did not work. Try again.') : t('Sharing did not work. Press and hold the picture to save it.'));   // holding does nothing in the Android app
    },
  };
}
