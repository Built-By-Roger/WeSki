// The social posting Worker (tools/social-worker/index.js, issue #616): a fake bucket, Instagram and GitHub, no network.
import { describe, it, expect, vi, afterEach } from 'vitest';
import worker, { listComments, handleComment, REPLY_CAP, decide, held, same, signedUrl, validSignature, pickToken, tick, AHEAD_MIN, LATE_MIN, KEEP_HOURS } from '../tools/social-worker/index.js';

const AT = Date.parse('2026-12-22T17:30:00Z'), min = 60000;

describe('what a tick does with a post', () => {
  const post = { at: new Date(AT).toISOString() };
  it('makes the container ahead, publishes at the time, never late', () => {
    expect(decide(post, {}, AT - (AHEAD_MIN + 10) * min)).toBe('wait');
    expect(decide(post, {}, AT - 90 * min)).toBe('prepare');
    expect(decide(post, { container: 'c' }, AT - 60 * min)).toBe('wait');
    expect(decide(post, { container: 'c' }, AT)).toBe('publish');
    expect(decide(post, {}, AT)).toBe('publish');
    expect(decide(post, { container: 'c' }, AT + (LATE_MIN + 1) * min)).toBe('missed');
  });
  it('never twice, and cleans up 48 hours after', () => {
    expect(decide(post, { done: 'posted', doneAt: new Date(AT).toISOString() }, AT)).toBe('wait');
    expect(decide(post, { publishing: true }, AT)).toBe('wait');
    expect(decide(post, { done: 'posted', doneAt: new Date(AT).toISOString() }, AT + (KEEP_HOURS + 1) * 3600e3)).toBe('clean');
  });
  it('a hold label, a closed issue or no issue stops it', () => {
    expect(held({ state: 'open', labels: [{ name: 'social-post' }] })).toBe(false);
    expect(held({ state: 'open', labels: [{ name: 'hold' }] })).toBe(true);
    expect(held({ state: 'closed', labels: [] })).toBe(true);
    expect(held(null)).toBe(true);
  });
});

describe('signed addresses', () => {
  it('open only with the right signature, until they expire', async () => {
    const u = new URL(await signedUrl('https://w.example', 'k', 'post-1234567', 'video.mp4', AT + 3600e3));
    const [e, s] = [u.searchParams.get('e'), u.searchParams.get('s')];
    expect(await validSignature('k', 'post-1234567', 'video.mp4', e, s, AT)).toBe(true);
    expect(await validSignature('k', 'post-1234567', 'cover.jpg', e, s, AT)).toBe(false);
    expect(await validSignature('other', 'post-1234567', 'video.mp4', e, s, AT)).toBe(false);
    expect(await validSignature('k', 'post-1234567', 'video.mp4', e, s, AT + 2 * 3600e3)).toBe(false);
    expect(same('abc', 'abc')).toBe(true);
    expect(same('abc', 'abd')).toBe(false);
  });
});

describe('the token', () => {
  it('uses the refreshed copy only while it belongs to the current secret', async () => {
    const seed = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('old'))).toString('hex').slice(0, 32);
    const stored = { token: 'new', seed, expiresAt: new Date(AT + 864e5).toISOString() };
    expect(await pickToken('old', stored, AT)).toBe('new');
    expect(await pickToken('replaced', stored, AT)).toBe('replaced');
    expect(await pickToken('old', stored, AT + 2 * 864e5)).toBe('old');
  });
});

// ---------- a whole day, with fakes

function bucket() {
  const m = new Map();
  return {
    m,
    async get(k) { if (!m.has(k)) return null; const v = m.get(k); return { body: v, size: v.length, json: async () => JSON.parse(v) }; },
    async put(k, v) { m.set(k, typeof v === 'string' ? v : 'binary'); },
    async delete(k) { for (const x of [].concat(k)) m.delete(x); },
    async list({ prefix }) { return { objects: [...m.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
  };
}

function fakes({ labels = [], state = 'open', status = 'FINISHED' } = {}) {
  const calls = [];
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const u = String(url), method = init.method || 'GET', github = new URL(u).host === 'api.github.com';
    calls.push(`${method} ${u.replace(/\?.*/, '')}`);
    const ok = (b) => new Response(JSON.stringify(b), { status: 200 });
    if (github && u.endsWith('/issues/7') && method === 'GET') return ok({ state, labels });
    if (github) return ok({});
    if (u.includes('refresh_access_token')) return ok({ access_token: 'refreshed', expires_in: 5184000 });
    if (u.endsWith('/media') && method === 'POST') return ok({ id: 'container-1' });
    if (u.includes('container-1?')) return ok({ status_code: status });
    if (u.includes('content_publishing_limit')) return ok({ data: [{ quota_usage: 1, config: { quota_total: 50 } }] });
    if (u.endsWith('/media_publish')) return ok({ id: 'media-9' });
    if (u.includes('/99999/comments?')) return ok({ data: [{ id: '11111', text: 'love it', username: 'ann', from: { id: '2' } }, { id: '22222', text: 'ours', username: 'us', from: { id: '1' } }, { id: '33333', text: 'again', username: 'ann', from: { id: '2' } }] });
    if (u.endsWith('/replies') && method === 'POST') return ok({ id: 'reply-1' });
    if (u.includes('media-9?')) return ok({ permalink: 'https://instagram.com/p/x' });
    return new Response('{}', { status: 404 });
  }));
  return calls;
}

async function setup(extra = {}) {
  const env = { SOCIAL: bucket(), IG_USER_ID: '1', IG_ACCESS_TOKEN: 'secret', SIGN_KEY: 'sk', UPLOAD_KEY: 'uk', GITHUB_TOKEN: 'gt', REPO: 'o/r', POSTING: 'on', ORIGIN: 'https://w.example', ...extra };
  const post = { id: '2026-12-22-1230-flyover-jay-peak', at: new Date(AT).toISOString(), story: false, caption: 'Jay Peak', location: null, issue: 7, hasCover: true };
  const up = (file, body) => worker.fetch(new Request(`https://w.example/upload/${post.id}/${file}`, { method: 'PUT', body, headers: { Authorization: 'Bearer uk' } }), env);
  expect((await up('video.mp4', 'v')).status).toBe(200);
  expect((await up('cover.jpg', 'c')).status).toBe(200);
  expect((await up('post.json', JSON.stringify(post))).status).toBe(200);
  return { env, post, up, state: async () => (await env.SOCIAL.get(`posts/${post.id}/state.json`))?.json() };
}

afterEach(() => vi.unstubAllGlobals());

describe('a post through the Worker', () => {
  it('refuses uploads without the key', async () => {
    const env = { SOCIAL: bucket(), UPLOAD_KEY: 'uk' };
    const r = await worker.fetch(new Request('https://w.example/upload/2026-12-22-1230-x/video.mp4', { method: 'PUT', body: 'v', headers: { Authorization: 'Bearer wrong' } }), env);
    expect(r.status).toBe(403);
  });

  it('ready 90 min ahead, published at the time, issue commented and closed, never twice', async () => {
    const calls = fakes();
    const { env, up, state } = await setup();
    await tick(env, AT - 90 * min);
    expect((await state()).container).toBe('container-1');
    await tick(env, AT);
    expect((await state()).done).toBe('posted');
    expect(calls.filter((c) => c.endsWith('/media_publish'))).toHaveLength(1);
    expect(calls).toContain('PATCH https://api.github.com/repos/o/r/issues/7');
    await tick(env, AT + 30 * min);
    expect(calls.filter((c) => c.endsWith('/media_publish'))).toHaveLength(1);
    expect((await up('post.json', '{}')).status).toBe(409);                     // a posted post cannot be sent again
  });

  it('a held post is never published', async () => {
    const calls = fakes({ labels: [{ name: 'hold' }] });
    const { env, state } = await setup();
    await tick(env, AT - 90 * min);
    expect((await state())?.container).toBeUndefined();
    await tick(env, AT);
    expect((await state()).done).toBe('held');
    expect(calls.some((c) => c.endsWith('/media_publish'))).toBe(false);
  });

  it('a dry run makes it ready and publishes nothing', async () => {
    const calls = fakes();
    const { env, state } = await setup({ POSTING: 'off' });
    await tick(env, AT - 90 * min);
    await tick(env, AT);
    expect((await state()).done).toBe('dry');
    expect(calls.some((c) => c.endsWith('/media_publish'))).toBe(false);
  });

  it('a video Instagram cannot process is skipped, and a missed time is never posted late', async () => {
    fakes({ status: 'ERROR' });
    const { env, state } = await setup();
    await tick(env, AT);
    expect((await state()).done).toBe('failed');
    const late = await setup();
    await tick(late.env, AT + (LATE_MIN + 5) * min);
    expect((await late.state()).done).toBe('missed');
  });

  it('serves the files to Instagram only through a signed address', async () => {
    fakes();
    const { env, post } = await setup();
    const url = await signedUrl('https://w.example', 'sk', post.id, 'video.mp4', Date.now() + 3600e3);
    expect((await worker.fetch(new Request(url), env)).status).toBe(200);
    expect((await worker.fetch(new Request(`https://w.example/m/${post.id}/video.mp4`), env)).status).toBe(404);
    expect((await worker.fetch(new Request(url.replace('video.mp4', 'post.json')), env)).status).toBe(404);
  });

  it('refreshes the token weekly and keeps it in the bucket', async () => {
    fakes();
    const { env } = await setup();
    await tick(env, AT - 300 * min);
    const t = await (await env.SOCIAL.get('state/ig-token.json')).json();
    expect(t.token).toBe('refreshed');
  });
});

describe('comments through the Worker', () => {
  const seed = async () => {
    const env = { SOCIAL: bucket(), IG_USER_ID: '1', IG_ACCESS_TOKEN: 'secret', UPLOAD_KEY: 'uk' };
    await env.SOCIAL.put('state/media.json', JSON.stringify({ 99999: { post: '2026-12-22-1230-flyover-jay-peak', at: new Date(AT).toISOString(), link: 'https://instagram.com/p/x' } }));
    return env;
  };
  it('remembers a published reel for its comments', async () => {
    fakes();
    const { env } = await setup();
    await tick(env, AT);
    expect(Object.values(await (await env.SOCIAL.get('state/media.json')).json())[0].post).toBe('2026-12-22-1230-flyover-jay-peak');
  });
  it('lists new comments, not ours, and one person once per post after a reply', async () => {
    fakes();
    const env = await seed();
    const first = await listComments(env, AT + 3600e3);
    expect(first.comments.map((c) => c.id)).toEqual(['11111', '33333']);
    expect((await handleComment(env, { comment: '11111', media: '99999', user: 'ann', message: 'Thanks! 🙌' }, AT + 3600e3))[0]).toBe(200);
    const after = await listComments(env, AT + 3600e3);
    expect(after.comments).toEqual([]);
    expect(after.repliedToday).toBe(1);
    expect((await handleComment(env, { comment: '33333', media: '99999', user: 'ann', message: 'Hi' }, AT + 3600e3))[0]).toBe(409);
    expect((await handleComment(env, { comment: '11111', media: '99999', user: 'ann', message: 'Hi' }, AT + 3600e3))[0]).toBe(409);
  });
  it('refuses long replies, unknown posts, and more than the day\'s cap', async () => {
    fakes();
    const env = await seed();
    expect((await handleComment(env, { comment: '11111', media: '99999', user: 'a', message: 'x'.repeat(301) }, AT))[0]).toBe(400);
    expect((await handleComment(env, { comment: '11111', media: '12345', user: 'a', message: 'hi' }, AT))[0]).toBe(404);
    for (let i = 0; i < REPLY_CAP; i++) expect((await handleComment(env, { comment: String(50000 + i), media: '99999', user: `u${i}`, message: 'hi' }, AT))[0]).toBe(200);
    expect((await handleComment(env, { comment: '70000', media: '99999', user: 'z', message: 'hi' }, AT))[0]).toBe(429);
    expect((await handleComment(env, { comment: '70000', media: '99999', user: 'z' }, AT))[0]).toBe(200);   // marked, no reply
  });
  it('needs the key', async () => {
    const env = await seed();
    expect((await worker.fetch(new Request('https://w.example/comments'), env)).status).toBe(403);
  });
});
