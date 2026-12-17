// The rules behind the filter chips in both searches: which mountains the start screen lists, and which runs, lifts
// and places a mountain's own search lists. No page code here, so the rules can be tested on their own.
import { allNames } from './mountainnames.js';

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

/** Groups of states the way skiers name them, per country. A group is a shortcut: ticking it ticks its states. */
export const REGION_GROUPS = {
  USA: [
    ['New England', ['Connecticut', 'Maine', 'Massachusetts', 'New Hampshire', 'Rhode Island', 'Vermont']],
    ['Mid-Atlantic', ['Delaware', 'Maryland', 'New Jersey', 'New York', 'Pennsylvania']],
    ['Southeast', ['Alabama', 'Georgia', 'Kentucky', 'North Carolina', 'Tennessee', 'Virginia', 'West Virginia']],
    ['Midwest', ['Illinois', 'Indiana', 'Iowa', 'Michigan', 'Minnesota', 'Missouri', 'North Dakota', 'Ohio', 'South Dakota', 'Wisconsin']],
    ['Rockies', ['Colorado', 'Idaho', 'Montana', 'New Mexico', 'Utah', 'Wyoming']],
    ['Northwest & Alaska', ['Alaska', 'Oregon', 'Washington']],
    ['California & Southwest', ['Arizona', 'California', 'Nevada']],
  ],
  Canada: [
    ['Western Canada', ['Alberta', 'British Columbia', 'Yukon']],
    ['Eastern Canada', ['New Brunswick', 'Newfoundland and Labrador', 'Nova Scotia', 'Ontario', 'Quebec']],
  ],
  France: [
    ['Northern Alps', ['Haute-Savoie', 'Isère', 'Savoie']],
    ['Southern Alps', ['Alpes-de-Haute-Provence', 'Alpes-Maritimes', 'Hautes-Alpes']],
    ['Pyrenees', ['Ariège', 'Haute-Garonne', 'Hautes-Pyrénées', 'Pyrénées-Atlantiques', 'Pyrénées-Orientales']],
  ],
  Italy: [
    ['Dolomites', ['Belluno', 'Bolzano/Bozen', 'Trento']],
    ['Western Alps', ['Aosta Valley', 'Piedmont']],
  ],
};

/** Region choices are a list of 'c:<country>' and 's:<state>|<country>'; a mountain passes when it is in any of them.
 *  (One choice as plain text still works.) */
export function inRegion(r, choices) {
  const list = Array.isArray(choices) ? choices : choices ? [choices] : [];
  if (!list.length) return true;
  const parts = regionParts(r.region);
  return list.some((choice) => {
    if (choice.startsWith('c:')) return parts.some((p) => p.country === choice.slice(2));
    const [state, country] = choice.slice(2).split('|');
    return parts.some((p) => p.state === state && p.country === country);
  });
}

/** A country's groups that are worth showing: only states that have mountains, two states or more, and not simply the
 *  whole country. c: one entry of regionChoices. */
export function groupsOf(c) {
  const have = new Set(c.states.map((s) => s.name));
  return (REGION_GROUPS[c.country] || []).map(([name, states]) => ({ name, states: states.filter((s) => have.has(s)) }))
    .filter((g) => g.states.length > 1 && g.states.length < have.size);
}

const sKey = (state, country) => `s:${state}|${country}`;
/** Is a state ticked (by itself or through its whole country)? */
export const stateOn = (list, state, country) => list.includes('c:' + country) || list.includes(sKey(state, country));

/** Tick or untick one box. what: 'c:<country>', 's:<state>|<country>' or 'g:<group>|<country>'; c: that country's entry
 *  of regionChoices. Unticking a state while its whole country is ticked leaves the country's other states ticked. */
export function toggleRegion(list, what, c) {
  const country = c.country, all = c.states.map((s) => s.name), whole = list.includes('c:' + country);
  const others = list.filter((v) => v !== 'c:' + country && !(v.startsWith('s:') && v.endsWith('|' + country)));
  if (what.startsWith('c:')) return whole ? others : [...others, 'c:' + country];
  const on = new Set(whole ? all : all.filter((s) => list.includes(sKey(s, country))));
  const name = what.slice(2).split('|')[0];
  const states = what.startsWith('g:') ? (groupsOf(c).find((g) => g.name === name)?.states || []) : [name];
  const every = states.every((s) => on.has(s));
  for (const s of states) { if (every) on.delete(s); else on.add(s); }
  return [...others, ...all.filter((s) => on.has(s)).map((s) => sKey(s, country))];
}

/** What is ticked, in few words: whole countries, whole groups, then the states left over.
 *  -> [{ kind: 'country'|'group'|'state', name }] */
export function regionSummary(list, choices) {
  const out = [];
  for (const c of choices) {
    if (list.includes('c:' + c.country)) { out.push({ kind: 'country', name: c.country }); continue; }
    const on = new Set(c.states.map((s) => s.name).filter((s) => list.includes(sKey(s, c.country))));
    for (const g of groupsOf(c)) if (g.states.every((s) => on.has(s))) { out.push({ kind: 'group', name: g.name }); g.states.forEach((s) => on.delete(s)); }
    for (const s of c.states) if (on.has(s.name)) out.push({ kind: 'state', name: s.name });
  }
  return out;
}

/** Vertical drop in metres (top minus base), or null where the index has no heights (a map still to come). */
export const dropOf = (r) => (Number.isFinite(r.top) && Number.isFinite(r.base) ? r.top - r.base : null);

/** Does a mountain pass the start screen's search text and filters?
 *  f: { q, fav, downloaded, checked, region (list of choices), pass, vmin (least vertical drop, metres) }; ctx: { favs: Set, downloaded: Set,
 *  passes: { <pass key>: Set of mountain ids } (src/passes.json) }. */
export function placeMatches(r, f, ctx = {}) {
  const q = (f.q || '').trim().toLowerCase();
  if (q && !allNames(r).some((n) => n.toLowerCase().includes(q)) && !String(r.region || '').toLowerCase().includes(q)) return false;
  if (f.fav && !ctx.favs?.has(r.id)) return false;
  if (f.downloaded && !ctx.downloaded?.has(r.id)) return false;
  if (f.checked && !(r.available && r.checked)) return false;
  if (!inRegion(r, f.region)) return false;
  if (f.pass && !ctx.passes?.[f.pass]?.has(r.id)) return false;
  if (f.vmin > 0 && !(dropOf(r) >= f.vmin)) return false;
  return true;
}

/** The list's order when the skier has not picked one: A to Z by name (owner, 2026-12-16, #544). */
export const DEFAULT_SORT = 'name';
/** The orders under Filters, "Sort by" ("Nearest" is not one: it needs the position, which is not kept). */
export const SORTS = ['suggested', 'name', 'runs', 'vert'];
/** The start screen's filters with nothing chosen (what "Clear filters" goes back to). fav: the Favorites chip. */
export const START_FILTERS = Object.freeze({ fav: false, downloaded: false, checked: false, region: [], pass: '', vmin: 0, sort: DEFAULT_SORT });

/** How many of the Filters panel's choices are set (the number on the Filters button). The usual A to Z order is not
 *  counted: it is what the list shows with nothing chosen. */
export const panelCount = (f) => (f.downloaded ? 1 : 0) + (f.checked ? 1 : 0) + (f.region?.length ? 1 : 0) + (f.pass ? 1 : 0) + (f.vmin > 0 ? 1 : 0) + (f.sort && f.sort !== DEFAULT_SORT ? 1 : 0);

const collators = new Map();
/** Compares names the way the app's language sorts them, so "Élan" sits with the E's and case does not matter. */
export function nameCompare(lang = 'en') {
  if (!collators.has(lang)) {
    let c;
    try { c = new Intl.Collator(lang, { sensitivity: 'base', numeric: true }); } catch { c = new Intl.Collator('en', { sensitivity: 'base', numeric: true }); }
    collators.set(lang, c);
  }
  return collators.get(lang).compare;
}

/** Order for the mountain list. rows: [{ r, i, d }] (i: usual position, d: km away or 0).
 *  sort: 'name' (A to Z by the name shown, the usual order), 'suggested' or '' (favourites, then ready maps, in the
 *  usual order), 'near', 'runs', 'vert'. The last mountain visited comes first under 'name' and 'suggested'.
 *  lang: the app's language, for comparing names. */
export function sortPlaces(rows, sort, { last = null, favs = new Set(), lang = 'en' } = {}) {
  const num = (v) => (Number.isFinite(v) ? v : -1);
  const byName = nameCompare(lang);
  const lastFirst = (a, b) => (b.r.id === last) - (a.r.id === last);
  const cmp = {
    near: (a, b) => a.d - b.d,
    name: (a, b) => lastFirst(a, b) || byName(a.r.name, b.r.name),
    runs: (a, b) => num(b.r.trails) - num(a.r.trails),
    vert: (a, b) => num(b.r.top - b.r.base) - num(a.r.top - a.r.base),
  }[sort] || ((a, b) => lastFirst(a, b) || (favs.has(b.r.id) - favs.has(a.r.id)) || ((b.r.available ? 1 : 0) - (a.r.available ? 1 : 0)));
  return [...rows].sort((a, b) => cmp(a, b) || a.i - b.i);
}

/** Saved start-screen filters (prefs `startFilters`, and the account's copy) back to a safe value: every key of
 *  START_FILTERS, with anything missing, unknown or of the wrong kind at its default. The search text is never part
 *  of it. known (on the phone, once the mountains are loaded): { passes: [pass keys], regions: regionChoices(...) };
 *  a pass or region that no longer exists is then dropped, so it cannot hide every mountain. */
export function cleanStartFilters(v, known = null) {
  const out = { ...START_FILTERS, region: [] };
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const k of ['fav', 'downloaded', 'checked']) if (typeof v[k] === 'boolean') out[k] = v[k];
  if (typeof v.pass === 'string' && /^[a-z0-9-]{1,24}$/.test(v.pass)) out.pass = v.pass;
  if (Number.isFinite(v.vmin) && v.vmin > 0 && v.vmin <= 3000) out.vmin = v.vmin;
  if (SORTS.includes(v.sort)) out.sort = v.sort;
  if (Array.isArray(v.region)) out.region = [...new Set(v.region.filter((x) => typeof x === 'string' && x.length <= 60 && /^(c:[^|]+|s:[^|]+\|[^|]+)$/.test(x)))].slice(0, 100);
  if (known) {
    if (out.pass && !known.passes?.includes(out.pass)) out.pass = '';
    const has = (x) => (known.regions || []).some((c) => (x.startsWith('c:') ? x === 'c:' + c.country : c.states.some((st) => x === `s:${st.name}|${c.country}`)));
    out.region = out.region.filter(has);
  }
  return out;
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
