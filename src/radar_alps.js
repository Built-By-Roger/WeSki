// The Swiss and Austrian mountains' own radar (issue #561, docs/RADAR.md "Live radar and nowcast in the Alps"): the
// Alps' /api/radar answer may carry `alps` (worker/radar_alps.js): MeteoSwiss's live radar composite and GeoSphere
// Austria's INCA nowcast for the next 3 hours, each picture covering its source's whole area. This file decides which of
// them a mountain uses, cuts its square out of a picture, and reads a picture's pixels. Without `alps` (an older server,
// the scheduled job down, or the live copy not switched on yet) nothing here changes the card.
import SITES from './radarsites.json';

const D2R = Math.PI / 180;
const km = (aLat, aLon, bLat, bLon) => {
  const x = Math.sin(((bLat - aLat) * D2R) / 2) ** 2 + Math.cos(aLat * D2R) * Math.cos(bLat * D2R) * Math.sin(((bLon - aLon) * D2R) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
};
export const REACH_KM = 140;   // as the German composite's reach (SOURCES.eu.reach in src/radar.js)
const near = (sites, p) => sites.some(([, lat, lon]) => km(p.lat, p.lon, lat, lon) <= REACH_KM);
/** Only the Swiss and Austrian mountains (the Steinplatte is "Bavaria, Austria", Zermatt "Valais, Switzerland / Aosta Valley, Italy"). */
export const alpsRegion = (p) => /Switzerland|Austria/.test(p?.region || '');
/** Is a MeteoSwiss radar within reach (its composite then gives the live picture)? */
export const swissSees = (p) => near(SITES.ch, p);
/** Is a German radar within reach (the live picture before #561)? */
export const germanSees = (p) => near(SITES.eu, p);
/** Is the place inside a picture's area ([south, west, north, east]) by at least `margin` degrees? */
export const insideArea = (a, p, margin = 0.1) => Array.isArray(a) && p.lat > a[0] + margin && p.lat < a[2] - margin && p.lon > a[1] + margin && p.lon < a[3] - margin;

/**
 * The live and forecast pictures a mountain shows, given the Alps' `alps` part and what the card would show without it
 * (`past`: live pictures, already empty where no radar sees the mountain; `next`: ICON-EU's hours).
 * Live: MeteoSwiss's composite where a Swiss radar is within reach; else (or when `alps` has none) the German composite
 * where a German radar is; else none (a Swiss radar alone makes the mountain's tier, so this also runs without `alps`). Then the nowcast's quarter hours (Austria's INCA, inside its area), and the model's hours after its end.
 * Returns { past, next, nowcast: bool }. Frames from here carry `bb`, the picture's Web Mercator box, to cut it out.
 */
export function alpsPick(alps, place, cov, past, next, now = Date.now()) {
  if (!alpsRegion(place)) return { past, next, nowcast: false };
  let live = past;
  if (cov.tier === 'poor') live = [];
  else if (swissSees(place)) {
    const ms = alps?.ms;
    live = ms && insideArea(ms.area, place) ? ms.live.map((f) => ({ ...f, bb: ms.bb })) : germanSees(place) ? past : [];
  }
  const gs = alps?.gs, lastLive = live.length ? Date.parse(live[live.length - 1].time) : -Infinity;
  const nowcast = gs && insideArea(gs.area, place, 0.3) ? gs.frames.filter((f) => Date.parse(f.time) >= now - 10 * 60e3 && !(Date.parse(f.time) <= lastLive)).map((f) => ({ ...f, bb: gs.bb })) : [];
  if (!nowcast.length) return { past: live, next, nowcast: false };
  const end = Date.parse(nowcast[nowcast.length - 1].time);
  return { past: live, next: [...nowcast, ...next.filter((f) => Date.parse(f.time) > end)], nowcast: true };
}

/** Radar strength (dBZ) of one pixel of these pictures: the job writes it in the red value (green and blue 0). */
export const dbzOfAlps = (r, g, b) => (g === 0 && b === 0 && r >= 5 ? r : -99);

/**
 * The mountain's square (`bx`, Web Mercator [west, south, east, north]) cut from a picture of the whole area (`bb`), n x n
 * RGBA bytes. The colours are values: never smoothed or colour-converted.
 */
export async function cropped(url, bb, bx, n) {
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
