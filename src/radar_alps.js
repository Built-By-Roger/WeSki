// The Swiss and Austrian mountains' own radar (issue #561, docs/RADAR.md "Live radar and nowcast in the Alps"): the
// Alps' /api/radar answer may carry `alps` (worker/radar_alps.js): MeteoSwiss's live radar composite and GeoSphere
// Austria's INCA nowcast for the next 3 hours, each picture covering its source's whole area. This file decides which of
// them a mountain uses (and how well a radar sees it), cuts its square out of a picture, and adds a line to the card's
// note. Without `alps` (an older server, the scheduled job down, or the live copy not switched on yet) the card shows
// what it showed before, except that a mountain only a Swiss radar reaches says "forecast only" after loading.
// The radar card (src/radarview.js) calls alpsCoverage, alpsApply, alpsBitmap and paintAlpsNote; the Alps' picture
// readers in src/radar.js (dbzOfDe, dbzOfEuModel) read these pictures' pixels first.
import SITES from './radarsites.json';
import { coverage } from './radar.js';
import { t } from './i18n.js';

const D2R = Math.PI / 180;
const km = (aLat, aLon, bLat, bLon) => {
  const x = Math.sin(((bLat - aLat) * D2R) / 2) ** 2 + Math.cos(aLat * D2R) * Math.cos(bLat * D2R) * Math.sin(((bLon - aLon) * D2R) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
};
export const REACH_KM = 140;   // as the German composite's reach (SOURCES.eu.reach in src/radar.js)
const near = (sites, p) => sites.some(([, lat, lon]) => km(p.lat, p.lon, lat, lon) <= REACH_KM);
const EU = ['eu', 'fr'];       // 'fr': France and western Switzerland, if another source later serves part of the Alps
/** Only the Swiss and Austrian mountains (the Steinplatte is "Bavaria, Austria", Zermatt "Valais, Switzerland / Aosta Valley, Italy"). */
export const alpsRegion = (p) => /Switzerland|Austria/.test(p?.region || '');
/** Is a MeteoSwiss radar within reach (its composite then gives the live picture)? */
export const swissSees = (p) => near(SITES.ch, p);
/** Is a German radar within reach (the live picture before #561)? */
export const germanSees = (p) => near(SITES.eu, p);
/** Is the place inside a picture's area ([south, west, north, east]) by at least `margin` degrees? */
export const insideArea = (a, p, margin = 0.1) => Array.isArray(a) && p.lat > a[0] + margin && p.lat < a[2] - margin && p.lon > a[1] + margin && p.lon < a[3] - margin;

/**
 * coverage() (src/radar.js), with MeteoSwiss's five radars counted at the Swiss and Austrian mountains: the same
 * smooth-earth beam height as there (half a degree, 4/3 earth radius, within 140 km), never better than 'limited' (the
 * Alps' ridges are not modelled). The lower beam wins. `swissOnly`: no German radar reaches it, so without MeteoSwiss's
 * pictures there is no live picture at all.
 */
export function alpsCoverage(place, cov = coverage(place)) {
  if (!EU.includes(cov.src) || !alpsRegion(place)) return cov;
  let best = null;
  for (const [site, lat, lon, elev] of SITES.ch) {
    const d = km(place.lat, place.lon, lat, lon) * 1000;
    if (d > REACH_KM * 1000) continue;
    const beam = elev + 30 + d * Math.sin(0.5 * D2R) + (d * d) / (2 * (4 / 3) * 6371000);
    if (!best || beam < best.beam) best = { site, km: Math.round(d / 1000), beam };
  }
  if (!best) return cov;
  const above = Math.round(best.beam - (place.base ?? 0)), swissOnly = !germanSees(place);
  if (cov.above != null && cov.above <= above) return { ...cov, swissOnly };
  if (above >= 3000 && cov.tier !== 'poor') return { ...cov, swissOnly };
  return { ...cov, tier: above < 3000 ? 'limited' : 'poor', site: best.site, km: best.km, above, tilt: 0.5, ridges: false, swissOnly };
}

/**
 * The live and forecast pictures a mountain shows, given the Alps' `alps` part and what the card would show without it
 * (`past`: the German composite's live pictures; `next`: ICON-EU's hours).
 * Live: MeteoSwiss's composite where a Swiss radar is within reach; else (or when `alps` has none) the German composite
 * where a German radar is; else none; none either where no radar sees the mountain well (tier 'poor'). Then the
 * nowcast's quarter hours (Austria's INCA, inside its area, after the newest live picture), and the model's hours after
 * its end. Returns { past, next, nowcast: bool }.
 * Frames from here carry `bb`, the picture's Web Mercator box, also at the end of their query (&bb=), to cut it out.
 */
export function alpsPick(alps, place, cov, past, next, now = Date.now()) {
  if (!alpsRegion(place)) return { past, next, nowcast: false };
  const whole = (f, bb) => ({ ...f, q: `${f.q}&bb=${bb.join(',')}`, bb });
  let live = past;
  if (cov.tier === 'poor') live = [];
  else if (swissSees(place)) {
    const ms = alps?.ms;
    live = ms && insideArea(ms.area, place) ? ms.live.map((f) => whole(f, ms.bb)) : germanSees(place) ? past : [];
  }
  const gs = alps?.gs, lastLive = live.length ? Date.parse(live[live.length - 1].time) : -Infinity;
  const nowcast = gs && insideArea(gs.area, place, 0.3) ? gs.frames.filter((f) => Date.parse(f.time) >= now - 10 * 60e3 && !(Date.parse(f.time) <= lastLive)).map((f) => whole(f, gs.bb)) : [];
  if (!nowcast.length) return { past: live, next, nowcast: false };
  const end = Date.parse(nowcast[nowcast.length - 1].time);
  return { past: live, next: [...nowcast, ...next.filter((f) => Date.parse(f.time) > end)], nowcast: true };
}

/**
 * The card's hook: puts the mountain's pictures into the answer (`live`, `future`) and keeps what the answer was made of
 * (`alpsSig`, for the card's refresh). Returns { nowcast } or null for a place this does not serve.
 */
export function alpsApply(plan, place, cov, now = Date.now()) {
  if (!plan || !EU.includes(cov?.src) || !alpsRegion(place)) return null;
  plan.alpsSig ??= `${(plan.live || []).at(-1)?.time || ''}|${plan.made || ''}|${(plan.future || []).at(-1)?.q || ''}|${plan.alps?.sig || ''}`;
  const r = alpsPick(plan.alps, place, cov, plan.live || [], plan.future || [], now);
  plan.live = r.past;
  plan.future = r.next;
  return { nowcast: r.nowcast };
}

const pure = (r, g, b) => g === 0 && b === 0 && r >= 5 && r <= 127;
/** Radar strength (dBZ) of one pixel of these pictures: the job writes it in the red value (green and blue 0), 5 to 127. */
export const dbzOfAlps = (r, g, b) => (pure(r, g, b) ? r : -99);

/** The picture's Web Mercator box ([west, south, east, north]) from a picture address (l=a ... &bb=), or null. */
export function wholeBox(url) {
  if (!/[?&]l=a(&|$)/.test(url)) return null;
  const m = /[?&]bb=(-?\d+),(-?\d+),(-?\d+),(-?\d+)(&|$)/.exec(url);
  const bb = m ? m.slice(1, 5).map(Number) : null;
  return bb && bb[0] < bb[2] && bb[1] < bb[3] ? bb : null;
}

/**
 * The mountain's square (`bx`, Web Mercator [west, south, east, north]) cut from a picture of the whole area (`bb`), n x n
 * RGBA bytes. The colours are values: never smoothed or colour-converted.
 */
export async function alpsBitmap(url, bb, bx, n) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`radar ${r.status}`);
  const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  const W = bx[2] - bx[0], H = bx[3] - bx[1];
  g.drawImage(bmp, ((bb[0] - bx[0]) / W) * n, ((bx[3] - bb[3]) / H) * n, ((bb[2] - bb[0]) / W) * n, ((bb[3] - bb[1]) / H) * n);
  return g.getImageData(0, 0, n, n).data;
}

/**
 * The card's note, once its pictures are in: "the first 3 hours are a radar nowcast" where they are, and for a mountain
 * only a Swiss radar reaches, whether a live picture is on the card ("light snow ... may not show") or not ("forecast
 * only"). Kept in its own span in the note, before the credits link.
 */
export function paintAlpsNote(st) {
  const note = document.querySelector('#radar-card .radar-note');
  if (!note || !st) return;
  let el = document.getElementById('radar-alps');
  if (!el) {
    el = document.createElement('span');
    el.id = 'radar-alps';
    note.insertBefore(el, note.querySelector('a'));
  }
  const loaded = !st.loading && st.frames?.length > 0, live = loaded && st.frames.some((f) => !f.future);
  const parts = [];
  if (loaded && st.cov?.swissOnly && st.cov.tier !== 'poor') parts.push(t(live ? 'Light snow from low clouds may not show on the live radar here.' : 'Forecast only: no weather radar sees this mountain well.'));
  if (loaded && st.alpsNowcast && st.frames.some((f) => f.future)) parts.push(t('The first 3 hours are a radar nowcast, then the model forecast.'));
  const text = parts.length ? ` ${parts.join(' ')}` : '';
  if (el.textContent !== text) el.textContent = text;
}
