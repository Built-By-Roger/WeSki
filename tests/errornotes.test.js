// App error notes (#317): the phone side (src/errornotes.js), the server route and its store (worker/clienterrors.js,
// ResortLog on a real SQLite database) and the daily email's "App errors yesterday" part (worker/digest.js).
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { scrub, stackLines, buildNote, describe as describeError, createErrorNotes, appKind, MAX_NOTES, MAX_MESSAGE, MAX_STACK_LINES, MAP_WEBGL_QUIET_MS } from '../src/errornotes.js';
import { cleanClientError, clientErrorResponse, addClientError, clientErrorsOn, errorHash, CLIENT_ERRORS, MAX_BODY, NOTES_PER_NETWORK_PER_DAY, MAX_ROWS_PER_DAY, NEW_KINDS_PER_NETWORK_PER_DAY, KEEP_DAYS } from '../worker/clienterrors.js';
import { buildDigest, runDigest, appErrorLines, DIGEST_INDEX, MAX_APP_ERRORS } from '../worker/digest.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it
const { ResortLog } = await import('../worker/stores.js');
const worker = (await import('../worker/index.js')).default;

const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
function fakeSql() {
  const db = new DatabaseSync(':memory:');
  return {
    exec(q, ...args) {
      if (!args.length && (q.match(/;/g) || []).length > 1) { db.exec(q); return []; }
      const st = db.prepare(q);
      return /^\s*(SELECT|PRAGMA)/i.test(q) ? st.all(...args) : (st.run(...args), []);
    },
  };
}
const newStore = () => new ResortLog({ storage: { sql: fakeSql(), getAlarm: async () => null, setAlarm: async () => {} } }, {});

const DAY = 86400e3;
const NOW = Date.UTC(2026, 11, 10, 15, 0);
const CTX = { screen: 'tab:map', v: 'abc1234', resort: 'stowe', app: 'ios' };

describe('scrub: nothing that says who or where', () => {
  it('removes email addresses', () => {
    expect(scrub('No account for zach.d+ski@example.co.uk here')).toBe('No account for [email] here');
  });

  it('removes coordinates and long decimals (degrees, map metres)', () => {
    expect(scrub('at 44.53021, -72.78150 failed')).toBe('at [pos] failed');
    expect(scrub('lat 44.530214 lon -72.7815')).toBe('lat [num] lon [num]');
    expect(scrub('x=1234.567 y=-88.1234')).toBe('x=[num] y=[num]');
    // ordinary numbers stay: they help find the error
    expect(scrub('Cannot read index 3 of 12 (iOS 18.1)')).toBe('Cannot read index 3 of 12 (iOS 18.1)');
  });

  it('cuts web addresses down to the file name, without query or hash', () => {
    expect(scrub('Failed to load https://skiwithme.builtbyroger.app/data/stowe/resort.json?g=AB3CDE&m=abc#x'))
      .toBe('Failed to load resort.json');
    expect(scrub('at draw (https://skiwithme.builtbyroger.app/assets/index-BXk3aQ9z.js:12:345)')).toBe('at draw (index-BXk3aQ9z.js:12:345)');
    expect(scrub('frame@capacitor://localhost/assets/forecastview-Ab12Cd34.js:7:9')).toBe('frame@forecastview-Ab12Cd34.js:7:9');
    const long = 'https://example.com/' + 'a/'.repeat(200) + 'deep.js';
    expect(scrub(`load ${long} now`)).toBe('load deep.js now');
  });

  it('removes group codes, long random ids and phone numbers', () => {
    expect(scrub('No group AB3CDE')).toBe('No group [code]');
    expect(scrub('member 5f3a9c0d1e2b4a6c8d0e1f2a left')).toBe('member [id] left');
    expect(scrub('call +1 (802) 555-0123 now')).toBe('call [num] now');
    // ordinary words in capitals stay
    expect(scrub('WEBGL context: TypeError')).toBe('WEBGL context: TypeError');
  });

  it('removes group codes made only of letters, but not words with letters codes never use', () => {
    expect(scrub('No group ABCDEF')).toBe('No group [code]');
    expect(scrub('NETWORK ERROR in SCRIPT')).toBe('NETWORK ERROR in SCRIPT');
    expect(scrub('Abcdef abcdef')).toBe('Abcdef abcdef');
  });

  it('cuts ws:// and wss:// addresses to the file name', () => {
    expect(scrub('WebSocket wss://skiwithme.builtbyroger.app/api/groups/AB3CDE/ws?name=Zach failed')).toBe('WebSocket ws failed');
    expect(scrub('closed ws://localhost:8787/room/sock?m=x')).toBe('closed sock');
  });

  it('cuts the query from relative addresses', () => {
    expect(scrub('GET /api/groups/ABCDEF?m=member12 404')).toBe('GET /api/groups/[code] 404');
    expect(scrub('at /assets/x.js?v=1:3:4')).toBe('at /assets/x.js:3:4');
  });

  it('removes tokens: JWTs and long base64 runs', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U';
    expect(scrub(`Bearer ${jwt} rejected`)).toBe('Bearer [id] rejected');
    expect(scrub('key ab.cd eyJab.eyJcd.abc end')).toBe('key ab.cd [id] end');
    expect(scrub('token q1W2e3R4t5Y6+u7I8o9P0/aSdFgH== bad')).toBe('token [id] bad');
    expect(scrub('at forecastview-Ab12Cd34Ef56Gh.js:1:2')).toBe('at forecastview-Ab12Cd34Ef56Gh.js:1:2');
    expect(scrub('id 5f3a9c0d1e2b4a6c8d0e1f2a.abc')).toBe('id [id].abc');
  });

  it('keeps Safari stack lines (function@file:line:col) through the phone and the server', () => {
    const e = new Error('boom');
    e.stack = 'draw@https://skiwithme.builtbyroger.app/assets/index-BXk3aQ9z.js:12:345\nglobal code@capacitor://localhost/assets/map-Zz9Yy8Xx.js:1:2';
    const n = buildNote('error', e, CTX);
    expect(n.stack).toEqual(['draw@index-BXk3aQ9z.js:12:345', 'global code@map-Zz9Yy8Xx.js:1:2']);
    expect(cleanClientError(n).note.stack).toEqual(['draw@index-BXk3aQ9z.js:12:345', 'global code@map-Zz9Yy8Xx.js:1:2']);
    expect(cleanClientError({ ...n, msg: 'mail zach@example.com or a@b.co' }).note.msg).toBe('mail [email] or [email]');
    expect(scrub('user@mail.com:5')).toBe('[email]:5');
    expect(scrub('bob@corp.io:8080')).toBe('[email]:8080');
    expect(scrub('draw@index-BXk3aQ9z.js:12:345')).toBe('draw@index-BXk3aQ9z.js:12:345');
    expect(scrub('x@file.js')).toBe('[email]');
  });

  it('keeps a few short stack lines and drops the line that repeats the message', () => {
    const stack = 'TypeError: x is undefined\n' + Array.from({ length: 9 }, (_, i) => `    at f${i} (https://a.test/assets/main-Q1w2E3r4.js:${i + 1}:2)`).join('\n');
    const lines = stackLines(stack, 'TypeError: x is undefined');
    expect(lines).toHaveLength(MAX_STACK_LINES);
    expect(lines[0]).toBe('at f0 (main-Q1w2E3r4.js:1:2)');
  });
});

describe('buildNote', () => {
  it('sends only the type of a rejection value that is not an Error or text', () => {
    expect(describeError({ email: 'a@b.co', lat: 44.5 }).message).toBe('Object');
    expect(describeError([1, 2]).message).toBe('Array');
    expect(describeError(undefined).message).toBe('Undefined');
    expect(buildNote('rejection', { token: 'secret' }, CTX).msg).toBe('Object');
  });

  it('carries the error, the stack, the screen, version, mountain and app only', () => {
    const e = new TypeError('Cannot read properties of undefined (reading "x") near 44.5301, -72.7812');
    e.stack = 'TypeError: boom\n    at a (https://a.test/assets/map-Zz9Yy8Xx.js:1:2)';
    const n = buildNote('error', e, { ...CTX, lat: 44.5, email: 'a@b.co' });
    expect(Object.keys(n).sort()).toEqual(['app', 'kind', 'msg', 'resort', 'screen', 'stack', 'v']);
    expect(n.msg).toBe('TypeError: Cannot read properties of undefined (reading "x") near [pos]');
    expect(n.stack).toEqual(['at a (map-Zz9Yy8Xx.js:1:2)']);
    expect(n).toMatchObject({ kind: 'error', screen: 'tab:map', v: 'abc1234', resort: 'stowe', app: 'ios' });
  });

  it('cuts long messages and leaves out errors that say nothing', () => {
    expect(buildNote('error', 'x'.repeat(2000), CTX).msg).toHaveLength(MAX_MESSAGE);
    expect(buildNote('error', 'Script error.', CTX)).toBeNull();
    expect(buildNote('error', 'ResizeObserver loop limit exceeded', CTX)).toBeNull();
    expect(buildNote('error', '', CTX)).toBeNull();
    expect(buildNote('nonsense', 'oops', { app: 'windows' })).toMatchObject({ kind: 'error', app: 'web', v: 'unknown' });
  });

  it('tells the website from the store apps', () => {
    expect(appKind({})).toBe('web');
    expect(appKind({ Capacitor: { isNativePlatform: () => false, getPlatform: () => 'web' } })).toBe('web');
    expect(appKind({ Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' } })).toBe('ios');
    expect(appKind({ Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android' } })).toBe('android');
  });
});

describe('createErrorNotes: a few notes per session, each message once', () => {
  const flush = () => new Promise((r) => setTimeout(r, 0));

  it('sends each message once and at most MAX_NOTES in a session', async () => {
    const sent = [];
    const notes = createErrorNotes({ send: (n) => sent.push(n), context: () => CTX });
    expect(notes.report('error', new Error('same'))).toBe(true);
    expect(notes.report('error', new Error('same'))).toBe(false);
    for (let i = 0; i < 10; i++) notes.report('error', new Error('error ' + i));
    await flush();
    expect(sent).toHaveLength(MAX_NOTES);
    expect(sent.map((n) => n.msg)).toEqual(['same', 'error 0', 'error 1', 'error 2', 'error 3']);
  });

  it('sends nothing when switched off (local development, preview builds)', async () => {
    const sent = [];
    const notes = createErrorNotes({ send: (n) => sent.push(n), enabled: false });
    expect(notes.report('error', new Error('boom'))).toBe(false);
    await flush();
    expect(sent).toEqual([]);
  });

  it('a failing sender or context never throws into the app', async () => {
    const notes = createErrorNotes({ send: () => { throw new Error('offline'); }, context: () => CTX });
    expect(notes.report('error', new Error('a'))).toBe(true);
    const broken = createErrorNotes({ send: () => {}, context: () => { throw new Error('no state yet'); } });
    expect(broken.report('error', new Error('b'))).toBe(false);
    await flush();
  });

  it('listens for uncaught errors, unhandled rejections and lost WebGL drawing', async () => {
    const handlers = {};
    const win = { document: { visibilityState: 'visible' }, addEventListener: (t, f) => { handlers[t] = f; } };
    const sent = [];
    const notes = createErrorNotes({ send: (n) => sent.push(n), context: () => CTX });
    notes.listen(win);
    handlers.error({ message: 'Uncaught ReferenceError: foo is not defined', filename: 'https://a.test/assets/index-AAAA1111.js?v=1', lineno: 10, colno: 4 });
    handlers.unhandledrejection({ reason: new Error('Load failed') });
    handlers.webglcontextlost({ target: { closest: () => ({ id: 'map' }) } });
    await flush();
    expect(sent.map((n) => [n.kind, n.msg])).toEqual([
      ['error', 'Uncaught ReferenceError: foo is not defined'],
      ['rejection', 'Load failed'],
      ['webgl', 'WebGL context lost (map)'],
    ]);
    expect(sent[0].stack).toEqual(['at index-AAAA1111.js:10:4']);
  });
});

describe('createErrorNotes: lost WebGL drawing that is not a fault', () => {
  const flush = () => new Promise((r) => setTimeout(r, 0));
  const setup = () => {
    const handlers = {};
    const win = { document: { hidden: false }, addEventListener: (t, f) => { handlers[t] = f; } };
    const sent = [];
    let t = 1000;
    const notes = createErrorNotes({ send: (n) => sent.push(n), context: () => CTX, now: () => t });
    notes.listen(win);
    return { handlers, win, sent, notes, tick: (ms) => { t += ms; } };
  };
  const lost = { target: { id: 'map' } };

  it('skips WebGL lost while the page is hidden (iOS drops it in the background)', async () => {
    const { handlers, win, sent } = setup();
    win.document.hidden = true;
    handlers.webglcontextlost(lost);
    await flush();
    expect(sent).toEqual([]);
  });

  it('skips WebGL lost right after a map build failure, and reports it later', async () => {
    const { handlers, sent, notes, tick } = setup();
    notes.report('map', new Error('Could not build the map'));
    handlers.webglcontextlost(lost);
    tick(MAP_WEBGL_QUIET_MS);
    handlers.webglcontextlost(lost);
    await flush();
    expect(sent.map((n) => n.kind)).toEqual(['map', 'webgl']);
  });
});

describe('server: checking a note', () => {
  const good = { kind: 'map', msg: 'Could not build the map', stack: ['at a (map.js:1:2)'], screen: 'tab:map', v: 'abc1234', resort: 'stowe', app: 'android' };

  it('accepts a good note and keeps only the known fields', () => {
    const c = cleanClientError({ ...good, email: 'a@b.co', lat: 44.5, member: 'xyz' });
    expect(c.note).toEqual(good);
  });

  it('scrubs again on the server, whatever the phone sent', () => {
    const c = cleanClientError({ ...good, msg: 'for a@b.co at 44.5301, -72.7812', stack: ['https://x.test/a/b.js?q=1:1:2', 5, null] });
    expect(c.note.msg).toBe('for [email] at [pos]');
    expect(c.note.stack).toEqual(['b.js:1:2']);
  });

  it('refuses notes without text and replaces fields that are not valid', () => {
    expect(cleanClientError(null).error).toBeTruthy();
    expect(cleanClientError([]).error).toBeTruthy();
    expect(cleanClientError({ ...good, msg: '' }).error).toBeTruthy();
    const c = cleanClientError({ ...good, kind: 'x', screen: 'Bad Screen!', v: '<script>', resort: 'not-in-app', app: 'pc', stack: 'a string' }, (id) => id === 'stowe');
    expect(c.note).toMatchObject({ kind: 'error', screen: '', v: 'unknown', resort: '', app: 'web', stack: [] });
    expect(cleanClientError({ ...good, stack: Array(20).fill('at x (y.js:1:1)') }).note.stack).toHaveLength(MAX_STACK_LINES);
  });
});

describe('server: storing counts', () => {
  const note = (o = {}) => cleanClientError({ kind: 'error', msg: 'boom', stack: ['at a (a.js:1:1)'], screen: 'tab:map', v: 'v1', resort: 'stowe', app: 'web', ...o }).note;

  it('counts the same error per version and app, and groups them for the email', async () => {
    const sql = fakeSql();
    const h = await errorHash(note());
    addClientError(sql, note(), h, NOW);
    addClientError(sql, note(), h, NOW);
    addClientError(sql, note({ v: 'v2' }), h, NOW);
    addClientError(sql, note({ app: 'ios', screen: 'sheet:more' }), h, NOW);
    const other = note({ msg: 'other' });
    addClientError(sql, other, await errorHash(other), NOW);
    const day = new Date(NOW).toISOString().slice(0, 10);
    const out = clientErrorsOn(sql, day);
    expect(out.map((e) => [e.msg, e.n])).toEqual([['boom', 4], ['other', 1]]);
    expect(out[0].versions).toEqual({ v1: 3, v2: 1 });
    expect(out[0].apps).toEqual({ web: 3, ios: 1 });
    expect(out[0].stack).toEqual(['at a (a.js:1:1)']);
    // nothing about the network is stored with the notes
    const cols = sql.exec('PRAGMA table_info(client_errors)').map((c) => c.name);
    expect(cols).toEqual(['day', 'hash', 'v', 'app', 'n', 'kind', 'msg', 'stack', 'screen', 'resort']);
  });

  it(`keeps ${KEEP_DAYS} days and deletes older days on the next note`, async () => {
    const sql = fakeSql();
    const h = await errorHash(note());
    addClientError(sql, note(), h, NOW - (KEEP_DAYS + 1) * DAY);
    addClientError(sql, note(), h, NOW - (KEEP_DAYS - 1) * DAY);
    addClientError(sql, note(), h, NOW);
    expect(sql.exec('SELECT day FROM client_errors ORDER BY day').map((r) => r.day))
      .toEqual([new Date(NOW - (KEEP_DAYS - 1) * DAY).toISOString().slice(0, 10), new Date(NOW).toISOString().slice(0, 10)]);
  });

  it('deletes days older than KEEP_DAYS when the daily email reads the counts too', async () => {
    const sql = fakeSql();
    const h = await errorHash(note());
    addClientError(sql, note(), h, NOW - (KEEP_DAYS + 1) * DAY);
    clientErrorsOn(sql, new Date(NOW - DAY).toISOString().slice(0, 10), NOW);
    expect(sql.exec('SELECT COUNT(*) AS c FROM client_errors')[0].c).toBe(0);
  });

  it(`limits each network to ${NEW_KINDS_PER_NETWORK_PER_DAY} new kinds of error a day, still counting known ones`, async () => {
    const store = newStore();
    for (let i = 0; i < NEW_KINDS_PER_NETWORK_PER_DAY; i++) expect(store.clientError(note(), 'k' + i, 'net-a', NOW)).toEqual({ ok: true });
    expect(store.clientError(note(), 'new', 'net-a', NOW)).toEqual({ ok: true, dropped: true });
    expect(store.clientError(note(), 'k0', 'net-a', NOW)).toEqual({ ok: true });
    expect(store.clientError(note(), 'new', 'net-b', NOW)).toEqual({ ok: true });
    expect(store.clientErrors(new Date(NOW).toISOString().slice(0, 10))).toHaveLength(NEW_KINDS_PER_NETWORK_PER_DAY + 1);
  });

  it('stops adding new kinds of error after MAX_ROWS_PER_DAY in one day, still counting known ones', async () => {
    const sql = fakeSql();
    for (let i = 0; i < MAX_ROWS_PER_DAY; i++) addClientError(sql, note(), 'h' + i, NOW);
    expect(addClientError(sql, note(), 'new', NOW)).toEqual({ ok: true, dropped: true });
    expect(addClientError(sql, note(), 'h0', NOW)).toEqual({ ok: true });
    expect(sql.exec('SELECT n FROM client_errors WHERE hash = ?', 'h0')[0].n).toBe(2);
  });

  it(`limits each network to ${NOTES_PER_NETWORK_PER_DAY} notes a day (ResortLog.clientError)`, async () => {
    const store = newStore();
    const h = await errorHash(note());
    for (let i = 0; i < NOTES_PER_NETWORK_PER_DAY; i++) expect(store.clientError(note(), h, 'net-a', NOW).ok).toBe(true);
    expect(store.clientError(note(), h, 'net-a', NOW)).toEqual({ error: 'too_many' });
    expect(store.clientError(note(), h, 'net-b', NOW).ok).toBe(true);
    expect(store.clientErrors(new Date(NOW).toISOString().slice(0, 10))[0].n).toBe(NOTES_PER_NETWORK_PER_DAY + 1);
  });
});

describe('server: the route', () => {
  const body = { kind: 'error', msg: 'boom', stack: [], screen: 'start', v: 'abc1234', resort: 'stowe', app: 'web' };
  const req = (b, init = {}) => new Request('https://app.test/api/client-error', { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b), ...init });

  it('answers 400 for bad notes and 413 for big ones, without touching the store', async () => {
    const store = { clientError: vi.fn(async () => ({ ok: true })) };
    expect((await clientErrorResponse(req('not json'), store, 'k')).status).toBe(400);
    expect((await clientErrorResponse(req({ ...body, msg: 5 }), store, 'k')).status).toBe(400);
    expect((await clientErrorResponse(req({ ...body, msg: 'x'.repeat(MAX_BODY) }), store, 'k')).status).toBe(413);
    expect((await clientErrorResponse(req({ ...body, msg: 'é'.repeat(MAX_BODY / 2) }), store, 'k')).status).toBe(413);
    const declared = req(body, { headers: { 'content-length': String(MAX_BODY + 1) } });
    expect((await clientErrorResponse(declared, store, 'k')).status).toBe(413);
    expect(declared.bodyUsed).toBe(false);
    expect(store.clientError).not.toHaveBeenCalled();
  });

  it('stores a good note and answers 429 when the network is over its limit', async () => {
    const store = { clientError: vi.fn(async () => ({ ok: true })) };
    const res = await clientErrorResponse(req(body), store, 'k', () => true);
    expect(res.status).toBe(200);
    expect(store.clientError.mock.calls[0][0]).toEqual(body);
    expect(store.clientError.mock.calls[0][1]).toMatch(/^[0-9a-f]{16}$/);
    expect(store.clientError.mock.calls[0][2]).toBe('k');
    store.clientError.mockResolvedValueOnce({ error: 'too_many' });
    expect((await clientErrorResponse(req(body), store, 'k', () => true)).status).toBe(429);
  });

  it('is served by the Worker at POST /api/client-error, from the error store, and refuses other sites', async () => {
    const opened = [];
    const store = { clientError: vi.fn(async () => ({ ok: true })) };
    const env = { RESORTLOG: { idFromName: (id) => { opened.push(id); return id; }, get: () => store } };
    const res = await worker.fetch(req(body, { headers: { 'cf-connecting-ip': '203.0.113.9' } }), env, { waitUntil() {} });
    expect(res.status).toBe(200);
    expect(opened).toEqual([CLIENT_ERRORS]);
    const network = store.clientError.mock.calls[0][2];
    expect(network).toMatch(/^[0-9a-f]{16}$/);
    expect(network).not.toContain('203.0.113');
    const foreign = await worker.fetch(req(body, { headers: { origin: 'https://evil.test' } }), env, { waitUntil() {} });
    expect(foreign.status).toBe(403);
  });
});

describe('daily email: App errors yesterday', () => {
  const err = (o) => ({ hash: 'h', n: 1, kind: 'error', msg: 'boom', stack: ['at a (a.js:1:1)'], screen: 'tab:map', resort: 'stowe', versions: { abc1234: 1 }, apps: { web: 1 }, ...o });

  it('lists the top errors with counts, versions, apps and where they were last seen', () => {
    const L = [];
    appErrorLines([err({ n: 9, msg: 'Could not build the map', kind: 'map', versions: { abc1234: 7, def5678: 2 }, apps: { web: 6, ios: 3 } }), err({ n: 2, msg: 'other' })], '2026-12-09', L);
    const text = L.join('\n');
    expect(text).toContain('== App errors yesterday (2026-12-09): 11 notes, 2 different errors ==');
    expect(text).toContain('- 9x map: Could not build the map');
    expect(text).toContain('versions: abc1234 (7), def5678 (2); web (6), ios (3)');
    expect(text).toContain('last seen on: screen tab:map, mountain Stowe (stowe)');
    expect(text).toContain('    at a (a.js:1:1)');
  });

  it(`shows at most ${MAX_APP_ERRORS} errors and sums the rest`, () => {
    const L = [];
    appErrorLines(Array.from({ length: MAX_APP_ERRORS + 3 }, (_, i) => err({ msg: 'e' + i, n: 2 })), '2026-12-09', L);
    expect(L.filter((l) => l.startsWith('- '))).toHaveLength(MAX_APP_ERRORS);
    expect(L.at(-1)).toBe('  ...and 3 more errors (6 notes)');
  });

  it('sends an email with only app errors, and none with nothing at all', () => {
    expect(buildDigest([], NOW, [], [])).toBeNull();
    const mail = buildDigest([], NOW, [], [err({ n: 3 })]);
    expect(mail.subject).toBe('SkiWithMe app errors: 3 notes (2026-12-10)');
    expect(mail.text).toContain('App errors yesterday (2026-12-09)');
  });

  it('the daily job reads yesterday from the error store and sends', async () => {
    const asked = [];
    const index = { digestDue: async () => ({ sentToday: false, resorts: [] }), digestRelease: async () => {}, digestDone: vi.fn(async () => {}) };
    const errors = { clientErrors: async (d) => { asked.push(d); return [err({ n: 4 })]; } };
    const log = (_env, id) => (id === DIGEST_INDEX ? index : id === CLIENT_ERRORS ? errors : null);
    const env = { REPORT_DIGEST_TO: 'hello@builtbyroger.app', MAIL_FROM: 'a@b.app', RESEND_API_KEY: 're_test' };
    const sent = [];
    const out = await runDigest(env, log, NOW, async (_e, _c, mail) => sent.push(mail));
    expect(asked).toEqual(['2026-12-09']);
    expect(out).toMatchObject({ sent: true, appErrors: 1 });
    expect(sent[0].text).toContain('- 4x error: boom');
    expect(index.digestDone).toHaveBeenCalledWith([], '2026-12-10', NOW);
  });

  it('an error store that fails never stops the email', async () => {
    const index = { digestDue: async () => ({ sentToday: false, resorts: [] }), digestRelease: vi.fn(async () => {}), digestDone: async () => {} };
    const log = (_env, id) => (id === DIGEST_INDEX ? index : { clientErrors: async () => { throw new Error('store down'); } });
    const env = { REPORT_DIGEST_TO: 'x@y.app', MAIL_FROM: 'a@b.app', RESEND_API_KEY: 're_test' };
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await runDigest(env, log, NOW, async () => {})).toMatchObject({ sent: false, why: 'nothing new' });
    spy.mockRestore();
    expect(index.digestRelease).toHaveBeenCalled();
  });
});
