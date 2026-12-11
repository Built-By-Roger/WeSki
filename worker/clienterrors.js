// App error notes (#317): `POST /api/client-error`, sent by the app when something breaks on a phone
// (src/errornotes.js). The note is checked, scrubbed again and added to a count per (error, app version, app) and day;
// the daily email (worker/digest.js) lists yesterday's top errors. Kept 30 days. Nothing that says who sent it is
// stored with the counts: the network key only feeds the rate limit, which lives in the store's own `limits` table and
// expires within a day, as for every other limit. See docs/PRIVACY_DATA.md ("App error notes").
import { scrub, KINDS, MAX_MESSAGE, MAX_STACK_LINES, MAX_LINE } from '../src/errornotes.js';
import { sha256 } from './accounts.js';

/** The ResortLog Durable Object that holds the counts (not a valid resort id, like the group and digest stores). */
export const CLIENT_ERRORS = '_errors';
export const MAX_BODY = 4000;                 // bytes of one note as sent
export const NOTES_PER_NETWORK_PER_DAY = 30;  // a network shared by many phones (a resort's wifi) shares this
export const MAX_ROWS_PER_DAY = 500;          // new kinds of error beyond this in one day are dropped; counts still grow
export const NEW_KINDS_PER_NETWORK_PER_DAY = 20;
export const KEEP_DAYS = 30;

const APPS = ['web', 'ios', 'android'];
const day = (ms) => new Date(ms).toISOString().slice(0, 10);

/** Check and clean one note as sent. Returns {note} or {error}. `known(id)`: is this a mountain in the app? */
export function cleanClientError(b, known = () => true) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { error: 'bad note' };
  const msg = scrub(typeof b.msg === 'string' ? b.msg : '').slice(0, MAX_MESSAGE);
  if (!msg) return { error: 'no message' };
  const stack = (Array.isArray(b.stack) ? b.stack : []).filter((l) => typeof l === 'string')
    .slice(0, MAX_STACK_LINES).map((l) => scrub(l).slice(0, MAX_LINE)).filter(Boolean);
  const resort = typeof b.resort === 'string' && /^[a-z0-9-]{2,40}$/.test(b.resort) && known(b.resort) ? b.resort : '';
  return {
    note: {
      kind: KINDS.includes(b.kind) ? b.kind : 'error',
      msg,
      stack,
      screen: typeof b.screen === 'string' && /^[a-z0-9:_-]{1,32}$/.test(b.screen) ? b.screen : '',
      v: typeof b.v === 'string' && /^[A-Za-z0-9._-]{1,40}$/.test(b.v) ? b.v : 'unknown',
      resort,
      app: APPS.includes(b.app) ? b.app : 'web',
    },
  };
}

/** One error's key: the same text at the same place in the code counts as one error, in every version. */
export async function errorHash(note) {
  return (await sha256(`${note.kind}|${note.msg}|${note.stack[0] || ''}`)).slice(0, 16);
}

const ensure = (sql) => sql.exec(`CREATE TABLE IF NOT EXISTS client_errors (day TEXT, hash TEXT, v TEXT, app TEXT, n INTEGER,
  kind TEXT, msg TEXT, stack TEXT, screen TEXT, resort TEXT, PRIMARY KEY (day, hash, v, app))`);

const prune = (sql, now) => sql.exec('DELETE FROM client_errors WHERE day < ?', day(now - KEEP_DAYS * 86400e3));

/**
 * Add one note to today's counts (on the CLIENT_ERRORS store). Deletes days older than KEEP_DAYS. `allowNew()` is
 * asked only before a new kind of error is added (the sending network's own daily share).
 */
export function addClientError(sql, note, hash, now = Date.now(), allowNew = () => true) {
  ensure(sql);
  const today = day(now);
  prune(sql, now);
  const row = [...sql.exec('SELECT n FROM client_errors WHERE day = ? AND hash = ? AND v = ? AND app = ?', today, hash, note.v, note.app)][0];
  if (row) {
    // the latest screen and mountain it happened on, to help find it
    sql.exec('UPDATE client_errors SET n = n + 1, screen = ?, resort = ? WHERE day = ? AND hash = ? AND v = ? AND app = ?', note.screen, note.resort, today, hash, note.v, note.app);
    return { ok: true };
  }
  const rows = Number([...sql.exec('SELECT COUNT(*) AS c FROM client_errors WHERE day = ?', today)][0]?.c || 0);
  if (rows >= MAX_ROWS_PER_DAY || !allowNew()) return { ok: true, dropped: true };
  sql.exec('INSERT INTO client_errors VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?)', today, hash, note.v, note.app, note.kind, note.msg, JSON.stringify(note.stack), note.screen, note.resort);
  return { ok: true };
}

/** One day's notes grouped by error, most first: [{hash, n, kind, msg, stack, screen, resort, versions: {v: n}, apps: {app: n}}]. */
export function clientErrorsOn(sql, dayText, now = Date.now()) {
  ensure(sql);
  prune(sql, now);
  const by = new Map();
  for (const r of sql.exec('SELECT hash, v, app, n, kind, msg, stack, screen, resort FROM client_errors WHERE day = ?', dayText)) {
    let e = by.get(r.hash);
    if (!e) {
      let stack = [];
      try { stack = JSON.parse(r.stack); } catch { /* left empty */ }
      by.set(r.hash, (e = { hash: r.hash, n: 0, kind: r.kind, msg: r.msg, stack, screen: r.screen, resort: r.resort, versions: {}, apps: {} }));
    }
    e.n += r.n;
    e.versions[r.v] = (e.versions[r.v] || 0) + r.n;
    e.apps[r.app] = (e.apps[r.app] || 0) + r.n;
  }
  return [...by.values()].sort((a, b) => b.n - a.n || a.msg.localeCompare(b.msg));
}

/**
 * The route. `store` is the CLIENT_ERRORS ResortLog stub (methods addClientError, allow through it); `ipKey` the
 * daily-changing network key; `known(id)` tells mountains in the app.
 */
export async function clientErrorResponse(request, store, ipKey, known) {
  const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  if (Number(request.headers.get('content-length')) > MAX_BODY) return json({ error: 'too big' }, 413);
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > MAX_BODY) return json({ error: 'too big' }, 413);
  const raw = new TextDecoder().decode(bytes);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: 'bad note' }, 400); }
  const c = cleanClientError(body, known);
  if (c.error) return json({ error: c.error }, 400);
  const out = await store.clientError(c.note, await errorHash(c.note), ipKey);
  return json(out, out.error ? 429 : 200);
}
