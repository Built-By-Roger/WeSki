// Snow and rain from place to place over one mountain (the map layer "Snow and rain", docs/MAP_LAYERS.md):
//   GET /api/snowmap/<id> -> hourly amounts on a 5 x 5 grid of points round a listed mountain, for the phone to draw.
// In the USA the points are cells of the National Weather Service's own 2.5 km forecast grid; elsewhere, and for the hours
// past the end of that service's amounts, they come from MET Norway at 3 x 3 points (its model is coarser). Only forecast
// numbers: nothing is added for wind or for slopes. Every viewer of a mountain shares one answer for an hour.
//
// The answer: { v, id, source, fill, t0, n, nodes, at, cold, wet, missing }
//   t0 the first hour (UTC ms) and n how many; nodes the points' places along both axes, in steps; at { lat, lon, di, dj }
//   where step (0, 0) is and how far [lat, lon] one step goes along each axis
//   cold[hour][point] cm of snow if what falls is snow; wet[hour][point] mm of water if it is rain: the phone decides which
//   from the height of the ground. point = row * nodes.length + column. null is unknown, never 0; an hour in which every
//   point is dry is 0, and one in which every point is unknown is null.

import { cellAmounts, gridCellOf } from './sources/nws.js';
import { met } from './sources/met.js';
import { resortPlace } from './catalog.js';
import { hourGrid, inUS } from './weather-util.js';

const NWS_NODES = [-3, -1, 0, 1, 3];   // cells from the middle one: every 2.5 km at the mountain itself, 7.5 km out to its surroundings
const MET_STEP_M = 7500;
const PARALLEL = 6, NWS_MS = 12e3, MET_MS = 7e3, ONE_MS = 6e3;
const KEEP_S = 3600, KEEP_PART_S = 300;
const WARM_CACHE = 'public, max-age=900', PART_CACHE = 'public, max-age=60';

const respond = (data, status = 200, cache = 'no-store') => new Response(data, { status, headers: { 'content-type': 'application/json', 'cache-control': cache } });
const say = (error, status) => respond(JSON.stringify({ error }), status);
const edge = () => (typeof caches !== 'undefined' ? caches.default : null);
const keyOf = (id) => new Request(`https://weather.invalid/snowmap/1/${id}`);
const round = (x) => (x == null ? null : Math.round(x * 100) / 100);

/**
 * Run `ask` for every job, a few at a time, each tried twice, and give back what had arrived after `ms` (null for the rest).
 * Stops asking when the first PARALLEL answers all failed. `all` ends when the last request does: late answers are still cached.
 */
export async function gather(jobs, ask, ms) {
  const out = jobs.map(() => null), end = Date.now() + ms;
  let next = 0, good = 0, bad = 0, timer;
  const work = async () => {
    while (next < jobs.length && Date.now() < end && (good || bad < PARALLEL)) {
      const i = next++;
      for (let tries = 0; tries < 2 && out[i] == null && Date.now() < end; tries++) {
        try { out[i] = await ask(jobs[i]); good++; } catch (e) { bad++; if (/ 404$/.test(e.message)) break; }
      }
    }
  };
  const all = Promise.all(Array.from({ length: PARALLEL }, work));
  await Promise.race([all, new Promise((r) => { timer = setTimeout(r, ms); })]);
  clearTimeout(timer);
  return { got: [...out], all };
}

/** Where the grid's steps lie: the plane through the known cells' middles (their grid is turned a little against north). */
export function fitPlace(points) {
  const n = points.length, mean = (f) => points.reduce((s, p) => s + f(p), 0) / n;
  const mi = mean((p) => p.i), mj = mean((p) => p.j);
  const ii = mean((p) => (p.i - mi) ** 2), jj = mean((p) => (p.j - mj) ** 2), ij = mean((p) => (p.i - mi) * (p.j - mj)), det = ii * jj - ij * ij;
  if (!(det > 1e-6)) return null;
  const plane = (k) => {
    const m = mean((p) => p[k]), a = mean((p) => (p.i - mi) * (p[k] - m)), b = mean((p) => (p.j - mj) * (p[k] - m));
    const di = (a * jj - b * ij) / det, dj = (b * ii - a * ij) / det;
    return { at: m - di * mi - dj * mj, di, dj };
  };
  const la = plane('lat'), lo = plane('lon');
  const r = (x) => Math.round(x * 1e7) / 1e7;
  return { lat: r(la.at), lon: r(lo.at), di: [r(la.di), r(lo.di)], dj: [r(la.dj), r(lo.dj)] };
}

const spot = (at, i, j) => ({ lat: at.lat + i * at.di[0] + j * at.dj[0], lon: at.lon + i * at.di[1] + j * at.dj[1] });
const square = (nodes) => nodes.flatMap((j) => nodes.map((i) => ({ i, j })));

async function fromNws(mid, grid, waits) {
  const cell = await gridCellOf(mid.lat, mid.lon);
  const jobs = square(NWS_NODES);
  const { got, all } = await gather(jobs, (p) => cellAmounts(cell.office, cell.x + p.i, cell.y + p.j, grid, ONE_MS), NWS_MS);
  waits.push(all);
  const known = jobs.flatMap((p, k) => (got[k]?.lat != null ? [{ ...p, lat: got[k].lat, lon: got[k].lon }] : []));
  const at = known.length * 2 > jobs.length ? fitPlace(known) : null;
  return at ? { at, points: got } : null;
}

/** MET Norway at the corners, the sides and the middle of the same square; its hours as { cold, wet } per point, or null. */
async function fromMet(at, reach, alt, tz, grid, waits) {
  const jobs = square([-reach, 0, reach]);
  const { got, all } = await gather(jobs, async (p) => {
    const s = spot(at, p.i, p.j), { hours } = await met.fetchPoint(s.lat, s.lon, alt, tz, grid);
    return hours.map((h) => (h.snow == null || h.rain == null ? null : h.snow + h.rain));   // all of it as water: 1 mm is 1 cm of snow, as in the forecast
  }, MET_MS);
  waits.push(all);
  return got.filter(Boolean).length * 2 > jobs.length ? got : null;
}

/** MET Norway's 3 x 3 amounts of an hour at the 5 x 5 points: evenly between its points; null where one of them is unknown. */
function spread(nine, nodes) {
  const r = nodes.at(-1);
  const along = (x) => (x <= 0 ? [0, (x + r) / r] : [1, x / r]);
  return square(nodes).map(({ i, j }) => {
    const [a, u] = along(i), [b, v] = along(j);
    let sum = 0;
    for (const [q, w] of [[b * 3 + a, (1 - u) * (1 - v)], [b * 3 + a + 1, u * (1 - v)], [(b + 1) * 3 + a, (1 - u) * v], [(b + 1) * 3 + a + 1, u * v]]) {
      if (!w) continue;
      if (nine[q] == null) return null;
      sum += nine[q] * w;
    }
    return sum;
  });
}

/** The grid of a listed mountain, or null when no service gave enough of it. `waits` gets the requests still under way. */
export async function snowMap({ id, place }, now = Date.now(), waits = []) {
  const mid = { lat: (place.lat + place.blat) / 2, lon: (place.lon + place.blon) / 2 }, alt = Math.round((place.top + place.base) / 2);
  const grid = hourGrid(place.tz, now), nowAt = Math.floor((now - grid[0]) / 3600e3);
  let us = null;
  if (inUS(mid.lat, mid.lon)) us = await fromNws(mid, grid, waits).catch(() => null);
  const nodes = us ? NWS_NODES : [-1, 0, 1], many = nodes.length ** 2;
  // an hour belongs to one service, never to both: their amounts side by side would draw an edge that no forecast has
  const ofUs = grid.map((_, h) => !!us && us.points.filter((p) => p?.cold[h] != null).length * 2 > many);
  const at = us?.at || { ...mid, di: [0, MET_STEP_M / (111320 * Math.cos(mid.lat * Math.PI / 180))], dj: [MET_STEP_M / 111320, 0] };
  const nine = ofUs.every((x, h) => x || h < nowAt) ? null : await fromMet(at, nodes.at(-1), alt, place.tz, grid, waits);
  if (!us && !nine) return null;
  const hours = grid.map((_, h) => {
    if (ofUs[h]) return { cold: us.points.map((p) => round(p?.cold[h])), wet: us.points.map((p) => round(p?.wet[h])) };
    const mm = (nine ? (us ? spread(nine.map((p) => p?.[h] ?? null), nodes) : nine.map((p) => p?.[h] ?? null)) : Array(many).fill(null)).map(round);
    return { cold: mm, wet: mm };
  });
  const pack = (a) => (a.every((v) => v === 0) ? 0 : a.every((v) => v == null) ? null : a);
  const needed = hours.slice(Math.max(0, nowAt));
  return {
    v: 1, id, source: us ? 'nws' : 'met', fill: us && nine ? 'met' : null, t0: grid[0], n: grid.length, nodes, at,
    cold: hours.map((h) => pack(h.cold)), wet: hours.map((h) => pack(h.wet)),
    missing: needed.reduce((s, h) => s + h.cold.filter((v) => v == null).length, 0),
  };
}

/** GET /api/snowmap/<id>. `allow` is asked only when the answer is not in the cache, like the forecast's own. */
export async function snowMapResponse(id, env, ctx, { now = Date.now(), resolve = resortPlace, allow = null, make = snowMap } = {}) {
  const listed = await resolve(env, id, now);
  if (!listed) return say('unknown mountain', 404);
  const cache = edge(), key = keyOf(listed.id), hit = cache && (await cache.match(key));
  if (hit) return respond(hit.body, 200, hit.headers.get('x-part') ? PART_CACHE : WARM_CACHE);
  if (allow && !(await allow())) return say('too_many', 429);
  const waits = [];
  let out = null;
  try { out = await make(listed, now, waits); } catch (e) { console.error('snow map failed', { id: listed.id, message: e.message }); }
  if (waits.length) ctx?.waitUntil?.(Promise.allSettled(waits));
  if (!out) return say('The weather service did not answer.', 502);
  const body = JSON.stringify(out), part = out.missing > 0;
  if (cache) await cache.put(key, new Response(body, { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${part ? KEEP_PART_S : KEEP_S}`, ...(part ? { 'x-part': '1' } : {}) } }));
  return respond(body, 200, part ? PART_CACHE : WARM_CACHE);
}
