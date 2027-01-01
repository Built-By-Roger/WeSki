import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Runs public/sw.js against a stand-in for the browser's caches, clients and network.
const SRC = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const ORIGIN = 'https://app.test';
const path = (r) => { const u = new URL(typeof r === 'string' ? r : r.url, ORIGIN); return u.pathname + u.search; };

function cacheStorage(store = new Map()) {
  const open = (name) => {
    if (!store.has(name)) store.set(name, new Map());
    const m = store.get(name);
    return {
      put: async (r, res) => { if (store.full) throw new Error('QuotaExceededError'); m.set(path(r), res); },
      match: async (r) => m.get(path(r))?.clone(),   // like the real cache: a fresh copy each time
      delete: async (r) => m.delete(path(r)),
      keys: async () => [...m.keys()].map((p) => ({ url: ORIGIN + p })),
    };
  };
  return {
    store,
    open: async (name) => open(name),
    has: async (name) => store.has(name),
    delete: async (name) => store.delete(name),
    keys: async () => [...store.keys()],
    match: async (r) => { for (const m of store.values()) if (m.has(path(r))) return m.get(path(r)).clone(); return undefined; },
  };
}

function worker({ version = 'v1', files = [], store, windows = [], net = {}, clock = { t: Date.now() }, saveData = false }) {
  const caches = cacheStorage(store);
  const ls = {};
  const win = new Set(windows);
  const calls = [];
  const self = {
    navigator: { connection: { saveData } },
    addEventListener: (n, f) => { ls[n] = f; },
    skipWaiting: async () => {},
    clients: {
      matchAll: async () => [...win].map((id) => ({ id })),
      get: async (id) => (win.has(id) ? { id } : undefined),
      claim: async () => {},
    },
  };
  const fetch = async (r, init = {}) => {
    const p = path(r);
    if (typeof net === 'function') { calls.push({ path: p, headers: init.headers || {} }); return net(p, init.headers || {}); }
    if (!(p in net)) throw new TypeError('offline');
    return net[p] === 404 ? new Response('', { status: 404 }) : new Response(net[p]);
  };
  const code = SRC.replace('__VERSION__', version).replace('"__FILES__"', JSON.stringify(files));
  vm.runInNewContext(code, { self, caches, fetch, Response, URL, JSON, Promise, Set, TypeError, Error, Date: { now: () => clock.t }, location: { origin: ORIGIN } });
  const run = async (name, extra = {}) => {
    const waits = [];
    let answer;
    ls[name]({ waitUntil: (p) => waits.push(p), respondWith: (p) => { answer = p; }, ...extra });
    for (const p of waits) await p;
    return answer && (await answer);
  };
  return {
    caches, win, calls,
    install: () => run('install'),
    activate: () => run('activate'),
    get: (url, mode = 'no-cors', cache = 'default') => run('fetch', { request: { url: ORIGIN + url, method: 'GET', mode, cache, referrer: '' } }),
  };
}
const body = async (res) => (res ? res.text() : undefined);

describe('service worker caches', () => {
  it('keeps each version in its own cache and offline maps in the shared one', async () => {
    // a phone on the old layout: the app and a map both in 'weski-map'
    const store = new Map([['weski-map', new Map([
      ['/', new Response('old index')], ['/assets/fr-old.js', new Response('old french')],
      ['/data/stowe/resort.json', new Response('stowe map')],
    ])]]);
    const net = { '/': 'new index', '/assets/main-new.js': 'new code', '/assets/fr-new.js': 'new french' };
    const sw = worker({ version: 'v2', files: ['/', '/assets/main-new.js', '/assets/fr-new.js'], store, windows: ['old-window'], net });
    await sw.install();
    await sw.activate();
    expect([...store.keys()].sort()).toEqual(['weski-app-v2', 'weski-map']);
    expect(await body(await sw.get('/data/stowe/resort.json'))).toBe('stowe map');        // map kept offline
    expect(await body(await sw.get('/', 'navigate'))).toBe('new index');
    // the old window, still open, picks French after the update: its file is still there
    expect(await body(await sw.get('/assets/fr-old.js'))).toBe('old french');

    // once it has closed, the next page load tidies the old app files away; the map stays
    sw.win.delete('old-window');
    await sw.get('/', 'navigate');
    expect([...store.get('weski-map').keys()]).toEqual(['/data/stowe/resort.json']);
    expect(store.get('weski-app-v2').has('/__sw/old-windows')).toBe(false);
  });

  it('deletes older version caches only after their windows close', async () => {
    const store = new Map([['weski-app-v1', new Map([['/', new Response('v1')]])], ['weski-map', new Map()]]);
    const sw = worker({ version: 'v2', files: ['/'], store, windows: ['w1'], net: { '/': 'v2' } });
    await sw.install();
    await sw.activate();
    expect(store.has('weski-app-v1')).toBe(true);
    sw.win.delete('w1');
    await sw.get('/', 'navigate');
    expect(store.has('weski-app-v1')).toBe(false);
    expect(store.has('weski-app-v2')).toBe(true);
  });

  it('with no window open, deletes older version caches when it takes over', async () => {
    const store = new Map([['weski-app-v1', new Map([['/', new Response('v1')]])], ['other', new Map()]]);
    const sw = worker({ version: 'v2', files: ['/'], store, net: { '/': 'v2' } });
    await sw.install();
    await sw.activate();
    expect([...store.keys()]).toEqual(['weski-app-v2']);
  });

  it('a half-finished download of a new version leaves the old one untouched', async () => {
    const store = new Map([['weski-app-v1', new Map([['/', new Response('v1 index')]])]]);
    const sw = worker({ version: 'v2', files: ['/', '/assets/a.js', '/assets/b.js'], store, net: { '/': 'v2 index', '/assets/a.js': 'a' } });
    await expect(sw.install()).rejects.toThrow();
    expect([...store.keys()]).toEqual(['weski-app-v1']);
    expect(await body(store.get('weski-app-v1').get('/').clone())).toBe('v1 index');
  });
});

describe('service worker: a saved mountain is checked, not downloaded again (#319)', () => {
  const FILE = '/data/stowe/terrain.z16', HOUR = 3600 * 1000;
  /** A server holding one version of the file: "not modified" when the phone already has that version. */
  const server = (state) => (p, headers) => (headers['if-none-match'] === state.tag
    ? new Response(null, { status: 304, headers: { etag: state.tag } })
    : new Response(state.body, { headers: { etag: state.tag } }));
  const opened = (extra = {}) => {
    const state = { tag: '"a"', body: 'terrain a' }, clock = { t: 1e12 }, store = new Map();
    const sw = worker({ store, net: server(state), clock, ...extra });
    return { sw, state, clock, store };
  };

  it('opening it again within a few hours asks the server nothing', async () => {
    const { sw, clock } = opened();
    expect(await body(await sw.get(FILE))).toBe('terrain a');
    clock.t += 5 * HOUR;
    expect(await body(await sw.get(FILE))).toBe('terrain a');
    expect(sw.calls.length).toBe(1);
  });

  it('later it asks only whether the file changed, and an unchanged file is not downloaded', async () => {
    const { sw, clock } = opened();
    await sw.get(FILE);
    clock.t += 7 * HOUR;
    expect(await body(await sw.get(FILE))).toBe('terrain a');
    expect(sw.calls[1]).toEqual({ path: FILE, headers: { 'if-none-match': '"a"' } });
    expect(await body(await sw.get(FILE))).toBe('terrain a');   // the empty "not modified" answer never replaces the map
    expect(sw.calls.length).toBe(2);                      // that answer counts for the next few hours
  });

  it('a phone clock moved back counts the check as due', async () => {
    const { sw, clock } = opened();
    await sw.get(FILE);
    clock.t -= HOUR;
    expect(await body(await sw.get(FILE))).toBe('terrain a');
    expect(sw.calls[1]).toEqual({ path: FILE, headers: { 'if-none-match': '"a"' } });
  });

  it('a file the server changed is downloaded and opens next time', async () => {
    const { sw, state, clock } = opened();
    await sw.get(FILE);
    Object.assign(state, { tag: '"b"', body: 'terrain b' });
    clock.t += 7 * HOUR;
    expect(await body(await sw.get(FILE))).toBe('terrain a');   // the saved copy answers straight away
    expect(await body(await sw.get(FILE))).toBe('terrain b');
    clock.t += 7 * HOUR;
    await sw.get(FILE);
    expect(sw.calls[2].headers).toEqual({ 'if-none-match': '"b"' });
  });

  it('a copy saved before this version, or by "Download for offline", is checked at its next open', async () => {
    const store = new Map([['weski-map', new Map([[FILE, new Response('terrain a', { headers: { etag: '"a"' } })]])]]);
    const sw = worker({ store, net: server({ tag: '"a"', body: 'terrain a' }) });
    await sw.get(FILE);
    await sw.get(FILE);
    expect(sw.calls).toEqual([{ path: FILE, headers: { 'if-none-match': '"a"' } }]);
  });

  it('with no signal the check is tried again at the next open, and the saved copy still opens', async () => {
    const { sw, clock } = opened();
    await sw.get(FILE);
    clock.t += 7 * HOUR;
    const down = worker({ store: sw.caches.store, net: () => { throw new TypeError('offline'); }, clock });
    expect(await body(await down.get(FILE))).toBe('terrain a');
    expect(await body(await down.get(FILE))).toBe('terrain a');
    expect(down.calls.length).toBe(2);
  });

  it('in the phone\'s data-saver mode nothing is checked', async () => {
    const { sw, clock } = opened({ saveData: true });
    await sw.get(FILE);
    clock.t += 48 * HOUR;
    expect(await body(await sw.get(FILE))).toBe('terrain a');
    expect(sw.calls.length).toBe(1);
  });

  it('the note of the last check is removed with the mountain\'s files', async () => {
    const { sw, store } = opened();
    await sw.get(FILE);
    const keys = await (await sw.caches.open('weski-map')).keys();
    expect(keys.map((k) => new URL(k.url).pathname)).toEqual([FILE, FILE]);
    expect([...store.get('weski-map').keys()]).toEqual([FILE, FILE + '?checked']);
  });

  it('a full phone still gets the map, directions data and a fresh copy from the server', async () => {
    const { sw, state, clock, store } = opened();
    store.full = true;
    expect(await body(await sw.get(FILE))).toBe('terrain a');
    expect(await body(await sw.get(FILE, 'no-cors', 'reload'))).toBe('terrain a');
    expect(await body(await sw.get('/data/stowe/graph.json'))).toBe('terrain a');
    expect(store.get('weski-map').size).toBe(0);
    store.full = false;
    await sw.get(FILE);
    store.full = true;                                    // and a changed file that cannot be saved is asked for again
    Object.assign(state, { tag: '"b"', body: 'terrain b' });
    clock.t += 7 * HOUR;
    await sw.get(FILE);
    const before = sw.calls.length;
    expect(await body(await sw.get(FILE))).toBe('terrain a');
    expect(sw.calls.length).toBe(before + 1);
  });

  it('passes /get/<source> marketing links straight to the server', async () => {
    const store = new Map([['weski-app-v2', new Map([['/', new Response('cached shell')]])], ['weski-map', new Map()]]);
    const sw = worker({ version: 'v2', files: ['/'], store, net: {} });
    expect(await sw.get('/get/tiktok', 'navigate')).toBeUndefined();
    expect(await sw.get('/get/instagram')).toBeUndefined();
    expect(await sw.get('/mountains/stowe', 'navigate')).toBeUndefined();   // a mountain's public page (#1022)
  });
});
