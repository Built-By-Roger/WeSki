// SkiWithMe service worker: keeps the whole app and the maps opened on the phone so it opens offline.
//
// Two kinds of cache:
//  - one app cache per version ('weski-app-<version>'): index.html, code, styles, language files, icons. A new
//    version fills its own cache while installing, so a download that fails half-way never mixes new and old files.
//  - one long-lived cache for resort data ('weski-map'): each mountain's map files, directions data and the Forecast
//    catalog. It is shared by every version, so maps kept for offline use survive updates. (Older versions kept
//    the app files in 'weski-map' too; those copies are removed once no window runs old code.)
const VERSION = '__VERSION__';
const FILES = "__FILES__";
const APP_PREFIX = 'weski-app-';
const APP = APP_PREFIX + VERSION;
const DATA = 'weski-map';                     // same name as before, so maps already on the phone are kept as they are
const META = '/__sw/old-windows';            // ids of windows still running an older version, kept in the app cache

const RESORT_DATA = /^\/(data\/[^/]+|forecast)\//;   // one folder of map data per resort, and the Forecast resort catalog, cached when first opened

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP);
    try {
      await Promise.all(FILES.map((f) => fetch(f, { cache: 'reload' }).then((res) => { if (!res.ok) throw new Error(f); return cache.put(f, res); })));
    } catch (e) {
      await caches.delete(APP);               // half a version is no use: start again at the next try
      throw e;
    }
    await self.skipWaiting();
  })());
});

/** Windows open when this version took over still run older code (their lazily loaded files, such as another
 *  language, live in the older app cache). Remember them; tidy() deletes the old caches once they have all gone. */
async function rememberOldWindows() {
  const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const cache = await caches.open(APP);
  await cache.put(META, new Response(JSON.stringify(wins.map((c) => c.id)), { headers: { 'content-type': 'application/json' } }));
}

/** Delete older app caches, and the app files older versions kept beside the maps, when no window runs old code. */
async function tidy() {
  const cache = await caches.open(APP);
  const meta = await cache.match(META);
  if (!meta) return;
  const ids = await meta.json().catch(() => []);
  for (const id of ids) if (await self.clients.get(id)) return;   // still open: keep its files
  for (const name of await caches.keys()) if (name.startsWith(APP_PREFIX) && name !== APP) await caches.delete(name);
  if (await caches.has(DATA)) {
    const data = await caches.open(DATA);
    for (const req of await data.keys()) if (!RESORT_DATA.test(new URL(req.url).pathname)) await data.delete(req);
  }
  await cache.delete(META);
}

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // caches neither this app nor its maps use (none today) go straight away
    for (const name of await caches.keys()) if (name !== DATA && !name.startsWith(APP_PREFIX)) await caches.delete(name);
    await rememberOldWindows();
    await tidy();
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // The website and legal pages are pages of their own, straight from the server (answering them from here broke
  // when the server redirects /legal/terms.html to /legal/terms).
  if (req.mode === 'navigate' && /^\/(legal\/|about|studio)/.test(url.pathname)) return;
  // the owners' Map Studio never goes through the app's cache
  // nor do the map files it opens: it must always show the newest live map, never a copy kept for offline use
  if (url.pathname.startsWith('/studio/') || /\/studio\//.test(req.referrer || '')) return;
  const page = req.mode === 'navigate';
  if (page) event.waitUntil(tidy().catch(() => {}));   // a reload or new window: maybe the last old window just went
  event.respondWith((async () => {
    if (/\/graph\.json$/.test(url.pathname)) {
      // Directions data (part of the pass): ask the server first, so an ended pass ends here too;
      // use the saved copy only with no signal.
      const cache = await caches.open(DATA);
      try {
        const res = await fetch(req);
        // a group member's copy (x-group header, or ?g=…&m=… from older app versions) is not kept under the plain
        // name, where it would answer later plain requests
        const group = url.searchParams.has('g') || req.headers?.has?.('x-group');
        if (res.ok && !group) cache.put(url.pathname, res.clone());
        else if (res.status === 402) await cache.delete(url.pathname);
        return res;
      } catch (e) {
        const hit = await cache.match(url.pathname);
        if (hit) return hit;
        throw e;
      }
    }
    if (RESORT_DATA.test(url.pathname) && req.cache === 'reload') {
      // Asked for the newest copy ("Download again", or a map found older than its directions data): the server
      // first, and keep what it sends; the saved copy only with no signal.
      const cache = await caches.open(DATA);
      try {
        const res = await fetch(req);
        if (res.ok) await cache.put(url.pathname, res.clone());
        return res;
      } catch (e) {
        const hit = await cache.match(url.pathname);
        if (hit) return hit;
        throw e;
      }
    }
    if (RESORT_DATA.test(url.pathname)) {
      // Resort maps: answer from the phone straight away if we have it, and refresh the copy
      // in the background when online, so the map opens offline and still picks up updates.
      const cache = await caches.open(DATA);
      const hit = await cache.match(url.pathname);
      const fresh = fetch(req).then((res) => { if (res.ok) cache.put(url.pathname, res.clone()); return res; });
      if (hit) { fresh.catch(() => {}); return hit; }
      return fresh;
    }
    const app = await caches.open(APP);
    let hit = await app.match(page ? '/' : req, { ignoreSearch: true });
    // A window still running an older version asks for its own files (say a language picked after the update):
    // they are in that version's cache until it closes.
    if (!hit && !page) hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      return await fetch(req);
    } catch (e) {
      if (page) { const shell = await app.match('/'); if (shell) return shell; }
      throw e;
    }
  })());
});
