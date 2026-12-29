// The server's half of powder alerts (issue #1020, docs/POWDER_ALERTS.md): who follows which mountain, kept in the
// Accounts store, and the evening check. The rule itself is src/powder.js.
import { decide, nextMorning, reaches, snowByMorning, validAmount, MAX_MOUNTAINS, MORNING_HOUR } from '../src/powder.js';
import { RESORT_RE } from './evidence.js';
import { localParts } from './weather-util.js';
import { cleanSub, pushKeys, sendPush } from './webpush.js';

/** The evening at the mountain: from 18:00 up to 21:00. */
export const EVENING = [18, 21];
export const MOUNTAINS_PER_RUN = 8;    // each is one Durable Object call of the five-minute job
export const MESSAGES_PER_CALL = 40;   // under the 50 outside requests one call may make
const REFRESH_HOURS = 6;
const HOUR = 3600e3;

/** One phone's request, checked: {sub, ids, cm}, or null. */
export function cleanFollow(b) {
  const sub = cleanSub(b?.sub), ids = [...new Set(Array.isArray(b?.ids) ? b.ids : [])];
  if (!sub || !validAmount(b.cm) || !ids.length || ids.length > MAX_MOUNTAINS || !ids.every((id) => typeof id === 'string' && RESORT_RE.test(id))) return null;
  return { sub, ids, cm: b.cm };
}

// ---------- the records, in the Accounts store's database
/** One record per signed-in device; the ids of followed mountains apart, so the job reads a short list with no person in it. */
export function powderTables(sql) {
  sql.exec(`
    CREATE TABLE IF NOT EXISTS powder (session TEXT PRIMARY KEY, account TEXT, endpoint TEXT, p256dh TEXT, auth TEXT, cm REAL);
    CREATE TABLE IF NOT EXISTS powder_follow (resort TEXT, session TEXT, last TEXT, PRIMARY KEY (resort, session));
    CREATE INDEX IF NOT EXISTS idx_powder_follow_session ON powder_follow(session);
    CREATE TABLE IF NOT EXISTS powder_resorts (resort TEXT PRIMARY KEY, done TEXT, tried INTEGER DEFAULT 0);
  `);
}
const rows = (sql, q, ...args) => [...sql.exec(q, ...args)];

/** Delete the records of devices that are not signed in any more, and mountains nobody follows. */
export function powderTidy(sql) {
  if (!rows(sql, 'SELECT 1 FROM powder LIMIT 1').length && !rows(sql, 'SELECT 1 FROM powder_resorts LIMIT 1').length) return;
  sql.exec('DELETE FROM powder WHERE session NOT IN (SELECT hash FROM sessions)');
  sql.exec('DELETE FROM powder_follow WHERE session NOT IN (SELECT session FROM powder)');
  sql.exec('DELETE FROM powder_resorts WHERE resort NOT IN (SELECT resort FROM powder_follow)');
}

/** Keep one device's choices, replacing its earlier ones and those of an earlier sign-in in the same browser. What was
 *  already told about a mountain stays known. */
export function powderSave(sql, session, account, { sub, ids, cm }) {
  const told = new Map(rows(sql, 'SELECT f.resort, f.last FROM powder_follow f JOIN powder p ON p.session = f.session WHERE (p.session = ? OR p.endpoint = ?) AND f.last IS NOT NULL ORDER BY f.last', session, sub.endpoint).map((r) => [r.resort, r.last]));
  sql.exec('DELETE FROM powder WHERE session = ? OR endpoint = ?', session, sub.endpoint);
  sql.exec('DELETE FROM powder_follow WHERE session NOT IN (SELECT session FROM powder)');
  sql.exec('INSERT INTO powder VALUES (?, ?, ?, ?, ?, ?)', session, account, sub.endpoint, sub.p256dh, sub.auth, cm);
  for (const id of ids) {
    sql.exec('INSERT INTO powder_follow VALUES (?, ?, ?)', id, session, told.get(id) ?? null);
    sql.exec('INSERT INTO powder_resorts (resort) VALUES (?) ON CONFLICT (resort) DO UPDATE SET done = NULL', id);
  }
  powderTidy(sql);
}

export function powderDelete(sql, session) {
  sql.exec('DELETE FROM powder WHERE session = ?', session);
  powderTidy(sql);
}

/**
 * Who is to be told about this mountain's snow now, at most `limit`, marked as told: [{session, endpoint, p256dh, auth}].
 * hasPass(account) is asked only for those the snow is news to; without a pass the record goes. When everyone has been
 * looked at the mountain is done for the evening.
 */
export function powderClaim(sql, resort, morning, snow, hasPass, limit = MESSAGES_PER_CALL) {
  const out = [], ended = [];
  let unknown = !snow, more = false;
  for (const r of unknown ? [] : rows(sql, 'SELECT f.session, f.last, p.account, p.endpoint, p.p256dh, p.auth, p.cm FROM powder_follow f JOIN powder p ON p.session = f.session WHERE f.resort = ?', resort)) {
    if (r.last === morning) continue;
    const d = decide(snow, r.cm, morning, r.last);
    if (reaches(snow, r.cm) === 'unknown') { unknown = true; continue; }
    if (d.alert) {
      if (out.length >= limit) { more = true; break; }
      if (!hasPass(r.account)) { ended.push(r.session); continue; }
      out.push({ session: r.session, endpoint: r.endpoint, p256dh: r.p256dh, auth: r.auth });
    }
    if (d.last !== r.last) sql.exec('UPDATE powder_follow SET last = ? WHERE resort = ? AND session = ?', d.last, resort, r.session);
  }
  for (const s of ended) sql.exec('DELETE FROM powder WHERE session = ?', s);
  if (!unknown && !more) sql.exec('UPDATE powder_resorts SET done = ? WHERE resort = ?', morning, resort);
  if (ended.length) powderTidy(sql);
  return out;
}

/** After sending: addresses that no longer exist are deleted; what did not get through is tried again in a later run. */
export function powderSent(sql, resort, { gone = [], later = [] }) {
  for (const s of gone) sql.exec('DELETE FROM powder WHERE session = ?', s);
  for (const s of later) sql.exec('UPDATE powder_follow SET last = NULL WHERE resort = ? AND session = ?', resort, s);
  if (later.length) sql.exec('UPDATE powder_resorts SET done = NULL WHERE resort = ?', resort);
  if (gone.length) powderTidy(sql);
}

// ---------- the evening
/** The followed mountains to handle now: evening there, not done for tomorrow, the longest waiting first. */
export function dueMountains(followed, tzOf, now, limit = MOUNTAINS_PER_RUN) {
  return followed.filter((r) => {
    const tz = tzOf(r.resort);
    if (!tz) return false;
    const at = localParts(now, tz);
    return at.hour >= EVENING[0] && at.hour < EVENING[1] && r.done !== nextMorning(at);
  }).sort((a, b) => a.tried - b.tried).slice(0, limit).map((r) => r.resort);
}

/** The five-minute job's part. Without the key nothing is read or asked. */
export async function powderRun(env, now, { accounts, store, loadCatalog }) {
  if (!pushKeys(env)) return [];
  const followed = await accounts.powderFollowed();
  if (!followed.length) return [];
  const { byId } = await loadCatalog(env, now);
  const due = dueMountains(followed, (id) => byId.get(id)?.tz, now);
  if (!due.length) return [];
  await accounts.powderTried(due, now);
  const out = await Promise.all(due.map((id) => store(id).powderEvening(id, byId.get(id).tz, now).catch((e) => ({ id, error: e?.message || String(e) }))));
  console.log('powder alerts', JSON.stringify(out));
  return out;
}

/**
 * One mountain's evening, inside its own ForecastHistory object (`here`: lastGood, history, keep). An old forecast is
 * fetched again first, and the sending waits for the next run: both in one call could pass its 50 outside requests.
 */
export async function powderEvening(here, accounts, env, id, tz, now, { site, send = sendPush } = {}) {
  const keys = pushKeys(env), at = localParts(now, tz), morning = nextMorning(at);
  if (!keys || at.hour < EVENING[0] || at.hour >= EVENING[1]) return { id, skipped: true };
  const weather = await here.lastGood(now);
  const ageHours = (now - Date.parse(weather?.fetchedAt ?? '')) / HOUR;   // NaN without a forecast
  if (!(ageHours <= REFRESH_HOURS) && (await here.keep(id, now)).kept) return { id, refreshed: true };
  const snow = weather ? snowByMorning({ weather, history: await here.history(now) }, morning, ageHours) : null;
  const people = await accounts.powderClaim(id, morning, snow);
  const data = { m: morning, s: [[id, snow ? Math.round(snow.cm * 10) / 10 : 0]] };
  const ttlS = Math.round((24 - at.hour + MORNING_HOUR) * 3600);   // no use after the morning
  const results = await Promise.all(people.map((p) => send(keys, p, data, { site, ttlS, now })));
  const who = (r) => people.filter((_, i) => results[i] === r).map((p) => p.session);
  const gone = who('gone'), later = who('later'), refused = who('refused').length;
  if (gone.length || later.length) await accounts.powderSent(id, { gone, later });
  if (refused) console.error('powder alerts refused by the push service', JSON.stringify({ id, refused }));
  return { id, sent: who('sent').length, gone: gone.length, later: later.length, refused, known: snow?.hours ?? 0 };
}
