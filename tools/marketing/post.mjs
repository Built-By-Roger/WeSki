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
//   node tools/marketing/post.mjs plan --task midday --date 2026-12-22 [--dry-run]
//   node tools/marketing/post.mjs render                       (needs the maps and the app on :5311, as social.mjs)
//   node tools/marketing/post.mjs send --id <post id> --dry-run

import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { addDays, isStory, load, loadIndex, postId, postsOn, check, taskOfCron, toUtc, zoned } from './schedule.mjs';

const MAP_LINE = /OpenStreetMap/;
const say = (md) => { if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n'); console.log(md); };
const output = (k, v) => { if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); console.log(`${k}=${v}`); };
const opt = (a, name, dflt) => { const i = a.indexOf(name); return i >= 0 ? a[i + 1] : dflt; };
const et = (d, s) => { const z = zoned(d, s.timezone); return `${z.date} ${z.time} ET`; };

// ---------- plan

/** The posts of a run: midday and evening that day; weekly the non-weather posts of the next 5 days (Monday to Friday). */
export function planOf(s, task, date, index) {
  if (task === 'weekly') {
    const posts = [];
    for (let i = 1; i <= 5; i++) posts.push(...postsOn(s, addDays(date, i), index).filter((p) => p.type !== 'weather'));
    return { task, date, week: addDays(date, 1), posts };
  }
  const time = task === 'evening' ? s.times.evening : s.times.midday;
  const posts = postsOn(s, date, index, time).filter((p) => (task === 'evening') === (p.type === 'weather'));
  const monday = addDays(date, -((new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7));
  return { task, date, week: monday, at: toUtc(date, time, s.timezone).toISOString(), posts };
}

function plan(a) {
  const s = load(), index = loadIndex(), now = new Date();
  const bad = check(s, index);
  if (bad.length) throw new Error(`tools/marketing/schedule.json: ${bad.join('; ')}`);
  let task = opt(a, '--task', '');
  const cron = opt(a, '--cron', '');
  if (!task && cron) {
    task = taskOfCron(cron, now, s);
    if (!task) { say(`Cron \`${cron}\` is the other season's twin of this job: nothing to do.`); output('go', 'false'); return; }
  }
  if (!['weekly', 'midday', 'evening'].includes(task)) throw new Error('--task is weekly, midday or evening');
  const p = planOf(s, task, opt(a, '--date', '') || zoned(now, s.timezone).date, index);
  // a dry run's posts get ids of their own, so they never replace a real post at the Worker
  for (const x of p.posts) { x.id = postId(x) + (a.includes('--dry-run') ? '-dry' : ''); if (a.includes('--dry-run')) x.dryRun = true; }
  mkdirSync('posts', { recursive: true });
  writeFileSync('posts/plan.json', JSON.stringify(p, null, 1));
  say(`### ${task} posts for ${p.date}${p.at ? `, posting at ${et(new Date(p.at), s)}` : ` (the week from ${p.week})`}\n`);
  if (!p.posts.length) say('No posts in the schedule for this run.');
  for (const x of p.posts) say(`- ${x.date} ${x.time} **${x.type}** ${x.mountains.join(' / ')}`);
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
  const kind = { weather: 'weather', guess: 'guess', 'guess-reveal': 'reveal', flyover: 'flyover' }[p.type];
  if (!kind) throw new Error(`${p.id}: ${p.type} videos are not made automatically yet (on hold, docs/MARKETING_VIDEOS.md); give the post another type or "skip": true`);
  return made.findLast((x) => x.kind === kind && x.id === m);          // the newest: social.mjs adds new ones last
}

/** The caption: the schedule's own text if it has one, always ending with the credits of the made video's caption. */
export function captionOf(p, made) {
  const credits = made.caption.split('\n\n').at(-1);
  // social.mjs notes a guess's answer for the person posting by hand ("ANSWER (for the story): …"): never posted
  const own = made.caption.split('\n\n').filter((x) => !/^ANSWER\b/.test(x)).join('\n\n');
  const text = p.caption ? `${p.caption.trim()}\n\n${credits}` : own;
  if (!MAP_LINE.test(text.split('\n\n').at(-1))) throw new Error(`${p.id}: the caption must end with the credits line`);
  if (text.length > 2200) throw new Error(`${p.id}: the caption is over Instagram's 2,200 characters`);
  if ((text.match(/#\w/g) || []).length > 30) throw new Error(`${p.id}: over Instagram's 30 hashtags`);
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
    console.log('node', args.join(' '));
    const r = spawnSync('node', args, { stdio: 'inherit' });
    if (r.status !== 0) throw new Error('social.mjs failed');
  }
  const made = read(), manifest = [], tz = load().timezone, locations = load().locations || {};
  mkdirSync('posts', { recursive: true });
  for (const p of plan.posts) {
    const v = videoOf(p, made);
    if (!v) throw new Error(`${p.id}: no video was made`);
    const file = `posts/${p.id}.mp4`, cover = `posts/${p.id}.jpg`, caption = captionOf(p, v);
    copyFileSync(path.join(videos, v.file), file);
    // the cover: the video tool's own cover image if it made one, else a frame 3.5 s in (no name on a guess)
    const own = path.join(videos, v.file.replace(/\.mp4$/, '-cover.jpg'));
    if (existsSync(own)) copyFileSync(own, cover);
    else spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', '3.5', '-i', file, '-frames:v', '1', '-q:v', '3', cover]);
    // no place on a guess or its answer (it would give the guess away); stories cannot have one
    const location = ['guess', 'guess-reveal'].includes(p.type) ? null : locations[p.mountains[0]] || null;
    manifest.push({ ...p, file, cover: existsSync(cover) ? cover : null, story: isStory(p.type), caption, location, at: plan.at || toUtc(p.date, p.time, tz).toISOString() });
  }
  writeFileSync('posts/manifest.json', JSON.stringify(manifest, null, 1));
  output('posts', JSON.stringify(manifest.map((p) => p.id)));
  say('\n| When (ET) | Post | Mountain | Video |\n| --- | --- | --- | --- |');
  for (const p of manifest) say(`| ${p.date} ${p.time} | ${p.story ? 'Story' : 'Reel'}: ${p.type} | ${p.mountains.join(' / ')} | \`${path.basename(p.file)}\` |`);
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
  const title = `${p.dryRun ? '[dry run] ' : ''}Post ${p.date} ${p.time} ET: ${p.type} ${p.mountains.map((m) => names[m] || m).join(' / ')}`;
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

