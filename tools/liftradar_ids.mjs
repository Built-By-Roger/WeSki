// Which LiftRadar resorts (liftradar.eu, CC BY 4.0) give the live lift and run status of which of our mountains:
// writes worker/liftradar-ids.json, { "<our id>": ["<country>/<liftradar id>", ...] }.
//
//   node tools/liftradar_ids.mjs <cache folder> [--report]
//
// For each European mountain, every LiftRadar resort with a list of lifts and runs ("details") within 25 km is a
// candidate. A candidate is kept only when its lift names match the lifts on our map (src/livestatus.js, the same
// matching the app uses): at least two lifts, and at least 40% of its lifts. Big linked areas (Paradiski, Les 3 Vallées)
// can keep several LiftRadar resorts; a neighbouring resort with a different lift list is left out. --report writes
// report.txt in the cache folder: every candidate, then why each mountain without one was not matched.
// Our maps are read from the live site; LiftRadar's files once each (it asks for at most one read an hour), with the
// User-Agent weski-build. Downloads are kept in the cache folder, so a second run reads nothing again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { matchLive } from '../src/livestatus.js';

const [cache, flag] = process.argv.slice(2);
if (!cache) { console.error('usage: node tools/liftradar_ids.mjs <cache folder> [--report]'); process.exit(1); }
const REPORT = flag === '--report';
const LR = 'https://liftradar.eu';
const SITE = 'https://skiwithme.builtbyroger.app';
const MAX_KM = 25, MIN_LIFTS = 2, MIN_SHARE = 0.4;
// Sources we do not read ourselves because their robots.txt closes the data (docs/LINE_ACCURACY.md, 2026-12-15):
// taking the same data through LiftRadar would get round that rule, so those LiftRadar resorts are left out.
const CLOSED_HOSTS = ['intermaps.com'];
const CLOSED_KEYS = ['fr/courchevel'];   // courchevel.com closes /api/, its Lumiplan data
// Not added in #1028, for the same reason: each site's robots.txt was read on 2026-12-29
const SKISTAR = 'www.skistar.com closes /_publicapi/, and it is not known whether LiftRadar reads that';
const LOVEVDA = 'www.lovevda.it closes its site to us by name';
const HELD_KEYS = {
  // the other four were shown until the owners took them off on 2027-01-01 (#1047)
  'it/chamois': LOVEVDA, 'it/brusson': LOVEVDA, 'it/champorcher': LOVEVDA, 'it/gressoney-saint-jean': LOVEVDA, 'it/torgnon': LOVEVDA,
  'fr/chabanon': 'the robots.txt of www.selonnetchabanon-tourisme.fr could not be read',
  'it/bardonecchia': 'www.bardonecchiaski.com closes /AJAX/, where its lift states probably come from',
  // Lindvallen and Tandådalen used this site before #1028 and stay (owner, 2027-01-01)
  'se/bjornrike': SKISTAR, 'se/klovsjo': SKISTAR, 'se/vemdalsskalet': SKISTAR,
};
// LiftRadar fills in the lift names from OpenStreetMap where it has no list of lifts: our maps have the same names, so
// they match perfectly, but there is no report on any lift in them
const noReport = (det) => /(^|\.)openstreetmap\.org$/.test(new URL(det.source || 'https://none.invalid').hostname);
const closed = (key, det) => CLOSED_KEYS.includes(key) || CLOSED_HOSTS.some((h) => { try { const host = new URL(det.source).hostname; return host === h || host.endsWith(`.${h}`); } catch { return false; } });
mkdirSync(join(cache, 'ours'), { recursive: true });
mkdirSync(join(cache, 'lr'), { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function cached(file, url) {
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const res = await fetch(url, { headers: { 'User-Agent': 'weski-build' } });
  if (!res.ok || !String(res.headers.get('content-type')).includes('json')) { writeFileSync(file, 'null'); return null; }
  const text = await res.text();
  writeFileSync(file, text);
  await sleep(150);
  return JSON.parse(text);
}
const km = (a, b) => {
  const r = (d) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
};

const ours = JSON.parse(readFileSync('public/data/index.json', 'utf8')).filter((o) => o.lon > -25 && o.lon < 45 && o.lat > 35);
const index = (await cached(join(cache, 'lr', 'index.json'), `${LR}/json/index.json`)).resorts.filter((r) => r.details);
const out = {}, report = [], why = [];
let n = 0;
for (const o of ours) {
  n++;
  const near = index.map((r) => ({ r, d: km(o, r.location) })).filter((x) => x.d <= MAX_KM).sort((a, b) => a.d - b.d);
  if (!near.length) { why.push(`NONE ${o.id}: no LiftRadar resort with a list of lifts within ${MAX_KM} km`); continue; }
  const R = await cached(join(cache, 'ours', `${o.id}.json`), `${SITE}/data/${o.id}/resort.json`);
  if (!R?.lifts) { why.push(`NONE ${o.id}: its map could not be read`); continue; }
  const keep = [], tried = [];
  for (const { r, d } of near) {
    const key = `${r.country}/${r.id}`;
    const det = await cached(join(cache, 'lr', `${r.country}-${r.id}.json`), `${LR}/${r.details}`);
    if (!det?.lifts?.length) continue;
    if (closed(key, det)) { report.push(`SKIP ${o.id} <- ${key} ${d.toFixed(1)} km: its source (${det.source}) closes its data to automated readers`); tried.push({ key, d, text: 'its source closes its data to automated readers' }); continue; }
    if (HELD_KEYS[key]) { report.push(`SKIP ${o.id} <- ${key} ${d.toFixed(1)} km: ${HELD_KEYS[key]}`); tried.push({ key, d, text: HELD_KEYS[key] }); continue; }
    if (noReport(det)) { report.push(`SKIP ${o.id} <- ${key} ${d.toFixed(1)} km: only names from OpenStreetMap, no report`); tried.push({ key, d, text: 'LiftRadar has no report for its lifts, only names from OpenStreetMap' }); continue; }
    const st = { id: o.id, assumed: false, lifts: det.lifts.map((l) => ({ name: l.name, type: l.type, state: 'open' })), trails: (det.slopes || []).map((s) => ({ name: s.name, state: 'open' })) };
    const m = matchLive(R, st);
    const missed = new Set(m.unmatched);
    const lifts = st.lifts.filter((l) => l.name && !missed.has(l.name)).length;
    const runs = st.trails.filter((t) => t.name && !missed.has(t.name)).length;
    const share = lifts / st.lifts.length;
    const ok = lifts >= MIN_LIFTS && share >= MIN_SHARE;
    report.push(`${ok ? 'KEEP' : '    '} ${o.id} <- ${key} ${d.toFixed(1)} km: lifts ${lifts}/${st.lifts.length}, runs ${runs}/${st.trails.length}`);
    if (ok) keep.push(key);
    else tried.push({ key, d, lifts, text: lifts ? `too few lifts matched, ${lifts} of ${st.lifts.length}` : 'none of its lifts matched' });
  }
  if (keep.length) out[o.id] = keep;
  else {
    // the most telling candidate: the one with most lifts matched, else the nearest
    const best = tried.sort((a, b) => (b.lifts || 0) - (a.lifts || 0) || a.d - b.d)[0];
    why.push(`NONE ${o.id}: ${best ? `${best.key} ${best.d.toFixed(1)} km: ${best.text}` : 'no LiftRadar resort nearby lists its lifts'}`);
  }
  if (n % 50 === 0) console.error(`${n}/${ours.length} mountains, ${Object.keys(out).length} with LiftRadar`);
}
const sorted = Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
writeFileSync('worker/liftradar-ids.json', `${JSON.stringify(sorted, null, 1)}\n`);
if (REPORT) writeFileSync(join(cache, 'report.txt'), `${[...report, ...why].join('\n')}\n`);
console.log(`${Object.keys(sorted).length} of ${ours.length} European mountains get LiftRadar status (${Object.values(sorted).flat().length} LiftRadar resorts)`);
