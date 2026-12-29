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
const PUSH = 'weski-push';                    // the words of a powder notification, kept by src/powderalerts.js
const META = '/__sw/old-windows';            // ids of windows still running an older version, kept in the app cache

const RESORT_DATA = /^\/(data\/[^/]+|forecast)\//;   // one folder of map data per resort, and the Forecast resort catalog, cached when first opened
const OWN_PAGES = /^\/(legal\/|about|studio|mountains\/)/;   // pages that are not the app
const REVALIDATE_MS = 6 * 3600 * 1000;       // a saved map file is checked against the server at most this often
const CHECKED = '?checked';                   // beside each saved file: when the server last confirmed it (removed with its mountain)

/** Save a file on the phone. A full phone refuses: the page still gets its answer, and false comes back. */
const save = (cache, path, res) => cache.put(path, res).then(() => true, () => false);
const stamp = (cache, path) => save(cache, path + CHECKED, new Response('', { headers: { 'x-checked': String(Date.now()) } }));

/** Is it time to ask the server whether this saved file changed? Never in the phone's data-saver mode. */
async function due(cache, path) {
  if (self.navigator?.connection?.saveData) return false;
  const at = Number((await cache.match(path + CHECKED))?.headers.get('x-checked'));
  const age = Date.now() - at;
  return !(age >= 0 && age < REVALIDATE_MS);
}

/** Ask the server whether a saved file changed ("not modified" costs a few hundred bytes); download it only if so. */
async function revalidate(cache, path, hit) {
  const tag = hit.headers.get('etag'), since = hit.headers.get('last-modified');
  const headers = tag ? { 'if-none-match': tag } : since ? { 'if-modified-since': since } : {};
  const res = await fetch(path, { headers }).catch(() => null);
  if (!res || !(res.ok || res.status === 304)) return;
  if (res.ok && !(await save(cache, path, res))) return;
  await stamp(cache, path);
}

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
    for (const name of await caches.keys()) if (name !== DATA && name !== PUSH && !name.startsWith(APP_PREFIX)) await caches.delete(name);
    await rememberOldWindows();
    await tidy();
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/get/')) return;
  // The website and legal pages are pages of their own, straight from the server (answering them from here broke
  // when the server redirects /legal/terms.html to /legal/terms).
  if (req.mode === 'navigate' && OWN_PAGES.test(url.pathname)) return;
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
        if (res.ok && !group) event.waitUntil(save(cache, url.pathname, res.clone()));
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
        if (res.ok && await save(cache, url.pathname, res.clone())) await stamp(cache, url.pathname);
        return res;
      } catch (e) {
        const hit = await cache.match(url.pathname);
        if (hit) return hit;
        throw e;
      }
    }
    if (RESORT_DATA.test(url.pathname)) {
      // Resort maps: answer from the phone straight away if we have it, so the map opens offline. Every few hours
      // the server is asked in the background whether the file changed, and only a changed file is downloaded.
      const cache = await caches.open(DATA);
      const hit = await cache.match(url.pathname);
      if (hit) {
        if (await due(cache, url.pathname)) event.waitUntil(revalidate(cache, url.pathname, hit));
        return hit;
      }
      const res = await fetch(req);
      if (res.ok) event.waitUntil(save(cache, url.pathname, res.clone()).then((kept) => kept && stamp(cache, url.pathname)));
      return res;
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

// ---------- powder alerts (docs/POWDER_ALERTS.md): the server sends mountains and amounts of snow, {m: morning, s: [[id, cm], ...]}; the
// words are the app's own, in its language. Every message must show something, so without them plain English is used.
const snowText = (cm, units) => (units === 'imperial' ? `${(cm / 2.54).toFixed(cm < 25.4 ? 1 : 0)} in` : `${Math.round(cm)} cm`);
/** Has the day of that morning begun at the mountain (the phone was off overnight)? */
function morningCame(m, timeZone) {
  try { return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone }).format(Date.now()) >= m; } catch { return false; }
}
async function showPowder(raw) {
  let words = null, data = null;
  try { data = raw?.json(); } catch { /* not ours: the plain text */ }
  try { words = await (await (await caches.open(PUSH)).match('/__sw/powder'))?.json(); } catch { /* the plain text */ }
  const w = words || { title: 'Powder alert', line: '{0}: about {1} of new snow by tomorrow morning', today: '{0}: about {1} of new snow by this morning', other: 'A mountain you follow', units: 'metric', names: {} };
  const tag = `powder-${data?.m || ''}`, snow = new Map();
  // a second mountain on the same evening joins the notification that is still showing
  for (const n of await self.registration.getNotifications({ tag })) for (const [id, cm] of n.data?.s || []) snow.set(id, cm);
  for (const [id, cm] of Array.isArray(data?.s) ? data.s : []) snow.set(id, +cm || 0);
  const line = (id) => (w.today && data?.m && morningCame(data.m, w.zones?.[id]) ? w.today : w.line);
  const body = [...snow].map(([id, cm]) => line(id).replace('{0}', () => w.names[id] || w.other).replace('{1}', () => snowText(cm, w.units))).join('\n') || w.other;
  await self.registration.showNotification(w.title, { body, tag, data: { s: [...snow] }, icon: '/icons/icon-192.png' });
}
// one after the other: two messages at once would each miss the other's mountain
let showing = Promise.resolve();
self.addEventListener('push', (event) => { const { data } = event; event.waitUntil(showing = showing.catch(() => {}).then(() => showPowder(data))); });

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const win = (await self.clients.matchAll({ type: 'window' })).find((c) => !OWN_PAGES.test(new URL(c.url).pathname));
    if (!win) { await self.clients.openWindow('/?open=forecast'); return; }
    await win.focus();
    win.postMessage('weski:forecast');
  })());
});
