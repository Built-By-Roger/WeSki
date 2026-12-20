// SkiWithMe social posting Worker (docs/MARKETING_VIDEOS.md, "Posting automation", issue #616).
// A small Worker of its own, not the app's worker/: deploying it never touches the app, and an app release never
// touches it. It owns the Instagram token and makes every Instagram call; GitHub only makes the videos, opens each
// post's issue and sends the files here.
//
//   PUT /upload/<post id>/<post.json | video.mp4 | cover.jpg>   from the GitHub workflow, with the key UPLOAD_KEY
//   GET /m/<post id>/<video.mp4 | cover.jpg>?e=…&s=…            for Instagram to fetch: signed, expires 3 h after
//   cron, every half hour                                       ~90 min ahead: the container; at the post time: the
//                                                               hold check, then publish; 48 h after: files deleted
//
// Bindings (wrangler.jsonc): SOCIAL, the private R2 bucket. Secrets (set by the owners, never in git): IG_USER_ID,
// IG_ACCESS_TOKEN, UPLOAD_KEY, SIGN_KEY, GITHUB_TOKEN (fine-grained: Issues read and write on this repository only).
// Var POSTING: "on" to post; anything else makes every post a dry run.

export const GRAPH = 'https://graph.instagram.com/v27.0';
export const AHEAD_MIN = 100;           // the container is made at the first tick within this many minutes of the post
export const LATE_MIN = 15;             // a post not published this long after its time is skipped: no late posts
export const KEEP_HOURS = 48;           // files are deleted this long after the post is done
const UA = { 'User-Agent': 'weski-build' };
const FILES = ['post.json', 'video.mp4', 'cover.jpg'];
const ID = /^[0-9a-z][0-9a-z-]{8,100}$/;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- signed addresses for Instagram

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function hmac(key, text) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(text)));
}
/** Same length and content, without leaking where they differ. */
export function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
export async function signedUrl(origin, key, id, file, expires) {
  return `${origin}/m/${id}/${file}?e=${expires}&s=${await hmac(key, `${id}/${file}/${expires}`)}`;
}
export async function validSignature(key, id, file, e, s, now) {
  return Number(e) > now && same(s, await hmac(key, `${id}/${file}/${e}`));
}

// ---------- what to do with a post at a tick

/**
 * @returns 'clean' (delete its files), 'missed' (too late, never published), 'publish', 'prepare' (make the
 *   container), or 'wait'.
 */
export function decide(post, state, now) {
  const t = (Date.parse(post.at) - now) / 60000;
  if (state?.done) return now - Date.parse(state.doneAt) > KEEP_HOURS * 3600e3 ? 'clean' : 'wait';
  if (state?.publishing) return 'wait';                                    // a publish call that never reported back
  if (t < -LATE_MIN) return 'missed';
  if (t <= 2) return 'publish';
  if (t <= AHEAD_MIN && !state?.container) return 'prepare';
  return 'wait';
}

/** A post goes out only while its issue is open without the label "hold". No issue: never told, never posted. */
export const held = (issue) => !issue || issue.state !== 'open' || (issue.labels || []).some((l) => (l.name || l) === 'hold');

// ---------- Instagram

async function graph(token, method, path, form, what) {
  const res = await fetch(`${GRAPH}/${path}`, { method, headers: { ...UA, Authorization: `Bearer ${token}` }, body: form ? new URLSearchParams(form) : undefined });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw new Error(`Instagram (${what}): ${res.status} ${body.error?.message || ''}`.trim());
  return body;
}

/** The container: Instagram fetches the video (and the reel's cover) from our signed addresses. */
async function createContainer(env, token, post, origin, log) {
  const exp = Date.now() + 3 * 3600e3;
  const form = post.story
    ? { media_type: 'STORIES', video_url: await signedUrl(origin, env.SIGN_KEY, post.id, 'video.mp4', exp) }
    : {
      media_type: 'REELS', share_to_feed: 'true', caption: post.caption,
      video_url: await signedUrl(origin, env.SIGN_KEY, post.id, 'video.mp4', exp),
      ...(post.hasCover ? { cover_url: await signedUrl(origin, env.SIGN_KEY, post.id, 'cover.jpg', exp) } : { thumb_offset: '3500' }),
      ...(post.location ? { location_id: post.location } : {}),
    };
  try { return (await graph(token, 'POST', `${env.IG_USER_ID}/media`, form, 'new post')).id; }
  catch (e) {
    if (!form.location_id) throw e;
    log(`refused with its location (${e.message}); made without one`);
    delete form.location_id;
    return (await graph(token, 'POST', `${env.IG_USER_ID}/media`, form, 'new post')).id;
  }
}

// ---------- the token: the secret to start with, then the weekly refreshed copy kept in the bucket

async function sha(text) { return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))).slice(0, 32); }

/** The stored copy is used while it belongs to the current secret (a new secret replaces it) and has not run out. */
export async function pickToken(secret, stored, now) {
  if (stored?.token && stored.seed === await sha(secret) && Date.parse(stored.expiresAt) > now) return stored.token;
  return secret;
}

async function keepTokenAlive(env, stored, now, log) {
  if (stored && now - Date.parse(stored.triedAt || stored.refreshedAt) < (stored.triedAt ? 1 : 7) * 864e5) return;
  const current = await pickToken(env.IG_ACCESS_TOKEN, stored, now);
  let b = {};
  try {
    const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(current)}`, { headers: UA });
    b = await r.json().catch(() => ({}));
  } catch { /* below */ }
  if (!b.access_token) {
    log(`token refresh refused: ${b.error?.message || 'no answer'}; tried again tomorrow`);
    await env.SOCIAL.put('state/ig-token.json', JSON.stringify({ ...(stored || { token: current, seed: await sha(env.IG_ACCESS_TOKEN), expiresAt: new Date(now + 864e5).toISOString() }), triedAt: new Date(now).toISOString() }));
    return;
  }
  await env.SOCIAL.put('state/ig-token.json', JSON.stringify({
    token: b.access_token, seed: await sha(env.IG_ACCESS_TOKEN), refreshedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + (b.expires_in || 5184000) * 1000).toISOString(),
  }));
  log('token refreshed');
}

// ---------- GitHub: the post's issue

async function gh(env, method, path, body) {
  const r = await fetch(`https://api.github.com/repos/${env.REPO}/${path}`, {
    method, body: body && JSON.stringify(body),
    headers: { ...UA, Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' },
  });
  if (!r.ok) throw new Error(`GitHub ${method} ${path}: ${r.status}`);
  return r.json();
}
const say = (env, post, text) => (post.issue ? gh(env, 'POST', `issues/${post.issue}/comments`, { body: text }).catch(() => {}) : null);

// ---------- one tick

const json = async (env, key) => { const o = await env.SOCIAL.get(key); return o ? o.json() : null; };
const putState = (env, id, s) => env.SOCIAL.put(`posts/${id}/state.json`, JSON.stringify(s));

export async function tick(env, now = Date.now(), origin = env.ORIGIN) {
  const log = (m) => console.log(m);
  const stored = await json(env, 'state/ig-token.json');
  const token = await pickToken(env.IG_ACCESS_TOKEN, stored, now);
  const listed = await env.SOCIAL.list({ prefix: 'posts/' });
  const ids = [...new Set(listed.objects.map((o) => o.key.split('/')[1]))];
  for (const id of ids) {
    const post = await json(env, `posts/${id}/post.json`);
    if (!post) continue;
    const state = (await json(env, `posts/${id}/state.json`)) || {};
    const dry = post.dryRun || env.POSTING !== 'on';
    const finish = async (done, text) => { await putState(env, id, { ...state, publishing: false, done, doneAt: new Date(now).toISOString() }); if (text) await say(env, post, text); };
    const act = decide(post, state, now);
    try {
      if (act === 'clean') await env.SOCIAL.delete([...FILES, 'state.json'].map((f) => `posts/${id}/${f}`));
      else if (act === 'missed') await finish('missed', 'Not posted: its time passed without it going out (there are no late posts).');
      else if (act === 'prepare') {
        const issue = post.issue ? await gh(env, 'GET', `issues/${post.issue}`) : null;
        if (held(issue)) continue;                                            // made later if the hold comes off in time
        state.container = await createContainer(env, token, post, origin, log);
        state.containerAt = new Date(now).toISOString();
        await putState(env, id, state);
        log(`${id}: container ${state.container}`);
      } else if (act === 'publish') {
        const issue = post.issue ? await gh(env, 'GET', `issues/${post.issue}`) : null;
        if (held(issue)) { await finish('held', 'Held: not posted.'); continue; }
        if (!state.container) { state.container = await createContainer(env, token, post, origin, log); await putState(env, id, state); }
        let st;
        for (let i = 0; i < 12; i++) {                                         // up to about 4 minutes of processing
          st = await graph(token, 'GET', `${state.container}?fields=status_code,status`, null, 'processing');
          if (st.status_code !== 'IN_PROGRESS') break;
          await sleep(20000);
        }
        if (st.status_code !== 'FINISHED') { await finish('failed', `Not posted: Instagram could not process the video (${st.status || st.status_code}).`); continue; }
        if (dry) { await finish('dry', `Dry run: Instagram has the video ready (container ${state.container}); **not published**.`); continue; }
        const q = await graph(token, 'GET', `${env.IG_USER_ID}/content_publishing_limit?fields=quota_usage,config`, null, 'publishing limit');
        const d = q.data?.[0] || {};
        if ((d.quota_usage ?? 0) >= (d.config?.quota_total ?? 50)) { await finish('failed', 'Not posted: Instagram\'s limit of posts for 24 hours is reached.'); continue; }
        await putState(env, id, { ...state, publishing: true });           // so a crash after the call never posts twice
        const media = await graph(token, 'POST', `${env.IG_USER_ID}/media_publish`, { creation_id: state.container }, 'publish');
        const link = await graph(token, 'GET', `${media.id}?fields=permalink`, null, 'link').catch(() => ({}));
        state.mediaId = media.id;
        await finish('posted', `Posted on Instagram: media id \`${media.id}\`${link.permalink ? `, ${link.permalink}` : ''}`);
        if (post.issue) await gh(env, 'PATCH', `issues/${post.issue}`, { state: 'closed', state_reason: 'completed' }).catch(() => {});
      }
    } catch (e) {
      log(`${id}: ${e.message}`);
      if (act === 'prepare') await say(env, post, `Instagram refused the video for now (${e.message}). Tried again at the next half hour; it is skipped if not ready at its time.`);
      else if (act === 'publish') await finish('failed', `Not posted: ${e.message}`);
    }
  }
  await keepTokenAlive(env, stored, now, log).catch((e) => log(`token: ${e.message}`));
}

// ---------- requests

export default {
  async fetch(req, env) {
    const url = new URL(req.url), [, kind, id, file] = url.pathname.split('/');
    if (!ID.test(id || '') || !FILES.includes(file)) return new Response('Not found', { status: 404 });
    if (kind === 'm' && req.method === 'GET' && file !== 'post.json') {
      if (!(await validSignature(env.SIGN_KEY, id, file, url.searchParams.get('e'), url.searchParams.get('s') || '', Date.now()))) return new Response('Not found', { status: 404 });
      const o = await env.SOCIAL.get(`posts/${id}/${file}`);
      if (!o) return new Response('Not found', { status: 404 });
      return new Response(o.body, { headers: { 'Content-Type': file.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg', 'Content-Length': String(o.size), 'Cache-Control': 'private, no-store' } });
    }
    if (kind === 'upload' && req.method === 'PUT') {
      if (!env.UPLOAD_KEY || !same(req.headers.get('Authorization') || '', `Bearer ${env.UPLOAD_KEY}`)) return new Response('Forbidden', { status: 403 });
      const state = await json(env, `posts/${id}/state.json`);
      if (state?.done === 'posted' || state?.publishing) return new Response('Already posted', { status: 409 });
      if (file === 'post.json') {
        const p = await req.json().catch(() => null);
        if (!p || p.id !== id || !Date.parse(p.at) || typeof p.caption !== 'string') return new Response('Bad post', { status: 400 });
        await env.SOCIAL.put(`posts/${id}/post.json`, JSON.stringify(p));
        await env.SOCIAL.delete(`posts/${id}/state.json`);                  // new files: a new container is made
      } else await env.SOCIAL.put(`posts/${id}/${file}`, req.body);
      return new Response('OK');
    }
    return new Response('Not found', { status: 404 });
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(tick(env, Date.now(), env.ORIGIN)); },
};
