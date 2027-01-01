// The official avalanche danger level for a mountain (issue #1055): GET /api/avalanche/<id>. Free for everyone.
// Only services whose own terms allow reuse in a commercial app are asked (table in docs/FORECAST_SOURCES.md, "Avalanche
// bulletins"). We pass on what the bulletin says and never work a level out: a bulletin that is late, over, unreadable or
// has one value we do not know gives no level at all. The mountain's regions come from tools/avalanche_regions.mjs.
import REGIONS from './avalanche-regions.json';
import { UA, localParts } from './weather-util.js';
import { count } from './usage.js';

const TTL_S = 600;              // a bulletin can be corrected at any time: look again after 10 minutes
const FAIL_TTL_S = 60;          // after a failure the service is left alone this long
const TIMEOUT_MS = 8000;
const MAX_BYTES = 8e6;          // the Swiss file is 2 MB
const NEXT_MS = 36 * 3600e3;    // tomorrow's bulletin is sent along once it is out
const MOST = 6;                 // bulletins sent for one region
const LONGEST_MS = 8 * 864e5;
const LEVELS = { low: 1, moderate: 2, considerable: 3, high: 4, very_high: 5, no_rating: 0, no_snow: 0 };
const PARTS = ['all_day', 'earlier', 'later'];
const REGION = /^[A-Z]{2}-[A-Z0-9-]{2,20}$/;

const fail = (what) => { throw new Error(`avalanche bulletin: ${what}`); };

function height(v) {
  if (v == null) return null;
  if (v === 'treeline') return v;
  return /^\d{1,4}$/.test(String(v)) ? Number(v) : fail('height');
}

function rating(r) {
  const level = Object.hasOwn(LEVELS, r?.mainValue) ? LEVELS[r.mainValue] : fail('level');
  const part = r.validTimePeriod ?? 'all_day';
  if (!PARTS.includes(part)) fail('time of day');
  return { level, above: height(r.elevation?.lowerBound), below: height(r.elevation?.upperBound), part };
}

function entry(region, name, from, to, published, ratings) {
  if (!REGION.test(region) || typeof name !== 'string' || !name || name.length > 120) fail('region');
  if (!(to > from) || to - from > LONGEST_MS) fail('time');
  if (!ratings.length || ratings.length > 8) fail('levels');
  return { region, name, from, to, published: Number.isFinite(published) ? published : null, ratings };
}

/** One entry, or none when a part of it is not what we know (logged): never half a bulletin. */
function tryEntry(make) {
  try { return [make()].flat(); } catch (e) { console.error(e.message); return []; }
}

/** The bulletins of a CAAML v6 JSON file (Switzerland, Austria, Italy), one entry a region. */
export function readCaaml(body) {
  if (!Array.isArray(body?.bulletins)) fail('no list');
  return body.bulletins.flatMap((b) => tryEntry(() => {
    const ratings = [...new Map((b.dangerRatings ?? []).map(rating).map((r) => [JSON.stringify(r), r])).values()];
    return b.regions.map((r) => entry(r.regionID, r.name, Date.parse(b.validTime?.startTime), Date.parse(b.validTime?.endTime), Date.parse(b.publicationTime), ratings));
  }));
}

/** NVE writes Norwegian local time with no zone. */
function osloMs(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?$/.test(s)) return NaN;
  const utc = Date.parse(`${s.slice(0, 16)}:00Z`), p = localParts(utc, 'Europe/Oslo');
  return 2 * utc - Date.parse(`${p.date}T${String(p.hour).padStart(2, '0')}:${p.min}:00Z`) + Number(s.slice(17)) * 1000;
}

/** The warnings of NVE's API (Norway). A tendency for a later day is not a bulletin yet and is left out. */
export function readNve(body) {
  if (!Array.isArray(body)) fail('no list');
  return body.filter((w) => w?.IsTendency !== true).flatMap((w) => tryEntry(() => {
    const level = /^[0-5]$/.test(String(w.DangerLevel)) ? Number(w.DangerLevel) : fail('level');
    return entry(`NO-${w.RegionId}`, w.RegionName, osloMs(w.ValidFrom), osloMs(w.ValidTo), osloMs(w.PublishTime), [{ level, above: null, below: null, part: 'all_day' }]);
  }));
}

const day = (ms) => localParts(ms, 'Europe/Oslo').date;
const caaml = (provider, url) => ({ provider, url: () => url, read: readCaaml });
const euregio = (file) => caaml('euregio', `https://avalanche.report/bulletins/latest/${file}_en_CAAMLv6.json`);
const aineva = (file) => caaml('aineva', `https://bollettini.aineva.it/albina_files/latest/${file}_en_CAAMLv6.json`);

/** Where a region's bulletin is: by the start of its number. One file holds a whole country or province, so all its mountains share one request. */
export const FEEDS = {
  CH: caaml('slf', 'https://aws.slf.ch/api/bulletin/caaml/en/json'),
  NO: { provider: 'nve', url: (now) => `https://api01.nve.no/hydrology/forecast/avalanche/v6.3.2/api/Warning/All/2/${day(now)}/${day(now + 864e5)}`, read: readNve },
  'AT-07': euregio('EUREGIO'), 'IT-32': euregio('EUREGIO'), 'AT-02': euregio('AT-02'),
  'IT-21': aineva('IT-21'), 'IT-23': aineva('IT-23'), 'IT-25': aineva('IT-25'), 'IT-34': aineva('IT-34'), 'IT-36': aineva('IT-36'),
};
export const feedOf = (region) => FEEDS[region.slice(0, 5)] ?? FEEDS[region.slice(0, 2)] ?? null;

async function download(feed, url) {
  count('out:weather');
  const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) fail(`answered ${res.status}`);
  return feed.read(JSON.parse(await readText(res)));
}

/** The answer's text, given up as soon as it passes the limit, whatever length it claims to have. */
async function readText(res) {
  const reader = res.body?.getReader() ?? fail('empty'), utf8 = new TextDecoder();
  let bytes = 0, text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + utf8.decode();
    bytes += value.byteLength;
    if (bytes > MAX_BYTES) { reader.cancel().catch(() => {}); fail('too long'); }
    text += utf8.decode(value, { stream: true });
  }
}

/** The entries at `url` from Cloudflare's cache, else from the service; null when the service failed. Only this short copy is kept. */
async function entries(feed, url) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(`https://avalanche.invalid/v1/${encodeURIComponent(url)}`);
  const hit = cache && (await cache.match(key));
  if (hit) return hit.json();
  let list = null;
  try { list = await download(feed, url); } catch (e) { console.error('avalanche bulletin failed', { provider: feed.provider, message: e.message }); }
  if (cache) await cache.put(key, new Response(JSON.stringify(list), { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${list ? TTL_S : FAIL_TTL_S}` } }));
  return list;
}

/**
 * The region's bulletins that hold now or start within 36 hours, by start time. One gives way only to a bulletin that was published
 * later, ends at the same time or later, and has the same start or holds now as well. Otherwise both stay, so the higher level is
 * never hidden.
 * More than MOST is no answer we understand: no level.
 */
export function pick(list, region, now) {
  const open = (list ?? []).filter((e) => e.region === region && e.to > now && e.from <= now + NEXT_MS);
  const replaced = (e) => open.some((f) => e.published != null && f.published > e.published && f.to >= e.to && (f.from === e.from || (e.from <= now && f.from <= now)));
  const left = new Map(open.filter((e) => !replaced(e)).map((e) => [JSON.stringify([e.from, e.to, e.ratings]), e]));
  return left.size > MOST ? [] : [...left.values()].sort((x, y) => x.from - y.from || x.to - y.to);
}

const respond = (body, maxAge) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${maxAge}` } });

/**
 * { bulletins: [{ region, name, provider, from, to, ratings: [{ level 0-5, above, below, part }] }] }: for every region the
 * mountain lies in, the summit's first, the bulletins that hold now or start within 36 hours. No `ratings`: no level is available.
 * `missing`: that part lies in a region whose level we may not show. An empty list: no service we may show.
 */
export async function avalancheResponse(id, now = Date.now(), { names, places } = REGIONS) {
  const regions = Object.hasOwn(places, id) ? places[id].split(' ') : [];
  if (!regions.length) return respond({ bulletins: [] }, 86400);
  const files = new Map();   // the regions of one mountain are mostly in the same file: ask for it once
  const bulletins = (await Promise.all(regions.map(async (region) => {
    const feed = feedOf(region), name = names[region];
    if (!feed) return { region, name, missing: true };
    const url = feed.url(now);
    if (!files.has(url)) files.set(url, entries(feed, url));
    const found = pick(await files.get(url), region, now);
    if (!found.length) return { region, name, provider: feed.provider };
    return found.map((b) => ({ region, name: b.name, provider: feed.provider, from: b.from, to: b.to, ratings: b.ratings }));
  }))).flat();
  // the phone and the network may keep an answer, but never past the end of a bulletin in it
  const ends = Math.min(...bulletins.filter((b) => !b.missing).map((b) => (b.to ? (b.to - now) / 1000 : FAIL_TTL_S)));
  return respond({ bulletins }, Math.max(0, Math.floor(Math.min(300, ends))));
}
