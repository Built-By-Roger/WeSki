// The social posting job (docs/MARKETING_VIDEOS.md, "Posting automation", issue #616), run by
// .github/workflows/social-posts.yml in four steps:
//
//   plan     which posts this run is for (from tools/marketing/schedule.json), as step outputs and posts/plan.json
//   render   makes the videos still missing (tools/marketing/social.mjs), then posts/: each video, its cover, its caption
//            and manifest.json
//   issue    opens one GitHub issue per post (assigned to Connor): video, cover, caption, time, location. Posts go out by
//            themselves; the label "hold" or closing the issue stops one. TikTok is posted by hand from the issue.
//   send     the post's video, cover and details to the social Worker (tools/social-worker), which makes it ready on
//            Instagram about 90 minutes ahead and publishes it at the exact time, after checking the issue for a hold
//
//   node tools/marketing/post.mjs plan --task evening --date 2026-12-22 [--dry-run]   (evening: picks the mountains,
//                                                        tools/marketing/pick.mjs, from the live site's weather)
//   node tools/marketing/post.mjs render                       (needs the maps and the app on :5311, as social.mjs)
//   node tools/marketing/post.mjs send --id <post id> --dry-run

import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { addDays, isStory, load, loadIndex, postId, postsOn, check, taskOfCron, toUtc, zoned } from './schedule.mjs';

const say = (md) => { if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n'); console.log(md); };
const output = (k, v) => { if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); console.log(`${k}=${v}`); };
const opt = (a, name, dflt) => { const i = a.indexOf(name); return i >= 0 ? a[i + 1] : dflt; };
const et = (d, s) => { const z = zoned(d, s.timezone); return `${z.date} ${z.time} ET`; };

// ---------- plan

/**
 * The posts of a run. weekly (Sunday): the daytime posts of the next 7 days, Monday to Sunday. midday and afternoon:
 * that day's 12:30 pm or about 5 pm posts (to make one again by hand). evening: that day's weather posts, the ones the
 * file names, else one per mountain in `picks` (tools/marketing/pick.mjs), at the evening times in order.
 */
export function planOf(s, task, date, index, picks = []) {
  const monday = addDays(date, -((new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7));
  if (task === 'weekly') {
    const posts = [];
    for (let i = 1; i <= 7; i++) posts.push(...postsOn(s, addDays(date, i), index).filter((p) => p.type !== 'weather'));
    return { task, date, week: addDays(date, 1), posts };
  }
  if (task === 'evening') {
    const own = postsOn(s, date, index).filter((p) => p.type === 'weather');
    const posts = own.length ? own : picks.slice(0, s.times.evening.length).map((id, i) => ({ date, time: s.times.evening[i], type: 'weather', mountains: [id] }));
    return { task, date, week: monday, posts };
  }
  const time = task === 'afternoon' ? s.times.afternoon : s.times.midday;
  return { task, date, week: monday, posts: postsOn(s, date, index, time).filter((p) => p.type !== 'weather') };
}

/** The weather posts of the last 8 days, from the posts' issues (dry runs left out), as pick.mjs reads posted.json. */
export async function postedWeather(since) {
  const out = [];
  for (let page = 1; page <= 3; page++) {
    const list = await github('GET', `issues?labels=${LABEL}&state=all&since=${since}T00:00:00Z&per_page=100&page=${page}`);
    for (const i of list) {
      const m = (i.body || '').match(/<!-- social-post:(\d{4}-\d\d-\d\d)-(\d{4})-weather-([a-z0-9-]+?) -->/);
      if (m && !m[3].endsWith('-dry')) out.push({ date: m[1], kind: 'weather', id: m[3], slot: `${m[2].slice(0, 2)}:${m[2].slice(2)}` });
    }
    if (list.length < 100) break;
  }
  return out;
}

/** The evening's mountains from tools/marketing/pick.mjs, with what went out (posted.json plus the posts' issues). */
async function pickEvening(date) {
  const file = 'data/marketing/posted.json', kept = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { posts: [] };
  const seen = new Set(kept.posts.map((p) => `${p.date} ${p.id}`));
  let issued = [];
  try { issued = await postedWeather(addDays(date, -8)); } catch (e) { say(`Could not read the last week's posts (${e.message}): picked without them.`); }
  const more = issued.filter((p) => !seen.has(`${p.date} ${p.id}`));
  // only this run's checkout: the issues are where the job keeps what went out
  if (more.length) writeFileSync(file, JSON.stringify({ ...kept, posts: [...kept.posts, ...more] }, null, 1));
  const r = spawnSync('node', ['tools/marketing/pick.mjs', '--date', date, '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
  if (r.status !== 0) throw new Error('pick.mjs failed: no weather mountains picked');
  const picks = JSON.parse(r.stdout);
  for (const p of picks) say(`- picked **${p.name}** (${p.slot}, score ${p.score}): ${p.why.join('; ') || 'no weather story'}`);
  return picks.map((p) => p.id);
}

async function plan(a) {
  const s = load(), index = loadIndex(), now = new Date();
  const bad = check(s, index);
  if (bad.length) throw new Error(`tools/marketing/schedule.json: ${bad.join('; ')}`);
  let task = opt(a, '--task', '');
  const cron = opt(a, '--cron', '');
  if (!task && cron) {
    task = taskOfCron(cron, now, s);
    if (!task) { say(`Cron \`${cron}\` is the other season's twin of this job: nothing to do.`); output('go', 'false'); return; }
  }
  if (!['weekly', 'midday', 'afternoon', 'evening'].includes(task)) throw new Error('--task is weekly, midday, afternoon or evening');
  const date = opt(a, '--date', '') || zoned(now, s.timezone).date;
  const own = task === 'evening' && postsOn(s, date, index).some((x) => x.type === 'weather');
  const p = planOf(s, task, date, index, task === 'evening' && !own ? await pickEvening(date) : []);
  // a dry run's posts get ids of their own, so they never replace a real post at the Worker
  for (const x of p.posts) { x.id = postId(x) + (a.includes('--dry-run') ? '-dry' : ''); if (a.includes('--dry-run')) x.dryRun = true; }
  mkdirSync('posts', { recursive: true });
  writeFileSync('posts/plan.json', JSON.stringify(p, null, 1));
  say(`### ${task} posts for ${p.date}${task === 'weekly' ? ` (the week from ${p.week})` : ''}\n`);
  if (!p.posts.length) say('No posts in the schedule for this run.');
  for (const x of p.posts) say(`- ${x.date} ${x.time} ET **${x.type}** ${x.feature || x.mountains.join(' / ')}`);
  output('go', p.posts.length ? 'true' : 'false');
  output('task', task);
  output('date', p.date);
  output('week', p.week);
  output('ids', [...new Set(p.posts.flatMap((x) => x.mountains))].join(' '));
}

// ---------- render

/** The video file social.mjs makes for a post. */
function videoOf(p, made) {
  const [m] = p.mountains;
  if (p.type === 'feature') return made.findLast((x) => x.kind === 'feature' && x.file === `feature-${p.feature}.mp4`);
  const kind = { weather: 'weather', guess: 'guess', 'guess-reveal': 'reveal', flyover: 'flyover' }[p.type];
  if (!kind) throw new Error(`${p.id}: ${p.type} videos are not made automatically`);
  return made.findLast((x) => x.kind === kind && x.id === m);          // the newest: social.mjs adds new ones last
}

// ---------- captions: SkiWithMe's voice, and only the credits a source requires, at the end (owner, 2026-12-20)

export const BRAND = 'SkiWithMe by Built By Roger LLC';
export const MAP_CREDIT = 'Map data © OpenStreetMap contributors';       // ODbL: every video shows the map
/** Weather sources whose licence asks for a credit, by the forecast server's source ids. US federal data asks none. */
export const WEATHER_CREDIT = {
  met: 'MET Norway', frost: 'MET Norway', meteoswiss: 'MeteoSwiss', smn: 'MeteoSwiss', geosphere: 'GeoSphere Austria',
  tawes: 'GeoSphere Austria', inca: 'GeoSphere Austria', snowgrid: 'GeoSphere Austria', imis: 'WSL Institute SLF',
  meteofrance: 'Météo-France', swob: 'Environment and Climate Change Canada', amedas: 'Japan Meteorological Agency',
};
const NO_CREDIT = ['nws', 'nws-obs', 'snotel', 'ghcn'];
// social.mjs's names for them, to read a caption made before it wrote the ids (its FORECAST_CREDIT and MEASURED_CREDIT)
const BY_NAME = [[/US National Weather Service|NWS stations|USDA NRCS SNOTEL|NOAA NCEI/, 'nws'], [/MET Norway/, 'met'], [/MeteoSwiss/, 'meteoswiss'],
  [/GeoSphere Austria/, 'geosphere'], [/WSL Institute SLF/, 'imis'], [/Météo-France/, 'meteofrance'], [/Environment and Climate Change Canada/, 'swob'], [/Japan Meteorological Agency/, 'amedas']];

/** The weather source ids of a made video: its own list, or read back from its caption's credits. */
export function weatherSources(made) {
  if (made.sources) return [made.sources.forecast, made.sources.fill, ...(made.sources.measured || [])].filter(Boolean);
  const line = (made.caption.match(/Weather: ([^\n]*?)(, adjusted[^\n]*)?(?: · Map|\n|$)/) || [])[1];
  if (!line) return [];
  return line.split(' · ').map((name) => {
    const hit = BY_NAME.find(([re]) => re.test(name));
    if (!hit) throw new Error(`weather source "${name}" has no credit rule (WEATHER_CREDIT in tools/marketing/post.mjs)`);
    return hit[1];
  });
}

/** The last paragraph: the brand, the map's credit, and the weather's where its licence asks for one. */
export function creditsOf(p, made, country) {
  if (country && country !== 'USA') throw new Error(`${p.id}: the terrain credit outside the USA is not set yet (tools/marketing/post.mjs)`);
  const ids = made.kind === 'weather' || p.type === 'weather' ? weatherSources(made) : [];
  const unknown = ids.find((x) => !WEATHER_CREDIT[x] && !NO_CREDIT.includes(x));
  if (unknown) throw new Error(`${p.id}: weather source "${unknown}" has no credit rule (WEATHER_CREDIT in tools/marketing/post.mjs)`);
  const weather = [...new Set(ids.map((x) => WEATHER_CREDIT[x]).filter(Boolean))];
  return `${BRAND}\n${MAP_CREDIT}${weather.length ? ` · Weather: ${weather.join(' · ')}` : ''}`;
}

const CREDIT_LINE = /OpenStreetMap|^(Weather|Terrain|Map)\b|©/i;

/** The caption: the schedule's own text, else the video tool's (without its credits and a guess's answer), then the credits. */
export function captionOf(p, made, country) {
  // social.mjs notes a guess's answer for the person posting by hand ("ANSWER (for the story): …"): never posted
  const parts = made.caption.split('\n\n').filter((x) => !/^ANSWER\b/.test(x));
  while (parts.length && CREDIT_LINE.test(parts.at(-1))) parts.pop();   // the tool's own credits: made again below
  const body = p.caption ? p.caption.trim() : parts.join('\n\n').trim();
  if (!body) throw new Error(`${p.id}: the caption has no text`);
  const text = `${body}\n\n${creditsOf(p, made, country)}`;
  if (text.length > 2200) throw new Error(`${p.id}: the caption is over Instagram's 2,200 characters`);
  if ((text.match(/#\w/g) || []).length > 30) throw new Error(`${p.id}: over Instagram's 30 hashtags`);
  if ((text.match(/@\w/g) || []).length > 20) throw new Error(`${p.id}: over Instagram's 20 @ tags`);
  return text;
}

function render(a) {
  const videos = opt(a, '--videos', 'marketing-videos'), plan = JSON.parse(readFileSync('posts/plan.json', 'utf8'));
  const read = () => (existsSync(`${videos}/captions.json`) ? JSON.parse(readFileSync(`${videos}/captions.json`, 'utf8')) : [])
    .filter((x) => existsSync(path.join(videos, x.file)));
  // weather is always made fresh (the forecast dates; its card is for the day after the run)
  const missing = plan.posts.filter((p) => p.type === 'weather' || !videoOf(p, read()));
  if (missing.length) {
    // a guess makes its reveal too; a reveal alone is made with a fresh guess of the same mountain
    const guessed = new Set(missing.filter((p) => p.type === 'guess').map((p) => p.mountains[0]));
    const want = missing.filter((p) => p.type !== 'guess-reveal' || !guessed.has(p.mountains[0]));
    const arg = (t) => [...new Set(want.filter((p) => p.type === t || (t === 'guess' && p.type === 'guess-reveal')).map((p) => (t === 'guess' ? p.mountains.slice(0, 2).join(':') : p.mountains[0])))].join(',');
    const args = ['tools/marketing/social.mjs', '--out', videos];
    if (arg('weather')) args.push('--weather', arg('weather'), '--tomorrow');
    if (arg('flyover')) args.push('--flyover', arg('flyover'));
    if (arg('guess')) args.push('--guess', arg('guess'));
    if (args.length > 3) {
      console.log('node', args.join(' '));
      const before = read();
      const r = spawnSync('node', args, { stdio: 'inherit' });
      if (r.status !== 0) throw new Error('social.mjs failed');
      // social.mjs writes only this run's videos to captions.json: keep the earlier ones, the new ones last
      const fresh = read(), files = new Set(fresh.map((x) => x.file));
      writeFileSync(`${videos}/captions.json`, JSON.stringify([...before.filter((x) => !files.has(x.file)), ...fresh], null, 1));
    }
    // feature videos come from their own tool, which adds them to captions.json itself
    const features = [...new Set(missing.filter((p) => p.type === 'feature').map((p) => p.feature))];
    if (features.length) {
      console.log('node tools/marketing/features.mjs', features.join(' '), '--out', videos);
      const r = spawnSync('node', ['tools/marketing/features.mjs', ...features, '--out', videos], { stdio: 'inherit' });
      if (r.status !== 0) throw new Error('features.mjs failed');
    }
  }
  const made = read(), manifest = [], tz = load().timezone, locations = load().locations || {};
  const country = Object.fromEntries(loadIndex().map((r) => [r.id, r.region.split(', ').pop()]));
  mkdirSync('posts', { recursive: true });
  for (const p of plan.posts) {
    const v = videoOf(p, made);
    if (!v) throw new Error(`${p.id}: no video was made`);
    const file = `posts/${p.id}.mp4`, cover = `posts/${p.id}.jpg`, caption = captionOf(p, v, country[p.mountains[0]]);
    copyFileSync(path.join(videos, v.file), file);
    // the cover: the video tool's own cover image if it made one, else a frame 3.5 s in (no name on a guess)
    const own = path.join(videos, v.file.replace(/\.mp4$/, '-cover.jpg'));
    if (existsSync(own)) copyFileSync(own, cover);
    else spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', '3.5', '-i', file, '-frames:v', '1', '-q:v', '3', cover]);
    // no place on a guess or its answer (it would give the guess away), stories cannot have one, and a feature video
    // shows the app, not that mountain
    const location = ['guess', 'guess-reveal', 'feature'].includes(p.type) ? null : locations[p.mountains[0]] || null;
    manifest.push({ ...p, file, cover: existsSync(cover) ? cover : null, story: isStory(p.type), caption, location, at: toUtc(p.date, p.time, tz).toISOString() });
  }
  writeFileSync('posts/manifest.json', JSON.stringify(manifest, null, 1));
  output('posts', JSON.stringify(manifest.map((p) => p.id)));
  say('\n| When (ET) | Post | Mountain | Video |\n| --- | --- | --- | --- |');
  for (const p of manifest) say(`| ${p.date} ${p.time} | ${p.story ? 'Story' : 'Reel'}: ${p.type} | ${p.feature || p.mountains.join(' / ')} | \`${path.basename(p.file)}\` |`);
}

// ---------- one GitHub issue per post: Connor's notice, and his way to stop it (label "hold", or close it)

export const HOLD = 'hold', LABEL = 'social-post';
export const marker = (id) => `<!-- social-post:${id} -->`;

export async function github(method, url, body) {
  const r = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/${url}`, {
    method, body: body && JSON.stringify(body),
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'weski-build' },
  });
  if (!r.ok && !(method === 'POST' && url === 'labels' && r.status === 422)) throw new Error(`GitHub ${method} ${url.split('?')[0]}: ${r.status}`);
  return r.status === 204 ? null : r.json();
}

/** The post's issue, found by the marker in its body (open or closed). */
export async function issueOf(id) {
  for (let page = 1; page <= 3; page++) {
    const list = await github('GET', `issues?labels=${LABEL}&state=all&per_page=100&page=${page}`);
    const hit = list.find((i) => (i.body || '').includes(marker(id)));
    if (hit || list.length < 100) return hit || null;
  }
  return null;
}

const when = (p, s) => new Date(p.at).toLocaleString('en-US', { timeZone: s.timezone, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export function issueBody(p, s, { video, cover }) {
  const place = p.location ? (s.index?.[p.mountains[0]] || p.mountains[0]) : 'none';
  return `${marker(p.id)}
${p.dryRun ? '**Dry run:** made ready on Instagram at its time, **not published**.' : `**Goes out by itself on Instagram ${when(p, s)} ET** as ${p.story ? 'a story' : 'a reel (also on the feed)'}.`}

**To stop it:** add the label \`${HOLD}\`, or close this issue. Take the label off to let it go again. Checked about 90 minutes before and again right before it posts.

- Video: ${video ? `[${p.id}.mp4](${video})` : 'see the run'}
- Cover: ${cover ? `[${p.id}.jpg](${cover})` : 'a frame from the video'}
- Location: ${place}

### Caption
\`\`\`
${p.caption}
\`\`\`

### TikTok (by hand for now)
Download the video and the cover, then post or schedule it in TikTok for ${when(p, s)} ET with the caption above${p.location ? ` and the location ${place}` : ', no location'}.
`;
}

async function issue(a) {
  const s = load(), id = opt(a, '--id'), p = JSON.parse(readFileSync('posts/manifest.json', 'utf8')).find((x) => x.id === id);
  if (!p) throw new Error(`no post ${id} in posts/manifest.json`);
  const names = Object.fromEntries(loadIndex().map((r) => [r.id, r.name]));
  const body = issueBody(p, { ...s, index: names }, { video: opt(a, '--video-url', ''), cover: opt(a, '--cover-url', '') });
  const title = `${p.dryRun ? '[dry run] ' : ''}Post ${p.date} ${p.time} ET: ${p.type} ${p.type === 'feature' ? p.feature : p.mountains.map((m) => names[m] || m).join(' / ')}`;
  await github('POST', 'labels', { name: LABEL, color: '1d76db', description: 'A social post that goes out by itself (docs/MARKETING_VIDEOS.md)' });
  await github('POST', 'labels', { name: HOLD, color: 'b60205', description: 'Stops this social post' });
  const old = await issueOf(id);
  if (old) { await github('PATCH', `issues/${old.number}`, { body }); output('issue', old.number); say(`Issue #${old.number} updated: ${old.html_url}`); return; }
  const made = await github('POST', 'issues', { title, body, labels: [LABEL], assignees: s.assignee ? [s.assignee] : [] });
  output('issue', made.number);
  say(`Issue #${made.number} opened: ${made.html_url}`);
}

// ---------- send: the post's files to the social Worker (tools/social-worker), which posts it at its time

export function postRecord(p, issue, dryRun) {
  return { id: p.id, type: p.type, date: p.date, time: p.time, at: p.at, story: p.story, caption: p.caption, location: p.location, issue, hasCover: Boolean(p.cover), dryRun };
}

async function send(a) {
  const id = opt(a, '--id'), issue = Number(opt(a, '--issue', 0)) || null, dryRun = a.includes('--dry-run');
  const p = JSON.parse(readFileSync('posts/manifest.json', 'utf8')).find((x) => x.id === id);
  if (!p) throw new Error(`no post ${id} in posts/manifest.json`);
  const base = (process.env.SOCIAL_WORKER_URL || '').replace(/\/$/, ''), key = process.env.SOCIAL_UPLOAD_KEY || '';
  if (!base || !key) {
    if (!dryRun) throw new Error('SOCIAL_WORKER_URL or SOCIAL_UPLOAD_KEY is not set: the post was not sent, so it will not go out');
    say(`Dry run without the Worker: would send ${p.id} (${p.story ? 'story' : 'reel'}, ${p.at}).`);
    return;
  }
  const put = async (file, body, type) => {
    const r = await fetch(`${base}/upload/${p.id}/${file}`, { method: 'PUT', body, headers: { Authorization: `Bearer ${key}`, 'Content-Type': type, 'User-Agent': 'weski-build' } });
    if (r.status === 409) throw new Error('already posted: not sent again');
    if (!r.ok) throw new Error(`the Worker refused ${file}: ${r.status}`);
  };
  await put('video.mp4', readFileSync(p.file), 'video/mp4');
  if (p.cover) await put('cover.jpg', readFileSync(p.cover), 'image/jpeg');
  await put('post.json', JSON.stringify(postRecord(p, issue, dryRun)), 'application/json');   // last: the Worker acts once it is there
  say(`Sent ${p.id} to the Worker${dryRun ? ' (dry run: made ready on Instagram, not published)' : ''}: it goes out ${et(new Date(p.at), load())} unless held.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, ...a] = process.argv.slice(2);
  const run = { plan, render, issue, send }[cmd];
  if (!run) { console.log('usage: node tools/marketing/post.mjs plan|render|issue|send [options]'); process.exit(1); }
  try { await run(a); } catch (e) { say(`**Stopped:** ${e.message}`); process.exit(1); }
}

