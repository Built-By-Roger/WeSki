// Security headers (#323): the Worker's own pages and the static files' _headers carry the same policy, and other
// sites cannot show the app in a frame.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { CSP, SECURITY_HEADERS } from '../worker/headers.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
// the built app is not needed: one stand-in page. Both ids: the raw one when the build's manifest is missing, the path when it exists.
const SHELL = vi.hoisted(() => () => ({ FILES: { '/index.html': { type: 'text/html; charset=utf-8', etag: '"x"', body: '<!doctype html>' } } }));
vi.mock('./static/manifest.js', SHELL);
vi.mock('../worker/static/manifest.js', SHELL);

const worker = (await import('../worker/index.js')).default;
const call = (env, path) => worker.fetch(new Request(`https://app.test${path}`), env, { waitUntil() {} });

/** public/_headers as { path: { lower-case name: value } }. */
function staticHeaders() {
  const out = {};
  let at = null;
  for (const line of readFileSync('public/_headers', 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    if (!/^\s/.test(line)) { at = line.trim(); out[at] = {}; continue; }
    const i = line.indexOf(':');
    out[at][line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  return out;
}

/** The outside addresses (scheme and host) a piece of code, style or page loads from. Not loads, so left out: comments,
 *  links people tap, and the name inside an svg picture (xmlns). Plain text search: an address put together from pieces
 *  is not seen. */
function outsideAddresses(text) {
  const code = text.replace(/(^|[\s;,){}])(?:\/\/.*|\/\*[\s\S]*?\*\/)|<!--[\s\S]*?-->/gm, '$1')
    .replace(/(<a\s[^>]*?\bhref=)(["']).*?\2/g, '$1').replace(/window\.open\(\s*(['"`]).*?\1/g, '')
    .replace(/https?:\/\/www\.w3\.org\//g, '');
  return [...code.matchAll(/(https?|wss?):\/\/([^/\s'"`)]+)/g)].map((m) => `${m[1]}://${m[2]}`)
    .concat([...code.matchAll(/['"`(]\/\/([\w-]+(?:\.[\w-]+)+)/g)].map((m) => `https://${m[1]}`));   // '//host/...': the page's own scheme
}

describe('the policy', () => {
  it('forbids framing by other sites but lets the app frame its own pages (the legal viewer)', () => {
    expect(SECURITY_HEADERS['content-security-policy']).toBe(CSP);   // enforced, not only reported
    expect(SECURITY_HEADERS).not.toHaveProperty('content-security-policy-report-only');
    expect(CSP).toContain("frame-ancestors 'self'");
    expect(CSP).toMatch(/frame-src 'self'/);
    expect(SECURITY_HEADERS['x-frame-options']).toBe('SAMEORIGIN');
  });

  it('allows no inline or evaluated script', () => {
    const script = CSP.split('; ').find((d) => d.startsWith('script-src '));
    expect(script).not.toMatch(/unsafe-inline|unsafe-eval|\bdata:|\bblob:|\*(?!\.)/);
  });

  it('lets the 3D map and the pin map start their workers, and Paddle open its checkout', () => {
    expect(CSP).toContain("worker-src 'self' blob:");
    expect(CSP).toMatch(/script-src[^;]*https:\/\/\*\.paddle\.com/);
    expect(CSP).toMatch(/frame-src[^;]*https:\/\/\*\.paddle\.com/);
    expect(CSP).toMatch(/script-src[^;]*https:\/\/cdnjs\.cloudflare\.com/);
  });

  it('every outside host the app loads from is in the policy', () => {
    const entries = CSP.split(/[; ]+/), wild = entries.filter((e) => e.startsWith('https://*.')).map((e) => e.slice('https://*'.length));
    const files = readdirSync('src', { recursive: true }).filter((n) => /\.(js|css)$/.test(n)).map((n) => `src/${n}`);
    const used = new Set([...files, 'index.html', 'studio/index.html'].flatMap((f) => outsideAddresses(readFileSync(f, 'utf8'))));
    expect(used.size).toBeGreaterThan(8);
    for (const a of used) expect(entries.includes(a) || wild.some((w) => a.startsWith('https://') && a.endsWith(w)), a).toBe(true);
  });

  it('the search for outside hosts finds every kind of load, and only loads', () => {
    for (const load of ["fetch('https://a.example/x')", "s.src = '//a.example/x.js'", 'url(//a.example/x.png)', '@import "//a.example/x.css";',
      '<img alt="" src="https://a.example/x.png">']) expect(outsideAddresses(load), load).toEqual(['https://a.example']);
    for (const other of ['// see https://a.example/x', 'x(); /* https://a.example/x */', '<!-- https://a.example/x -->',
      '<a class="b" href="https://a.example/x">', "window.open('https://a.example/x', '_blank')"]) expect(outsideAddresses(other), other).toEqual([]);
  });

  it("names the group connection's live addresses, which older iPhone Safari did not count as 'self'", () => {
    const connect = CSP.split('; ').find((d) => d.startsWith('connect-src ')).split(' ');
    const config = readFileSync('wrangler.assets.jsonc', 'utf8');
    const name = config.match(/"name": "([^"]+)"/)[1], own = [...config.matchAll(/"pattern": "([^"]+)"/g)].map((m) => m[1]);
    expect(own.length).toBeGreaterThan(0);
    for (const host of own) expect(connect).toContain(`wss://${host}`);
    expect(connect.some((s) => s.startsWith(`wss://${name}.`) && s.endsWith('.workers.dev'))).toBe(true);
  });

  it('strict HTTPS for a year', () => {
    expect(SECURITY_HEADERS['strict-transport-security']).toMatch(/max-age=31536000/);
  });
});

describe('where the headers are sent', () => {
  it('public/_headers (the live static files) has exactly the same headers and values, no more and no fewer', () => {
    expect(staticHeaders()['/*']).toEqual(SECURITY_HEADERS);
  });

  it('the app shell served by the Worker carries them', async () => {
    const res = await call({}, '/');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-security-policy')).toBe(CSP);
    expect(res.headers.has('content-security-policy-report-only')).toBe(false);
    expect(res.headers.get('strict-transport-security')).toBeTruthy();
    expect(res.headers.get('referrer-policy')).toBe('no-referrer');
  });

  it("the Worker's own small pages carry them", async () => {
    const env = { ACCOUNTS: { idFromName: () => 'main', get: () => ({ loginEmail: async () => null }) } };
    const res = await call(env, `/api/auth/finish?t=${'ab'.repeat(32)}`);
    expect(res.status).toBe(410);
    expect(res.headers.get('content-type')).toContain('text/html');
    expect(res.headers.get('content-security-policy')).toContain("frame-ancestors 'self'");
    expect(res.headers.get('x-frame-options')).toBe('SAMEORIGIN');
    expect(res.headers.get('referrer-policy')).toBe('same-origin');   // its own: the page's form needs it
  });
});
