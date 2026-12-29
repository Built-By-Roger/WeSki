// Live lift and run status (#656): what the resort's own feed reports for each lift and run, matched to the map by
// name. Only the mountains with a feed (worker/resort-status-feeds.js) have it; everywhere else the app says there is
// no live status and marks nothing. The skier's own closures (S.closures) are kept apart from this.

const RESORT_ID = /^[a-z0-9-]{2,40}$/;
const FETCH_TIMEOUT_MS = 6000;
export const STATES = ['open', 'partial', 'school', 'hold', 'expected', 'closed', 'season', 'unknown'];

/** The words shown for each state (src/i18n/en.js); never colour alone. */
export const STATE_LABEL = {
  open: 'Open', partial: 'Partly open', school: 'Ski school only', hold: 'On hold', expected: 'Expected to open',
  closed: 'Closed', season: 'Out of season', unknown: 'Status not clear',
};
/** States drawn on the map as closed by the resort. A hold (wind, a stop) is shown on the card only. */
export const SHUT = new Set(['closed', 'season']);
const RUNNING = new Set(['open', 'partial', 'school']);

export const noLiveStatus = (id, failed = false) => ({ id, source: 'assumed', fetchedAt: null, updatedAt: null, local: null, lifts: [], trails: [], assumed: true, ...(failed ? { failed: true } : {}) });

const validItem = (x) => x && typeof x.name === 'string' && STATES.includes(x.state);

/** GET /api/lift-status/<id>; the labelled "no live status" on any failure or when offline. */
export async function loadLiveStatus(id, fetchImpl = globalThis.fetch) {
  if (!RESORT_ID.test(id || '')) return noLiveStatus(id ?? null);
  try {
    const res = await fetchImpl(`/api/lift-status/${id}`, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!res.ok) return noLiveStatus(id, true);
    const s = await res.json();
    if (!s || s.id !== id || !Array.isArray(s.lifts) || !Array.isArray(s.trails)) return noLiveStatus(id, true);
    if (s.assumed) return noLiveStatus(id);
    // credits are shown as links: only https addresses and short plain names get through
    const credit = (Array.isArray(s.credit) ? s.credit : [])
      .filter((c) => c && typeof c.name === 'string' && c.name.length <= 80 && typeof c.url === 'string' && /^https:\/\/[^\s"<>]+$/.test(c.url))
      .map((c) => ({ name: c.name, url: c.url }));
    return { ...s, credit, lifts: s.lifts.filter(validItem), trails: s.trails.filter(validItem) };
  } catch {
    return noLiveStatus(id, true);
  }
}

// ---------- matching feed names to the map's names
const NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6 };
const LIFT_WORDS = /\s+(express|high speed|detachable|quad|triple|double|six pack|6 pack|eight pack|8 pack|sixer|chairlift|chair|lift|surface lift|tow|rope tow|carpet|magic carpet|conveyor|t bar|platter|poma|gondola|\d+)$/;
const PART_WORDS = /\b(upper|lower|mid|middle|top|bottom)\b/g;

/** Lower case, no accents or punctuation, "&" as "and", no leading "the"; a French "l'" or "d'" is dropped. */
export function plainName(s) {
  return String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/(^|[^a-z])[ld]['’](?=[a-z])/g, '$1').replace(/&/g, ' and ').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^the /, '');
}
// What European lists put before a name (LiftRadar, #674 follow-up): the piste or lift number ("14 Priedröflift",
// "1 • Anzère", "B1 Marienbergbahn I", "C01 • Geils"), the seats ("8er Sommerberg") and the kind of lift ("TK Follys", "TC de l'Essert", "Sesselbahn X").
const KIND_CODES = 'tk|tc|ts|tsd|tsf|tsdb|tsdb|tph|tpf|tb|tr|tapis(?: roulant| magique| magic)?|teleski|telesiege|telecabine|telepherique|telemix|funitel|'
  + 'sesselbahn|sessellift|schlepplift|gondelbahn|kabinenbahn|kombibahn|pendelbahn|seilbahn|zauberteppich|forderband|skilift|tellerlift|'
  + 'seggiovia|sciovia|skilift|cabinovia|funivia|ovovia|tappeto(?: mobile)?|'
  // French codes with the seats or the kind of drag lift, Spanish, Catalan, Czech and Slovak, Slovenian (#1028)
  + 'tsd\\d|tsf\\d|tc\\d+|tmx|tke|tkd|telesilla|telesqui|telecabina|telecadira|tq|cinta|'
  + 'ld|lv|vlek|lyzarsky vlek|lanova draha|lanovka|vlecnica|dvosedeznica|stirisedeznica|sestsedeznica|'
  + 'eub|sb|sl|\\d+(?:eub|sb)|doppelschlepplift';
const LEADING = new RegExp(`^(?:[a-z]?\\d+[a-z]?|\\d+er|(?:${KIND_CODES})(?: (?:de la|de|du|des|la|le|les))?) `);
function prefixless(p) {
  for (let prev = null; prev !== p;) { prev = p; const t = p.replace(LEADING, ''); if (t) p = t; }
  return p;
}
/** A list that letters its lifts as on the resort's trail map ("A • Pralet", "F1. Västliften", "Vinkelheisen (B)", #1028). */
const LETTER = /^\([A-Z]\d{0,2}\)\s*|^[A-Z]\d{0,2}(?:\s*[•.-]\s*|\s+)(?=\p{Lu}\p{L})|\s*\([A-Z]\d{0,2}\)$/u;
/** Takes the letters off, only when at least three names and half of the list have one: "T-Bar" or "B Lift" on its own keeps its letter. */
function letterless(names) {
  const n = names.filter((x) => LETTER.test(x)).length;
  return n >= 3 && n >= names.length / 2 ? (x) => x.replace(LETTER, '') : (x) => x;
}
/** Numbers written as words or Roman numerals made digits, spaces dropped: "KT-22" = "KT22", "Powderhorn II" = "Powderhorn 2". */
const compact = (s) => s.split(' ').map((w) => NUMBER_WORDS[w] ?? ROMAN[w] ?? w).join('');
/** A lift's name without its kind ("Express", "Quad", "Gondola") or trailing number, as long as something is left. */
function liftCore(s) {
  for (let prev = null; prev !== s;) { prev = s; const t = s.replace(LIFT_WORDS, ''); if (t) s = t; }
  return s;
}
const partCore = (s) => s.replace(PART_WORDS, ' ').replace(/\s+/g, ' ').trim() || s;
/** Plurals and a trailing "run", "trail" or "road" dropped: "Murphy's Glades" = "Murphy's Glade", "Upper Ferk's Run" = "Upper Ferk's". */
const generic = (s) => s.split(' ').map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)).join(' ').replace(/ (run|trail|road|rd)$/, '') || s;

/** A lift's leading French article: "Les Bachassons" = "Bachassons". */
const ARTICLE = /^(?:le|la|les) (?=[a-z]{3})/;

// The lift types of our maps and of LiftRadar. A chairlift, the drag lift beside it and its carpet often share a name.
const LIFT_TYPE = {
  carpet: 'carpet', surface: 'drag', drag_lift: 'drag', chair: 'big', chairlift: 'big',
  gondola: 'big', tram: 'big', cable_car: 'big', funicular: 'big', train: 'big', railway: 'big',
};
const TYPE_WORD = {
  carpet: /\b(tapis|tappeto|cinta|zauberteppich|forderband|rullband)\b/,
  drag: /\b(tk|tke|tkd|teleski|telesqui|sciovia|schlepplift|tellerlift)\b/,
};
/** A listed lift's type: the word in its name first ("Téléski du Plateau" is listed as a chairlift), then the list's own type. */
const typeOf = (f) => { const p = plainName(f.name); return Object.keys(TYPE_WORD).find((k) => TYPE_WORD[k].test(p)) || LIFT_TYPE[f.type]; };
/** False when both types are known and differ: a gondola never takes the report of a drag lift or carpet with its name. */
const sameType = (x, f) => !LIFT_TYPE[x.kind] || !f.liftType || LIFT_TYPE[x.kind] === f.liftType;

/** The ways a name is compared, strictest first. The first four differ only in spelling, word order and plurals ("Dry
 *  Creek (Lower)" = "Lower Dry Creek"); the last two join the parts the feed reports apart onto a run the map has whole,
 *  or drop a lift's kind ("Heaven's Gate Quad" = "Heaven's Gate"). */
export const CLOSE_TIERS = 4;
function keys(name, kind) {
  const p0 = plainName(name), bare = prefixless(p0), p = kind === 'lift' ? bare.replace(ARTICLE, '') : bare, byWord = p.split(' ').sort().join(' ');
  const core = kind === 'lift' ? liftCore(p) : partCore(p);
  return [p0, compact(p), compact(byWord), compact(generic(byWord)), compact(core), compact(generic(core))];
}

/** False when both names end in a number and it is not the same one: the loose comparisons drop it, but "Njivice 2" is not "Njivice 1". */
const endNumber = (s) => /\d+$/.exec(compact(prefixless(plainName(s))))?.[0];
const sameNumber = (a, b) => { const x = endNumber(a), y = endNumber(b); return !x || !y || +x === +y; };

/** When several feed entries land on one map item (a run the feed reports in parts): one state for it. */
function combine(items) {
  const states = new Set(items.map((x) => x.state));
  if (states.size === 1) return items[0];
  const anyRunning = items.some((x) => RUNNING.has(x.state));
  const state = anyRunning ? 'partial' : items.every((x) => SHUT.has(x.state)) ? 'closed' : items[0].state;
  return { ...items[0], name: items.map((x) => x.name).join(', '), state, groomed: items.some((x) => x.groomed), parts: items };
}

/**
 * Feed entries matched to the map's lifts and runs by name: `lift` and `trail` map an index in resort.lifts or
 * resort.trails to its entry. A name only matches when it points to one map name; every segment of a run with that
 * name gets the entry. `aliases` (resort id → feed name → map name) settles names the rules cannot.
 */
export function matchLive(resort, status, aliases = LIVE_ALIASES) {
  const out = { lift: new Map(), trail: new Map(), unmatched: [] };
  if (!resort || !status || status.assumed) return out;
  const alias = aliases[resort.id] || {};
  for (const [kind, list, feed] of [['lift', resort.lifts, status.lifts], ['trail', resort.trails, status.trails]]) {
    const items = list.filter((x) => x.name && !x.hide);
    const ours = kind === 'lift' ? letterless(items.map((x) => x.name)) : String;
    const theirs = kind === 'lift' ? letterless(feed.map((x) => x.name)) : String;
    const tiers = [0, 1, 2, 3, 4, 5].map((i) => {
      const m = new Map();
      for (const x of items) { const k = keys(ours(x.name), kind)[i]; if (k) (m.get(k) || m.set(k, new Set()).get(k)).add(x.name); }
      return m;
    });
    // names that differ only in spelling ("Alarm Clock", "Alarm CLock") count as one
    const one = (names) => new Set([...names].map((n) => compact(plainName(n)))).size === 1;
    const byName = new Map(), tierOf = new Map();
    const put = (name, f, tier) => {
      // a looser match never joins a map name that already has a closer one ("North Star" beside "Lower North Star")
      const was = tierOf.get(name);
      if (was != null && (was < CLOSE_TIERS) !== (tier < CLOSE_TIERS)) { if (tier >= CLOSE_TIERS) return; byName.set(name, []); }
      tierOf.set(name, Math.min(was ?? tier, tier));
      (byName.get(name) || byName.set(name, []).get(name)).push(f);
    };
    for (const listed of feed) {
      // only a list that gives the types (LiftRadar) is checked by type
      const f = listed.type ? { ...listed, liftType: typeOf(listed) } : listed;
      let names = null, tier = -1;
      const named = [alias[f.name] ?? []].flat().filter((n) => items.some((x) => x.name === n));
      if (named.length) { names = named; tier = 0; }
      else {
        const ks = keys(theirs(f.name), kind);
        const fits = (n, i) => (i < CLOSE_TIERS || kind !== 'lift' || sameNumber(ours(n), theirs(f.name))) && items.some((x) => x.name === n && sameType(x, f));
        for (let i = 0; i < ks.length && !names; i++) {
          const hit = [...tiers[i].get(ks[i]) || []].filter((n) => fits(n, i));
          if (hit.length && one(hit)) { names = hit; tier = i; }
        }
      }
      if (!names) { out.unmatched.push(f.name); continue; }
      for (const name of names) put(name, { ...f, tier }, tier);
    }
    for (const x of items) {
      const own = (byName.get(x.name) || []).filter((f) => sameType(x, f));
      if (own.length) out[kind].set(x.id, combine(own));
    }
  }
  return out;
}

/** The map's ids ("l3", "t12") the resort reports closed, for drawing (and, if the skier asks, directions). */
export function shutIds(match) {
  const ids = new Set();
  for (const [i, x] of match.lift) if (SHUT.has(x.state)) ids.add('l' + i);
  for (const [i, x] of match.trail) if (SHUT.has(x.state)) ids.add('t' + i);
  return ids;
}

/** "12 of 18 lifts open": open, partly open and ski-school-only count as open. */
export function counts(status) {
  const n = (list) => ({ open: list.filter((x) => RUNNING.has(x.state)).length, all: list.length });
  return { lifts: n(status.lifts || []), trails: n(status.trails || []) };
}

/**
 * Feed names that the rules above cannot match to the map's names, checked against each resort's lifts (feed name →
 * map name, or several when the feed does not say which section it means; their states are then combined).
 */
export const LIVE_ALIASES = {
  stratton: { Gondola: 'Summit Gondola' },
  steamboat: { 'Wild Blue Gondola Lower': 'Wild Blue Gondola I', 'Wild Blue Gondola Upper': 'Wild Blue Gondola II' },
  'winter-park': { Cabriolet: 'Village Cabriolet', Endeavour: 'Endeavor', 'Hi-Lonesome Express': 'High Lonesome Express' },
  'deer-valley': { 'East Village Gondola': ['East Village Gondola I', 'East Village Gondola II'], 'East Village Gondola Mid Station': ['East Village Gondola I', 'East Village Gondola II'] },
  mammoth: { 'Panorama Lower': 'Panorama Gondola Lower', 'Panorama Upper': 'Panorama Gondola Upper' },
  'palisades-tahoe': {
    Funitel: 'Gold Coast Funitel', 'Summit Express': 'Summit Six',
    'Base to Base Gondola to Alpine': 'Base to Base Gondola', 'Base to Base Gondola to Palisades': 'Base to Base Gondola',
  },
  'mont-tremblant-mont-tremblant': {
    'Télécabine Casino Express': 'Casino Express', 'Le Soleil': 'Soleil Express', 'Tapis Magique Onésime': 'Onésime',
    'Tapis Magique Orée': 'Orée', 'Tapis Magique Équilibre 1': 'Équilibre I', 'Tapis Magique Équilibre 2': 'Équilibre II',
    'St-Bernard': 'Saint-Bernard',
  },
  'bear-mountain': { 'Chair 5': 'Midway Chair 5' },
  'snow-summit': { 'Chair 1': 'Chair 1 East-Mountain Xpress', 'Chair 2': 'Chair 2 All-Mountain Xpress' },
  'gressoney-saint-jean': { 'WEISSMATTEN prima tratta': 'Weissmatten', 'WEISSMATTEN seconda tratta': 'Weissmatten' },
  'oppdal-skisenter': { 'L. Barneheisen': 'Barneheis' },   // the one at Stølen (626 to 656 m), not Barneheisen at Vangslia
  'june-mountain': { Bodie: 'Bodle' },   // the map's spelling is a typo of the resort's
  'arapahoe-basin': {
    '4th Alley (West Alley)': '4th Alley', "1st Alley - David's Run": "David's Run",
    'SG 1': 'Steep Gully 1', 'SG 2': 'Steep Gully 2', 'SG 3': 'Steep Gully 3', 'SG 4': 'Steep Gully 4', 'SG 5': 'Steep Gully 5',
    'Tree Chutes 1-8': ['1st Tree Chute', '2nd Tree Chute', '3rd Tree Chute', '4th Tree Chute', '5th Tree Chute', '6th Tree Chute', '7th Tree Chute', '8th Tree Chute'],
  },
};

/** 'YYYY-MM-DDTHH:MM' at the mountain: the feed's own local time, or else its update time in the mountain's time zone. */
export function liveLocalTime(status, tz) {
  if (status?.local) return status.local;
  const ms = Date.parse(status?.updatedAt);
  if (!Number.isFinite(ms)) return '';
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  } catch {
    return new Date(ms).toISOString().slice(0, 16);
  }
}
