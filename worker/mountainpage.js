// A public page for every mountain in public/data/index.json, for people who search for its trail map (#1022;
// "Mountain pages" in docs/MARKETING_LINKS.md): /mountains/<id>, and /sitemap.xml, which lists them all.
// The page is made on request from the mountain's own resort.json, so a pushed map changes it at once. Only the few facts
// it shows are kept, in Cloudflare's cache under the map file's version, so the big file is read once per version.
import places from '../public/data/index.json';
import { cls, scheme } from '../src/rating.js';
import { esc } from '../src/safetext.js';
import { SECURITY_HEADERS } from './headers.js';
import { SITE } from './digest.js';

const PLACES = new Map(places.map((p) => [p.id, p]));
/** Raise it when mountainFacts() changes: facts kept from before are then not used. */
const FACTS_V = 2;
const LIFT_KINDS = { chair: 'Chairlift', gondola: 'Gondola', tram: 'Aerial tram', surface: 'Surface lift', carpet: 'Magic carpet', train: 'Train', funicular: 'Funicular' };
const COUNTRY = new Intl.DisplayNames(['en'], { type: 'region' });

/** What the page shows of a map, counted as on the mountain's card (tools/mountain_cards.mjs): hidden runs and lifts are
 *  left out, a name counts once and at its hardest piece, and a run is a guess when no piece of it has a rating. `unlisted`:
 *  the names among them that are nowhere on the resort's own trail map, whose ratings the app calls unconfirmed. */
export function mountainFacts(R) {
  const runs = new Map(), shown = R.trails.filter((t) => !t.hide);
  for (const t of shown) {
    if (!t.name) continue;
    const r = runs.get(t.name) || { c: 0, guess: true, unof: true };
    runs.set(t.name, { c: Math.max(r.c, cls(R, t)), guess: r.guess && !!t.u, unof: r.unof && !!t.unof });
  }
  const split = scheme(R).names.map(() => 0);
  let guesses = 0;
  for (const r of runs.values()) { if (r.guess) guesses++; else split[r.c]++; }
  return {
    scheme: R.scheme, split, guesses, unlisted: [...runs.values()].filter((r) => r.unof).length, runs: runs.size, unnamed: !runs.size && shown.length > 0,
    lifts: R.lifts.filter((l) => !l.hide).map((l) => [l.name || 'Lift', l.kind]),
    terrain: R.sources.terrain, surround: R.sources.surround, map: R.sources.map,
  };
}

/** A map file without what the page does not use: the buildings and the drawn lines are most of it, and leaving them out
 *  before parsing halves the computing time. */
export function parseLight(text) {
  const from = text.indexOf('"buildings":['), to = text.indexOf('"pois":[', from);
  const rest = from > 0 && to > 0 ? text.slice(0, from) + text.slice(to) : text;
  return JSON.parse(rest.replace(/"(pts|towers)":\[[^\]]*\]/g, '"$1":0'));
}

/** The facts of the map as it is now, or null when it cannot be read. `load(path)` answers with a file of the site. */
async function readFacts(id, origin, load, ctx) {
  const res = await load(`/data/${id}/resort.json`);
  if (!res.ok) throw new Error(`map file ${res.status}`);
  const cache = typeof caches !== 'undefined' ? caches.default : null, etag = res.headers.get('etag');
  const key = cache && etag && new Request(`${origin}/mountains/${id}?facts=${FACTS_V}&map=${encodeURIComponent(etag)}`);
  const hit = key && await cache.match(key).catch(() => null);
  if (hit) {
    await res.body?.cancel();
    const facts = await hit.json();
    if (!facts) throw new Error('map file broken (known from before)');
    return facts;
  }
  const text = await res.text();
  let facts = null, broken;
  try { facts = mountainFacts(parseLight(text)); } catch (e) { broken = e; }
  // a broken file is remembered too, so it is not read again on every visit
  if (key) ctx.waitUntil(cache.put(key, Response.json(facts, { headers: { 'cache-control': 'public, max-age=2592000' } })).catch(() => {}));
  if (broken) throw broken;
  return facts;
}

const count = (n, one) => `${n.toLocaleString('en-US')} ${one}${n === 1 ? '' : 's'}`;

/** "Vermont, USA"; the countries index.json has as a code ("GR") get their English name. */
const whereOf = (region) => region.replace(/\b[A-Z]{2}$/, (code) => COUNTRY.of(code));

function page({ title, description, path, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
${description ? `<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${esc(SITE + path)}" />` : '<meta name="robots" content="noindex" />'}
<link rel="icon" href="/icons/icon-192.png" />
<link rel="stylesheet" href="/legal/legal.css" />
<style>
@media (prefers-color-scheme: light) { :root { --accent: #0b7a64; } }
figure { margin: 14px 0; } figure img { display: block; width: 100%; height: auto; border-radius: 14px; }
figcaption, .where { color: var(--muted); font-size: 14px; } .where { margin: 0; font-size: 16px; }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; margin: 16px 0; }
.cta { background: var(--accent); color: #fff; font-weight: 800; font-size: 19px; padding: 12px 26px; border-radius: 14px; text-decoration: none; }
@media (prefers-color-scheme: dark) { .cta { color: #04221c; } }
.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 10px; margin: 16px 0; }
.facts div { border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; }
.facts dt { color: var(--muted); font-size: 14px; } .facts dd { margin: 0; font-weight: 800; font-size: 18px; } .facts small { display: block; font-weight: 400; font-size: 14px; }
.list { list-style: none; margin: 8px 0; padding: 0; } .list li { padding: 6px 0; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
.lifts { columns: 2 260px; column-gap: 28px; } .lifts li { break-inside: avoid; } .lifts small { color: var(--muted); font-size: 14px; }
.sym { display: inline-block; min-width: 30px; margin-right: 8px; padding: 0 5px; border-radius: 6px; background: #fff; text-align: center; }
</style>
</head>
<body><main>
<header><img src="/icons/icon-192.png" alt="" /><a href="/about">SkiWithMe</a></header>
${/* safe: whole HTML from mountainPage() and notFound() */ body}
</main></body></html>`;
}

function mountainPage(p, f) {
  const where = whereOf(p.region), usa = /USA$/.test(p.region), S = scheme(f);
  const metres = (m) => `${m.toLocaleString('en-US')} m`, feet = (m) => `${Math.round(m * 3.28084).toLocaleString('en-US')} ft`;
  const height = (m) => (usa ? [feet(m), metres(m)] : [metres(m), feet(m)]);
  const fact = (name, m) => `<div><dt>${esc(name)}</dt><dd>${esc(height(m)[0])}<small>${esc(height(m)[1])}</small></dd></div>`;
  const numbers = [f.runs ? count(f.runs, 'named run') : '', count(f.lifts.length, 'lift')].filter(Boolean).join(' and ');
  const rated = S.names.map((name, i) => (f.split[i] ? `<li><span class="sym" style="color:${S.colors[i]}" aria-hidden="true">${S.syms[i]}</span>${name}: <b>${esc(f.split[i])}</b></li>` : '')).join('');
  const guessed = f.guesses ? `<li>Rating not in the map data, shown as a guess: <b>${esc(f.guesses)}</b></li>` : '';
  const lifts = [...f.lifts].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })).map(([name, kind]) => {
    const what = LIFT_KINDS[kind] || 'Lift';
    return `<li><span translate="no">${esc(name)}</span>${what === name ? '' : ` <small>${esc(what)}</small>`}</li>`;
  }).join('');
  const body = `<h1>${esc(p.name)} trail map in 3D</h1>
${p.local ? `<p class="where" translate="no">${esc(p.local)}</p>` : ''}<p class="where">${esc(where)}</p>
<figure><img src="/photos/${esc(p.id)}.jpg" width="768" height="360" alt="3D map of ${esc(p.name)} with its runs and lifts" /><figcaption>Made from our 3D map · © OpenStreetMap contributors</figcaption></figure>
<p class="actions"><a class="cta" href="/?skip=${esc(p.id)}" rel="nofollow">Open in 3D</a> <a href="/?skip=${esc(p.id)}&amp;forecast=1" rel="nofollow">Ski forecast for ${esc(p.name)}</a></p>
<p>The 3D map is free and opens in your browser. On a phone you can also <a href="/get/mountains" rel="nofollow">get the app</a>.</p>
<dl class="facts">${fact('Summit', p.top)}${fact('Base', p.base)}${fact('Vertical', p.top - p.base)}</dl>
<h2>${f.runs ? `Runs by rating (${esc(f.runs)})` : 'Runs'}</h2>
${f.runs ? `<ul class="list">${rated}${guessed}</ul>
<p class="note">Runs are counted by name. A run with parts of different ratings counts at its hardest part.${f.unlisted ? ` ${esc(f.unlisted)} of these ${f.unlisted === 1 ? 'is' : 'are'} not on the resort’s trail map: ${f.unlisted === 1 ? 'its rating is' : 'their ratings are'} unconfirmed.` : ''}</p>` : `<p>${f.unnamed ? 'Our map data has no run names for this mountain, so its runs are not counted. The 3D map shows them.' : 'Our map data has no runs for this mountain.'}</p>`}
${p.notRunning ? `<p class="note"><b>This ski area does not run this winter (${esc(p.notRunning)}).</b></p>` : ''}
${p.checked === false ? '<p class="note">Trail ratings not yet checked against the resort’s own list: they come from OpenStreetMap. Signs on the mountain always win.</p>' : ''}
${p.coarse ? '<p class="note">Lower-detail terrain for this mountain: the 3D slopes look smoother than they are.</p>' : ''}
<h2>Lifts (${esc(f.lifts.length)})</h2>
<ul class="list lifts">${lifts}</ul>
<h2>About this map</h2>
<p>This is not an official product of the resort. SkiWithMe is a guide, and is not affiliated with or endorsed by ${esc(p.name)}. Maps and ratings can be wrong or out of date: resort signs, closures and ski patrol always come first.</p>
<p class="note">Runs, lifts, buildings and places: <a href="https://www.openstreetmap.org/copyright">${esc(f.map)}</a>. Terrain: ${esc(f.terrain)}. Surrounding terrain: ${esc(f.surround)}. <a href="/legal/credits">All map and data credits</a></p>
<p class="note"><a href="/">All mountains</a> · <a href="/about">About SkiWithMe</a> · <a href="/legal/terms">Terms</a> · <a href="/legal/privacy">Privacy</a></p>`;
  return page({
    title: `${p.name} trail map in 3D: runs and lifts | SkiWithMe`, path: `/mountains/${p.id}`, body,
    description: `${p.name}, ${where}, as a 3D ski map: ${numbers}, ${height(p.top - p.base).join(' / ')} of vertical, summit at ${height(p.top).join(' / ')}. Free in your browser.`,
  });
}

const message = (title, text) => page({ title: `${title} | SkiWithMe`, body: `<h1>${esc(title)}</h1><p>${esc(text)}</p><p><a href="/">See all mountains</a></p>` });

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', '/about', ...places.map((p) => `/mountains/${p.id}`)].map((path) => `<url><loc>${esc(SITE + path)}</loc></url>`).join('\n')}
</urlset>
`;

/** The answer for a mountain's page or the sitemap, or null for any other address. */
export async function mountainResponse(request, url, load, ctx) {
  const id = url.pathname.match(/^\/mountains\/([^/]+)\/?$/)?.[1];
  if (!id && url.pathname !== '/sitemap.xml') return null;
  const send = (body, status, cache, type = 'text/html') => new Response(request.method === 'HEAD' ? null : body,
    { status, headers: { ...SECURITY_HEADERS, 'content-type': `${type}; charset=utf-8`, 'cache-control': cache } });
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { ...SECURITY_HEADERS, allow: 'GET, HEAD' } });
  if (!id) return send(sitemap(), 200, 'public, max-age=3600', 'application/xml');
  const place = PLACES.get(id);
  // held mountains are not in the list, even when their files are in the map storage
  if (!place) return send(message('No map of this mountain', 'We have no mountain at this address.'), 404, 'no-store');
  try {
    return send(mountainPage(place, await readFacts(id, url.origin, load, ctx)), 200, 'public, max-age=300');
  } catch (e) {
    console.error('mountain page failed', JSON.stringify({ id, message: e?.message || String(e) }));
    return send(message('This page is not available right now', 'Try again in a few minutes.'), 503, 'no-store');
  }
}
