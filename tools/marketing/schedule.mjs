// The social posting schedule (docs/MARKETING_VIDEOS.md, "Posting automation", issue #616).
// tools/marketing/schedule.json lists the posts; days after its last post are filled in from the rotation, the same way
// every time, so the posting job never runs out of posts and the file only needs topping up to be seen ahead.
//
//   node tools/marketing/schedule.mjs --weeks 3        add posts up to 3 weeks ahead, drop ones over 5 weeks old
//   node tools/marketing/schedule.mjs --show 2026-12-21 the posts of that day (from the file or filled in)
//
// Times are US Eastern (America/New_York), summer time included.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

export const FILE = fileURLToPath(new URL('./schedule.json', import.meta.url));
export const TYPES = ['weather', 'guess', 'guess-reveal', 'flyover', 'feature'];
/** Instagram story, not a reel. */
export const isStory = (type) => type === 'guess-reveal';

// ---------- dates and times in the schedule's zone

const two = (n) => String(n).padStart(2, '0');
export const addDays = (date, n) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** 0 Sunday … 6 Saturday. */
export const weekday = (date) => new Date(`${date}T12:00:00Z`).getUTCDay();

/** The date, time and weekday on the clock in `tz` at instant `d`. */
export function zoned(d, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d).map((x) => [x.type, x.value]));
  const date = `${p.year}-${p.month}-${p.day}`;
  return { date, time: `${p.hour}:${p.minute}`, weekday: weekday(date) };
}

/** Minutes the zone's clock is ahead of UTC at instant `d` (-300 in New York winter, -240 in summer). */
export function offsetMinutes(d, tz) {
  const z = zoned(d, tz), [h, m] = z.time.split(':').map(Number);
  return Math.round((Date.parse(`${z.date}T${two(h)}:${two(m)}:00Z`) - Math.floor(d.getTime() / 60000) * 60000) / 60000);
}

/** The instant the zone's clock shows `date` `time`. */
export function toUtc(date, time, tz) {
  const t = Date.parse(`${date}T${time}:00Z`);
  return new Date(t - offsetMinutes(new Date(t - offsetMinutes(new Date(t), tz) * 60000), tz) * 60000);
}

// ---------- which job a scheduled run is

/**
 * GitHub runs schedules in UTC, so each job has two crons, one for winter and one for summer time. A run goes ahead only
 * when its cron, at the zone's offset now, is the job's Eastern time; the other of the pair stops at once. Lateness
 * does not matter: the cron string, not the clock, decides.
 */
export function taskOfCron(cron, now, schedule) {
  const [min, hour] = cron.trim().split(/\s+/).map(Number);
  const off = offsetMinutes(now, schedule.timezone);
  const et = (((hour * 60 + min + off) % 1440) + 1440) % 1440;
  for (const [task, t] of Object.entries(schedule.jobs)) {
    const [h, m] = t.split(':').map(Number);
    if (h * 60 + m === et) return task;
  }
  return null;
}

// ---------- filling in the days after the file's last post

/** `pool` in the order it is due for posts of `types`: used longest ago first (never used first; ties in rotation order). */
function due(posts, pool, types) {
  const last = {};
  for (const p of posts) if (types.includes(p.type) && p.date > (last[p.mountains[0]] || '')) last[p.mountains[0]] = p.date;
  return [...pool].sort((a, b) => (last[a] || '').localeCompare(last[b] || '') || pool.indexOf(a) - pool.indexOf(b));
}
const leastRecent = (posts, pool, types, avoid = []) => { const d = due(posts, pool, types); return d.find((m) => !avoid.includes(m)) ?? d[0]; };

/** Mountains with a flyover or guess in the `days` days before `date`. */
const recent = (posts, date, days) => posts.filter((p) => p.type !== 'weather' && p.date < date && p.date >= addDays(date, -days)).map((p) => p.mountains[0]);

/** The other answer of a guess: the rotation mountain closest in size (runs on the app's card). */
export function otherAnswer(real, rotation, index) {
  const runs = (id) => index.find((r) => r.id === id)?.trails ?? 0;
  return rotation.filter((m) => m !== real).sort((a, b) => Math.abs(runs(a) - runs(real)) - Math.abs(runs(b) - runs(real)) || rotation.indexOf(a) - rotation.indexOf(b))[0];
}

/** The posts of one new day, given every post before it. */
function day(s, posts, date, index) {
  const { midday, evening } = s.times, wd = weekday(date), out = [];
  const flyPool = s.rotation.filter((m) => !s.weekendFlyover.includes(m));
  // a guess avoids the mountains flown over in the days before and the ones due for this week's flyovers; flyovers
  // keep strictly to their turn, which keeps them 3 weeks apart
  const guess = () => {
    const soon = [...due(posts, flyPool, ['flyover']).slice(0, 2), due(posts, s.weekendFlyover, ['flyover'])[0]];
    const real = leastRecent(posts, s.rotation, ['guess'], [...recent(posts, date, 6), ...soon]);
    out.push({ date, time: midday, type: 'guess', mountains: [real, otherAnswer(real, s.rotation, index)] });
  };
  const reveal = () => {
    const g = posts.find((p) => p.type === 'guess' && p.date === addDays(date, -1) && !p.skip);
    if (g) out.push({ date, time: midday, type: 'guess-reveal', mountains: [g.mountains[0]] });
  };
  const flyover = (pool) => out.push({ date, time: midday, type: 'flyover', mountains: [due(posts, pool, ['flyover'])[0]] });
  if (wd === 1 || wd === 4) guess();
  if (wd === 2 || wd === 5) reveal();
  if (wd === 2 || wd === 3) flyover(flyPool);
  if (wd === 5) flyover(s.weekendFlyover);
  out.push({ date, time: evening, type: 'weather', mountains: [leastRecent(posts, s.rotation, ['weather'])] });
  return out;
}

/** Every post up to and including `until`: the file's, then filled-in days after its last date. */
export function extend(s, until, index) {
  const posts = [...s.posts].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  let d = posts.length ? addDays(posts.at(-1).date, 1) : s.start;
  while (d <= until) { posts.push(...day(s, posts, d, index)); d = addDays(d, 1); }
  return posts;
}

/** Posts of `date` at `time` (or all that day without a time), skipped ones left out. */
export function postsOn(s, date, index, time) {
  return extend(s, date, index).filter((p) => p.date === date && (!time || p.time === time) && !p.skip);
}

/** A short id for file names and the run summary: 2026-12-21-1230-guess-stowe. */
export const postId = (p) => `${p.date}-${p.time.replace(':', '')}-${p.type}-${p.mountains[0]}`;

/** What is wrong with the file, as messages (empty when it is fine). */
export function check(s, index) {
  const bad = [], ids = new Set(index.map((r) => r.id));
  for (const m of [...s.rotation, ...s.weekendFlyover]) if (!ids.has(m)) bad.push(`"${m}" is not a mountain in public/data/index.json`);
  for (const p of s.posts) {
    const at = `${p.date} ${p.time} ${p.type}`;
    if (!/^\d{4}-\d\d-\d\d$/.test(p.date) || !/^\d\d:\d\d$/.test(p.time || '')) bad.push(`${at}: date is YYYY-MM-DD and time HH:MM`);
    if (!TYPES.includes(p.type)) bad.push(`${at}: type is one of ${TYPES.join(', ')}`);
    if (!Array.isArray(p.mountains) || !p.mountains.length) bad.push(`${at}: no mountains`);
    else for (const m of p.mountains) if (!ids.has(m)) bad.push(`${at}: "${m}" is not a mountain in public/data/index.json`);
    if (p.caption != null && typeof p.caption !== 'string') bad.push(`${at}: caption is text`);
  }
  return bad;
}

export const load = (file = FILE) => JSON.parse(readFileSync(file, 'utf8'));
export const loadIndex = () => JSON.parse(readFileSync(fileURLToPath(new URL('../../public/data/index.json', import.meta.url)), 'utf8'));

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2), s = load(), index = loadIndex();
  const today = zoned(new Date(), s.timezone).date;
  const bad = check(s, index);
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  if (a[0] === '--show') {
    for (const p of postsOn(s, a[1] || today, index)) console.log(`${p.date} ${p.time} ${p.type.padEnd(12)} ${p.mountains.join(', ')}${p.caption ? '  (own caption)' : ''}`);
  } else if (a[0] === '--weeks') {
    const posts = extend(s, addDays(today, 7 * Number(a[1] || 3)), index).filter((p) => p.date >= addDays(today, -35));
    writeFileSync(FILE, JSON.stringify({ ...s, posts }, null, 1).replace(/\{\n\s+"date"[^}]+\}/g, (x) => x.replace(/\n\s*/g, ' ')) + '\n');
    console.log(`${posts.length} posts, up to ${posts.at(-1).date}`);
  } else {
    console.log('usage: node tools/marketing/schedule.mjs --weeks 3 | --show YYYY-MM-DD');
    process.exit(1);
  }
}
