// Ski days as GPX files (#1024): reading files from other apps and watches, and writing our own. Pure: text and saved days
// in, saved days and text out; no page, no storage, no network. The screens are in src/dayfilesui.js.
// A file is untrusted. It is read with a small scanner that only looks for the few tags we need: nothing in it is run,
// loaded or put on the page as HTML, and a file with its own definitions (DOCTYPE, entities) is refused.
import { Tracker, computeStats } from './tracker.js';
import { esc } from './safetext.js';

export const MAX_BYTES = 60e6, MAX_POINTS = 400000, MAX_DAYS = 400;
/** One exported file stays under this, so that it can always be imported again. */
export const PART_BYTES = 40e6;
/** The resort of a day at a mountain we have no map of; the session's `origin` says where its metres are counted from. */
export const NO_MAP = 'elsewhere';
const NEW_DAY_MS = 6 * 3600e3;   // a pause this long starts another day
const MIN_POINTS = 5;            // as for a tracked day (endSession in src/main.js)
const MAX_TAG = 20000, MAX_READ_TAG = 1000, MAX_DEPTH = 50, MAX_NAME = 60;
const EARLIEST = Date.UTC(1990, 0, 1);

export class DayFileError extends Error {
  /** @param code 'notgpx' | 'broken' | 'unsafe' | 'big' | 'points' | 'days' | 'shorter' | 'empty' | 'notime' | 'map' | 'storage' */
  constructor(code) { super(code); this.code = code; }
}

/** Lets the screen draw between stretches of work: await it often, it only waits once 12 ms have gone by. */
export function breather() {
  let since = performance.now();
  return () => {
    if (performance.now() - since < 12) return null;
    return new Promise((r) => { setTimeout(() => { since = performance.now(); r(); }, 0); });
  };
}

const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
function plainText(raw) {
  return raw.slice(0, 2000).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&(?:#(\d{1,7})|#x([0-9a-f]{1,6})|(amp|lt|gt|quot|apos));/gi, (m, dec, hex, name) => {
      if (name) return ENTITY[name.toLowerCase()];
      const n = dec ? +dec : parseInt(hex, 16);
      return n <= 0x10ffff ? String.fromCodePoint(n) : '';
    })
    .replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, MAX_NAME);
}
function attributes(tag) {
  if (tag.length > MAX_READ_TAG) throw new DayFileError('broken');
  const out = {};
  for (const m of tag.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) out[m[1]] = m[2] ?? m[3];
  return out;
}
/** GPX times are UTC; one written without a zone is read as UTC too, not as the phone's own time. */
function timeOf(text, now) {
  const s = text.trim(), t = Date.parse(/(?:Z|[+-]\d\d:?\d\d)$/i.test(s) ? s : `${s}Z`);
  return t > EARLIEST && t < now + 864e5 ? t : NaN;
}
const inRange = (v, max) => v != null && v.trim() !== '' && Math.abs(+v) <= max;

/** Where a tag ends (its ">"), leaving out any ">" inside quotes; -1 when it does not end. */
function tagEnd(text, from) {
  let quote = '';
  for (let i = from, stop = Math.min(text.length, from + MAX_TAG); i < stop; i++) {
    const c = text[i];
    if (quote) { if (c === quote) quote = ''; } else if (c === '"' || c === "'") quote = c; else if (c === '>') return i;
  }
  return -1;
}

/**
 * Reads GPX text. Returns the tracks: [{name, day, points: [{lat, lon, ele, t, st, gap}]}]. day is set for a day we
 * exported ourselves ({id, sim, resort}); ele and t are NaN where the file has none. Throws a DayFileError.
 */
export async function parseGpx(text, { maxPoints = MAX_POINTS, now = Date.now() } = {}) {
  const rest = breather(), tracks = [], open = [];
  let track = null, point = null, gap = 0, count = 0, leaf = null, i = 0, seen = false;
  for (;;) {
    const pause = rest();
    if (pause) await pause;
    const lt = text.indexOf('<', i);
    if (lt < 0) break;
    const two = text[lt + 1];
    if (two === '?' || text.startsWith('<!--', lt) || text.startsWith('<![CDATA[', lt)) {
      const close = two === '?' ? '?>' : text[lt + 2] === '-' ? '-->' : ']]>', end = text.indexOf(close, lt + 2);
      if (end < 0) throw new DayFileError(seen ? 'broken' : 'notgpx');
      i = end + close.length;
      continue;
    }
    if (two === '!') throw new DayFileError(/^<!(DOCTYPE\s+html)/i.test(text.slice(lt, lt + 30)) ? 'notgpx' : 'unsafe');
    const gt = tagEnd(text, lt + 1);
    const tag = gt < 0 ? '' : text.slice(lt + 1, gt), full = /^\/?([\w:.-]+)/.exec(tag)?.[1];
    if (!full) throw new DayFileError(seen ? 'broken' : 'notgpx');
    const name = full.slice(full.indexOf(':') + 1);
    i = gt + 1;
    if (!seen) {
      if (name !== 'gpx') throw new DayFileError('notgpx');
      seen = true;
    }
    if (tag[0] !== '/') {
      const parent = open[open.length - 1];
      if (name === 'trk') { track = { name: '', day: null, points: [] }; tracks.push(track); gap = 0; }
      else if (name === 'trkseg') gap = track?.points.length ? 1 : 0;
      else if (name === 'trkpt' && track) {
        if (++count > maxPoints) throw new DayFileError('points');
        const a = attributes(tag);
        // exactly 0,0 is a watch without a position yet, not a place
        point = inRange(a.lat, 90) && inRange(a.lon, 180) && (+a.lat || +a.lon) ? { lat: +a.lat, lon: +a.lon, ele: NaN, t: NaN, st: 0, gap } : null;
        if (point) { track.points.push(point); gap = 0; }
      } else if (full === 'swm:day' && track && parent === 'extensions') {
        const a = attributes(tag);
        if (/^[si]\d{10,16}$/.test(a.id)) track.day = { id: a.id, sim: a.sim === '1', resort: a.resort };
      }
      if (tag.endsWith('/')) { if (name === 'trkpt') point = null; continue; }
      if (open.push(full) > MAX_DEPTH) throw new DayFileError('broken');
      leaf = i;
      continue;
    }
    if (open.pop() !== full) throw new DayFileError('broken');
    const parent = open[open.length - 1]?.replace(/^.*:/, '');
    if (leaf != null) {
      const value = text.slice(leaf, Math.min(lt, leaf + 2000));
      if (point && parent === 'trkpt') {
        if (name === 'time') point.t = timeOf(value, now);
        else if (name === 'ele' && inRange(value, 9000)) point.ele = +value;
      } else if (point && full === 'swm:s') point.st = value === '1' ? 1 : value === '2' ? 2 : 0;
      else if (track && parent === 'trk' && name === 'name') track.name = plainText(value);
    }
    leaf = null;
    if (name === 'trkpt') point = null;
    if (name === 'trk') track = null;
  }
  if (!seen) throw new DayFileError('notgpx');
  if (open.length) throw new DayFileError('broken');
  return tracks;
}

/**
 * The days in a file's tracks: [{own, name, points}]. A day we exported stays as it is; the tracks of any other app are
 * put in order of time (some write one track per run) and cut into days at long pauses.
 */
export function splitDays(tracks) {
  const out = [], other = [];
  let points = 0;
  for (const tr of tracks) {
    points += tr.points.length;
    const timed = tr.points.filter((p) => Number.isFinite(p.t));
    if (tr.day && timed.every((p, i) => !i || p.t > timed[i - 1].t)) out.push({ own: tr.day, name: tr.name, points: timed });
    else for (const p of timed) other.push([p, tr.name]);
  }
  other.sort((a, b) => a[0].t - b[0].t);
  let day = null, last = -Infinity;
  for (const [p, name] of other) {
    if (p.t - last > NEW_DAY_MS) { day = { own: null, name, points: [] }; out.push(day); }
    if (p.t > last) day.points.push(p);   // the same moment twice: the file holds the day in two tracks
    last = p.t;
  }
  const days = out.filter((d) => d.points.length >= MIN_POINTS);
  if (!days.length) throw new DayFileError(points >= MIN_POINTS && !out.length ? 'notime' : 'empty');
  if (days.length > MAX_DAYS) throw new DayFileError('days');
  return days;
}

/** Fills missing heights from the ones around them. Returns false when the day has none at all. */
function fillHeights(P) {
  const known = [];
  P.forEach((p, i) => { if (Number.isFinite(p.ele)) known.push(i); });
  if (!known.length) return false;
  let k = 0;
  P.forEach((p, i) => {
    while (k < known.length - 1 && known[k + 1] <= i) k++;
    if (Number.isFinite(p.ele)) return;
    const a = P[known[k]], b = P[known[Math.min(k + (known[k] < i ? 1 : 0), known.length - 1)]];
    p.ele = a === b ? a.ele : a.ele + (b.ele - a.ele) * (p.t - a.t) / (b.t - a.t);
  });
  return true;
}

/** Some watches note a position only every 10 to 30 s, too few for the tracker to tell a lift from a run: points in between are added on the straight line. */
function closer(P) {
  const out = [];
  P.forEach((p, i) => {
    const a = P[i - 1], dt = a ? (p.t - a.t) / 1000 : 0;
    if (dt > 10 && dt <= 30) {
      const n = Math.ceil(dt / 5);
      for (let k = 1; k < n; k++) { const f = k / n; out.push({ lat: a.lat + (p.lat - a.lat) * f, lon: a.lon + (p.lon - a.lon) * f, ele: a.ele + (p.ele - a.ele) * f, t: a.t + (p.t - a.t) * f }); }
    }
    out.push(p);
  });
  return out;
}

/** Plain metres around a point, for a mountain we have no map of. No ground: the tracker takes the file's own heights. */
export function flatGeo({ lat, lon }) {
  const my = 111320, mx = my * Math.cos(lat * Math.PI / 180);
  return {
    toLocal: (a, b) => [(b - lon) * mx, (a - lat) * my],
    toLatLon: (x, y) => [lat + y / my, lon + x / mx],
    inBounds: () => false,
  };
}

const sample = (P, n = 200) => { const step = Math.max(1, Math.floor(P.length / n)); return P.filter((_, i) => i % step === 0); };

/** The mountains (entries of data/index.json) a day may belong to, likeliest first. prefer: the one named in our own export. */
export function nearPlaces(points, places, prefer = null) {
  const S = sample(points), found = [];
  for (const r of places) {
    if (!r.available) continue;
    // the list has each mountain's summit and size, not its corners: the summit can be anywhere on the map
    const [w, h] = r.ext || [10000, 10000], mx = 111320 * Math.cos(r.lat * Math.PI / 180);
    let hits = 0, far = 0;
    for (const p of S) {
      const dx = Math.abs(p.lon - r.lon) * mx, dy = Math.abs(p.lat - r.lat) * 111320;
      if (dx < w && dy < h) { hits++; far += Math.hypot(dx, dy); }
    }
    if (hits) found.push({ id: r.id, hits: r.id === prefer ? Infinity : hits, far: far / hits });
  }
  return found.sort((a, b) => (a.hits === b.hits ? 0 : b.hits - a.hits) || a.far - b.far).slice(0, 4).map((r) => r.id);
}

/** The share of a day's points that lie on a mountain's map. */
export function shareInside(points, geo) {
  const S = sample(points);
  return S.filter((p) => geo.inBounds(...geo.toLocal(p.lat, p.lon))).length / S.length;
}

/**
 * A saved day (as src/main.js keeps them) from a day in a file. map: {id, geo, lifts}, or null at a mountain we have not
 * built. Which stretches are runs and lifts comes from our own tracker: for another app's file it goes through the whole
 * track again, for our own export the tracker's marks are in the file. The totals are always worked out here.
 */
export async function daySession(day, map) {
  const P = day.points, mid = P[P.length >> 1], origin = map ? null : { lat: mid.lat, lon: mid.lon }, geo = map ? map.geo : flatGeo(origin);
  const rest = breather(), heights = fillHeights(P);
  let points, rejected = 0;
  if (day.own) {
    points = P.map((p) => [p.t, ...geo.toLocal(p.lat, p.lon), heights ? p.ele : 0, p.st, p.gap]);
  } else {
    const tr = new Tracker(geo, map?.lifts || []);
    for (const p of closer(P)) {
      // no heights in the file, off the edge of our map: the height of the edge, not zero
      const z = heights || !map ? undefined : geo.elev(...geo.toLocal(p.lat, p.lon));
      tr.add({ lat: p.lat, lon: p.lon, acc: 0, alt: p.ele, z, t: p.t });
      await rest();
    }
    points = tr.points; rejected = tr.rejected;
  }
  if (points.length < MIN_POINTS) throw new DayFileError('empty');
  const start = points[0][0], end = points[points.length - 1][0];
  return {
    id: day.own?.id || `i${Math.round(start)}`, resort: map?.id || NO_MAP, kind: 'solo', group: null, start, end, sim: !!day.own?.sim, active: false,
    routes: [], points, stats: { ...computeStats(points), rejected }, imported: true,
    ...(map ? { frame: map.geo.p } : { origin, place: day.name, noHeights: !heights }),
  };
}

/** Is this day already saved: the same id, or saved days together cover at least half of its time (another app's record of the same day). */
export function alreadySaved(list, day) {
  if (list.some((s) => s.id === day.own?.id)) return true;
  const a0 = day.points[0].t, a1 = day.points[day.points.length - 1].t;
  const spans = list.filter((s) => s.points?.length && !!s.sim === !!day.own?.sim)
    .map((s) => [Math.max(a0, s.points[0][0]), Math.min(a1, s.points[s.points.length - 1][0])])
    .filter(([from, to]) => to > from).sort((a, b) => a[0] - b[0]);
  let covered = 0, upTo = a0;   // time covered twice counts once
  for (const [from, to] of spans) if (to > upTo) { covered += to - Math.max(from, upTo); upTo = to; }
  return covered > 0 && covered >= 0.5 * (a1 - a0);
}

export const GPX_HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="SkiWithMe" xmlns="http://www.topografix.com/GPX/1/1" xmlns:swm="urn:skiwithme:gpx:1">\n';
export const GPX_TAIL = '</gpx>\n';

/**
 * One saved day as a GPX track. Any app can read the positions, heights and times; our own marks (run or lift, per point)
 * sit in GPX's place for extras, so the day has the same totals when it is imported again. No group code, no names.
 * plain: leave our own marks out (Strava, src/sendday.js).
 */
export function dayTrack(s, geo, name, plain = false) {
  const mark = `<swm:day id="${esc(s.id)}" resort="${esc(s.resort || 'jay-peak')}"${s.sim ? ' sim="1"' : ''}/>`;
  const out = [`<trk>${name ? `<name>${esc(name.replace(/\p{Cc}/gu, ' '))}</name>` : ''}${plain ? '' : `<extensions>${mark}</extensions>`}<trkseg>\n`];
  s.points.forEach(([t, x, y, z, st, gap], i) => {
    const [lat, lon] = geo.toLatLon(x, y);
    if (gap && i) out.push('</trkseg><trkseg>\n');
    out.push(`<trkpt lat="${lat.toFixed(7)}" lon="${lon.toFixed(7)}">${s.noHeights ? '' : `<ele>${z.toFixed(2)}</ele>`}<time>${/* safe: digits */ new Date(t).toISOString()}</time>${st && !plain ? `<extensions><swm:s>${+st}</swm:s></extensions>` : ''}</trkpt>\n`);
  });
  out.push('</trkseg></trk>\n');
  return out.join('');
}
