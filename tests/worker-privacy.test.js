// Privacy and sign-in hardening (#228): rounded public report places and times, the sign-in link's confirm page, and
// the group check for directions data read from headers. The Worker's real fetch handler with stand-in stores.
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { publicReport, publicProblem } from '../worker/evidence.js';
import { graphUrl, voiceRequest } from '../src/passrules.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
// worker/static/manifest.js is written by the build (tools/embed.mjs) and is not in git; the Worker only needs it
// for static files, which these tests do not ask for. The raw id is what the import resolves to when the file is missing.
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it

const worker = (await import('../worker/index.js')).default;
const { ResortLog } = await import('../worker/stores.js');
const call = (env, path, init) => worker.fetch(new Request(`https://app.test${path}`, init), env, { waitUntil() {} });
const TOKEN = 'ab'.repeat(32);

function realLog() {
  // node:sqlite through require: Vite would strip the node: prefix of an import
  const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
  const db = new DatabaseSync(':memory:');
  const sql = { exec: (q, ...a) => (a.length || !q.includes(';') ? db.prepare(q).all(...a) : (db.exec(q), [])) };
  return new ResortLog({ storage: { sql, getAlarm: async () => null, setAlarm: async () => {} } }, {});
}

describe('public report lists: place to about 20 m, time to the day', () => {
  const at = Date.UTC(2026, 11, 3, 14, 37, 12, 345);
  const report = { resort: 'stowe', kind: 'missing', x: 1234, y: 5678, ref: '', name: 'Hidden Glade', text: '', at, dev: 'aa', near: 12, run: null, lat: 44.531234, lon: -72.781299, should: null, scale: null, about: null };

  it('the store publishes rounded values and the daily email still gets the exact ones', async () => {
    const log = realLog();
    log.addReport(report, 'net');
    const [pub] = log.reports();
    expect(pub).toMatchObject({ x: 1240, y: 5680, lat: 44.5312, lon: -72.7812, at: Date.UTC(2026, 11, 3) });
    expect(pub.dev).toBeUndefined();
    const [prob] = (await log.problems('stowe', at + 1000)).problems;
    expect(prob).toMatchObject({ x: 1240, y: 5680, lat: 44.5312, lon: -72.7812, latest: Date.UTC(2026, 11, 3) });
    const part = await log.digestPart(at + 1000, 'stowe');
    expect(part.reports[0]).toMatchObject({ x: 1234, y: 5678, lat: 44.531234, lon: -72.781299, at });
    expect(part.problems[0]).toMatchObject({ lat: 44.531234, latest: at });
  });

  it('missing places stay missing', () => {
    expect(publicReport({ x: 3, y: 9, lat: null, lon: null, at: 5 })).toEqual({ x: 0, y: 0, lat: null, lon: null, at: 0 });
    expect(publicProblem({ x: 31, y: 29, lat: null, lon: null, latest: 86400e3 + 5 })).toEqual({ x: 40, y: 20, lat: null, lon: null, latest: 86400e3 });
  });
});

describe('the emailed sign-in link (GET shows a page, POST signs in)', () => {
  function env(valid = true) {
    const calls = [];
    return {
      calls,
      ACCOUNTS: { idFromName: () => 'main', get: () => ({
        loginEmail: async (t) => { calls.push(['loginEmail', t]); return valid ? 'skier@example.com' : null; },
        finishLogin: async (t) => { calls.push(['finishLogin', t]); return valid ? { session: 's'.repeat(64) } : null; },
      }) },
    };
  }

  it('opening the link only shows a confirm page naming the account; nothing is used up', async () => {
    const e = env();
    const res = await call(e, `/api/auth/finish?t=${TOKEN}`);
    expect(res.status).toBe(200);
    expect(res.headers.get('set-cookie')).toBeNull();
    const html = await res.text();
    expect(html).toContain('skier@example.com');
    expect(html).toContain('method="post" action="/api/auth/finish"');
    expect(e.calls).toEqual([['loginEmail', TOKEN]]);
  });

  it('an expired link says so', async () => {
    const res = await call(env(false), `/api/auth/finish?t=${TOKEN}`);
    expect(res.status).toBe(410);
    expect(await res.text()).toContain('expired');
  });

  it('the tap (a form POST from the page) signs in and goes to the app', async () => {
    const e = env();
    const res = await call(e, '/api/auth/finish', { method: 'POST', headers: { origin: 'https://app.test' }, body: new URLSearchParams({ t: TOKEN }) });
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/?signedin=1');
    expect(res.headers.get('set-cookie')).toMatch(/s{64}/);
    expect(e.calls).toEqual([['finishLogin', TOKEN]]);
  });

  it('a POST from another site is refused', async () => {
    const e = env();
    const res = await call(e, '/api/auth/finish', { method: 'POST', headers: { origin: 'https://evil.test' }, body: new URLSearchParams({ t: TOKEN }) });
    expect(res.status).toBe(403);
    expect(e.calls).toEqual([]);
  });
});

describe('directions data is free; the voice in a group asks with code and member id in headers', () => {
  function env() {
    const asked = [];
    return {
      asked,
      PAYWALL: 'on',
      ACCOUNTS: { idFromName: () => 'main', get: () => ({ hasPass: async () => false }) },
      GROUPS: { idFromName: (c) => c, get: (c) => ({ isMember: async (m, r) => { asked.push([c, m, r]); return c === 'ABCDEF' && m === 'member-0001'; } }) },
      ASSETS: { fetch: async () => new Response('{"graph":1}') },
    };
  }
  it('everyone gets the directions data, signed out and without a pass, and nothing is asked about them (owner, 2026-12-31)', async () => {
    const e = env();
    const res = await call(e, graphUrl('stowe'));
    expect([res.status, await res.text()]).toEqual([200, '{"graph":1}']);
    expect(e.asked).toEqual([]);
  });
  it('app versions from before, which name their group in headers or in the address, keep working', async () => {
    expect((await call(env(), '/data/stowe/graph.json', { headers: { 'x-group': 'ABCDEF', 'x-member': 'member-0001' } })).status).toBe(200);
    expect((await call(env(), '/data/stowe/graph.json?g=ABCDEF&m=member-0001')).status).toBe(200);
  });
  it('the voice: a member of a group whose creator has a pass gets it, a stranger does not', async () => {
    const e = env(), voice = async (headers) => (await (await call(e, '/api/groups/voice/stowe', { headers })).json()).voice;
    expect(await voice({ 'x-group': 'abcdef', 'x-member': 'member-0001' })).toBe(true);
    expect(e.asked).toEqual([['ABCDEF', 'member-0001', 'stowe']]);
    expect(await voice({ 'x-group': 'ABCDEF', 'x-member': 'member-9999' })).toBe(false);
    expect(await voice({})).toBe(false);
  });
  it('the app asks with headers, not the address', async () => {
    const { url, headers } = voiceRequest('stowe', { group: 'ABCDEF', member: 'member-0001' });
    expect(url).toBe('/api/groups/voice/stowe');
    expect(await (await call(env(), url, { headers })).json()).toEqual({ voice: true });
  });
});
