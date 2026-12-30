// Which official avalanche warning region each mountain's summit and base lie in, for worker/avalanche.js:
//   node tools/avalanche_regions.mjs        writes worker/avalanche-regions.json
// Run it again after adding mountains in Switzerland, Liechtenstein, Norway, the Italian Alps, Tyrol or Carinthia, or when
// a service redraws its regions (a level is only shown for a region its bulletin names, so an old number shows none).
// Polygons: EAWS regions (https://gitlab.com/eaws/eaws-regions, CC0 1.0) for the Alps, and NVE's own (NLOD) for Norway.
// The summit's region counts, and the base's too when it is another one. Nothing is snapped to the nearest region. Each
// country drew its own side of the border, so a summit on it can lie in the gap between two (Ischgl): then the base decides.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const EAWS = ['CH', 'AT-02', 'AT-07', 'IT-32-BZ', 'IT-32-TN', 'IT-21', 'IT-23', 'IT-25', 'IT-34', 'IT-36'];
// neighbours whose bulletins we may not show: a summit there gets no region, whatever its base says
const NOT_OURS = ['AT-03', 'AT-04', 'AT-05', 'AT-06', 'AT-08', 'DE-BY', 'FR', 'SI', 'SE'];
const eawsUrl = (c) => `https://regions.avalanches.org/micro-regions/latest/${c}_micro-regions.geojson.json`;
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

/** "summit" or "summit base" region numbers for a place; '' when there is none, or the summit is in a region marked `closed`. */
export function regionsOf({ lat, lon, baseLat, baseLon }, regions) {
  const at = (la, lo) => regions.find((r) => inside(la, lo, r.polygons));
  const top = at(lat, lon), base = Number.isFinite(baseLat) && Number.isFinite(baseLon) ? at(baseLat, baseLon) : null;
  if (top?.closed) return '';
  return [...new Set([top, base].filter((r) => r && !r.closed).map((r) => r.id))].join(' ');
}

async function json(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'weski-build' } });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

async function load() {
  const out = [];
  for (const c of [...NOT_OURS, ...EAWS]) {
    for (const f of (await json(eawsUrl(c))).features) out.push({ id: f.properties.id, polygons: f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates, ...(NOT_OURS.includes(c) && { closed: true }) });
  }
  for (const type of [10, 20]) {
    // NVE writes each outline as "lat,lon lat,lon ..."
    for (const r of await json(nveUrl(type))) out.push({ id: `NO-${r.Id}`, polygons: r.Polygon.map((p) => [p.trim().split(/\s+/).map((q) => q.split(',').map(Number).reverse())]) });
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
  const cat = read('public/forecast/catalog-index.json');
  const places = new Map(cat.rows.map((row) => { const r = Object.fromEntries(cat.fields.map((f, i) => [f, row[i]])); return [r.id, r]; }));
  for (const [old, id] of Object.entries(cat.idAliases ?? {})) if (places.has(id)) places.set(old, places.get(id));
  for (const r of read('public/data/index.json')) places.set(r.id, r);   // a mountain with a map counts where its map is
  const regions = await load();
  const out = {};
  for (const [id, r] of [...places].sort(([a], [b]) => (a < b ? -1 : 1))) { const found = regionsOf(r, regions); if (found) out[id] = found; }
  writeFileSync(new URL('../worker/avalanche-regions.json', import.meta.url), `${JSON.stringify(out, null, 0).replaceAll('","', '",\n"')}\n`);
  console.log(`${Object.keys(out).length} mountains in ${new Set(Object.values(out).join(' ').split(' ')).size} of ${regions.length} regions`);
}
