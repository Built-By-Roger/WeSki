// The preview site (skiwithme-preview.<account>.workers.dev): a branch's app, before it reaches main.
// - The app itself is bundled into this Worker, its photos, icons and Forecast data uploaded with it (tools/preview/deploy.mjs).
// - Map files come from R2: preview/data/<id>/<file> (the branch's own rebuilt maps) first, else the live
//   data/<id>/<file>, so every mountain opens and the ones rebuilt for the branch show the new data.
// - Sign-in, groups and purchases run the branch's own server code (worker/) with the preview's own stores, Paddle's
//   test account and email to testers only: tools/preview/testsite.js (#426).
// - GET /api/weather, /api/snowmap/<id>, /api/history/<id> and /api/avalanche/<id> run this branch's code with no stores and the test site's model files (#555).
// - Other GET /api/* (forecast, resort status) is passed to the live site, without the visitor's sign-in; other
//   changes (map help, reports, the Map Studio) answer with an empty reply.
// - Pages and files carry the live site's security headers, with the full content policy enforced (docs/SECURITY_HEADERS.md).
import { FILES } from './.build/manifest.js';
import { radarResponse } from '../../worker/radar.js';
import live, { GroupRoom as LiveGroupRoom, Accounts as LiveAccounts, ResortLog as LiveResortLog } from '../../worker/index.js';
import { mountainResponse } from '../../worker/mountainpage.js';
import { accountsEnv, markPage, ownRoute, refuseSignIn, storeEnv, testEnv, testHeaders } from './testsite.js';
import { sessionFromCookie } from '../../worker/accounts.js';
import { weatherEnv, weatherRoute } from './testsite.js'; // #555

export class GroupRoom extends LiveGroupRoom { constructor(ctx, env) { super(ctx, storeEnv(env)); } }
export class Accounts extends LiveAccounts { constructor(ctx, env) { super(ctx, accountsEnv(env)); } }
export class ResortLog extends LiveResortLog { constructor(ctx, env) { super(ctx, storeEnv(env)); } }

const PREVIEW_TESTER = { signedIn: true, email: 'preview tester', pass: { active: true, comp: true }, trialUsed: true, purchases: [], terms: [], paywall: true };
const REAL = 'sw_preview_buy';
/** Has not signed out of the tester pass on this phone in the last day: every paid feature is open, signed in or not. */
const testerPass = (req) => !new RegExp(`(?:^|;\\s*)${REAL}=1`).test(req.headers.get('cookie') || '');
const previewTester = (req) => testerPass(req) && !sessionFromCookie(req.headers.get('cookie') || '');
const LIVE = 'https://skiwithme.builtbyroger.app';
const TYPES = { json: 'application/json', bin: 'application/octet-stream', z16: 'application/octet-stream', z8: 'application/octet-stream' };
const allowed = { fetch: () => new Response(null, { status: 204 }) };

async function answer(req, env, ctx) {
  const url = new URL(req.url);
  // the radar is served here, so a branch that changes it can be tried before the live site has it
  if (req.method === 'GET' && /^\/api\/radar(\/img|\/tile)?$/.test(url.pathname)) return radarResponse(url, { env });
  // Owner's choice (2026-12-13): someone not signed in on the preview counts as a tester with a pass, so the paid
  // features can be tried at once; "Simulate free tier" (Appearance & advanced) shows the free app. "Sign out" on the
  // pass screen ends that on the phone, and then a tester's email signs in with the preview's own accounts and Paddle's
  // test mode (#426). Signed in, a tester has the pass too (owner, 2026-12-29), and "Sign out" lasts a day: before, a phone
  // that had once signed in or out stayed locked for a year.
  if (req.method === 'GET' && url.pathname === '/api/me' && previewTester(req)) {
    return new Response(JSON.stringify(PREVIEW_TESTER), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  }
  if (req.method === 'GET' && url.pathname === '/api/me' && testerPass(req)) {
    const res = await live.fetch(req, testEnv(env), ctx);
    if (!res.ok) return res;
    const me = await res.json();
    if (!me.signedIn) return new Response(JSON.stringify(PREVIEW_TESTER), { headers: res.headers });   // the session has ended
    return new Response(JSON.stringify(me.pass?.active ? me : { ...me, pass: PREVIEW_TESTER.pass }), { headers: res.headers });
  }
  // a tester who is not signed in counts as someone with an account, so may create a group too (as while the paywall is off)
  if (req.method === 'POST' && url.pathname === '/api/groups' && previewTester(req)) return live.fetch(req, { ...testEnv(env), PAYWALL: 'off' }, ctx);
  if (ownRoute(url.pathname)) {
    const refused = url.pathname === '/api/auth/start' && req.method === 'POST' && await refuseSignIn(req, env);
    const res = refused || await live.fetch(req, testEnv(env), ctx);
    // "Sign out" ends the tester pass on this phone too, so a tester's own email can be signed in to try real purchases
    if (req.method === 'POST' && url.pathname.startsWith('/api/auth/signout')) {
      const out = new Response(res.body, res);
      out.headers.append('set-cookie', `${REAL}=1; Path=/; Secure; SameSite=Lax; Max-Age=86400`);
      return out;
    }
    return res;
  }
  if (weatherRoute(req.method, url.pathname)) return live.fetch(req, weatherEnv(env), ctx);
  // marketing source links (docs/MARKETING_LINKS.md), counted in the test site's own store
  if (url.pathname.startsWith('/get/')) return live.fetch(req, testEnv(env), ctx);
  if (url.pathname.startsWith('/api/')) {
    if (req.method === 'GET') {
      const r = await fetch(LIVE + url.pathname + url.search, { headers: { 'user-agent': 'skiwithme-preview' } });
      return new Response(r.body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json' } });
    }
    return new Response('{}', { headers: { 'content-type': 'application/json' } });
  }
  // too large for the Worker itself. The code's own copies: main can hold a new mountain the live site does not have yet (#433)
  if (/^\/(photos|forecast|icons)\//.test(url.pathname)) {
    const r = await env.ASSETS.fetch(req);
    const out = new Response(r.body, r);
    out.headers.set('cache-control', 'no-cache');
    return out;
  }
  // directions need a pass here too; the live code decides, the file itself comes from below
  // everyone with the tester pass may load directions
  if (/^\/data\/[a-z0-9-]+\/graph\.json$/.test(url.pathname) && !testerPass(req)) {
    const res = await live.fetch(req, { ...testEnv(env), ASSETS: allowed }, ctx);
    if (res.status !== 204) return res;
  }
  const m = url.pathname.match(/^\/data\/([a-z0-9-]{2,40})\/([a-z]+\.(json|bin|z16|z8))$/);
  if (m && env.MAPS) {
    let obj = await env.MAPS.get(`preview/data/${m[1]}/${m[2]}`);
    if (!obj && m[3] === 'z16') {
      // live compact grids are stored under the checksum of their .bin (tools/maps_r2.mjs)
      const bin = await env.MAPS.head(`data/${m[1]}/${m[2].replace('.z16', '.bin')}`);
      if (bin) obj = await env.MAPS.get(`data/${m[1]}/${m[2].replace('.z16', `.${bin.etag.slice(0, 12)}.z16`)}`);
    } else if (!obj) obj = await env.MAPS.get(`data/${m[1]}/${m[2]}`);
    if (obj) return new Response(obj.body, { headers: { 'content-type': TYPES[m[3]], 'cache-control': 'no-cache' } });
    if (!FILES[url.pathname]) return new Response('Not found', { status: 404 });
  }
  // the mountains' public pages (#1022), made from the same map files as the maps here
  const page = await mountainResponse(req, url, (path) => answer(new Request(url.origin + path), env, ctx), ctx);
  if (page) return page.body && /html/.test(page.headers.get('content-type')) ? new Response(markPage(await page.text()), page) : page;
  let f = FILES[url.pathname === '/' ? '/index.html' : url.pathname] || FILES[url.pathname + '.html'];
  if (!f && !/\.[a-z0-9]+$/i.test(url.pathname)) f = FILES['/index.html'];          // app pages
  if (!f) return new Response('Not found', { status: 404 });
  return new Response(f[0], { headers: { 'content-type': f[1], 'cache-control': 'no-cache' } });
}

export default {
  async fetch(req, env, ctx) {
    const res = await answer(req, env, ctx);
    if (res.webSocket) return res;
    const out = new Response(res.body, res);
    out.headers.set('x-robots-tag', 'noindex');   // the test site stays out of search engines
    // answers from /api/ carry none, as on the live site, but for the server's own small pages (sign-in link)
    const url = new URL(req.url), smallPage = out.headers.has('content-security-policy');
    if (smallPage || !url.pathname.startsWith('/api/')) {
      const referrer = out.headers.get('referrer-policy');   // a small page's own: its form needs it
      for (const [k, v] of Object.entries(testHeaders(url))) out.headers.set(k, v);
      if (referrer) out.headers.set('referrer-policy', referrer);
    }
    return out;
  },
};
