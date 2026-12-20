// The social posting job (docs/MARKETING_VIDEOS.md, "Posting automation", issue #616), run by
// .github/workflows/social-posts.yml in four steps:
//
//   plan     which posts this run is for (from tools/marketing/schedule.json), as step outputs and posts/plan.json
//   render   makes the videos still missing (tools/marketing/social.mjs), then posts/: each video, its cover, its caption
//            and manifest.json
//   issue    opens one GitHub issue per post (assigned to Connor): video, cover, caption, time, location. Posts go out by
//            themselves; the label "hold" or closing the issue stops one. TikTok is posted by hand from the issue.
//   publish  at post time: skips a held post, posts each one once, comments the media id and closes the issue
//
//   node tools/marketing/post.mjs plan --task midday --date 2026-12-21
//   node tools/marketing/post.mjs render                       (needs the maps and the app on :5311, as social.mjs)
//   node tools/marketing/post.mjs publish --dry-run            (everything but the final publish call)

import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { addDays, isStory, load, loadIndex, postId, postsOn, check, taskOfCron, toUtc, zoned } from './schedule.mjs';
import { instagram, open, pickToken, refresh, seal } from './instagram.mjs';

export const LATE_MINUTES = 10;         // a run that gets to a post later than this after its time does not post it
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
  for (const x of p.posts) x.id = postId(x);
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
/** A post goes out only while its issue is open and has no "hold" label. */
export const held = (issue) => !issue || issue.state !== 'open' || (issue.labels || []).some((l) => (l.name || l) === HOLD);

async function github(method, url, body) {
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
**Goes out by itself on Instagram ${when(p, s)} ET** as ${p.story ? 'a story' : 'a reel (also on the feed)'}.

**To stop it:** add the label \`${HOLD}\`, or close this issue. Take the label off to let it go again. Checked right before it posts.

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
  const title = `Post ${p.date} ${p.time} ET: ${p.type} ${p.mountains.map((m) => names[m] || m).join(' / ')}`;
  await github('POST', 'labels', { name: LABEL, color: '1d76db', description: 'A social post that goes out by itself (docs/MARKETING_VIDEOS.md)' });
  await github('POST', 'labels', { name: HOLD, color: 'b60205', description: 'Stops this social post' });
  const old = await issueOf(id);
  if (old) { await github('PATCH', `issues/${old.number}`, { body }); say(`Issue #${old.number} updated: ${old.html_url}`); return; }
  const made = await github('POST', 'issues', { title, body, labels: [LABEL], assignees: s.assignee ? [s.assignee] : [] });
  say(`Issue #${made.number} opened: ${made.html_url}`);
}

// ---------- publish

/** What a run does with a post at `now`: wait for post time, post now, or skip it as too late (no late posts). */
export function timing(at, now) {
  const t = Date.parse(at) - now;
  if (t > 0) return { act: 'wait', ms: t };
  if (-t <= LATE_MINUTES * 60000) return { act: 'post' };
  return { act: 'late' };
}

async function publish(a) {
  const dryRun = a.includes('--dry-run'), s = load();
  const posts = JSON.parse(readFileSync('posts/manifest.json', 'utf8'));
  if (!posts.length) { say('Nothing to post.'); return; }
  const secret = process.env.IG_ACCESS_TOKEN || '', userId = process.env.IG_USER_ID || '', pass = process.env.IG_TOKEN_KEY || '';
  say(`\n### ${dryRun ? 'Dry run (nothing is published)' : 'Posting'}\n`);

  if (!dryRun) {
    if (!secret || !userId) throw new Error('IG_USER_ID and IG_ACCESS_TOKEN are not set in the environment "social": nothing posted');
    const t = timing(posts[0].at, Date.now());
    if (t.act === 'late') { say(`**Not posted:** this run got to it after ${et(new Date(posts[0].at), s)} plus ${LATE_MINUTES} minutes (there are no late posts).`); return; }
    if (t.act === 'wait') { console.log(`waiting ${Math.round(t.ms / 60000)} min until post time`); await new Promise((r) => setTimeout(r, t.ms)); }
  }

  // the token: the refreshed copy from the last run while it still belongs to the secret, else the secret
  const storeFile = opt(a, '--token-in', 'ig-token/ig-token.txt');
  const stored = secret && pass && existsSync(storeFile) ? open(readFileSync(storeFile, 'utf8'), pass) : null;
  const { token } = pickToken(secret, stored);

  const ig = instagram({ userId, token, log: console.log });
  if (!ig.ready()) {
    say('No Instagram token yet: the videos and captions were checked, no call to Instagram was made.\n');
    for (const p of posts) say(`- would post ${p.story ? 'a story' : 'a reel (also on the feed)'}: \`${path.basename(p.file)}\``);
    return;
  }
  const room = await ig.room();
  say(`Instagram allows ${room} more posts in the next 24 hours.`);
  if (room < posts.length) throw new Error('Instagram\'s publishing limit is reached: nothing posted');
  const retry = Number(process.env.GITHUB_RUN_ATTEMPT || 1) > 1;
  let failed = 0;
  for (const p of posts) {
    try {
      // the hold check, right before posting; no issue means Connor was never told, so it does not go out
      const iss = dryRun ? null : await issueOf(p.id);
      if (!dryRun && held(iss)) { say(`- ${p.id}: **held** (${iss ? 'label or closed' : 'no issue'}), not posted`); continue; }
      let done;
      try { done = await ig.already(p, Date.parse(p.at) - 5 * 60000); }
      catch (e) { if (retry) throw new Error(`cannot check whether it is already posted (${e.message}), and this run was retried`, { cause: e }); done = false; console.log(`check skipped: ${e.message}`); }
      if (done) { say(`- ${p.id}: **already on Instagram**, not posted again`); continue; }
      const r = await ig.publish(p, { dryRun });
      say(dryRun ? `- ${p.id}: uploaded and processed (container ${r.container}), **not published** (dry run)` : `- ${p.id}: **posted**, media id \`${r.id}\`${r.url ? ` ${r.url}` : ''}`);
      if (!dryRun) {
        await github('POST', `issues/${iss.number}/comments`, { body: `Posted on Instagram: media id \`${r.id}\`${r.url ? `, ${r.url}` : ''}` });
        await github('PATCH', `issues/${iss.number}`, { state: 'closed', state_reason: 'completed' });
      }
    } catch (e) { failed++; say(`- ${p.id}: **failed**: ${e.message}`); }
  }

  // keep the token alive: refresh weekly, stored encrypted for the next run (tools/marketing/instagram.mjs)
  if (secret && pass) {
    try {
      const next = await refresh(secret, token, stored);
      if (next) {
        mkdirSync(path.dirname(opt(a, '--token-out', 'ig-token-new/ig-token.txt')), { recursive: true });
        writeFileSync(opt(a, '--token-out', 'ig-token-new/ig-token.txt'), seal(next, pass));
        say(`\nToken refreshed: good until ${next.expiresAt.slice(0, 10)}.`);
      } else say(`\nToken good until ${stored.expiresAt.slice(0, 10)} (refreshed ${stored.refreshedAt.slice(0, 10)}).`);
    } catch (e) { say(`\n**Token refresh failed:** ${e.message}. Posting works until the token runs out (60 days after it was made or last refreshed).`); }
  } else if (secret) say('\nNo IG_TOKEN_KEY: the token is not refreshed. Make a new one within 60 days of the last (docs/MARKETING_VIDEOS.md).');
  if (failed) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, ...a] = process.argv.slice(2);
  const run = { plan, render, issue, publish }[cmd];
  if (!run) { console.log('usage: node tools/marketing/post.mjs plan|render|issue|publish [options]'); process.exit(1); }
  try { await run(a); } catch (e) { say(`**Stopped:** ${e.message}`); process.exit(1); }
}

