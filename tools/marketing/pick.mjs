// Picks the mountains for an evening's weather posts (about tomorrow) and prints why (docs/MARKETING_VIDEOS.md,
// "Picking the weather mountains").
//
//   node tools/marketing/pick.mjs [--date YYYY-MM-DD] [--n 2|3] [--all] [--json]
//
// --date: the posting evening, New York time (default today there); --n: how many (default from the calendar: 3 on
// Thursday, Friday and Saturday and every evening Dec 26 to Jan 2, otherwise 2); --all: score every rating-checked
// mountain instead of the audience list and the requests (slow: two requests to the app per mountain); --json: the
// picks as JSON for the posting tools. The weather comes from the app's own /api/weather and /api/history (SHOTS_LIVE,
// default the live site), read through social.mjs's weatherCard as the video shows it, for tomorrow.
//
// Inputs in data/marketing/: audience.json (the mountains people know, with a tier), requests.json (mountains
// commenters asked for), posted.json (what went out), do-not-use.json (mountains the controller has not cleared),
// results.json (the owner's numbers per post).
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { weatherCard, live, weatherUrl } from './social.mjs';

const DAY = 86400e3;
const NORTHEAST = new Set(['Vermont', 'New Hampshire', 'Maine', 'New York', 'Massachusetts', 'Connecticut', 'Rhode Island']);
const n0 = (s) => { const v = parseFloat(String(s).replace('−', '-')); return Number.isFinite(v) ? v : null; };

/** The weather story of one card: points for snow (next 3 days and last 3 days, inches), sun after a storm, deep cold,
 *  strong wind or rain, with the reasons in words. `snow` is the snow story alone, for "the best snow anywhere". */
export function storyOf(card) {
  const next = n0(card.next.in) ?? 0, past = n0(card.past.in) ?? 0, hi = n0(card.summit.hiF), wind = n0(card.wind.mph);
  const why = [];
  let points = 2 * next + 1.5 * past;
  if (next >= 1) why.push(`${card.next.in}" of snow on the way`);
  if (past >= 1) why.push(`${card.past.in}" in the last 3 days`);
  if (past >= 4 && next < 1 && /^(Clear|Partly cloudy)$/.test(card.sky)) { points += 6; why.push('sun after the storm'); }
  if (hi != null && hi <= 0) { points += 3; why.push(`deep cold (${card.summit.hiF}°F up top)`); }
  if (wind != null && wind >= 45) { points += 2; why.push(`strong wind (${card.wind.mph} mph)`); }
  if (/rain|drizzle/i.test(card.sky)) { points += 2; why.push(card.sky.toLowerCase()); }
  return { points, snow: 2 * next + 1.5 * past, why };
}

/** How many weather posts the evening of `date` (YYYY-MM-DD) gets. */
export function postsOn(date) {
  const d = new Date(`${date}T12:00:00Z`), md = date.slice(5);
  return [4, 5, 6].includes(d.getUTCDay()) || md >= '12-26' || md <= '01-02' ? 3 : 2;
}

/** A random number from 0 to 1 that is the same for the same text (the same evening picks the same way twice). */
export function seeded(text) {
  let h = 2166136261;
  for (const ch of text) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

/**
 * The picks for one evening from candidates already scored: [{id, name, region, tier, card}] (tier null: not on the
 * audience list). The rules: only cleared mountains; not one posted in the last 7 days unless it has the biggest snow
 * story; never two from one state or province; the first a Northeast favourite, the second the best snow anywhere, the
 * third a random well-known mountain, any more by score.
 */
export function choose(cands, { date, n = postsOn(date), posted = [], requests = [], results = [], blocked = [], rand = seeded(date) }) {
  const now = Date.parse(`${date}T12:00:00Z`);
  const no = new Set(blocked.map((b) => b.id));
  const recent = new Set(posted.filter((p) => p.kind === 'weather' && now - Date.parse(`${p.date}T12:00:00Z`) < 7 * DAY && p.date <= date).map((p) => p.id));
  const asked = new Set(requests.filter((q) => q.date <= date && now - Date.parse(`${q.date}T12:00:00Z`) < 14 * DAY).map((q) => q.id));
  // results: a mountain whose weather posts beat the average gets up to 4 points
  const views = results.filter((x) => x.kind === 'weather' && Number.isFinite(x.views));
  const avg = views.length ? views.reduce((a, x) => a + x.views, 0) / views.length : 0;
  const lift = (id) => {
    const mine = views.filter((x) => x.id === id);
    if (!mine.length || !avg) return 0;
    return Math.max(-2, Math.min(4, 4 * (mine.reduce((a, x) => a + x.views, 0) / mine.length / avg - 1)));
  };
  const scored = cands.filter((c) => c.card && !no.has(c.id)).map((c) => {
    const s = storyOf(c.card), why = [...s.why];
    let score = s.points;
    if (c.tier) { score += { 1: 8, 2: 5, 3: 2 }[c.tier] || 0; why.push(`tier ${c.tier} on the audience list`); }
    if (asked.has(c.id)) { score += 6; why.push('a commenter asked for it'); }
    const l = lift(c.id);
    if (l) { score += l; why.push(`earlier posts ${l > 0 ? 'did well' : 'did less well'}`); }
    return { ...c, state: c.region.split(',')[0].trim(), score: Math.round(score * 10) / 10, snow: s.snow, why };
  });
  const top = Math.max(0, ...scored.map((c) => c.snow));
  const ok = scored.filter((c) => !recent.has(c.id) || (top > 0 && c.snow === top));
  for (const c of ok) if (recent.has(c.id)) c.why.push('posted in the last 7 days, but the biggest snow story');
  const picks = [];
  const free = (c) => !picks.some((p) => p.id === c.id || p.state === c.state);
  const best = (list, key) => list.filter(free).sort((a, b) => b[key] - a[key] || a.id.localeCompare(b.id))[0];
  const take = (c, slot) => { if (c) picks.push({ ...c, slot }); return c; };
  const slots = [
    () => take(best(ok.filter((c) => NORTHEAST.has(c.state) && c.tier), 'score'), 'Northeast favourite'),
    () => take(best(ok, 'snow'), 'best snow anywhere'),
    () => { const known = ok.filter((c) => free(c) && c.tier && c.tier <= 2).sort((a, b) => a.id.localeCompare(b.id)); return take(known[Math.floor(rand() * known.length)], 'random well-known mountain'); },
  ];
  for (let i = 0; i < n; i++) {
    if (!(slots[i] && slots[i]())) take(best(ok, 'score'), 'best score');
  }
  return picks.filter(Boolean).slice(0, n);
}

const read = (f, key) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8'))[key] || [] : []);

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const o = { date: new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date()), n: null, all: false, json: false };
  for (let i = 2; i < process.argv.length; i++) {
    const a = process.argv[i], v = () => process.argv[++i];
    if (a === '--date') o.date = v(); else if (a === '--n') o.n = Number(v()); else if (a === '--all') o.all = true; else if (a === '--json') o.json = true;
    else throw new Error(`unknown option ${a} (usage: node tools/marketing/pick.mjs [--date YYYY-MM-DD] [--n 2|3] [--all] [--json])`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) throw new Error(`--date must be YYYY-MM-DD: ${o.date}`);
  const D = 'data/marketing';
  const index = JSON.parse(readFileSync('public/data/index.json', 'utf8')), byId = Object.fromEntries(index.map((r) => [r.id, r]));
  const audience = read(`${D}/audience.json`, 'mountains'), requests = read(`${D}/requests.json`, 'requests');
  const tier = Object.fromEntries(audience.map((a) => [a.id, a.tier]));
  const ids = o.all ? index.filter((r) => r.checked).map((r) => r.id) : [...new Set([...audience.map((a) => a.id), ...requests.map((q) => q.id)])];
  const cands = [];
  for (const id of ids) {
    const r = byId[id];
    if (!r?.checked) { if (!o.json) console.warn(`skipped ${id}: ${r ? 'ratings not checked' : 'not in public/data/index.json'}`); continue; }
    try {
      let hist = null;
      try { hist = live(`/api/history/${encodeURIComponent(id)}`); } catch { /* the card falls back to the forecast model */ }
      cands.push({ id, name: r.name, region: r.region, tier: tier[id] ?? null, card: weatherCard(r, live(weatherUrl(r)), hist, { day: 1 }) });
    } catch (e) { if (!o.json) console.warn(`skipped ${id}: no weather (${e?.message || e})`); }
  }
  const picks = choose(cands, { date: o.date, n: o.n || postsOn(o.date), posted: read(`${D}/posted.json`, 'posts'), requests,
    results: read(`${D}/results.json`, 'results'), blocked: read(`${D}/do-not-use.json`, 'mountains') });
  if (o.json) console.log(JSON.stringify(picks.map((p) => ({ id: p.id, name: p.name, slot: p.slot, score: p.score, why: p.why })), null, 2));
  else {
    console.log(`Weather posts for the evening of ${o.date} (about ${picks[0]?.card.dayName || 'tomorrow'}), from ${cands.length} mountains:`);
    picks.forEach((p, i) => console.log(`${i + 1}. ${p.name} (${p.region}): ${p.slot}, score ${p.score}. ${p.why.join('; ') || 'no weather story'}`));
  }
}
