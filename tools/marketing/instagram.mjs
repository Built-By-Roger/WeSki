// Posting to Instagram with the Instagram API with Instagram Login (docs/MARKETING_VIDEOS.md, "Posting automation").
// Server side only: the posting workflow runs this; nothing of Meta's is in the app.
//
// A publisher is { name, ready(), publish(post, { dryRun }) → { id, url } }; tools/marketing/post.mjs calls each one it
// is given. TikTok can be added the same way once its app passes TikTok's audit (until then its API keeps posts private).
//
// The video goes up with the resumable upload protocol, straight from the runner: no public file hosting.
// The token is never printed: it goes in a header, and only the refresh call has it in its address, whose errors are
// replaced by a plain message.

import { readFileSync, statSync } from 'node:fs';
import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync } from 'node:crypto';

const HOST = process.env.IG_API_HOST || 'graph.instagram.com';
const VERSION = process.env.IG_API_VERSION || 'v27.0';
const API = `https://${HOST}/${VERSION}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** A Graph API call; throws with Meta's own message (which never contains the token). */
async function graph(token, method, path, form, what) {
  const res = await fetch(`${API}/${path}`, {
    method, headers: { Authorization: `Bearer ${token}`, 'User-Agent': 'weski-build' },
    body: form ? new URLSearchParams(form) : undefined,
  });
  const body = await res.json().catch(() => ({}));
  // a fixed label, not the path: it starts with the account id, and run logs of a public repository are public
  if (!res.ok || body.error) throw new Error(`Instagram (${what}): ${res.status} ${body.error?.message || ''}`.trim());
  return body;
}

export function instagram({ userId, token, log = console.log }) {
  return {
    name: 'Instagram',
    ready: () => Boolean(userId && token),

    /** Posts already published, so a post never goes out twice: the last reels' captions, and today's stories. */
    async already(post, since) {
      if (post.story) {
        const s = await graph(token, 'GET', `${userId}/stories?fields=timestamp`, null, 'stories');
        return (s.data || []).some((x) => Date.parse(x.timestamp) >= since);
      }
      const m = await graph(token, 'GET', `${userId}/media?fields=caption,timestamp&limit=25`, null, 'last reels');
      return (m.data || []).some((x) => (x.caption || '').trim() === post.caption.trim());
    },

    /** How many more posts Instagram allows in the next 24 hours. */
    async room() {
      const q = await graph(token, 'GET', `${userId}/content_publishing_limit?fields=quota_usage,config`, null, 'publishing limit');
      const d = q.data?.[0] || {};
      return (d.config?.quota_total ?? 50) - (d.quota_usage ?? 0);
    },

    /** Upload, wait until Instagram has processed it, and publish (not in a dry run). */
    async publish(post, { dryRun = false } = {}) {
      // a reel's cover: a frame 3.5 s in (cover_url needs the cover at a public address: not yet); its place if it has one
      const form = post.story
        ? { media_type: 'STORIES', upload_type: 'resumable' }
        : { media_type: 'REELS', upload_type: 'resumable', caption: post.caption, share_to_feed: 'true', thumb_offset: '3500', ...(post.location ? { location_id: post.location } : {}) };
      let c;
      try { c = await graph(token, 'POST', `${userId}/media`, form, 'new post'); }
      catch (e) {
        if (!form.location_id) throw e;
        log(`  refused with its location (${e.message}): posting without one`);
        delete form.location_id;
        c = await graph(token, 'POST', `${userId}/media`, form, 'new post');
      }
      if (!c.uri) throw new Error('Instagram gave no upload address: resumable upload may not be open to this app (see docs/MARKETING_VIDEOS.md)');
      const size = statSync(post.file).size;
      const up = await fetch(c.uri, {
        method: 'POST', body: readFileSync(post.file),
        headers: { Authorization: `OAuth ${token}`, offset: '0', file_size: String(size), 'Content-Type': 'application/octet-stream', 'User-Agent': 'weski-build' },
      });
      const ub = await up.json().catch(() => ({}));
      if (!up.ok || ub.success === false) throw new Error(`upload refused: ${up.status} ${ub.message || ub.error?.message || ''}`);
      log(`  uploaded ${(size / 1e6).toFixed(1)} MB, container ${c.id}`);
      for (let i = 0; ; i++) {                                   // Meta: check about once a minute; videos take a few
        const st = await graph(token, 'GET', `${c.id}?fields=status_code,status`, null, 'processing');
        if (st.status_code === 'FINISHED') break;
        if (st.status_code === 'ERROR' || st.status_code === 'EXPIRED') throw new Error(`Instagram could not process the video: ${st.status || st.status_code}`);
        if (i >= 20) throw new Error('Instagram still processing after 10 minutes');
        await sleep(30000);
      }
      if (dryRun) return { id: null, container: c.id };
      const p = await graph(token, 'POST', `${userId}/media_publish`, { creation_id: c.id }, 'publish');
      const info = await graph(token, 'GET', `${p.id}?fields=permalink`, null, 'link').catch(() => ({}));
      return { id: p.id, url: info.permalink || null };
    },
  };
}

// ---------- keeping the 60-day token alive
//
// Instagram's long-lived token lasts 60 days and can be refreshed once it is a day old. GitHub gives a workflow no way to
// rewrite its own secret without a token that may change every secret of the repository, so the refreshed token is kept
// encrypted in a workflow artifact instead (AES-256-GCM with the secret IG_TOKEN_KEY): the artifact can be seen by anyone,
// its content only with the key. The secret IG_ACCESS_TOKEN stays the starting point: when Connor puts in a new one, the
// stored copy no longer matches it and is dropped.

const keyOf = (pass) => scryptSync(pass, 'skiwithme-ig-token', 32);
export const seedOf = (token) => createHash('sha256').update(token).digest('hex').slice(0, 32);

export function seal(data, pass) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', keyOf(pass), iv);
  const ct = Buffer.concat([c.update(JSON.stringify(data), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64');
}

export function open(text, pass) {
  try {
    const b = Buffer.from(text.trim(), 'base64'), d = createDecipheriv('aes-256-gcm', keyOf(pass), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
  } catch { return null; }
}

/** The token to use: the stored refreshed one while it belongs to the current secret and has not run out. */
export function pickToken(secret, stored, now = Date.now()) {
  if (stored?.token && stored.seed === seedOf(secret) && Date.parse(stored.expiresAt) > now) return { token: stored.token, stored };
  return { token: secret, stored: null };
}

/** Refresh when the last refresh is over 7 days old (or never happened). Returns the new store, or null. */
export async function refresh(secret, current, stored, now = Date.now()) {
  if (stored && now - Date.parse(stored.refreshedAt) < 7 * 864e5) return null;
  let res;
  try { res = await fetch(`https://${HOST}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(current)}`, { headers: { 'User-Agent': 'weski-build' } }); }
  catch { throw new Error('token refresh: no answer from Instagram'); }      // never the error itself: it could hold the address
  const b = await res.json().catch(() => ({}));
  if (!res.ok || !b.access_token) throw new Error(`token refresh refused: ${res.status} ${b.error?.message || ''}`);
  return { token: b.access_token, seed: seedOf(secret), refreshedAt: new Date(now).toISOString(), expiresAt: new Date(now + (b.expires_in || 5184000) * 1000).toISOString() };
}
