import { RESORT_RE } from './evidence.js';
import { SITES, forecastRows, historyAnswer, pendingRows } from './history.js';
import { measuredFor, overlay } from './obs/index.js';
import { outlookFor } from './sources/outlook.js';
import { geosphereModel, meteoswissSecond, modelSnowFor, modelsFor } from './sources/models.js';
import { geosphereNwp } from './sources/geosphere-nwp.js';
import { snowpackFor } from './sources/snodas.js';
import { inca } from './obs/inca.js';
import { resortPlace } from './catalog.js';
import { siteObservations } from './observations.js';
import { forecast, placeFrom } from './weather.js';
import { ensembleForResponse, hasEnsemble, meteoswissModel } from './meteoswiss.js';

const RECORD_GATE_S = 1800;
const FRESH_CACHE = 'public, max-age=900';
const PASS_CACHE = 'private, max-age=900'; // an answer with a part of the pass: kept by that phone only
const STALE_CACHE = 'public, max-age=60';
const HISTORY_CACHE = 'public, max-age=300';

const respond = (data, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': cache } });
const store = (env, id) => env.FORECASTHIST.get(env.FORECASTHIST.idFromName(id));
export const ENSEMBLE_STORE = '_meteoswiss';
const watchedId = (url) => (RESORT_RE.test(url.searchParams.get('id') || '') ? url.searchParams.get('id') : null);

const gateKey = (id, now) => new Request(`https://history.invalid/gate/${id}/${Math.floor(now / (RECORD_GATE_S * 1000))}`);
const edgeCache = () => (typeof caches !== 'undefined' ? caches.default : null);

const WARM_S = 300;
const warmKey = (url) => {
  const p = placeFrom(url);
  return p.error ? null : new Request(`https://weather.invalid/warm/${[p.lat, p.lon, p.blat, p.blon].map((v) => v.toFixed(4)).join('/')}/${Math.round(p.top)}/${Math.round(p.base)}`);
};

async function coldAndRefused(url, allow) {
  const key = allow && warmKey(url);
  if (!key) return false;
  const cache = edgeCache();
  if (cache && (await cache.match(key))) return false;
  return !(await allow());
}

async function markWarm(url) {
  const key = warmKey(url);
  if (key) await edgeCache()?.put(key, new Response('1', { headers: { 'cache-control': `max-age=${WARM_S}` } }));
}

async function gateClosed(id, now) {
  const cache = edgeCache();
  return Boolean(cache && (await cache.match(gateKey(id, now))));
}

async function closeGate(id, now) {
  await edgeCache()?.put(gateKey(id, now), new Response('1', { headers: { 'cache-control': `max-age=${RECORD_GATE_S}` } }));
}

/** The weather request is for exactly the listed place, as the app sends it: same points and time zone, heights rounded to metres. */
export function samePlace(listed, asked) {
  return ['lat', 'lon', 'blat', 'blon', 'tz'].every((k) => listed[k] === asked[k])
    && Math.round(listed.top) === asked.top && Math.round(listed.base) === asked.base;
}

/**
 * The request is for the listed place give or take 1 km: the map's own points differ from the Forecast's by a few metres
 * (0.55 km at most over the 1,346 maps in December 2026). Good enough for the rough outlook, which is worked out for the
 * listed place, never for what is recorded or scored.
 */
export function nearPlace(listed, asked) {
  const km = (a, b, c, d) => Math.hypot((a - c) * 111.2, (b - d) * 111.2 * Math.cos(a * Math.PI / 180));
  return listed.tz === asked.tz && km(listed.lat, listed.lon, asked.lat, asked.lon) <= 1 && km(listed.blat, listed.blon, asked.blat, asked.blon) <= 1
    && Math.abs(listed.top - asked.top) <= 100 && Math.abs(listed.base - asked.base) <= 100;
}

async function observationsFor(site, now, observe) {
  try {
    return (await observe(site, now)).rows;
  } catch (e) {
    console.error('observations failed', { message: e.message });
    return [];
  }
}

/** Writes one fetched forecast (and, in the USA, the stations' measurements) into the resort's store.
 *  pendingToo: also keep the forecast hours still ahead for a US resort, so its history has no gaps between recordings. */
async function recordResult(env, listed, result, now, observe, pendingToo = false, target = store(env, listed.id)) {
  const { lat, lon, top, base, blat, blon } = listed.place;
  const { grid, summit, base: basePoints } = result.hours;
  const issuedAt = Date.parse(result.issuedAt);
  const tag = { issuedMs: issuedAt, source: result.source, model: result.model, now };
  const observing = result.source === 'nws';
  const [summitObs, baseObs] = await Promise.all([
    observing ? observationsFor({ lat, lon, alt: top }, now, observe) : [],
    observing ? observationsFor({ lat: blat, lon: blon, alt: base }, now, observe) : [],
  ]);
  const weather = { ...result };
  delete weather.hours;
  return target.record({
    id: listed.id, place: listed.place, source: result.source, model: result.model, issuedAt, fetchedAt: Date.parse(result.fetchedAt), ms0: grid[0],
    forecast: { summit: forecastRows(summit, grid, tag), base: forecastRows(basePoints, grid, tag) }, observed: { summit: summitObs, base: baseObs }, weather,
    pending: observing && !pendingToo ? undefined : { summit: pendingRows(summit, grid, tag), base: pendingRows(basePoints, grid, tag) },
  }, now);
}

async function capture(env, id, url, result, now, observe, resolve) {
  try {
    const listed = await resolve(env, id, now);
    if (!listed || !samePlace(listed.place, placeFrom(url))) return;
    if (await gateClosed(listed.id, now)) return;
    if (!(await store(env, listed.id).due(now))) {
      await closeGate(listed.id, now);
      return;
    }
    const outcome = await recordResult(env, listed, result, now, observe);
    if (outcome.recorded) await closeGate(listed.id, now);
  } catch (e) {
    console.error('history capture failed', { id, message: e.message });
  }
}

// ---- the history keeper (issue #186): records the mapped mountains on a schedule, whether or not anyone is looking

const KEEP_EVERY_MS = 5 * 60e3;
/** Every mapped mountain is recorded at least this often: 9 hours is 108 runs of the 5 minute job (issue #551). */
export const KEEP_ROUND_HOURS = 9;
export const KEEP_MIN_PER_RUN = 4;
/**
 * At most this many a run: each is a Durable Object call from the scheduled run, which also reads MeteoSwiss, inside the
 * free plan's 50 outside requests per invocation; 24 a run is about 6,900 recordings a day (docs/FORECAST_HISTORY.md).
 */
export const KEEP_MAX_PER_RUN = 24;

/** Mountains recorded per run, following the length of the list: 1,343 mapped mountains take 13 a run (a round of 8.6 h). */
export const keepPerRun = (n) => Math.min(KEEP_MAX_PER_RUN, Math.max(KEEP_MIN_PER_RUN, Math.ceil(n / ((KEEP_ROUND_HOURS * 3600e3) / KEEP_EVERY_MS))));

/** Which ids a run takes: the list is walked in order, `per` at a time, by the run's 5 minute slot. */
export function keepSlice(ids, now, per = keepPerRun(ids.length)) {
  if (!ids.length) return [];
  const start = (Math.floor(now / KEEP_EVERY_MS) * per) % ids.length;
  return [...new Set(Array.from({ length: Math.min(per, ids.length) }, (_, k) => ids[(start + k) % ids.length]))];
}

/**
 * Fetch and record one listed resort's forecast now. Runs inside that resort's own Durable Object (ForecastHistory.keep),
 * which passes itself as `here` so the gate and the record need no extra call (an id that resolves to another resort
 * through an alias goes to that resort's store).
 */
export async function keepResort(env, id, now = Date.now(), { forecastFn = forecast, observe = siteObservations, resolve = resortPlace, here = null } = {}) {
  try {
    const listed = await resolve(env, id, now);
    if (!listed) return { id, kept: false, why: 'not on the resort list' };
    const target = here && listed.id === id ? here : store(env, listed.id);
    if (!(await target.due(now))) return { id, kept: false, why: 'recorded in the last 30 minutes' };
    const p = listed.place, url = new URL('https://keeper.invalid/api/weather');
    for (const [k, v] of Object.entries({ lat: p.lat, lon: p.lon, blat: p.blat, blon: p.blon, top: Math.round(p.top), base: Math.round(p.base), tz: p.tz })) url.searchParams.set(k, v);
    const result = await forecastFn(url, now);
    if (result.error) return { id, kept: false, why: result.error };
    const outcome = await recordResult(env, listed, result, now, observe, true, target);
    return { id, kept: !!outcome.recorded, why: outcome.reason };
  } catch (e) {
    console.error('history keeper failed', { id, message: e.message });
    return { id, kept: false, why: e.message };
  }
}

/**
 * One run of the keeper: the next few mapped mountains, each fetched and recorded by its own Durable Object. Calls running
 * at the same time inside one object share that object's allowance of outside requests (50 on the free plan, and every
 * cache lookup counts): when all four went through one shared object, about two in three failed with "Too many
 * subrequests" (December 2026). One mountain takes about 30 with a cold cache.
 */
export async function keepHistory(env, ids, now = Date.now()) {
  const out = await Promise.all(keepSlice(ids, now).map((id) => store(env, id).keep(id, now).catch((e) => ({ id, kept: false, why: e.message }))));
  const missed = out.filter((o) => !o.kept);
  if (missed.length) console.log('history keeper', JSON.stringify(missed));
  return out;
}

async function lastGood(env, id, now) {
  try {
    const last = await store(env, id).lastGood(now);
    return last && { ...last, alerts: [] };
  } catch (e) {
    console.error('last good forecast unavailable', { id, message: e.message });
    return null;
  }
}

/**
 * GET /api/weather. With `&id=<resort id>` of a resort on the server-side list (and a request for that resort's own place)
 * the forecast also feeds that resort's 72 hour history and archive. With `&stale=1` as well, when no source answers the
 * last good forecast is served, labelled stale with its age; without it the answer is a 502 as before.
 * With `&outlook=1` the answer also has `outlook` (days 8 to 15, null when there is none) when `pass()` says the request
 * comes from an account with a pass. Everyone else's answer is the shared one, and `pass` is not asked without it.
 */
export async function weatherResponse(url, env, ctx, { forecastFn = forecast, observe = siteObservations, now = Date.now(), resolve = resortPlace, allow = null, pass = null } = {}) {
  const id = watchedId(url);
  const asksOutlook = url.searchParams.get('outlook') === '1';
  if (await coldAndRefused(url, allow)) return respond({ error: 'too_many' }, 429);
  let result;
  try {
    result = await forecastFn(url, now);
  } catch (e) {
    console.error('weather source failed', { id, message: e.message });
    const stale = id && url.searchParams.get('stale') === '1' ? await staleFor(env, id, url, now, resolve) : null;
    return stale ? respond(stale, 200, STALE_CACHE) : respond({ error: 'The weather service did not answer.' }, 502);
  }
  if (result.error) return respond({ error: result.error }, result.status);
  if (allow) ctx.waitUntil(markWarm(url).catch(() => {}));
  if (id && env.FORECASTHIST) ctx.waitUntil(capture(env, id, url, result, now, observe, resolve));
  const out = { ...result };
  delete out.hours;
  const withPass = asksOutlook && await mayHaveOutlook(pass);
  const [ensemble, models, snowpack, modelSnow, outlook] = id ? await Promise.all([hasEnsemble(id) && env.FORECASTHIST ? ensembleFor(env, id, url, now, resolve) : null, secondModels(env, id, url, result, now, resolve), snowpackOf(env, id, url, now, resolve), modelSnowOf(env, id, url, now, resolve), withPass ? outlookOf(env, id, url, now, resolve) : null]) : [null, [], null, null, null];
  if (ensemble) out.ensemble = ensemble;
  if (models.length) out.models = models;
  out.snowpack = snowpack;
  out.modelSnow = modelSnow;
  if (withPass) out.outlook = outlook;
  return respond(out, 200, withPass ? PASS_CACHE : asksOutlook ? 'no-store' : FRESH_CACHE);
}

/** Never lets the forecast fail: when the accounts do not answer, it goes out without the outlook. */
async function mayHaveOutlook(pass) {
  try {
    return !!pass && await pass();
  } catch (e) {
    console.error('outlook pass check failed', { message: e.message });
    return false;
  }
}

/** Second forecast models (issue #555) for a resort on the list, asked for its own listed place; [] on any failure. */
async function secondModels(env, id, url, result, now, resolve) {
  try {
    const listed = await resolve(env, id, now);
    if (!listed || !samePlace(listed.place, placeFrom(url)) || !result.hours?.grid) return [];
    const { grid } = result.hours;
    const labels = result.summit.hourly.time;
    const [global, at, ch] = await Promise.all([
      modelsFor(env, listed, result.family, grid, labels, now),
      geosphereModel(listed, result.family, grid, labels, geosphereNwp, inca.covers).catch(() => null),
      env.FORECASTHIST && hasEnsemble(listed.id) && result.family !== 'icon_ch'
        ? store(env, ENSEMBLE_STORE).ensembleFor(listed.id, now).then((r) => meteoswissSecond(r, grid, labels, meteoswissModel), () => null)
        : null,
    ]);
    return [...global, at, ch].filter(Boolean);
  } catch (e) {
    console.error('second models failed', { id, message: e.message });
    return [];
  }
}

/**
 * Estimated snow on the ground from the SNODAS analysis (issue #562, US resorts only), for a resort on the list asked for
 * its own listed place; null otherwise or on any failure. An estimate: never the measured depth of /api/history.
 */
async function snowpackOf(env, id, url, now, resolve) {
  try {
    const listed = await resolve(env, id, now);
    return listed && samePlace(listed.place, placeFrom(url)) ? await snowpackFor(env, listed.id, now) : null;
  } catch (e) {
    console.error('snowpack failed', { id, message: e.message });
    return null;
  }
}

/**
 * GFS's snowfall of the last 14 days (score 2.1.0, issue #582) for a resort on the list asked for its own listed place;
 * null otherwise or on any failure. It dates the snow age for every mountain; it is never shown as a number.
 */
async function modelSnowOf(env, id, url, now, resolve) {
  try {
    const listed = await resolve(env, id, now);
    return listed && samePlace(listed.place, placeFrom(url)) ? await modelSnowFor(env, listed.id, listed.place.tz, now) : null;
  } catch (e) {
    console.error('model snow failed', { id, message: e.message });
    return null;
  }
}

/** The rough outlook for days 8 to 15 (issue #1014) for a resort on the list asked for its own place, near enough (nearPlace); null otherwise. */
async function outlookOf(env, id, url, now, resolve) {
  try {
    const listed = await resolve(env, id, now);
    return listed && nearPlace(listed.place, placeFrom(url)) ? await outlookFor(env, listed, now) : null;
  } catch (e) {
    console.error('outlook failed', { id, message: e.message });
    return null;
  }
}

/** MeteoSwiss ranges for days 6 to 8 (issue #57): only for a Swiss resort on the list, asked for its own listed place. */
async function ensembleFor(env, id, url, now, resolve) {
  try {
    const listed = await resolve(env, id, now);
    if (!listed || !hasEnsemble(listed.id) || !samePlace(listed.place, placeFrom(url))) return null;
    const record = await store(env, ENSEMBLE_STORE).ensembleFor(listed.id, now);
    return record ? ensembleForResponse(record, listed.place.tz) : null;
  } catch (e) {
    console.error('ensemble read failed', { id, message: e.message });
    return null;
  }
}

async function staleFor(env, id, url, now, resolve) {
  const listed = await resolve(env, id, now);
  const asked = placeFrom(url);
  return listed && !asked.error && samePlace(listed.place, asked) ? lastGood(env, listed.id, now) : null;
}

async function storedRows(env, id, now) {
  try {
    return env.FORECASTHIST ? await store(env, id).historyRows(now) : null;
  } catch (e) {
    console.error('history read failed', { id, message: e.message });
    return { failed: true };
  }
}

async function measured(env, listed, now, measure) {
  try {
    return await measure(env, listed, now);
  } catch (e) {
    console.error('measured history failed', { id: listed.id, message: e.message });
    return null;
  }
}

/**
 * GET /api/history/<id>: the last 96 hours of a listed resort, in `/api/weather`'s shape. The hours outside sources
 * measured (issue #555, worker/obs/) are laid over the rows the resort's store kept, so a resort nobody recorded still has
 * a measured history, and `snowDepth` is the nearest suitable station's snow depth (null when none is measured nearby).
 */
export async function historyResponse(id, env, now = Date.now(), resolve = resortPlace, { measure = measuredFor } = {}) {
  const listed = await resolve(env, id, now);
  if (!listed) return respond({ error: 'No history for this resort yet.' }, 404);
  const [stored, got] = await Promise.all([storedRows(env, listed.id, now), measured(env, listed, now, measure)]);
  const hasMeasured = got && SITES.some((s) => got[s]?.length);
  if (stored?.failed && !hasMeasured && !got?.depth) return respond({ error: 'History is not available right now.' }, 502);
  const hasStored = stored && !stored.failed && SITES.some((x) => stored[x]?.length);
  if (!hasStored && !hasMeasured && !got?.depth) return respond({ error: 'No history for this resort yet.' }, 404);
  const bySite = Object.fromEntries(SITES.map((s) => [s, overlay((hasStored && stored[s]) || [], got?.[s] ?? []).filter((r) => r.ms <= now)]));
  const body = historyAnswer(bySite, stored?.tz ?? listed.place.tz, now);
  return respond({ id: listed.id, ...body, snowDepth: got?.depth ?? null, measuredSources: got?.sources ?? [] }, 200, HISTORY_CACHE);
}
