// The server's half of powder alerts (issue #1020, docs/POWDER_ALERTS.md): who follows which mountain, kept in the
// Accounts store, and the evening check. The rule itself is src/powder.js.
import { decide, nextMorning, reaches, snowByMorning, validAmount, MAX_MOUNTAINS, MORNING_HOUR } from '../src/powder.js';
import { RESORT_RE } from './evidence.js';
import { localParts } from './weather-util.js';
import { cleanSub, pushKeys, sendPush } from './webpush.js';
import { APNS_TOKEN_MS, apnsJwt, appAuth, appKeys, cleanApp, sendApp } from './apppush.js';

/** The evening at the mountain: from 18:00 up to 21:00. */
export const EVENING = [18, 21];
export const MOUNTAINS_PER_RUN = 8;    // each is one Durable Object call of the five-minute job
export const MESSAGES_PER_CALL = 40;   // under the 50 outside requests one call may make (Google's access token is one more)
const REFRESH_HOURS = 6;
const HOUR = 3600e3;

/** Which notifications this server has a key for: {web, ios, android}. */
export function pushReady(env) {
  const { apns, fcm } = appKeys(env);
  return { web: !!pushKeys(env), ios: !!apns, android: !!fcm };
}
export const anyPush = (env) => Object.values(pushReady(env)).includes(true);
const kindOf = (endpoint) => (endpoint.startsWith('apns:') ? 'ios' : endpoint.startsWith('fcm:') ? 'android' : 'web');

/** One phone's request, checked: {kind, sub, ids, cm, cms}, with the words for a phone app, or null.
 *  cms: {id: amount} of the mountains with one of their own. */
export function cleanFollow(b) {
  const ids = [...new Set(Array.isArray(b?.ids) ? b.ids : [])];
  if (!validAmount(b?.cm) || !ids.length || ids.length > MAX_MOUNTAINS || !ids.every((id) => typeof id === 'string' && RESORT_RE.test(id))) return null;
  const own = Object.entries(b.cms && typeof b.cms === 'object' ? b.cms : {});
  if (!own.every(([id, cm]) => ids.includes(id) && validAmount(cm))) return null;
  const app = b.app ? cleanApp(b.app, ids) : null, sub = b.app ? app?.sub : cleanSub(b.sub);
  return sub ? { kind: kindOf(sub.endpoint), sub, ids, cm: b.cm, cms: Object.fromEntries(own), ...(app ? { words: app.words } : {}) } : null;
}

// ---------- the records, in the Accounts store's database
/** One record per signed-in device; the followed mountains apart, with their time zone, so the job reads a short list with
 *  no person in it. */
export function powderTables(sql) {
  sql.exec(`
    CREATE TABLE IF NOT EXISTS powder (session TEXT PRIMARY KEY, account TEXT, endpoint TEXT, p256dh TEXT, auth TEXT, cm REAL);
    CREATE TABLE IF NOT EXISTS powder_follow (resort TEXT, session TEXT, last TEXT, PRIMARY KEY (resort, session));
    CREATE INDEX IF NOT EXISTS idx_powder_follow_session ON powder_follow(session);
    CREATE INDEX IF NOT EXISTS idx_powder_endpoint ON powder(endpoint);
    CREATE INDEX IF NOT EXISTS idx_powder_account ON powder(account);
    CREATE TABLE IF NOT EXISTS powder_resorts (resort TEXT PRIMARY KEY, done TEXT, tried INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS powder_apns (kid TEXT, at INTEGER, jwt TEXT);
  `);
  // tables made before have them not: tries, cm and tz on the test site, words (the phone apps') everywhere
  for (const [table, col] of [['powder', 'words TEXT'], ['powder_follow', 'tries INTEGER DEFAULT 0'], ['powder_follow', 'cm REAL'], ['powder_resorts', 'tz TEXT']]) {
    if (!rows(sql, `PRAGMA table_info(${table})`).some((c) => c.name === col.split(' ')[0])) sql.exec(`ALTER TABLE ${table} ADD COLUMN ${col}`);
  }
}
const rows = (sql, q, ...args) => [...sql.exec(q, ...args)];

/** Delete these devices' records; returns the mountains they followed. */
function drop(sql, sessions) {
  const ids = new Set();
  for (const s of sessions) {
    for (const r of rows(sql, 'SELECT resort FROM powder_follow WHERE session = ?', s)) ids.add(r.resort);
    sql.exec('DELETE FROM powder_follow WHERE session = ?', s);
    sql.exec('DELETE FROM powder WHERE session = ?', s);
  }
  return ids;
}
/** Take the mountains off the job's list that nobody follows any more. */
function prune(sql, ids) {
  for (const id of ids) sql.exec('DELETE FROM powder_resorts WHERE resort = ? AND NOT EXISTS (SELECT 1 FROM powder_follow WHERE resort = ?)', id, id);
}
export const powderDelete = (sql, ...sessions) => prune(sql, drop(sql, sessions));

/** Delete the records of this account's devices that are not signed in any more. */
export function powderTidy(sql, account) {
  powderDelete(sql, ...rows(sql, 'SELECT session FROM powder WHERE account = ? AND NOT EXISTS (SELECT 1 FROM sessions WHERE hash = powder.session)', account).map((r) => r.session));
}

const asText = (words) => (words ? JSON.stringify(words) : null);
/** Is this exactly what is kept for the device? Then nothing needs writing. */
export function powderSame(sql, session, account, { sub, ids, cm, cms = {}, words }) {
  const [r] = rows(sql, 'SELECT * FROM powder WHERE session = ?', session);
  if (!r || r.account !== account || r.endpoint !== sub.endpoint || r.p256dh !== sub.p256dh || r.auth !== sub.auth || r.cm !== cm || r.words !== asText(words)) return false;
  const kept = new Map(rows(sql, 'SELECT resort, cm FROM powder_follow WHERE session = ?', session).map((f) => [f.resort, f.cm]));
  return kept.size === ids.length && ids.every((id) => kept.has(id) && (kept.get(id) ?? null) === (cms[id] ?? null));
}

/** Keep one device's choices, replacing its earlier ones and those of an earlier sign-in in the same browser. What was
 *  already told about a mountain stays known. zones: {id: time zone}. */
export function powderSave(sql, session, account, { sub, ids, cm, cms = {}, words, zones }) {
  const old = rows(sql, 'SELECT session FROM powder WHERE session = ? OR endpoint = ?', session, sub.endpoint).map((r) => r.session), told = new Map();
  for (const s of old) for (const r of rows(sql, 'SELECT resort, last FROM powder_follow WHERE session = ? AND last IS NOT NULL', s)) if (!(told.get(r.resort) > r.last)) told.set(r.resort, r.last);
  const before = drop(sql, old);
  sql.exec('INSERT INTO powder (session, account, endpoint, p256dh, auth, cm, words) VALUES (?, ?, ?, ?, ?, ?, ?)', session, account, sub.endpoint, sub.p256dh, sub.auth, cm, asText(words));
  for (const id of ids) {
    sql.exec('INSERT INTO powder_follow (resort, session, last, cm) VALUES (?, ?, ?, ?)', id, session, told.get(id) ?? null, cms[id] ?? null);
    sql.exec('INSERT INTO powder_resorts (resort, tz) VALUES (?, ?) ON CONFLICT (resort) DO UPDATE SET done = NULL, tz = excluded.tz', id, zones[id]);
  }
  prune(sql, before);
}

/**
 * Once a day: delete the records of accounts whose pass ended, and any left by a device no longer signed in. Accounts with
 * a purchase still running are not looked at, so the others (free days, crew members, ended passes) are few.
 * ponytail: 200 of them a day, picked at random; more than that takes some days.
 */
export function powderDaily(sql, hasPass, now) {
  const ended = rows(sql, 'SELECT DISTINCT account FROM powder WHERE account NOT IN (SELECT account FROM purchases WHERE starts <= ? AND ends > ? AND account IS NOT NULL) ORDER BY random() LIMIT 200', now, now)
    .filter((r) => !hasPass(r.account)).flatMap((r) => rows(sql, 'SELECT session FROM powder WHERE account = ?', r.account));
  const gone = rows(sql, 'SELECT session FROM powder WHERE NOT EXISTS (SELECT 1 FROM sessions WHERE hash = powder.session)');
  const all = new Set([...ended, ...gone].map((r) => r.session));
  powderDelete(sql, ...all);
  return all.size;
}

/**
 * Who is to be told about this mountain's snow now, at most `limit`, marked as told: [{session, endpoint, p256dh, auth, words}].
 * hasPass(account) is asked only for those the snow is news to; without a pass the record goes. When everyone has been
 * looked at the mountain is done for the evening. Those a message did not get through to before come last, so they never
 * hold up the others.
 */
export function powderClaim(sql, resort, morning, snow, hasPass, limit = MESSAGES_PER_CALL) {
  const out = [], ended = [];
  let unknown = !snow, more = false;
  for (const r of unknown ? [] : rows(sql, 'SELECT f.session, f.last, p.account, p.endpoint, p.p256dh, p.auth, p.words, COALESCE(f.cm, p.cm) AS cm FROM powder_follow f JOIN powder p ON p.session = f.session WHERE f.resort = ? ORDER BY f.tries, f.rowid', resort)) {
    if (r.last === morning) continue;
    const d = decide(snow, r.cm, morning, r.last);
    if (reaches(snow, r.cm) === 'unknown') { unknown = true; continue; }
    if (d.alert) {
      if (out.length >= limit) { more = true; break; }
      if (!hasPass(r.account)) { ended.push(r.session); continue; }
      out.push({ session: r.session, endpoint: r.endpoint, p256dh: r.p256dh, auth: r.auth, words: r.words });
    }
    if (d.last !== r.last) sql.exec('UPDATE powder_follow SET last = ? WHERE resort = ? AND session = ?', d.last, resort, r.session);
  }
  if (!unknown && !more) sql.exec('UPDATE powder_resorts SET done = ? WHERE resort = ?', morning, resort);
  powderDelete(sql, ...ended);
  return out;
}

/** After sending: addresses that no longer work are deleted; what did not get through is tried again in a later run. */
export function powderSent(sql, resort, { gone = [], later = [] }) {
  for (const s of later) sql.exec('UPDATE powder_follow SET last = NULL, tries = tries + 1 WHERE resort = ? AND session = ?', resort, s);
  if (later.length) sql.exec('UPDATE powder_resorts SET done = NULL WHERE resort = ?', resort);
  powderDelete(sql, ...gone);
}

/** Apple's token for this evening's messages, kept so that every run and mountain uses the same one; null without the key. */
export async function powderApns(sql, env, now) {
  const { apns } = appKeys(env);
  if (!apns) return null;
  const [had] = rows(sql, 'SELECT * FROM powder_apns');
  if (had?.kid === apns.kid && had.at <= now && now - had.at < APNS_TOKEN_MS) return had.jwt;
  const jwt = await apnsJwt(apns, now);
  sql.exec('DELETE FROM powder_apns');
  sql.exec('INSERT INTO powder_apns VALUES (?, ?, ?)', apns.kid, now, jwt);
  return jwt;
}

// ---------- the evening
/** The followed mountains to handle now: evening there, not done for tomorrow, the longest waiting first. */
export function dueMountains(followed, now, limit = MOUNTAINS_PER_RUN) {
  return followed.filter((r) => {
    if (!r.tz) return false;
    const at = localParts(now, r.tz);
    return at.hour >= EVENING[0] && at.hour < EVENING[1] && r.done !== nextMorning(at);
  }).sort((a, b) => a.tried - b.tried).slice(0, limit);
}

/** The five-minute job's part. Without any key nothing is read or asked. */
export async function powderRun(env, now, { accounts, store }) {
  if (!anyPush(env)) return [];
  const due = dueMountains(await accounts.powderFollowed(), now);
  if (!due.length) return [];
  await accounts.powderTried(due.map((r) => r.resort), now);
  const bearer = pushReady(env).ios ? await accounts.powderApns(now).catch((e) => { console.error('powder alerts: Apple’s key cannot be used', e?.message || e); return null; }) : null;
  const out = await Promise.all(due.map(({ resort: id, tz }) => store(id).powderEvening(id, tz, now, bearer).catch((e) => ({ id, error: e?.message || String(e) }))));
  console.log('powder alerts', JSON.stringify(out));
  return out;
}

/**
 * One mountain's evening, inside its own ForecastHistory object (`here`: lastGood, history, keep). An old forecast is
 * fetched again first, and the sending waits for the next run: both in one call could pass its 50 outside requests.
 */
export async function powderEvening(here, accounts, env, id, tz, now, { site, bearer = null, send = sendPush, sendToApp = sendApp } = {}) {
  const keys = pushKeys(env), at = localParts(now, tz), morning = nextMorning(at);
  if (!anyPush(env) || at.hour < EVENING[0] || at.hour >= EVENING[1]) return { id, skipped: true };
  const weather = await here.lastGood(now);
  const ageHours = (now - Date.parse(weather?.fetchedAt ?? '')) / HOUR;   // NaN without a forecast
  if (!(ageHours <= REFRESH_HOURS) && (await here.keep(id, now)).kept) return { id, refreshed: true };
  const snow = weather ? snowByMorning({ weather, history: await here.history(now) }, morning, ageHours) : null;
  const people = await accounts.powderClaim(id, morning, snow);
  const data = { m: morning, s: [[id, snow ? Math.round(snow.cm * 10) / 10 : 0]] };
  const ttlS = Math.round((24 - at.hour + MORNING_HOUR) * 3600);   // no use after the morning
  const auth = await appAuth(env, people, { bearer, now });
  const results = await Promise.all(people.map((p) => (kindOf(p.endpoint) !== 'web' ? sendToApp(auth, p, { id, cm: snow.cm, morning, ttlS, now })
    : keys ? send(keys, p, data, { site, ttlS, now }) : 'refused')));
  const who = (r) => people.filter((_, i) => results[i] === r).map((p) => p.session);
  const gone = who('gone'), later = who('later'), refused = who('refused').length;
  if (gone.length || later.length) await accounts.powderSent(id, { gone, later });
  if (auth.rejected) console.error('powder alerts: Apple or Google does not accept our key', JSON.stringify({ id, reason: auth.rejected }));
  if (refused) console.error('powder alerts refused by the push service', JSON.stringify({ id, refused }));
  return { id, sent: who('sent').length, gone: gone.length, later: later.length, refused, known: snow?.hours ?? 0 };
}
