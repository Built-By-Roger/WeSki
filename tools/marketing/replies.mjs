// Replies to comments on our Instagram posts (docs/MARKETING_VIDEOS.md, "Comment replies", issue #616), run by
// .github/workflows/social-replies.yml in three jobs, so the AI that reads the comments never holds a key:
//
//   fetch   new comments from the social Worker (key SOCIAL_UPLOAD_KEY); the skip list takes out what a person must
//           answer (complaints, abuse, safety, injuries, refunds, accounts, links); the rest, within the caps, goes to
//           replies/todo.json with replies/facts.md, the only facts the AI may use
//   (AI)    the Claude Code action reads those two files and writes replies/drafts.json; nothing else
//   send    checks every draft (length, links, prices, a guess's answer); a draft that fails, or a comment with no
//           draft because the AI step did not run, gets a fixed reply if one fits; the rest goes on the day's list of
//           comments to answer by hand (a GitHub issue assigned to Connor, with a reminder for TikTok's comments)
//
//   node tools/marketing/replies.mjs fetch | send

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { PLANS, TRIAL_HOURS } from '../../worker/accounts.js';
import { load, loadIndex, postId, zoned } from './schedule.mjs';
import { github } from './post.mjs';

export const SITE = 'skiwithme.builtbyroger.app';
export const MAX = 300;                 // characters in a reply (the Worker refuses longer)
export const LIST_LABEL = 'social-comments';
const say = (md) => { if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n'); console.log(md); };

// ---------- what a person answers, never the AI or a fixed reply

const SKIP = [
  ['safety or an injury', /\b(hurt|injur\w*|accident|crash\w*|avalanche|hospital|broke(n)?|died|death|dead|patrol|emergency|danger\w*|unsafe|lost|missing|rescue|sos)\b/i],
  ['a refund or payment', /\b(refunds?|charged?|charges|billing|bill|money back|paid|payment|cancel\w*|subscription|paddle|receipt|invoice)\b/i],
  ['an account', /\b(account|log ?in|sign ?in|signed out|password|e-?mail|delete my|my data|privacy)\b/i],
  ['a complaint or abuse', /\b(scam|fake|trash|garbage|sucks?|worst|terrible|awful|useless|stupid|idiot|hate|wrong|liars?|lying|f+u+c+k\w*|shit\w*|bitch\w*|crap|wtf|stfu)\b/i],
  ['a link or a mention', /(https?:\/\/|www\.|\.com\b|@\w)/i],
];
/** Why a person should answer this comment, or null. */
export function skipReason(text) {
  for (const [why, re] of SKIP) if (re.test(text)) return why;
  if (text.length > 500) return 'a long comment';
  return null;
}

// ---------- facts: the passes from PLANS (worker/accounts.js) and tools/marketing/faq.md

const money = (n) => `$${n.toFixed(2)}`;
export const prices = () => Object.values(PLANS).map((p) => money(p.price));
export function facts(index = loadIndex()) {
  const passes = Object.values(PLANS).map((p) => `- ${p.name}: ${money(p.price)}${p.renews ? ' a year, renews' : `, ${p.days === 1 ? '24 hours' : `${p.days} days`}, one-time`}${p.seats > 1 ? `, for ${p.seats} people (the buyer and ${p.seats - 1} friends)` : ''}`);
  const count = Math.floor(index.length / 100) * 100;
  const faq = readFileSync(new URL('./faq.md', import.meta.url), 'utf8').replace(/^#.*\n|^The replies job[\s\S]*?pull request\.\n/m, '');
  return `# Facts for replies (the only source)\n\n## Passes (US dollars)\n${passes.join('\n')}\n- Free day: once per account, ${TRIAL_HOURS} hours.\n\n## Mountains\n- More than ${count} mountains so far, in North America, Europe, Asia, South America and Oceania; search for yours in the app.\n\n## About\n${faq.trim()}\n`;
}

// ---------- the post a comment is on, and what must not be said there

function names(id, index) {
  const r = index.find((x) => x.id === id);
  const full = r?.name || id.replace(/-/g, ' ');
  const short = full.replace(/\b(mountain resort|ski resort|ski area|resort|mountain)\b/gi, '').trim();
  const out = new Set([full, short, id.replace(/-/g, ' ')]);
  for (const w of short.split(/\s+/)) if (w.replace(/\W/g, '').length >= 5) out.add(w.replace(/\W/g, ''));
  return [...out].filter(Boolean);
}
/** The schedule entry of a post id (a dry run's too), its kind, and on a guess the names the reply must never contain. */
export function postInfo(id, s, index) {
  const p = s.posts.find((x) => postId(x) === String(id).replace(/-dry$/, ''));
  if (!p) return { type: 'unknown', mountain: null, secret: [] };
  const secret = p.type === 'guess' ? p.mountains.flatMap((m) => names(m, index)) : [];
  const r = index.find((x) => x.id === p.mountains[0]);
  return { type: p.type, mountain: p.type === 'guess' ? null : r?.name || p.mountains[0], secret };
}

// ---------- the check every reply passes, from the AI or fixed

/** What is wrong with a reply (null when it may be posted). */
export function checkReply(text, info) {
  if (typeof text !== 'string' || !text.trim()) return 'empty';
  if (text.length > MAX) return `longer than ${MAX} characters`;
  if (/\n\s*\n/.test(text)) return 'more than one paragraph';
  const links = text.match(/(https?:\/\/\S+|www\.\S+|\b(?:[\w-]+\.)+(?:com|net|org|io|app|co|ly|gg|me)\b\S*)/gi) || [];
  if (links.some((l) => !l.replace(/^https?:\/\//, '').toLowerCase().startsWith(SITE))) return 'a link that is not ours';
  if (/@/.test(text)) return 'a mention or an email address';
  if ((text.match(/#/g) || []).length > 2) return 'hashtags';
  if (/\d{3}[\s.-]?\d{3}[\s.-]?\d{4}/.test(text)) return 'a phone number';
  const ok = prices();
  for (const m of text.match(/\$\s?\d+(\.\d+)?/g) || []) if (!ok.includes(money(Number(m.replace(/[$\s]/g, ''))))) return `a price that is not ours (${m})`;
  if (/\b(refund|guarantee\w*|official partner|promise)\b/i.test(text)) return 'a promise or a refund';
  if (/answer\s*:/i.test(text)) return 'the word "answer:"';
  const low = text.toLowerCase();
  const leak = info.secret.find((n) => low.includes(n.toLowerCase()));
  if (leak) return 'names the guess\'s answer or choice';
  return null;
}

// ---------- the fixed replies: the backup when the AI did not run or its draft failed

/** A fixed reply that fits the comment, or null. */
export function fixedReply(text, info) {
  const t = text.toLowerCase();
  if (info.type === 'guess' && /\b(which|what|where|answer|is (it|this|that)|guess|think it'?s|gotta be|has to be)\b|\?/.test(t)) return 'No spoilers 😉 The answer goes up in our Story.';
  if (/\b(price|prices|cost|costs|how much|free|pay)\b|\$/.test(t)) {
    const p = Object.values(PLANS);
    return `The 3D map is free. Passes add directions and groups: ${p.map((x) => `${x.name.replace(' Pass', '')} ${money(x.price)}`).join(', ')}.`;
  }
  if (/\b(android|iphone|ios|app store|play store|google play|download)\b/.test(t)) return `It works in the browser on iPhone and Android: open ${SITE} and add it to your home screen.`;
  if (/\b(what app|which app|app name|what is this|what's this|name of|where (can|do) i|how (do|can) i (get|use)|link)\b/.test(t)) return `It's SkiWithMe: open ${SITE} on your phone and add it to your home screen.`;
  if (/\b(is|do you have|got|add|when)\b.*\b(on|in|have|coming)\b|\bmy (mountain|resort|hill)\b/.test(t) && /\?/.test(t)) return 'Search for it in the app: new mountains are added all the time.';
  if (/^(?:\s|\p{Extended_Pictographic}|\u200d|\ufe0f)+$/u.test(text) || /\b(love|awesome|cool|nice|sick|amazing|great|beautiful|sweet|dope|epic|wow|fire|insane|clean)\b/.test(t)) return 'Thanks! 🙌';
  return null;
}

// ---------- fetch

async function worker(method, body) {
  const base = (process.env.SOCIAL_WORKER_URL || '').replace(/\/$/, ''), key = process.env.SOCIAL_UPLOAD_KEY || '';
  if (!base || !key) throw new Error('SOCIAL_WORKER_URL or SOCIAL_UPLOAD_KEY is not set');
  const r = await fetch(`${base}/comments`, { method, body: body && JSON.stringify(body), headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'weski-build' } });
  return r;
}

/** Splits new comments into those for the AI (within the caps) and those for a person. */
export function sortComments(list, s, index, room) {
  const todo = [], person = [], seen = new Set();
  for (const c of list) {
    const info = postInfo(c.post, s, index);
    const why = skipReason(c.text);
    const pair = `${c.media} ${c.user}`;
    if (why) person.push({ ...c, why });
    else if (seen.has(pair)) continue;                                    // one reply per commenter per post: the rest wait
    else if (todo.length >= room) continue;                               // over today's cap: left for the next run
    else { seen.add(pair); todo.push({ ...c, kind: info.type, mountain: info.mountain }); }
  }
  return { todo, person };
}

async function newComments() {
  const r = await worker('GET');
  if (!r.ok) throw new Error(`the Worker refused the comments list: ${r.status}`);
  const { comments, repliedToday, cap } = await r.json();
  return { comments, repliedToday, cap, ...sortComments(comments, load(), loadIndex(), Math.max(0, cap - repliedToday)) };
}

// Only the comment's words and its post's kind go to the AI's job (an artifact kept one day): never who wrote it.
async function fetchStep() {
  const { comments, repliedToday, cap, todo, person } = await newComments();
  mkdirSync('replies', { recursive: true });
  writeFileSync('replies/todo.json', JSON.stringify(todo.map(({ id, text, kind, mountain }) => ({ id, comment: text, post: kind, mountain })), null, 1));
  writeFileSync('replies/facts.md', facts());
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `count=${todo.length + person.length}\n`);
  say(`${comments.length} new comments: ${todo.length} for a reply, ${person.length} for a person (${repliedToday} of ${cap} replies used today).`);
}

// ---------- send

// The list is in a public repository: it names the post, the time and the reason, never the commenter or their words.
const time = (at, s) => (Date.parse(at) ? new Date(at).toLocaleString('en-US', { timeZone: s.timezone, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET' : 'today');
const listMarker = (date) => `<!-- social-comments:${date} -->`;

async function listForPerson(items, s) {
  if (!items.length) return;
  const date = zoned(new Date(), s.timezone).date;
  await github('POST', 'labels', { name: LIST_LABEL, color: 'fbca04', description: 'Comments on our social posts to answer by hand' });
  const open = await github('GET', `issues?labels=${LIST_LABEL}&state=all&per_page=30`);
  const old = open.find((i) => (i.body || '').includes(listMarker(date)));
  const lines = items.filter((c) => !(old?.body || '').includes(`<!-- c:${c.id} -->`))
    .map((c) => `- [ ] <!-- c:${c.id} --> A comment of ${time(c.at, s)} on ${c.link ? `[this post](${c.link})` : `the post ${c.post}`}: ${c.why}`);
  if (!lines.length) return;
  if (old) { await github('PATCH', `issues/${old.number}`, { body: `${old.body}\n${lines.join('\n')}`, state: 'open' }); return; }
  const head = `${listMarker(date)}\nComments on Instagram that need a person, found today (who wrote them and what they said stay on Instagram: this repository is public). Open each post in the Instagram app, answer, and tick it off here; close the issue when done.\n\n**TikTok:** there is no TikTok connection yet, so look at the comments in the TikTok app too.\n\n`;
  await github('POST', 'issues', { title: `Comments to answer by hand, ${date}`, body: head + lines.join('\n'), labels: [LIST_LABEL], assignees: s.assignee ? [s.assignee] : [] });
}

async function sendStep() {
  const s = load(), index = loadIndex();
  const { todo, person } = await newComments();                         // asked again: the AI's job never had the names
  let drafts = {};
  if (existsSync('replies/drafts.json')) {
    try { drafts = Object.fromEntries((JSON.parse(readFileSync('replies/drafts.json', 'utf8')) || []).map((d) => [String(d.id), d])); }
    catch { say('The AI\'s drafts could not be read: fixed replies only.'); }
  } else say('No drafts from the AI (the step did not run or failed): fixed replies only.');
  let sent = 0, fixed = 0;
  const mark = (c, message) => worker('POST', { comment: c.id, media: c.media, user: c.user, ...(message ? { message } : {}) });
  for (const c of todo) {
    const info = postInfo(c.post, s, index), d = drafts[c.id];
    let text = d && !d.skip ? String(d.reply || '').trim() : null, why = d?.skip ? `the AI left it: ${String(d.reason || '').slice(0, 80)}` : null;
    const bad = text != null ? checkReply(text, info) : null;
    if (bad) { say(`Draft for ${c.id} refused: ${bad}.`); text = null; why = `the draft failed the check (${bad})`; }
    if (text == null && !d?.skip) {
      const f = fixedReply(c.text, info);
      if (f && !checkReply(f, info)) { text = f; fixed++; }
    }
    if (text == null) { person.push({ ...c, why: why || 'no fitting reply' }); continue; }
    const r = await mark(c, text);
    if (r.status === 429) { say('Daily cap reached: the rest wait for tomorrow.'); break; }
    if (r.ok) sent++;
    else say(`Reply to ${c.id} refused by the Worker: ${r.status}.`);
  }
  for (const c of person) { const r = await mark(c, null); if (!r.ok && r.status !== 409) say(`Could not mark ${c.id}: ${r.status}.`); }
  await listForPerson(person, s);
  say(`Replied to ${sent} comments (${fixed} with a fixed reply); ${person.length} left for a person.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const run = { fetch: fetchStep, send: sendStep }[process.argv[2]];
  if (!run) { console.log('usage: node tools/marketing/replies.mjs fetch|send'); process.exit(1); }
  try { await run(); } catch (e) { say(`**Stopped:** ${e.message}`); process.exit(1); }
}
