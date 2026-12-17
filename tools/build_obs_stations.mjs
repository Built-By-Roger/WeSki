// Choose the measuring stations of every catalog resort once, offline (issue #555), so the Worker only fetches data.
//
//   NODE_USE_ENV_PROXY=1 node --import ./tools/dev/json-loader.mjs tools/build_obs_stations.mjs [--only snotel,imis]   (in a cloud session; plain node elsewhere)
//
// Asks each station adapter in worker/obs/ for its station list (listStations, a handful of requests each, User-Agent
// weski-build), then for the summit and the base of every catalog resort with both heights picks, per source, the best
// station inside that source's window (distance plus 1 km per 50 m of height gap; worker/obs/common.js pickStation):
// one for hourly values and one for snow depth. Writes worker/obs-stations.js. Gridded sources (NWS stations, INCA,
// SNOWGRID) need no table. Adapters that need a key (Météo-France, Frost) list no stations until the key exists.
// Rerun after the catalog changes, and now and then for new or closed stations; --only rebuilds some sources and keeps
// the others from the current file.
import { readFileSync, writeFileSync } from 'node:fs';
import { ORDER, STATION_ADAPTERS } from '../worker/obs/list.js';
import { pickStation } from '../worker/obs/common.js';

const OUT = 'worker/obs-stations.js';
const only = (() => { const i = process.argv.indexOf('--only'); return i > 0 ? new Set(process.argv[i + 1].split(',')) : null; })();
const cat = JSON.parse(readFileSync('public/forecast/catalog-index.json', 'utf8'));
const at = Object.fromEntries(cat.fields.map((f, i) => [f, i]));
const resorts = cat.rows.filter((r) => r[at.top] != null && r[at.base] != null).map((r) => ({
  id: r[at.id],
  summit: { lat: r[at.lat], lon: r[at.lon], alt: r[at.top] },
  base: { lat: r[at.baseLat], lon: r[at.baseLon], alt: r[at.base] },
  // halfway between base and summit, for snow depth only: the Worker prefers a depth station at or above this height
  mid: { lat: (r[at.lat] + r[at.baseLat]) / 2, lon: (r[at.lon] + r[at.baseLon]) / 2, alt: Math.round((r[at.top] + r[at.base]) / 2), upper: true },
}));

let previous = { STATIONS: {}, RESORT_STATIONS: {} };
if (only) previous = await import(`../${OUT}?t=${Date.now()}`);

// plain fetches in the shape of the Worker's cachedJson/cachedText (worker/weather-util.js pulls in Worker-only modules)
const get = async (url, headers = {}, timeoutMs = 60000) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'weski-build', ...headers }, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok && res.status !== 206) throw new Error(`${res.status} from ${new URL(url).host}`);
  return res;
};
const io = {
  json: async (url, _ttl, headers) => (await get(url, headers)).json(),
  text: async (url, _ttl, headers) => (await get(url, headers)).text(),
  env: process.env,
};
const STATIONS = {};
const RESORT_STATIONS = {};
const report = [];
const SITE = { summit: 's', base: 'b', mid: 'm' };
// What an adapter adds to its stations beyond the common fields (SNOTEL's tz, IMIS's rr), kept as a fifth element.
const COMMON = new Set(['id', 'name', 'lat', 'lon', 'alt', 'km', 'gap', 'hourly', 'depth', 'score', 'cost']);
function extrasOf(s) {
  const kept = Object.entries(s).filter(([k, v]) => !COMMON.has(k) && v != null && typeof v !== 'object');
  return kept.length ? Object.fromEntries(kept) : null;
}

for (const a of STATION_ADAPTERS) {
  if (only && !only.has(a.id)) {
    // keep this source's choices from the current file
    for (const [id, r] of Object.entries(previous.RESORT_STATIONS)) {
      for (const [k, kinds] of Object.entries(r)) {
        for (const [kind, refs] of Object.entries(kinds)) {
          for (const ref of refs.filter((x) => x[0].startsWith(`${a.id}:`))) {
            STATIONS[ref[0]] = previous.STATIONS[ref[0]];
            (((RESORT_STATIONS[id] ??= {})[k] ??= {})[kind] ??= []).push(ref);
          }
        }
      }
    }
    continue;
  }
  let list = [];
  try {
    list = (await a.listStations(io)) ?? [];
  } catch (e) {
    console.error(`${a.id}: station list failed (${e.message}); kept none`);
  }
  let hourly = 0, depth = 0;
  for (const r of resorts) {
    for (const site of ['summit', 'base', 'mid']) {
      const p = r[site];
      if (!a.covers(p.lat, p.lon)) continue;
      for (const [kind, want] of [['h', 'hourly'], ['d', 'depth']]) {
        if (!a.provides[want] || (p.upper && kind === 'h')) continue;
        // mid-mountain: only stations at or above its height, inside the source's own distance and height window
        const s = pickStation(p.upper ? list.filter((x) => Number.isFinite(x.alt) && x.alt >= p.alt) : list, p, { ...a.window, want });
        if (!s) continue;
        const key = `${a.id}:${s.id}`;
        const extra = extrasOf(s);
        STATIONS[key] = [Math.round(s.lat * 1e4) / 1e4, Math.round(s.lon * 1e4) / 1e4, Math.round(s.alt), s.name ?? '', ...(extra ? [extra] : [])];
        (((RESORT_STATIONS[r.id] ??= {})[SITE[site]] ??= {})[kind] ??= []).push([key, s.km, s.gap]);
        if (kind === 'h') hourly++; else depth++;
      }
    }
  }
  report.push(`${a.id}: ${list.length} stations listed, ${hourly} hourly and ${depth} snow depth choices`);
}

// sources in ORDER (worker/obs/list.js) inside each list, so the Worker's "best first" holds
const order = new Map(ORDER.map((id, i) => [id, i]));
for (const r of Object.values(RESORT_STATIONS)) for (const kinds of Object.values(r)) for (const refs of Object.values(kinds)) refs.sort((x, y) => order.get(x[0].split(':')[0]) - order.get(y[0].split(':')[0]));

const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(OUT, `// Made by tools/build_obs_stations.mjs on ${new Date().toISOString().slice(0, 10)} (issue #555). Do not edit by hand.
// STATIONS: "<source>:<station id>": [lat, lon, height m, name]. RESORT_STATIONS: resort id → { s (summit), b (base), m (mid-mountain, depth only, stations at or above it) }
// → { h (hourly), d (snow depth) } → [["<source>:<station id>", km, height gap m (+ above the site)], ...] best first.
export const STATIONS = ${JSON.stringify(sorted(STATIONS))};
export const RESORT_STATIONS = ${JSON.stringify(sorted(RESORT_STATIONS))};
`);
console.log(report.join('\n'));
console.log(`${Object.keys(RESORT_STATIONS).length} of ${resorts.length} resorts have at least one station; ${Object.keys(STATIONS).length} stations; ${OUT} ${(readFileSync(OUT).length / 1024).toFixed(0)} KB`);
