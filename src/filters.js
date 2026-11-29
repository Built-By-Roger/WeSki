// The rules behind the filter chips in both searches: which mountains the start screen lists, and which runs, lifts
// and places a mountain's own search lists. No page code here, so the rules can be tested on their own.

/** "Massachusetts / New York, USA" -> [{state: 'Massachusetts', country: 'USA'}, {state: 'New York', country: 'USA'}].
 *  A piece with no country of its own takes the country of the piece after it. */
export function regionParts(region) {
  const out = [];
  let country = '';
  for (const piece of String(region || '').split(' / ').reverse()) {
    const i = piece.lastIndexOf(',');
    if (i >= 0) country = piece.slice(i + 1).trim();
    const state = (i >= 0 ? piece.slice(0, i) : piece).trim();
    if (state || country) out.unshift({ state, country });
  }
  return out;
}

/** Countries with their states or provinces, for the region list: biggest country first, states A to Z. */
export function regionChoices(places) {
  const by = new Map();
  for (const r of places) {
    const seen = new Set();
    for (const { state, country } of regionParts(r.region)) {
      if (!country) continue;
      const c = by.get(country) || { country, n: 0, states: new Map() };
      by.set(country, c);
      if (!seen.has(country)) { c.n++; seen.add(country); }
      if (state) c.states.set(state, (c.states.get(state) || 0) + 1);
    }
  }
  return [...by.values()].sort((a, b) => b.n - a.n || a.country.localeCompare(b.country))
    .map((c) => ({ country: c.country, n: c.n, states: [...c.states].map(([name, n]) => ({ name, n })).sort((a, b) => a.name.localeCompare(b.name)) }));
}

/** A region choice is 'c:<country>' or 's:<state>|<country>'. */
export function inRegion(r, choice) {
  if (!choice) return true;
  const parts = regionParts(r.region);
  if (choice.startsWith('c:')) return parts.some((p) => p.country === choice.slice(2));
  const [state, country] = choice.slice(2).split('|');
  return parts.some((p) => p.state === state && p.country === country);
}

export const SIZES = ['s', 'm', 'l'];
/** Size by the number of named runs: small under 40, medium 40 to 99, big 100 or more. */
export const sizeOf = (r) => (Number.isFinite(r.trails) ? (r.trails < 40 ? 's' : r.trails < 100 ? 'm' : 'l') : null);

export const VERTS = ['lo', 'mid', 'hi'];
/** Vertical drop band. The edges are round numbers in the reader's own units: 1,000 and 2,500 ft, or 300 and 750 m. */
export function vertOf(r, imperial) {
  if (!Number.isFinite(r.top) || !Number.isFinite(r.base)) return null;
  const v = r.top - r.base, [a, b] = imperial ? [304.8, 762] : [300, 750];
  return v < a ? 'lo' : v < b ? 'mid' : 'hi';
}

/** Does a mountain pass the start screen's search text and filters?
 *  f: { q, fav, downloaded, checked, region, size, vert }; ctx: { favs: Set, downloaded: Set, imperial }. */
export function placeMatches(r, f, ctx = {}) {
  const q = (f.q || '').trim().toLowerCase();
  if (q && !r.name.toLowerCase().includes(q) && !String(r.region || '').toLowerCase().includes(q)) return false;
  if (f.fav && !ctx.favs?.has(r.id)) return false;
  if (f.downloaded && !ctx.downloaded?.has(r.id)) return false;
  if (f.checked && !(r.available && r.checked)) return false;
  if (!inRegion(r, f.region)) return false;
  if (f.size && sizeOf(r) !== f.size) return false;
  if (f.vert && vertOf(r, ctx.imperial) !== f.vert) return false;
  return true;
}

/** How many of the Filters panel's choices are set (the number on the Filters button). */
export const panelCount = (f) => (f.region ? 1 : 0) + (f.size ? 1 : 0) + (f.vert ? 1 : 0) + (f.sort ? 1 : 0);

/** Order for the mountain list. rows: [{ r, i, d }] (i: usual position, d: km away or 0).
 *  sort: '' (last visited, favourites, ready maps, usual order), 'near', 'name', 'runs', 'vert'. */
export function sortPlaces(rows, sort, { last = null, favs = new Set() } = {}) {
  const num = (v) => (Number.isFinite(v) ? v : -1);
  const cmp = {
    near: (a, b) => a.d - b.d,
    name: (a, b) => a.r.name.localeCompare(b.r.name),
    runs: (a, b) => num(b.r.trails) - num(a.r.trails),
    vert: (a, b) => num(b.r.top - b.r.base) - num(a.r.top - a.r.base),
  }[sort] || ((a, b) => ((b.r.id === last) - (a.r.id === last)) || (favs.has(b.r.id) - favs.has(a.r.id)) || ((b.r.available ? 1 : 0) - (a.r.available ? 1 : 0)));
  return [...rows].sort((a, b) => cmp(a, b) || a.i - b.i);
}

// ---------- inside a mountain

/** The kinds of place a chip can pick, in the order the chips are shown. */
export const PLACE_CHIPS = ['food', 'lodge', 'parking', 'shelter', 'service'];
/** Lift chips: chairs; gondolas, trams and trains; surface lifts and carpets. */
export const liftGroup = (kind) => (kind === 'chair' ? 'chair' : kind === 'surface' || kind === 'carpet' ? 'surface' : 'cabin');
/** OpenStreetMap's piste:grooming says "classic" for a machine-groomed downhill run (sometimes with more, "classic+mogul"). */
export const isGroomed = (groom) => /classic/.test(String(groom || ''));

/** Does a search item pass the chips? item: { k: 'trail'|'lift'|'poi'|'park', pk, cls, glade, groom, lit, lg };
 *  f: { kind: 'all'|'trail'|'lift'|'park'|<place kind>, cls: [classes], glade, groom, lit, lg }. */
export function itemMatches(i, f) {
  const kind = f.kind || 'all';
  if (kind === 'all') return true;
  if (kind === 'trail') {
    if (i.k !== 'trail') return false;
    if (f.cls?.length && !f.cls.includes(i.cls)) return false;
    if (f.glade && !i.glade) return false;
    if (f.groom && !i.groom) return false;
    if (f.lit && !i.lit) return false;
    return true;
  }
  if (kind === 'lift') return i.k === 'lift' && (!f.lg || i.lg === f.lg);
  if (kind === 'park') return i.k === 'park';
  return i.k === 'poi' && i.pk === kind;
}

/** Metres from (x, y) to the nearest of an item's points (`pos`: [[x, y], ...]). */
export function itemDist(i, x, y) {
  let best = Infinity;
  for (const [px, py] of i.pos || []) best = Math.min(best, Math.hypot(px - x, py - y));
  return best;
}

/** Search results in order: names starting with the typed text first; then nearest first when the skier's position
 *  is known, otherwise A to Z (the items come in A to Z). */
export function orderItems(items, q, me) {
  q = (q || '').trim().toLowerCase();
  const rows = items.map((it, n) => ({ it, n, s: q && it.name.toLowerCase().startsWith(q) ? 0 : 1, d: me ? itemDist(it, me.x, me.y) : 0 }));
  rows.sort((a, b) => a.s - b.s || a.d - b.d || a.n - b.n);
  return rows;
}
