// Which official avalanche warning regions each mountain lies in, for worker/avalanche.js:
//   node tools/avalanche_regions.mjs        writes worker/avalanche-regions.json
// Run it again after adding or rebuilding mountains in the Alps or Norway, or when a service redraws its regions (a level is
// only shown for a region its bulletin names, so an old number shows none).
// Polygons: EAWS regions (https://gitlab.com/eaws/eaws-regions, CC0 1.0) for the Alps, and NVE's own (NLOD) for Norway.
// Every region that a lift or run of the map touches counts, also a part whose bulletin we may not show (the card then says
// so). A map that is not on this machine is read from the live site, one at a time. A mountain without a map counts with its
// summit and base only. Nothing is snapped to the nearest region: each country drew its own side of the border, so a point on
// it can lie in the gap between two (the summit of Ischgl).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Geo } from '../src/geo.js';

const EAWS = ['CH', 'AT-02', 'AT-07', 'IT-32-BZ', 'IT-32-TN', 'IT-21', 'IT-23', 'IT-25', 'IT-34', 'IT-36'];
// neighbours whose bulletins we may not show: the card names a part that lies there and links its bulletin
const NOT_OURS = ['AT-03', 'AT-04', 'AT-05', 'AT-06', 'AT-08', 'DE-BY', 'FR', 'SI', 'SE'];
const eawsUrl = (c) => `https://regions.avalanches.org/micro-regions/latest/${c}_micro-regions.geojson.json`;
const namesUrl = 'https://regions.avalanches.org/micro-regions_names/en.json';
const mapUrl = (id) => `https://skiwithme.builtbyroger.app/data/${id}/resort.json`;
const nveUrl = (type) => `https://api01.nve.no/hydrology/forecast/avalanche/v6.3.2/api/Region/${type}`;

const inRing = (x, y, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
/** Is the point inside the region? `polygons` as in GeoJSON's MultiPolygon: outer ring first, then holes. */
export const inside = (lat, lon, polygons) => polygons.some(([outer, ...holes]) => inRing(lon, lat, outer) && !holes.some((h) => inRing(lon, lat, h)));

/** The region numbers that `points` ([lat, lon], the summit first) lie in: the summit's, then those with the most points, the `closed` ones last. '' when no level can be shown. */
export function regionsOf(points, regions) {
  const n = new Map();
  points.forEach(([lat, lon], i) => {
    const r = regions.find((q) => inside(lat, lon, q.polygons));
    if (r) n.set(r, (n.get(r) ?? 0) + (i ? 1 : 1e9));
  });
  const found = [...n].sort(([a, x], [b, y]) => !!a.closed - !!b.closed || y - x).map(([r]) => r);
  return found.some((r) => !r.closed) ? found.map((r) => r.id).join(' ') : '';
}

/** Every place on a map's lifts and runs, as [lat, lon], at most `step` metres apart (a lift is only its two ends in the file). */
export function mapPoints(resort, step = 50) {
  const geo = new Geo(resort), out = [];
  for (const { pts } of [...resort.lifts, ...resort.trails]) {
    out.push(geo.toLatLon(pts[0], pts[1]));
    for (let i = 2; i < pts.length; i += 2) {
      const dx = pts[i] - pts[i - 2], dy = pts[i + 1] - pts[i - 1], n = Math.ceil(Math.hypot(dx, dy) / step);
      for (let k = 1; k <= n; k++) out.push(geo.toLatLon(pts[i - 2] + (dx * k) / n, pts[i - 1] + (dy * k) / n));
    }
  }
  return out;
}

async function json(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'weski-build' } });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

async function load() {
  const out = [], names = await json(namesUrl);
  for (const c of [...NOT_OURS, ...EAWS]) {
    for (const f of (await json(eawsUrl(c))).features) out.push({ id: f.properties.id, name: names[f.properties.id], polygons: f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates, ...(NOT_OURS.includes(c) && { closed: true }) });
  }
  for (const type of [10, 20]) {
    // NVE writes each outline as "lat,lon lat,lon ..."
    for (const r of await json(nveUrl(type))) out.push({ id: `NO-${r.Id}`, name: r.Name, polygons: r.Polygon.map((p) => [p.trim().split(/\s+/).map((q) => q.split(',').map(Number).reverse())]) });
  }
  for (const r of out) {
    const ring = r.polygons.flatMap(([outer]) => outer), lons = ring.map(([x]) => x), lats = ring.map(([, y]) => y);
    r.box = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
  }
  return out;
}

/** The regions whose box comes within a map's own size of its summit. */
function near(r, regions) {
  const dLat = r.ext[1] / 111e3, dLon = r.ext[0] / (111e3 * Math.cos((r.lat * Math.PI) / 180));
  return regions.filter(({ box: [s, n, w, e] }) => s < r.lat + dLat && n > r.lat - dLat && w < r.lon + dLon && e > r.lon - dLon);
}

async function readMap(id) {
  const file = new URL(`../public/data/${id}/resort.json`, import.meta.url);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : json(mapUrl(id));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
  const cat = read('public/forecast/catalog-index.json');
  const places = new Map(cat.rows.map((row) => { const r = Object.fromEntries(cat.fields.map((f, i) => [f, row[i]])); return [r.id, r]; }));
  for (const r of read('public/data/index.json')) places.set(r.id, r);   // a mountain with a map counts where its map is
  for (const [old, id] of Object.entries(cat.idAliases ?? {})) if (places.has(id) && !places.get(old)?.ext) places.set(old, places.get(id));
  const regions = await load(), found = new Map(), out = {};
  for (const [id, r] of [...places].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (!found.has(r)) {
      const points = [[r.lat, r.lon], [r.baseLat, r.baseLon]].filter((p) => p.every(Number.isFinite)), close = r.ext ? near(r, regions) : regions;
      if (r.ext && close.some((q) => !q.closed)) points.push(...mapPoints(await readMap(r.id)));
      found.set(r, regionsOf(points, close));
    }
    if (found.get(r)) out[id] = found.get(r);
  }
  const used = [...new Set(Object.values(out).join(' ').split(' '))].sort(), names = Object.fromEntries(used.map((id) => [id, regions.find((r) => r.id === id).name]));
  writeFileSync(new URL('../worker/avalanche-regions.json', import.meta.url), `${JSON.stringify({ names, places: out }, null, 0).replaceAll('","', '",\n"')}\n`);
  console.log(`${Object.keys(out).length} mountains in ${used.length} of ${regions.length} regions`);
}
