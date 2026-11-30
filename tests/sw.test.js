import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Runs public/sw.js against a stand-in for the browser's caches, clients and network.
const SRC = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const ORIGIN = 'https://app.test';
const path = (r) => new URL(typeof r === 'string' ? r : r.url, ORIGIN).pathname;

function cacheStorage(store = new Map()) {
  const open = (name) => {
    if (!store.has(name)) store.set(name, new Map());
    const m = store.get(name);
    return {
      put: async (r, res) => { m.set(path(r), res); },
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

function worker({ version, files, store, windows = [], net = {} }) {
  const caches = cacheStorage(store);
  const ls = {};
  const win = new Set(windows);
  const self = {
    addEventListener: (n, f) => { ls[n] = f; },
    skipWaiting: async () => {},
    clients: {
      matchAll: async () => [...win].map((id) => ({ id })),
      get: async (id) => (win.has(id) ? { id } : undefined),
      claim: async () => {},
    },
  };
  const fetch = async (r) => {
    const p = path(r);
    if (!(p in net)) throw new TypeError('offline');
    return net[p] === 404 ? new Response('', { status: 404 }) : new Response(net[p]);
  };
  const code = SRC.replace('__VERSION__', version).replace('"__FILES__"', JSON.stringify(files));
  vm.runInNewContext(code, { self, caches, fetch, Response, URL, JSON, Promise, Set, TypeError, Error, location: { origin: ORIGIN } });
  const run = async (name, extra = {}) => {
    const waits = [];
    let answer;
    ls[name]({ waitUntil: (p) => waits.push(p), respondWith: (p) => { answer = p; }, ...extra });
    for (const p of waits) await p;
    return answer && (await answer);
  };
  return {
    caches, win,
    install: () => run('install'),
    activate: () => run('activate'),
    get: (url, mode = 'no-cors') => run('fetch', { request: { url: ORIGIN + url, method: 'GET', mode, referrer: '' } }),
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
