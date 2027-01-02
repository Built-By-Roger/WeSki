// SkiWithMe Cloudflare Worker: serves the app (embedded static files) and private group rooms.
// One Durable Object per group code relays opt-in GPS positions between up to 20 members.
import { DurableObject } from 'cloudflare:workers';
import { paddleIps, ipAllowed } from './paddleips.js';
import { FILES } from './static/manifest.js';
// The Worker entry module must export only handlers (functions or classes): wrangler dev / workerd rejects other named exports; constants belong in room.js.
import { ALPHABET, applyMessage, publicState, newRoom, roomInfo, spend, IDLE_MS, GROUP_MISSES_PER_HOUR, touchDue, heard, SAVE_MS, SEND_MS, reportEmail, reportNoticeEmail, heldReportsEmail, HELLO_MS, MAX_SOCKETS, HELD_MAX, PASS_CHECK_MS, OLD_GROUP_PASS_MS, EMPTY_MS, OPENING_MS, present } from './room.js';
import { PLANS, EMAIL_RE, normEmail, sessionFromCookie, sessionCookie, signInEmail, newSignInEmail, closedSignInEmail, flowCookie, flowFromCookie, safeEqual, randomToken, verifyPaddle, purchaseFromEvent, sendRenewalReminders, sha256, SESSION_TTL_MS, refundFromEvent, unknownPrices } from './accounts.js';
import { verifyIdToken, providerReady, authorizeUrl, appleExchange, appleRevoke, PROVIDERS } from './signin.js';
import { stravaReady, stravaResponse, stravaRevoke } from './strava.js';
import { paddleApi, cancelPaddleSub } from './paddleapi.js';
import { verifyAppleJws, appleRecord, readNotification } from './apple.js';
import { lookUp, confirm as confirmGoogle, eventId as googleEventId, CONFIRM_WINDOW_MS } from './google.js';
import { cleanSummary, cleanReport, cellsInside } from './evidence.js';
import { cleanLive } from '../src/waits.js';
import { randomChars } from '../src/random.js';
import { fromR2 } from './maps.js';
import { mountainResponse } from './mountainpage.js';
import { studioResponse } from './studio.js';
import { SECURITY_HEADERS } from './headers.js';
import { radarResponse } from './radar.js';
import { avalancheResponse } from './avalanche.js';
import { weatherResponse, historyResponse, ENSEMBLE_STORE, keepHistory } from './capture.js';
import { snowMapResponse } from './snowmap.js';
import { liftStatusResponse, statusResponse } from './resort-status.js';
import { feedbackResponse, archiveExportResponse, networkOf } from './calibration.js';
import { elevationResponse } from './elevation.js';
import { count, flush, routeKey, usageResponse, mailResponse, reportError } from './usage.js';
import { sendMail } from './mail.js';
import { withdrawBody } from './family.js';
// DIGEST_CRON lives in digest.js: a Worker module's named exports must be functions, classes or handlers, and
// local workerd (wrangler dev) refuses to start on an exported string.
import { runDigest, DIGEST_INDEX, DIGEST_CRON, SITE, isKnownResort } from './digest.js';
import { clientErrorResponse, CLIENT_ERRORS } from './clienterrors.js';
import { cspReportResponse } from './cspreports.js';
import { linkResponse } from './links.js';
import { anyPush, cleanFollow, powderRun, pushReady } from './powder.js';
import { pushKeys, usableKey } from './webpush.js';
import { resortPlace } from './catalog.js';
import mappedPlaces from '../public/data/index.json';
export { Accounts, ResortLog, ForecastHistory } from './stores.js';

// every mountain with a map: the snow-history keeper records these on a schedule
const MAPPED_IDS = mappedPlaces.map((p) => p.id);
// each map's size in metres (index.json "ext"): map-help squares outside it are dropped (#224)
const EXTENTS = new Map(mappedPlaces.map((p) => [p.id, p.ext]));
// how long a mountain's public map-help counts are reused before the store is asked again
const HEAT_CACHE_S = 300;

const CODE_RE = /^[A-Z2-9]{6}$/;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

// the ResortLog object that counts group-code lookups finding no group, per network (not a valid resort id)
const GROUP_GATE = '_groups';
const tooManyGuesses = () => json({ error: 'too_many', message: 'Too many group codes tried from this network. Try again in an hour.' }, 429);

const paywallOn = (env) => env.PAYWALL === 'on';
const RETURN_RE = /^\/api\/auth\/(apple|google)\/return$/;
/** Where Android's Apple sign-in comes back to the app (ios-beta/configure_android.py registers it). */
const APP_RETURN = 'skiwithme://signin';
const accounts = (env) => env.ACCOUNTS.get(env.ACCOUNTS.idFromName('main'));
const resortLog = (env, id) => env.RESORTLOG.get(env.RESORTLOG.idFromName(id));
const session = (request) => sessionFromCookie(request.headers.get('cookie'));
// a rough, daily-changing key for rate limits: the address itself is never stored
let localSalt = '';
const ipSalt = (env) => env.IP_SALT || (localSalt ||= randomChars(ALPHABET, 32));
const ipKey = async (request, env) => (await sha256(networkOf(request.headers.get('cf-connecting-ip') || '') + ipSalt(env) + new Date().toISOString().slice(0, 10))).slice(0, 16);
const PUBLIC_GATE = '_public';
const warned = new Set();
const warnOnce = (key, message, detail) => {
  if (warned.has(key)) return;
  warned.add(key);
  console.error(message, JSON.stringify(detail));
};
const netAllow = async (request, env, what) => {
  try {
    return await resortLog(env, PUBLIC_GATE).netAllow(what, await ipKey(request, env));
  } catch (e) {
    warnOnce('net-limit', 'network limit unavailable', { what, message: e?.message || String(e) });
    return true;
  }
};
const readJson = async (request, max = 200000) => {
  const raw = await request.text();
  if (raw.length > max) return null;
  try { return JSON.parse(raw); } catch { return null; }
};
const priceMap = (env) => { try { return JSON.parse(env.PADDLE_PRICES || '{}'); } catch { return {}; } }; // {price id: plan}
/** {plan: price id} for a new purchase or an upgrade: the last id listed for a plan (older ones stay for their subscribers). */
const salePrices = (env) => Object.fromEntries(Object.entries(priceMap(env)).map(([id, plan]) => [plan, id]));

/** Where members' reports about each other are emailed (the address the terms and privacy policy give). */
const REPORTS_TO = 'hello@builtbyroger.app';

/** After a sign-in to an account that already existed: email its owner which device signed in, with a link that signs
 *  out every device. Sent in the background; a failed email never blocks the sign-in. */
function noticeSignIn(out, env, url, ctx) {
  if (!out?.notice || !env.RESEND_API_KEY || !env.MAIL_FROM) return;
  const mail = newSignInEmail(out.notice.device, Date.now(), `${url.origin}/api/auth/revoke?t=${out.notice.token}`);
  const job = sendMail(env, out.notice.email, mail, ctx);
  if (ctx?.waitUntil) ctx.waitUntil(job);
}

/** The small page behind the "sign out everywhere" link. A plain link that acted by itself could be set off by an
 *  email scanner opening it, so the page asks for one tap first. */
function revokePage(state, token = '') {
  const body = {
    ask: `<h1>Sign out everywhere?</h1><p>Every device signed in to your SkiWithMe account will be signed out, this one too. Sign in again with your email afterwards.</p><form method="post" action="/api/auth/revoke"><input type="hidden" name="t" value="${token}"><button>Sign out everywhere</button></form>`,
    done: '<h1>Signed out everywhere</h1><p>Every device was signed out of your SkiWithMe account. Sign in again with your email on your own devices.</p><p><a href="/">Open SkiWithMe</a></p>',
    gone: '<h1>This link has expired</h1><p>It works once, for 7 days. To sign out every device now, sign in to SkiWithMe and open SkiWithMe Pass → Sign out of all devices.</p><p><a href="/">Open SkiWithMe</a></p>',
  }[state];
  return smallPage(body, state === 'gone' ? 410 : 200);
}

/** A small page of the Worker's own (sign-out-everywhere link, sign-in link). The referrer policy stays same-origin:
 *  with no-referrer, browsers send `Origin: null` with the page's form, which the origin check refuses. */
function smallPage(body, status = 200) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>SkiWithMe</title><style>body{font:16px/1.5 system-ui,sans-serif;background:#010c1b;color:#e8eef5;margin:0;padding:40px 20px}main{max-width:480px;margin:auto}h1{font-size:22px}button{font:600 16px system-ui;background:#16a3a3;color:#fff;border:0;border-radius:10px;padding:12px 20px}a{color:#5fd3d3}</style></head><body><main>${body}</main></body></html>`;
  return new Response(html, { status, headers: { ...SECURITY_HEADERS, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'same-origin', 'x-robots-tag': 'noindex' } });
}

const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The page behind the emailed sign-in link (#228). Opening the link only shows this page; signing in takes one tap,
 *  so an email scanner opening the link cannot use it up, and nobody is signed in to someone else's account by a link
 *  they were sent without seeing whose account it is. */
function signInPage(email, token) {
  if (!email) return smallPage('<h1>This sign-in link has expired</h1><p>A link works once, for 15 minutes. Open SkiWithMe and ask for a new email, or type the 6-digit code from the newest email.</p><p><a href="/">Open SkiWithMe</a></p>', 410);
  return smallPage(`<h1>Sign in to SkiWithMe?</h1><p>You will be signed in as <b>${escHtml(email)}</b>. Only continue if you asked for this email just now.</p><form method="post" action="/api/auth/finish"><input type="hidden" name="t" value="${escHtml(token)}"><button>Sign in</button></form><p><a href="/">Not now</a></p>`);
}

/** Paid features that live on the server check the pass here, on every request. */
async function passOk(request, env) {
  if (!paywallOn(env)) return true;
  return accounts(env).hasPass(session(request));
}

/** Is this a member of a group on that mountain whose creator has a pass? Their directions to friends and to the meeting
 *  point are spoken without a pass of their own. The headers `x-group: CODE` and `x-member: MEMBER` name them (#228: kept
 *  out of the address, which logs can record). */
async function groupOk(request, env, resort) {
  const code = (request.headers.get('x-group') || '').toUpperCase(), member = request.headers.get('x-member') || '';
  if (!CODE_RE.test(code) || !/^[A-Za-z0-9_-]{8,40}$/.test(member)) return false;
  return env.GROUPS.get(env.GROUPS.idFromName(code)).isMember(member, resort);
}

const tooManyGroups = (status) => json({ error: 'too_many_groups', message: 'You have made several groups already. Close one, or try again later.' }, status);

async function createGroup(request, env) {
  // free, but only from an account (#1012): the limits below and "does the creator have a pass?" are kept per account
  if (paywallOn(env) && !(await accounts(env).signedIn(session(request)))) return json({ error: 'sign_in', message: 'Creating a group is free, but it needs an account. Sign in first.' }, 401);
  // a family group (#534): only for a signed-in parent who agreed to the current notice; the parent's phone gets the
  // group's parent key, which it must show first to become the group's parent
  const family = (await readJson(request, 500))?.family === true;
  if (family && !(await accounts(env).familyOk(session(request)))) return json({ error: 'family_consent', message: 'Agree to the notice first, signed in with your own email.' }, 403);
  const pk = family ? randomChars(ALPHABET, 24) : null;
  if (!(await netAllow(request, env, 'groups'))) return tooManyGroups(429);
  const store = accounts(env), room = (code) => env.GROUPS.get(env.GROUPS.idFromName(code));
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = randomChars(ALPHABET, 6), place = await store.groupStart(session(request), code);
    if (place.limited) return tooManyGroups(429);
    if (place.open) {
      // the rooms decide, so a group that ended without its message arriving still gives its place back
      // (oldest first, and only one: asking ends a group nobody is in)
      let ended;
      for (const g of place.open) if (await room(g.code).over(g.at)) { ended = g; break; }
      if (!ended) return tooManyGroups(409);
      await store.groupEnded(ended.code, ended.at);
      continue;
    }
    if (place.taken) continue;
    if (await room(code).create(code, place.at, paywallOn(env) ? place.until : undefined, pk)) return json({ code, ...(pk && { pk }) });
    await store.groupEnded(code, place.at);
  }
  return json({ error: 'Could not create a group, try again' }, 503);
}

// ---------- Sign in with Apple and Google (#625, worker/signin.js, docs/PAID_TIER.md "Sign in with Apple and Google")

const sessionJson = (data, token) => new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'set-cookie': sessionCookie(token, Math.floor(SESSION_TTL_MS / 1000)) } });
const providerError = {
  in_use: 'That account already signs in to another SkiWithMe account.', have_one: 'This account already has one. Remove it first.',
  last: 'This is the only way to sign in to your account, so it cannot be removed.', signed_out: 'Sign in first.',
  no_email: 'Apple or Google did not share an email address. Try again and allow the email.',
};

/** Finish an Apple or Google sign-in (or "add a way") from a checked identity. */
async function finishProvider(request, env, url, ctx, data) {
  const extra = { refresh: data.refresh || null, client: data.client || null };
  // the test site lets only its testers in (tools/preview/testsite.js); the live site sets no list
  if (Array.isArray(env.SIGNIN_ONLY) && !env.SIGNIN_ONLY.includes(normEmail(data.email || ''))) {
    return json({ error: 'This is the test site. Only testers can sign in here.' }, 403);
  }
  if (data.mode === 'add') {
    const r = await accounts(env).addIdentity(session(request), data, extra);
    return json(r.ok ? r : { error: providerError[r.error] || 'Could not add it.', code: r.error }, r.ok ? 200 : r.error === 'signed_out' ? 401 : 409);
  }
  const out = await accounts(env).providerSignIn(data, request.headers.get('user-agent'), extra);
  if (out.error) return json({ error: providerError[out.error] || 'Could not sign in.', code: out.error }, 400);
  noticeSignIn(out, env, url, ctx);
  return sessionJson({ ok: true, linkOffer: !!out.linkOffer }, out.session);
}

async function providerRoutes(request, env, url, ctx, path, method) {
  if (!path.startsWith('/api/auth/')) return null;
  if (path === '/api/auth/nonce' && method === 'POST') {
    const nonce = await accounts(env).newNonce(await ipKey(request, env));
    return nonce ? json({ nonce }) : json({ error: 'Too many sign-ins from this network. Try again in an hour.' }, 429);
  }
  // the website (and Android's Apple sign-in): send the browser to Apple's or Google's own sign-in page
  const start = method === 'GET' && /^\/api\/auth\/web\/(apple|google)$/.exec(path)?.[1];
  if (start) {
    const mode = url.searchParams.get('mode') === 'add' ? 'add' : 'in', app = url.searchParams.get('app') === '1';
    if (!providerReady(env, start)) return Response.redirect(`${url.origin}/?signin=unavailable`, 302);
    const redirectUri = `${url.origin}/api/auth/${start}/return`;
    const headers = { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' };
    let nonce, state;
    if (app) {
      // the Android app asked for the nonce itself (POST /api/auth/nonce) and finishes in the app with the handoff code
      nonce = url.searchParams.get('n') || '';
      if (!/^[0-9a-f]{32}$/.test(nonce)) return json({ error: 'bad nonce' }, 400);
      state = `app.${mode}.${randomToken(16)}`;
    } else {
      nonce = await accounts(env).newNonce(await ipKey(request, env));
      if (!nonce) return Response.redirect(`${url.origin}/?signin=busy`, 302);
      const bind = randomToken(16);
      state = `w.${mode}.${bind}`;
      headers['set-cookie'] = flowCookie(bind, 600);
    }
    headers.location = authorizeUrl(env, start, { redirectUri, state, nonce });
    return new Response(null, { status: 302, headers });
  }
  const back = RETURN_RE.exec(path)?.[1];
  if (back && method === 'POST') {
    let form;
    try { form = await request.formData(); } catch { form = new FormData(); }
    const st = /^(w|app)\.(in|add)\.([0-9a-f]{32})$/.exec(String(form.get('state') || ''));
    const app = st?.[1] === 'app';
    // the website's flow cookie stays until the handoff code is used (/api/auth/handoff checks it there and clears it)
    const go = (q, keep) => new Response(null, { status: 303, headers: { location: app ? `${APP_RETURN}?${q}` : `${url.origin}/?${q}`, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', ...(app || keep ? {} : { 'set-cookie': flowCookie('', 0) }) } });
    if (!st) return smallPage('<h1>This sign-in has expired</h1><p>Open SkiWithMe and try again.</p><p><a href="/">Open SkiWithMe</a></p>', 400);
    if (form.get('error')) return go('signin=cancelled');
    // the website flow must come back to the browser that started it (no one else's sign-in can be slipped in)
    if (!app && !safeEqual(flowFromCookie(request.headers.get('cookie')) || '', st[3])) return go('signin=expired');
    const v = await verifyIdToken(String(form.get('id_token') || ''), back, env);
    if (v.error) { console.error('sign-in token refused', JSON.stringify({ provider: back, reason: v.error })); return go('signin=failed'); }
    if (!(await accounts(env).useNonce(v.nonce))) return go('signin=expired');
    const code = back === 'apple' && form.get('code');
    const refresh = code ? await appleExchange(env, String(code), v.aud, `${url.origin}/api/auth/apple/return`) : null;
    // a handoff code works only for whoever started the sign-in: the same browser (its flow cookie) or the same app (the
    // nonce it asked for), so a code sent to someone else in a link cannot sign them in or add a way to their account
    const bound = app ? { nonceHash: await sha256(v.nonce) } : { bind: st[3] };
    const handoff = await accounts(env).putHandoff({ provider: back, sub: v.sub, email: v.email, relay: v.relay, refresh, client: refresh ? v.aud : null, mode: st[2], ...bound });
    return go(`auth=${handoff}`, true);
  }
  if (path === '/api/auth/handoff' && method === 'POST') {
    const b = await readJson(request, 2000);
    const data = await accounts(env).takeHandoff(b?.auth);
    if (!data || !PROVIDERS[data.provider]) return json({ error: 'This sign-in has expired. Try again.' }, 410);
    const own = data.bind ? safeEqual(flowFromCookie(request.headers.get('cookie')) || '', data.bind)
      : data.nonceHash ? /^[0-9a-f]{32}$/.test(String(b?.n || '')) && safeEqual(await sha256(String(b.n)), data.nonceHash) : false;
    if (!own) return json({ error: 'This sign-in has expired. Try again.' }, 403);
    const res = await finishProvider(request, env, url, ctx, data);
    if (!data.bind) return res;
    const out = new Response(res.body, res);
    out.headers.append('set-cookie', flowCookie('', 0));
    return out;
  }
  // the phone apps' native sign-in: the ID token itself (and Apple's one-time code, to keep a token that can be revoked)
  if (path === '/api/auth/token' && method === 'POST') {
    const b = await readJson(request, 20000), provider = String(b?.provider || '');
    if (!PROVIDERS[provider]) return json({ error: 'Unknown sign-in' }, 400);
    const v = await verifyIdToken(String(b?.idToken || ''), provider, env);
    if (v.error) { console.error('sign-in token refused', JSON.stringify({ provider, reason: v.error })); return json({ error: 'The sign-in could not be checked. Try again.' }, 401); }
    if (!(await accounts(env).useNonce(v.nonce))) return json({ error: 'This sign-in has expired. Try again.' }, 401);
    const refresh = provider === 'apple' && b?.code ? await appleExchange(env, String(b.code), v.aud, null) : null;
    return finishProvider(request, env, url, ctx, { provider, sub: v.sub, email: v.email, relay: v.relay, refresh, client: refresh ? v.aud : null, mode: b?.mode === 'add' ? 'add' : 'in' });
  }
  if (path === '/api/auth/link' && method === 'POST') {
    const b = await readJson(request, 2000), email = normEmail(b?.email), code = String(b?.code || '').replace(/\D/g, '');
    if (!EMAIL_RE.test(email) || code.length !== 6) return json({ error: 'Enter the 6-digit code from the email' }, 400);
    const out = await accounts(env).linkExisting(session(request), email, code, request.headers.get('user-agent'), await ipKey(request, env));
    if (out.error) {
      const msg = { limited: 'Too many codes tried from this network. Try again in an hour.', code: 'That code is wrong or has expired. After five wrong tries, ask for a new email.',
        no_account: 'There is no SkiWithMe account with that email.', has_data: 'This account already has a pass or groups, so it cannot be linked. Contact us to move them.',
        no_offer: 'This account cannot be linked.', signed_out: 'Sign in first.' }[out.error];
      return json({ error: msg, code: out.error }, out.error === 'limited' ? 429 : 409);
    }
    noticeSignIn(out, env, url, ctx);
    return sessionJson({ ok: true }, out.session);
  }
  if (path === '/api/auth/link/dismiss' && method === 'POST') return json({ ok: await accounts(env).dismissLink(session(request)) });
  if (path === '/api/auth/ways/email' && method === 'POST') {
    const r = await accounts(env).addEmailWay(session(request));
    return json(r, r.ok ? 200 : 401);
  }
  if (path === '/api/auth/ways/remove' && method === 'POST') {
    const b = await readJson(request, 500);
    const r = await accounts(env).removeWay(session(request), String(b?.way || ''));
    if (r.revoke) ctx?.waitUntil?.(appleRevoke(env, r.revoke.refresh, r.revoke.client));
    return r.ok ? json({ ok: true, ways: r.ways }) : json({ error: providerError[r.error] || 'Could not remove it.', code: r.error }, r.error === 'signed_out' ? 401 : 409);
  }
  return null;
}

async function api(request, env, url, ctx) {
  const path = url.pathname, method = request.method;
  // state-changing requests must come from the app's own pages (cookies are SameSite=Lax as well)
  // (browsers send security policy reports on their own, sometimes with no origin of the page)
  // (Apple and Google post a sign-in back from their own sites: /api/auth/<provider>/return, checked by its own cookie and nonce)
  if (method === 'POST' && path !== '/api/paddle/webhook' && path !== '/api/apple/notifications' && path !== '/api/csp-report' && !RETURN_RE.test(path)) {
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) return json({ error: 'Wrong origin' }, 403);
  }
  if (path.startsWith('/api/studio/')) {
    // the Map Studio (worker/studio.js): owner accounts only; every change must come from this site's own page
    const origin = request.headers.get('origin');
    if (method !== 'GET' && origin !== url.origin) return json({ error: 'Wrong origin' }, 403);
    return studioResponse(request, env, url, { ownerEmail: () => accounts(env).ownerEmail(session(request)) });
  }
  if (path === '/api/admin/usage' && method === 'GET') return usageResponse(request, url, env);
  if (path === '/api/admin/usage/mail' && method === 'POST') return mailResponse(request, env);
  if (path === '/api/weather' && method === 'GET') return weatherResponse(url, env, ctx, { allow: () => netAllow(request, env, 'weather'), pass: () => passOk(request, env) });
  const snowMapId = method === 'GET' && /^\/api\/snowmap\/([a-z0-9-]{2,40})$/.exec(path)?.[1];
  if (snowMapId) return snowMapResponse(snowMapId, env, ctx, { allow: () => netAllow(request, env, 'snowmap') });
  if ((path === '/api/radar' || path === '/api/radar/img' || path === '/api/radar/tile') && method === 'GET') return radarResponse(url, { count, allow: () => netAllow(request, env, 'radar'), env });
  if (path === '/api/elevation' && method === 'GET') return elevationResponse(url, { allow: () => netAllow(request, env, 'elevation') });
  const historyId = method === 'GET' && /^\/api\/history\/([a-z0-9-]{2,40})$/.exec(path)?.[1];
  if (historyId) return historyResponse(historyId, env);
  // the official avalanche danger level (#1055, worker/avalanche.js): free, never behind the pass
  const avalancheId = method === 'GET' && /^\/api\/avalanche\/([a-z0-9-]{2,60})$/.exec(path)?.[1];
  if (avalancheId) return avalancheResponse(avalancheId);
  const statusId = method === 'GET' && /^\/api\/resort-status\/([a-z0-9-]{2,40})$/.exec(path)?.[1];
  if (statusId) return statusResponse(statusId);
  const liftStatusId = method === 'GET' && /^\/api\/lift-status\/([a-z0-9-]{2,40})$/.exec(path)?.[1];
  if (liftStatusId) return liftStatusResponse(liftStatusId);
  // app error notes (#317, worker/clienterrors.js)
  if (path === '/api/client-error' && method === 'POST') return clientErrorResponse(request, resortLog(env, CLIENT_ERRORS), await ipKey(request, env), isKnownResort);
  // what the security policy blocked (#323, worker/cspreports.js): directive and host only
  if (path === '/api/csp-report' && method === 'POST') return cspReportResponse(request, resortLog(env, CLIENT_ERRORS), await ipKey(request, env));
  if (path === '/api/feedback' && method === 'POST') return feedbackResponse(await request.text(), env, await ipKey(request, env));
  const archiveId = method === 'GET' && /^\/api\/forecast-archive\/([a-z0-9-]{2,40})$/.exec(path)?.[1];
  if (archiveId) return archiveExportResponse(request, url, archiveId, env);
  if (path === '/api/config' && method === 'GET') {
    return json({
      paywall: paywallOn(env), signIn: !!(env.RESEND_API_KEY && env.MAIL_FROM),
      // Sign in with Apple and Google (#625): each button shows only once its ids are set; the phone apps need them too
      ways: { apple: providerReady(env, 'apple'), google: providerReady(env, 'google'),
        ids: { appleServicesId: env.APPLE_SERVICES_ID || null, googleWeb: env.GOOGLE_WEB_CLIENT_ID || null, googleIos: env.GOOGLE_IOS_CLIENT_ID || null } },
      paddle: env.PADDLE_CLIENT_TOKEN ? { token: env.PADDLE_CLIENT_TOKEN, env: env.PADDLE_ENV || 'sandbox', prices: salePrices(env) } : null,
      plans: PLANS,
      // Google Play billing is ready on the server (the Android app shows Buy only then; worker/google.js)
      googlePlay: !!env.GOOGLE_PLAY_KEY,
      // sending a ski day to Strava (#1056, worker/strava.js): the button shows only with its two secrets
      strava: stravaReady(env),
      // powder alerts as notifications (#1020): the public half of our push key; null hides the switch
      push: pushKeys(env)?.pub ?? null,
      // and in the phone apps (#1057, worker/apppush.js): which of them this server has a key for
      pushApps: { ios: pushReady(env).ios, android: pushReady(env).android },
    });
  }
  if (path === '/api/auth/start' && method === 'POST') {
    const b = await readJson(request, 2000), email = normEmail(b?.email);
    if (!EMAIL_RE.test(email)) return json({ error: 'Enter a valid email address' }, 400);
    if (!env.RESEND_API_KEY || !env.MAIL_FROM) return json({ error: 'Sign-in is not open yet' }, 503);
    const login = await accounts(env).startLogin(email, await ipKey(request, env));
    if (!login) return json({ error: 'Too many sign-in emails. Try again later.' }, 429);
    if (login.review) return json({ ok: true }); // the store reviewers' account: its code is fixed, no email goes out
    if (login.closed) { // email sign-in turned off for this account (#625): the email says how to sign in instead
      if (!(await sendMail(env, email, closedSignInEmail(), ctx))) return json({ error: 'The email could not be sent. Try again in a moment.' }, 502);
      return json({ ok: true });
    }
    const mail = signInEmail(`${url.origin}/api/auth/finish?t=${login.token}`, login.code);
    if (!(await sendMail(env, email, mail, ctx))) return json({ error: 'The email could not be sent. Try again in a moment.' }, 502);
    return json({ ok: true });
  }
  if (path === '/api/auth/finish' && method === 'GET') {
    // the emailed link: a page that asks for one tap (signInPage); nothing is used up here
    const t = url.searchParams.get('t') || '';
    return signInPage(/^[0-9a-f]{64}$/.test(t) ? await accounts(env).loginEmail(t) : null, t);
  }
  if (path === '/api/auth/finish' && method === 'POST') {
    let t = '';
    try { t = String((await request.formData()).get('t') || ''); } catch { /* not a form */ }
    const out = /^[0-9a-f]{64}$/.test(t) ? await accounts(env).finishLogin(t, request.headers.get('user-agent')) : null;
    noticeSignIn(out, env, url, ctx);
    const headers = { location: out ? '/?signedin=1' : '/?signin=expired', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' };
    if (out) headers['set-cookie'] = sessionCookie(out.session, Math.floor(SESSION_TTL_MS / 1000));
    return new Response(null, { status: 303, headers });
  }
  if (path === '/api/auth/code' && method === 'POST') {
    const b = await readJson(request, 2000), email = normEmail(b?.email), code = String(b?.code || '').replace(/\D/g, '');
    if (!EMAIL_RE.test(email) || code.length !== 6) return json({ error: 'Enter the 6-digit code from the email' }, 400);
    const out = await accounts(env).finishCode(email, code, request.headers.get('user-agent'), await ipKey(request, env));
    if (out?.limited) return json({ error: 'Too many codes tried from this network. Try again in an hour.' }, 429);
    if (!out) return json({ error: 'That code is wrong or has expired. After five wrong tries, ask for a new email.' }, 401);
    noticeSignIn(out, env, url, ctx);
    return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'set-cookie': sessionCookie(out.session, Math.floor(SESSION_TTL_MS / 1000)) } });
  }
  const signInRes = await providerRoutes(request, env, url, ctx, path, method);
  if (signInRes) return signInRes;
  if (path.startsWith('/api/strava/')) return stravaResponse(request, env, url, { store: accounts(env), session: session(request), json, readJson });
  if (path === '/api/me' && method === 'GET') {
    const me = await accounts(env).me(session(request));
    const res = json(me ? { signedIn: true, ...me, paywall: paywallOn(env) } : { signedIn: false, paywall: paywallOn(env) });
    // stay signed in for months (#625): each visit renews the cookie, so only 180 days unused (or signing out) ends it
    if (me) res.headers.set('set-cookie', sessionCookie(session(request), Math.floor(SESSION_TTL_MS / 1000)));
    return res;
  }
  if (path === '/api/auth/signout' && method === 'POST') {
    await accounts(env).signOut(session(request));
    return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json', 'set-cookie': sessionCookie('', 0) } });
  }
  if (path === '/api/auth/signout-all' && method === 'POST') {
    const ok = await accounts(env).signOutAll(session(request));
    return new Response(JSON.stringify({ ok }), { status: ok ? 200 : 401, headers: { 'content-type': 'application/json', 'set-cookie': sessionCookie('', 0) } });
  }
  if (path === '/api/auth/revoke' && method === 'GET') {
    const t = url.searchParams.get('t') || '';
    return revokePage(/^[0-9a-f]{64}$/.test(t) && await accounts(env).revokeValid(t) ? 'ask' : 'gone', t);
  }
  if (path === '/api/auth/revoke' && method === 'POST') {
    let t = '';
    try { t = String((await request.formData()).get('t') || ''); } catch { /* not a form */ }
    return revokePage(/^[0-9a-f]{64}$/.test(t) && await accounts(env).revokeAll(t) ? 'done' : 'gone');
  }
  if (path === '/api/account/delete' && method === 'POST') {
    // a website subscription would keep charging after the account is gone, so it is cancelled first (#209); if Paddle
    // cannot be reached the account is kept (and stays signed in) and the person can try again
    const subs = await accounts(env).paddleSubs(session(request));
    for (const sub of subs || []) {
      if (!(await cancelPaddleSub(env, sub))) return json({ ok: false, error: 'paddle' }, 502);
    }
    const codes = await accounts(env).accountGroups?.(session(request));
    const appleTokens = await accounts(env).appleTokens?.(session(request)) || [];
    const strava = await accounts(env).stravaKeys?.(session(request));
    const ok = await accounts(env).deleteAccount(session(request));
    if (ok && strava?.refresh) ctx?.waitUntil?.(stravaRevoke(env, strava.refresh));
    // Apple asks apps to end their Sign in with Apple link when an account is deleted (#625); a failure never blocks it
    if (ok && appleTokens.length) ctx?.waitUntil?.(Promise.all(appleTokens.map((t) => appleRevoke(env, t.refresh, t.client))));
    if (ok && codes?.length) {
      const res = await Promise.allSettled(codes.map((code) => env.GROUPS.get(env.GROUPS.idFromName(code)).endFamily()));
      const failed = codes.filter((_, i) => res[i].status === 'rejected');
      if (failed.length) {
        console.error('account delete endFamily failed', failed);
        await accounts(env).queueFamilyEnd?.(failed).catch(() => {});
      }
    }
    const headers = { 'content-type': 'application/json', 'cache-control': 'no-store' };
    if (ok) headers['set-cookie'] = sessionCookie('', 0);
    return new Response(JSON.stringify({ ok }), { status: ok ? 200 : 401, headers });
  }
  // the parent's consent for a child under 13 (#534, worker/family.js)
  if (path === '/api/family/consent' && method === 'POST') {
    const b = await readJson(request, 500);
    const r = await accounts(env).familyConsent(session(request), b?.v, url.origin);
    return json(r, r.ok ? 200 : r.error === 'signed_out' ? 401 : 409);
  }
  if (path === '/api/family/withdraw' && method === 'GET') {
    const t = url.searchParams.get('t') || '';
    const ok = await accounts(env).familyLinkValid(t);
    return smallPage(withdrawBody(ok ? 'ask' : 'gone', ok ? t : ''), ok ? 200 : 410);
  }
  if (path === '/api/family/withdraw' && method === 'POST') {
    // from the app (signed in, JSON) or from the email's page (a form with the link's token)
    let link = '';
    if (!/json/.test(request.headers.get('content-type') || '')) {
      try { link = String((await request.formData()).get('t') || ''); } catch { /* not a form */ }
    }
    const codes = await accounts(env).familyWithdraw(link ? { link } : { session: session(request) });
    if (codes?.length) {
      const res = await Promise.allSettled(codes.map((code) => env.GROUPS.get(env.GROUPS.idFromName(code)).endFamily()));
      const failed = codes.filter((_, i) => res[i].status === 'rejected');
      if (failed.length) {
        console.error('family withdraw endFamily failed', failed);
        await accounts(env).queueFamilyEnd?.(failed).catch(() => {});
      }
    }
    if (link) return smallPage(withdrawBody(codes ? 'done' : 'gone'), codes ? 200 : 410);
    return json({ ok: !!codes }, codes ? 200 : 404);
  }
  if (path === '/api/settings' && method === 'GET') {
    // the settings that follow the account (#488): never cached, and only for the signed-in account
    const r = await accounts(env).getSettings(session(request));
    return r ? json(r) : json({ error: 'signed_out' }, 401);
  }
  if (path === '/api/settings' && method === 'POST') {
    const b = await readJson(request, 3000);
    const r = await accounts(env).putSettings(session(request), b);
    return r ? json(r, r.error ? 400 : 200) : json({ error: 'signed_out' }, 401);
  }
  if (path === '/api/powder' && method === 'POST') {
    // powder alerts (#1020): this browser's or app's notification address, the mountains and the amount; replaces what was kept
    if (!anyPush(env)) return json({ error: 'not_set_up' }, 503);
    const follow = cleanFollow(await readJson(request, 6000));
    if (follow && !pushReady(env)[follow.kind]) return json({ error: 'not_set_up' }, 503);
    const places = follow ? await Promise.all(follow.ids.map((id) => resortPlace(env, id))) : [];
    if (!follow || places.some((p) => !p) || (follow.kind === 'web' && !(await usableKey(follow.sub)))) return json({ error: 'invalid' }, 400);
    if (follow.words) follow.words.names = Object.fromEntries(places.map((p, i) => [p.id, follow.words.names[follow.ids[i]]]));
    const r = await accounts(env).powderSet(session(request), { ...follow, ids: [...new Set(places.map((p) => p.id))], cms: Object.fromEntries(follow.ids.flatMap((id, i) => (id in follow.cms ? [[places[i].id, follow.cms[id]]] : []))), zones: Object.fromEntries(places.map((p) => [p.id, p.place.tz])) }, paywallOn(env));
    return r ? json(r, r.error === 'too_many' ? 429 : r.error ? 402 : 200) : json({ error: 'signed_out' }, 401);
  }
  if (path === '/api/powder/off' && method === 'POST') {
    await accounts(env).powderOff(session(request));
    return json({ ok: true });
  }
  if (path === '/api/consent' && method === 'POST') {
    const b = await readJson(request, 500);
    const ok = await accounts(env).recordConsent(session(request), b?.v);
    return json({ ok }, ok ? 200 : 401);
  }
  if (path === '/api/trial' && method === 'POST') {
    // IP_SALT also keys the one-way code a deleted account's free day leaves behind (#599)
    if (!env.IP_SALT) warnOnce('ip-salt', 'config failed', { reason: 'IP_SALT missing' });
    const r = await accounts(env).startTrial(session(request));
    return json(r, r.ok ? 200 : r.error === 'signed_out' ? 401 : 409);
  }
  if (path === '/api/crew' && method === 'POST') {
    const b = await readJson(request, 4000);
    const r = await accounts(env).setCrew(session(request), Array.isArray(b?.emails) ? b.emails.map(String) : [], b?.all === true);
    return json(r, r.ok ? 200 : 403);
  }
  if (path === '/api/pass/upgrade' && method === 'POST') {
    // Season to Crew on the website: Paddle switches the same subscription and charges only the difference for the
    // rest of the year; the change then arrives by the signed webhook like any other. Needs the PADDLE_API_KEY secret.
    const r = await accounts(env).seasonToUpgrade(session(request));
    if (r.error) return json(r, r.error === 'signed_out' ? 401 : 409);
    const crewPrice = salePrices(env).crew;
    if (!env.PADDLE_API_KEY || !crewPrice) return json({ error: 'not_open' }, 503);
    const res = await paddleApi(env, `/subscriptions/${encodeURIComponent(r.sub)}`, 'PATCH',
      { items: [{ price_id: crewPrice, quantity: 1 }], proration_billing_mode: 'prorated_immediately', on_payment_failure: 'prevent_change' });
    if (!res?.ok) return json({ error: 'paddle', status: res?.status || 0 }, 502);
    return json({ ok: true });
  }
  if (path === '/api/paddle/webhook' && method === 'POST') {
    // only Paddle's published addresses may deliver; the list comes from Paddle (worker/paddleips.js)
    const refuse = (reason, error, status, detail, opts) => { reportError(env, ctx, 'paddle', reason, detail, opts); return json({ error }, status); };
    const ips = await paddleIps(env.PADDLE_ENV === 'production');
    if (!ips) return refuse('address list unavailable', 'Address list unavailable', 503, null, { force: false }); // Paddle retries later
    if (!ipAllowed(request.headers.get('cf-connecting-ip'), ips)) return refuse('address not allowed', 'Forbidden', 403, null, { key: 'paddle:refused-ip', force: false });
    const raw = await request.text();
    if (!(await verifyPaddle(request.headers.get('paddle-signature'), raw, env.PADDLE_WEBHOOK_SECRET))) return refuse('bad signature', 'Bad signature', 401, null, { force: false });
    let ev;
    try { ev = JSON.parse(raw); } catch { return refuse('unreadable body', 'Bad body', 400); }
    const eventId = ev.event_id || ev.notification_id;
    const unknown = unknownPrices(ev, priceMap(env));
    if (unknown) return refuse('unknown price', 'Unknown price', 500, { event: ev.event_type, prices: unknown });
    if (/^adjustment\./.test(ev.event_type || '')) await accounts(env).applyRefund(eventId, refundFromEvent(ev));
    else await accounts(env).applyPurchase(eventId, purchaseFromEvent(ev, priceMap(env)));
    return json({ ok: true });
  }
  if (path === '/api/apple/transaction' && method === 'POST') {
    // the iPhone app sends each purchase it makes or restores: Apple's signed transaction, checked here
    const b = await readJson(request, 20000);
    const tx = await verifyAppleJws(b?.jws);
    const rec = tx && appleRecord(tx, null, { allowSandbox: env.APPLE_ALLOW_SANDBOX === 'on' });
    if (!rec) return json({ error: 'not_apple' }, 400);
    const r = await accounts(env).appleFromApp(session(request), `apple-tx:${tx.transactionId}${tx.revocationDate ? ':r' : ''}`, tx.appAccountToken || null, rec);
    return json(r, r.ok ? 200 : r.error === 'signed_out' ? 401 : 409);
  }
  if (path === '/api/apple/notifications' && method === 'POST') {
    // App Store Server Notifications v2: renewals, upgrades, cancellations ending, refunds. Signed by Apple.
    const n = await readNotification(await readJson(request, 100000), { allowSandbox: env.APPLE_ALLOW_SANDBOX === 'on' });
    if (!n) return json({ error: 'Bad signature' }, 401);
    await accounts(env).appleFromApple(n.id, n.token, n.record);
    return json({ ok: true });
  }
  if (path === '/api/google/purchase' && method === 'POST') {
    // the Android app sends each purchase it makes or restores: {plan, token}. Google is asked what the token is
    // worth (worker/google.js); only its answer counts.
    const b = await readJson(request, 4000);
    const found = await lookUp(env, String(b?.plan || ''), b?.token);
    if (found.error) return json({ error: found.error }, found.error === 'not_google' ? 400 : 503);
    const r = await accounts(env).googleFromApp(session(request), googleEventId(found.record), found.record);
    // delivered: tell Google, or it refunds the purchase after three days
    if (r.ok) {
      const settled = found.record.done || found.record.revoked;
      const job = (settled ? Promise.resolve(true) : confirmPlay(env, ctx, found.record, b.token))
        .then((ok) => (ok ? accounts(env).googleConfirmed(b.token)
          : accounts(env).googleUnconfirmed(b.token, found.record.plan, found.record.starts + CONFIRM_WINDOW_MS)));
      if (ctx?.waitUntil) ctx.waitUntil(job); else await job;
    }
    return json(r, r.ok ? 200 : r.error === 'signed_out' ? 401 : 409);
  }
  if (path === '/api/contrib' && method === 'POST') {
    const s = cleanSummary(await readJson(request));
    if (s.error) return json({ error: s.error }, 400);
    // only mountains in the app: made-up ids would each get a store of their own
    if (!isKnownResort(s.resort)) return json({ error: 'unknown mountain' }, 400);
    s.cells = cellsInside(s.cells, EXTENTS.get(s.resort));
    const out = await resortLog(env, s.resort).addDay(s, await ipKey(request, env));
    // the daily email also covers mountains with new map-help days (on-map share, places people leave the map)
    if (out.ok && !out.duplicate) ctx.waitUntil(resortLog(env, DIGEST_INDEX).digestNote(s.resort, Date.now()).catch(() => {}));
    return json(out);
  }
  const heat = path.match(/^\/api\/heat\/([a-z0-9-]{2,40})$/);
  if (heat && method === 'GET') {
    if (!isKnownResort(heat[1])) return json({ error: 'unknown mountain' }, 404);
    // shared through Cloudflare's cache for a few minutes: reading the counts loads the mountain's whole store (#224)
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const key = new Request(`${url.origin}${path}`);
    const hit = cache && await cache.match(key).catch(() => null);
    if (hit) return hit;
    const res = new Response(JSON.stringify(await resortLog(env, heat[1]).heat()), {
      headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${HEAT_CACHE_S}` },
    });
    if (cache) ctx.waitUntil(cache.put(key, res.clone()).catch(() => {}));
    return res;
  }
  if (path === '/api/waits/now' && method === 'POST') {
    const w = cleanLive(await readJson(request, 2000));
    if (w.error) return json({ error: w.error }, 400);
    if (!isKnownResort(w.resort)) return json({ error: 'unknown mountain' }, 400);
    return json(await resortLog(env, w.resort).addLive(w.row, await ipKey(request, env)));
  }
  const waits = path.match(/^\/api\/waits\/([a-z0-9-]{2,40})$/);
  if (waits && method === 'GET') {
    if (!isKnownResort(waits[1])) return json({ error: 'unknown mountain' }, 404);
    return json(await resortLog(env, waits[1]).liftWaits());
  }
  if (path === '/api/reports' && method === 'POST') {
    const r = cleanReport(await readJson(request, 4000));
    if (r.error) return json({ error: r.error }, 400);
    if (!isKnownResort(r.report.resort)) return json({ error: 'unknown mountain' }, 400);
    // the install id is stored only as a hash made with the mountain's id, so one phone cannot be followed across mountains
    if (r.report.dev) r.report.dev = (await sha256(`${r.report.resort}:${r.report.dev}`)).slice(0, 16);
    const out = await resortLog(env, r.report.resort).addReport(r.report, await ipKey(request, env));
    if (out.ok) ctx.waitUntil(resortLog(env, DIGEST_INDEX).digestNote(r.report.resort, r.report.at).catch(() => {}));
    return json(out, out.ok ? 200 : 429);
  }
  const reps = path.match(/^\/api\/reports\/([a-z0-9-]{2,40})$/);
  if (reps && method === 'GET') {
    if (!isKnownResort(reps[1])) return json({ error: 'unknown mountain' }, 404);
    return json(await resortLog(env, reps[1]).reports());
  }
  const probs = path.match(/^\/api\/reports\/([a-z0-9-]{2,40})\/problems$/);
  if (probs && method === 'GET') {
    if (!isKnownResort(probs[1])) return json({ error: 'unknown mountain' }, 404);
    return json(await resortLog(env, probs[1]).problems(probs[1]));
  }
  return null;
}

/** Once a day: ask Google again about every Play subscription near its end, so renewals, cancellations and refunds
 *  reach the account (worker/google.js explains why Google's push messages are not used). Returns how many were asked. */
export async function refreshGoogle(env, now = Date.now(), fetcher = fetch) {
  if (!env.GOOGLE_PLAY_KEY) return 0;
  const due = await accounts(env).googleDue(now);
  for (const d of due.slice(0, 200)) {
    const found = await lookUp(env, d.plan, d.token, fetcher);
    if (found.record) await accounts(env).googleFromCheck(googleEventId(found.record), found.record);
  }
  return due.length;
}

async function confirmPlay(env, ctx, record, token, fetcher = fetch) {
  const ok = await confirmGoogle(env, record, token, fetcher).catch((e) => e?.message || 'unreachable');
  if (ok === true) return true;
  reportError(env, ctx, 'google', 'confirmation refused', { plan: record.plan, why: ok });
  return false;
}

export async function retryGoogleConfirm(env, ctx, now = Date.now(), fetcher = fetch) {
  if (!env.GOOGLE_PLAY_KEY) return 0;
  const { due, expired } = await accounts(env).googleConfirmDue(now);
  if (expired) reportError(env, ctx, 'google', 'confirmation window passed', { purchases: expired });
  let done = 0;
  for (const d of due) {
    const found = await lookUp(env, d.plan, d.token, fetcher);
    if (found.error === 'google' || found.error === 'not_configured') { reportError(env, ctx, 'google', 'look-up failed', { why: found.error }); continue; }
    if (found.record && !found.record.done && !found.record.revoked && !(await confirmPlay(env, ctx, found.record, d.token, fetcher))) continue;
    await accounts(env).googleConfirmed(d.token);
    done++;
  }
  return done;
}

/** The scheduled job (cron in wrangler.assets.jsonc): one step of reading MeteoSwiss ensemble files (worker/meteoswiss.js). */
export async function runEnsemble(env, now = Date.now()) {
  try {
    const out = await env.FORECASTHIST.get(env.FORECASTHIST.idFromName(ENSEMBLE_STORE)).ensembleStep(now);
    if (out.action !== 'none') console.log('meteoswiss', out);
    return out;
  } catch (e) {
    console.error('meteoswiss step failed', { message: e.message });
    return { action: 'error', message: e.message };
  }
}

export default {
  // Cron Triggers (wrangler configs "triggers"): every 5 minutes a MeteoSwiss ensemble step (worker/meteoswiss.js)
  // and a step of the snow-history keeper (worker/capture.js);
  // once a day (DIGEST_CRON) the email of new map-mistake reports (worker/digest.js).
  async scheduled(controller, env, ctx) {
    const now = controller.scheduledTime || Date.now();
    if (controller.cron === DIGEST_CRON) {
      ctx.waitUntil(Promise.allSettled([
        runDigest(env, resortLog, now)
          .then((r) => { console.log('report digest', JSON.stringify(r)); count('ok:digest'); })
          .catch((e) => reportError(env, ctx, 'digest', 'job failed', { message: e?.message || String(e) })),
        refreshGoogle(env, now).then((n) => n && console.log('play subscriptions checked', n))
          .catch((e) => console.error('play subscription check failed', e?.message || e)),
        retryGoogleConfirm(env, ctx, now).then((n) => n && console.log('play purchases confirmed on retry', n))
          .catch((e) => reportError(env, ctx, 'google', 'retry job failed', { message: e?.message || String(e) })),
        sendRenewalReminders(accounts(env), env, (to, mail) => sendMail(env, to, mail, ctx, true), SITE, now)
          .then((n) => n && console.log('renewal reminders sent', n))
          .catch((e) => console.error('renewal reminders failed', e?.message || e)),
        // powder alerts (#1020): the records of accounts whose pass ended
        anyPush(env) && accounts(env).powderDaily(now).then((n) => n && console.log('powder alerts ended', n))
          .catch((e) => console.error('powder alerts: the daily clean-up failed', e?.message || e)),
        // Strava keys nobody used for weeks (#1056)
        accounts(env).stravaTidy(now).catch((e) => console.error('strava clean-up failed', e?.message || e)),
        accounts(env).limitsTidy(now).catch((e) => console.error('limits clean-up failed', e?.message || e)),
      ]).then(() => flush(env, ctx, { force: true })));
      return;
    }
    ctx.waitUntil(runEnsemble(env, now));
    // the history keeper: the next few mapped mountains' forecasts go into their snow history (docs/FORECAST_HISTORY.md)
    ctx.waitUntil(keepHistory(env, MAPPED_IDS, now).catch((e) => console.error('history keeper failed', e?.message || e)));
    // powder alerts (#1020): the followed mountains where it is evening now
    ctx.waitUntil(powderRun(env, now, { accounts: accounts(env), store: (id) => env.FORECASTHIST.get(env.FORECASTHIST.idFromName(id)) })
      .catch((e) => console.error('powder alerts failed', e?.message || e)));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // marketing source links (docs/MARKETING_LINKS.md): a tap counted per source and day, then on to the right store
    if (url.pathname.startsWith('/get/')) {
      const res = linkResponse(request, url, env);
      flush(env, ctx);
      return res;
    }
    // a rough count for the usage alerts (docs/USAGE_ALERTS.md); written out at most once a minute
    count(routeKey(url.pathname, request.method));
    flush(env, ctx);
    // every map file is free, the directions data (graph.json) too (owner, 2026-12-31)
    const map = await fromR2(request, env, url);
    if (map) return map;
    // a public page for every mountain, and the sitemap that lists them (worker/mountainpage.js)
    const page = await mountainResponse(request, url, async (path) => {
      const r = new Request(url.origin + path), u = new URL(r.url);
      return (await fromR2(r, env, u)) || (env.ASSETS ? env.ASSETS.fetch(r) : serveStatic(r, u));
    }, ctx);
    if (page) return page;
    if (url.pathname.startsWith('/api/') && !url.pathname.startsWith('/api/groups')) {
      const res = await api(request, env, url, ctx);
      if (res) return res;
    }
    if (url.pathname === '/api/groups' && request.method === 'POST') return createGroup(request, env);
    const voice = request.method === 'GET' && url.pathname.match(/^\/api\/groups\/voice\/([a-z0-9-]{2,40})$/);
    if (voice) return json({ voice: await groupOk(request, env, voice[1]) });
    // Looking up a code and connecting to it are limited per network: only tries that find no group count, so a
    // group's own members reconnecting are never slowed, while guessing codes is (#223).
    const info = url.pathname.match(/^\/api\/groups\/([A-Za-z0-9]{6})$/);
    if (info && request.method === 'GET') {
      const code = info[1].toUpperCase();
      if (!CODE_RE.test(code)) return json({ error: 'No group with that code' }, 404);
      const gate = resortLog(env, GROUP_GATE), key = await ipKey(request, env);
      if (!(await gate.groupTry(key, GROUP_MISSES_PER_HOUR))) return tooManyGuesses();
      const out = await env.GROUPS.get(env.GROUPS.idFromName(code)).info();
      if (!out) await gate.groupMiss(key);
      return out ? json(out) : json({ error: 'No group with that code' }, 404);
    }
    const m = url.pathname.match(/^\/api\/groups\/([A-Za-z0-9]{6})\/ws$/);
    if (m) {
      const code = m[1].toUpperCase();
      if (!CODE_RE.test(code)) return json({ error: 'Invalid code' }, 400);
      if (request.headers.get('Upgrade') !== 'websocket') return json({ error: 'Expected WebSocket' }, 426);
      const gate = resortLog(env, GROUP_GATE), key = await ipKey(request, env);
      if (!(await gate.groupTry(key, GROUP_MISSES_PER_HOUR))) return tooManyGuesses();
      const room = env.GROUPS.get(env.GROUPS.idFromName(code));
      if (!(await room.info())) await gate.groupMiss(key);   // the room still answers "not_found" on the socket
      return room.fetch(request);
    }
    if (url.pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
    if (env.ASSETS) return env.ASSETS.fetch(request); // GitHub deploy: static assets
    return serveStatic(request, url);
  },
};

/** Serve the built app, embedded in this Worker by tools/embed.mjs. */
function serveStatic(request, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
  let path = url.pathname === '/' ? '/index.html' : url.pathname;
  let file = FILES[path];
  if (!file) {
    // unknown path: the app shell for page navigations, 404 for everything else
    if (path.includes('.')) return new Response('Not found', { status: 404 });
    path = '/index.html';
    file = FILES[path];
  }
  const headers = {
    ...SECURITY_HEADERS,
    'content-type': file.type,
    etag: file.etag,
    'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  };
  if (request.headers.get('if-none-match') === file.etag) return new Response(null, { status: 304, headers });
  return new Response(request.method === 'HEAD' ? null : file.body, { headers });
}

const RETRY_MS = 60 * 60 * 1000;

export class GroupRoom extends DurableObject {
  async load() {
    if (this.room === undefined) {
      this.room = (await this.ctx.storage.get('room')) || null;
      this.savedHeard = heard(this.room);
      for (const ws of this.ctx.getWebSockets()) this.takeBack(ws);
    }
    return this.room;
  }

  /** The newest position this connection holds goes back into the room (after sleep the room is read from storage). */
  takeBack(ws) {
    const { id, pos } = ws.deserializeAttachment() || {};
    const m = pos && this.room && Object.hasOwn(this.room.members, id) ? this.room.members[id] : null;
    if (!m?.sharing || pos.at < m.joined || pos.at <= (m.pos?.at ?? 0)) return;   // before `joined`: an earlier stay
    m.pos = pos;
    m.seen = Math.max(m.seen ?? 0, pos.at);
    // a shared position is something the person did, as in keep() (worker/room.js): the 12 hours count from it
    for (const k of ['touched', 'active', 'heard']) this.room[k] = Math.max(this.room[k] ?? 0, pos.at);
  }

  async save() {
    // everything is in the room now; let go of first, so a location someone deletes here can never come back
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a?.pos) ws.serializeAttachment({ id: a.id });
    }
    this.room.savedAt = Date.now();
    await this.ctx.storage.put('room', this.room);
    this.savedHeard = heard(this.room);
    await this.ctx.storage.setAlarm(Math.min(this.room.touched + IDLE_MS, this.room.heldDue ?? Infinity));
  }

  /** A position arrived: stored now if nothing was stored in the last SAVE_MS, otherwise kept with the phone's own
   *  connection, which outlives the room's sleep, until the next save. Never a timer: while one is pending Cloudflare
   *  cannot let the room sleep, and bills every second of it ("What a group costs" in docs/USAGE_ALERTS.md). */
  saveSoon(ws, id) {
    if (this.saveDue()) return this.save();
    ws.serializeAttachment({ id, pos: this.room.members[id].pos });
  }

  saveDue() { return Date.now() - (this.room.savedAt ?? 0) >= SAVE_MS; }
  /** Are there positions that are not in storage yet? */
  unsaved() { return this.ctx.getWebSockets().some((s) => s.deserializeAttachment()?.pos); }

  /** The group is over (closed by its creator, idle for IDLE_MS, or empty): tell everyone, wipe all stored locations. */
  async wipe(reason) {
    const { code, created } = this.room;
    const sent = await this.flush(), extra = this.room?.heldExtra || 0;
    const bye = JSON.stringify({ t: 'closed' });
    for (const s of this.ctx.getWebSockets()) {
      try { s.send(bye); s.close(4001, reason); } catch { /* ignore */ }
    }
    clearTimeout(this.sendTimer);
    this.sendTimer = null;
    this.room = null;
    await (sent ? this.ctx.storage.deleteAll() : this.ctx.storage.delete('room'));
    if (extra) await this.ctx.storage.put('heldExtra', extra);
    if (!(await this.giveBack({ code, at: created })) || !sent) await this.ctx.storage.setAlarm(Date.now() + RETRY_MS);
  }

  /** Take an ended group off its creator's account. When that fails it is kept, and the alarm tries again. */
  async giveBack(ended) {
    if (!ended || !this.env?.ACCOUNTS) return true;
    try {
      await accounts(this.env).groupEnded(ended.code, ended.at);
      await this.ctx.storage.delete('ended');
      return true;
    } catch (e) {
      console.error('group place not given back', { message: e?.message });
      await this.ctx.storage.put('ended', ended);
      return false;
    }
  }

  async flush() {
    const held = await this.ctx.storage.list({ prefix: 'held:' });
    const extra = this.room ? this.room.heldExtra || 0 : (await this.ctx.storage.get('heldExtra')) || 0;
    if (!held.size && !extra) return true;
    const env = this.env, list = [...held.values()];
    if (env?.RESEND_API_KEY && env?.MAIL_FROM
      && !(await sendMail(env, REPORTS_TO, heldReportsEmail(this.room?.code || list[0]?.code, list, extra), this.ctx))) return false;
    await this.ctx.storage.delete([...held.keys(), 'heldExtra']);
    if (this.room) this.room.heldExtra = 0;
    return true;
  }

  mail(msg) {
    const env = this.env;
    if (!env?.RESEND_API_KEY || !env?.MAIL_FROM) return Promise.resolve(false);
    const sent = sendMail(env, REPORTS_TO, msg, this.ctx).catch(() => false);
    this.ctx.waitUntil(sent);
    return sent;
  }

  /** A member's report: kept first, emailed at once up to the daily number, and let go of when that email went out.
   *  false when it could be neither kept nor emailed. */
  async takeReport({ report, mail }) {
    if (!this.env?.RESEND_API_KEY || !this.env?.MAIL_FROM) return false;
    const room = this.room, key = `held:${report.at}:${report.by.id}:${report.target.id}`;
    const full = (await this.ctx.storage.list({ prefix: 'held:', limit: HELD_MAX })).size >= HELD_MAX;
    if (!full) await this.ctx.storage.put(key, report);
    if (mail === 'notice') this.mail(reportNoticeEmail(report.code));
    if (mail === 'each') {
      const sent = this.mail(reportEmail(report));
      if (!full) {
        this.ctx.waitUntil(sent.then((ok) => (ok ? this.ctx.storage.delete(key) : this.retryReports())));
        return true;
      }
      if (await sent) return true;
    }
    if (full) room.heldExtra = (room.heldExtra || 0) + 1;
    return !full;
  }

  /** An email about a report failed: the alarm sends what is kept within the hour. */
  async retryReports() {
    if (!this.room) return;   // the group ended: wipe() sent what was kept, or set the alarm for it
    this.room.heldDue = Math.min(this.room.heldDue ?? Infinity, Date.now() + RETRY_MS);
    await this.save();
  }

  /** Create the room; false if the code is already in use. passUntil: the end of its creator's pass. pk: a family
   *  group's parent key (#534), which the parent's phone must show to become the group's parent. */
  async create(code, at = Date.now(), passUntil = undefined, pk = null) {
    if (await this.load()) return false;
    this.room = newRoom(code, at);
    if (pk) this.room.family = { pk, invites: [] };
    if (passUntil !== undefined) this.room.passUntil = Math.min(passUntil, at + PASS_CHECK_MS);
    await this.save();
    return true;
  }

  /** May this member have directions spoken: in the group, on this mountain, and its creator has a pass? */
  async isMember(member, resort) {
    const room = await this.load(), now = Date.now();
    if (!room || room.resort !== resort || !Object.hasOwn(room.members, member) || room.members[member].wait) return false;
    if (room.passUntil > now) return true;
    const until = room.passUntil === undefined ? now + OLD_GROUP_PASS_MS
      : Math.min(await accounts(this.env).groupPass(room.code), now + PASS_CHECK_MS);
    if (until <= now || this.room !== room) return false;
    room.passUntil = until;
    await this.save();
    return true;
  }

  /** Is the group made at this time over? One that nobody is in any more ends here. */
  async over(at) {
    const room = await this.load();
    if (!room) return Date.now() - at >= OPENING_MS;
    if (room.created !== at) return true;
    if (present(room, Date.now()).length || Date.now() - room.touched < EMPTY_MS) return false;
    await this.wipe('empty');
    return true;
  }

  /** The parent withdrew their consent: a family group ends at once, with everything about the children. */
  async endFamily() {
    const room = await this.load();
    if (room?.family) await this.wipe('withdrawn');
    return !!room?.family;
  }

  /** The mountain this group is on (see roomInfo), or null when there is no such group. */
  async info() {
    const room = await this.load();
    return room ? roomInfo(room, Date.now()) : null;
  }

  async fetch(request) {
    const room = await this.load();
    const pair = new WebSocketPair();
    const [client, server] = [pair[0], pair[1]];
    this.ctx.acceptWebSocket(server);
    if (!room) {
      server.send(JSON.stringify({ t: 'error', code: 'not_found', message: 'No group with that code' }));
      server.close(4004, 'not_found');
    } else this.admit(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  admit(ws) {
    ws.serializeAttachment({ at: Date.now() });
    if (this.sweep() > MAX_SOCKETS) {
      const at = (s) => s.deserializeAttachment()?.at ?? 0;
      const quiet = this.ctx.getWebSockets().filter((s) => s !== ws && !s.deserializeAttachment()?.id).sort((a, b) => at(a) - at(b))[0];
      (quiet || ws).close(4009, 'busy');
    }
    setTimeout(() => this.sweep(), HELLO_MS);
  }

  sweep(now = Date.now()) {
    let open = 0;
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a?.id || now - (a?.at ?? 0) < HELLO_MS) open++;
      else try { ws.close(4008, 'no_hello'); } catch { /* closing */ }
    }
    return open;
  }

  /** Send everyone the group, at most once every SEND_MS: changes in between go out together when that time is up. */
  broadcast() {
    const wait = (this.sentAt ?? -SEND_MS) + SEND_MS - Date.now();
    if (wait <= 0) return this.sendState();
    this.sendTimer ||= setTimeout(() => { this.sendTimer = null; if (this.room) this.sendState(); }, wait);
  }

  sendState() {
    const now = (this.sentAt = Date.now());
    // someone who left gets no more group updates, also on another connection of theirs, until it says hello again
    const views = this.ctx.getWebSockets().map((ws) => [ws, ws.deserializeAttachment()?.id]).filter(([, id]) => id && Object.hasOwn(this.room.members, id));
    const online = new Set(views.map(([, id]) => id));
    // each member gets their own view: people they blocked, or who blocked them, are left out
    for (const [ws, viewer] of views) {
      try { ws.send(JSON.stringify({ t: 'state', ...publicState(this.room, online, now, viewer) })); } catch { /* socket closing */ }
    }
  }

  async webSocketMessage(ws, raw) {
    // a per-socket message budget (kept in memory: it starts again if the object sleeps, which is fine for a cap)
    this.budget ||= new WeakMap();
    const [ok, next] = spend(this.budget.get(ws), Date.now());
    this.budget.set(ws, next);
    if (!ok) return;                                  // over the budget: dropped, nothing stored or broadcast
    const room = await this.load();
    if (!room || typeof raw !== 'string' || raw.length > 4096) return;
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    const att = ws.deserializeAttachment() || {};
    const res = applyMessage(room, att.id || null, msg, Date.now());
    if (res.error) {
      if (res.save) await this.save();
      ws.send(JSON.stringify({ t: 'error', code: res.error, message: res.message }));
      if (res.close) ws.close(4000 + (res.closeCode || 0), res.error);
      return;
    }
    if (res.join) ws.serializeAttachment({ id: res.join });
    if (res.key) ws.send(JSON.stringify({ t: 'joined', id: res.join, key: res.key }));
    // a child code goes to the parent's phone alone (shown there as a QR code), never to the group
    if (res.invite) ws.send(JSON.stringify({ t: 'invite', ...res.invite }));
    if (res.closed) {
      await this.wipe('closed');
      return;
    }
    if (res.report) {
      // "Thank you" only when the report was emailed or is kept to be emailed (terms section 8)
      const taken = await this.takeReport(res);
      ws.send(JSON.stringify(taken ? { t: 'reported', id: res.report.target.id }
        : { t: 'error', code: 'report_limit', message: 'You cannot send more reports in this group. Write to hello@builtbyroger.app instead.' }));
      if (!this.room) return;   // the group ended while the email was being sent
    }
    if (res.left) { ws.serializeAttachment({ id: att.id }); ws.close(1000, 'left'); }
    if (res.kick) {
      // the removed member's phone is told and disconnected
      const out = JSON.stringify(res.refused ? { t: 'error', code: 'removed', message: 'The group creator did not let you in.' }
        : { t: 'error', code: 'removed', message: 'The group creator removed you from this group.' });
      for (const s of this.ctx.getWebSockets()) {
        if (s.deserializeAttachment()?.id !== res.kick) continue;
        try { s.send(out); s.close(4005, 'removed'); } catch { /* closing */ }
      }
    }
    if (res.changed) {
      await (res.pos ? this.saveSoon(ws, att.id) : this.save());
      this.broadcast();
    } else if (touchDue(room, this.savedHeard) || (this.saveDue() && this.unsaved())) await this.save();   // keep the activity times, and positions nothing has stored since
    if (res.gone) { ws.send(JSON.stringify({ t: 'gone' })); ws.close(1000, 'left'); }
  }

  async webSocketClose(ws) {
    await this.hungUp(ws);
    try { ws.close(); } catch { /* already closed */ }
    if (this.room) this.broadcast();
  }

  async webSocketError(ws) {
    await this.hungUp(ws);
    if (this.room) this.broadcast();
  }

  /** The connection goes, and the position kept with it: that one is stored first. */
  async hungUp(ws) {
    if (!(await this.load()) || !ws.deserializeAttachment()?.pos) return;
    this.takeBack(ws);
    ws.serializeAttachment({ id: ws.deserializeAttachment().id });
    await this.save();
  }

  /** Rooms with no activity for IDLE_MS are deleted along with every stored location. The alarm is set from the
   *  activity time as last stored, which can be older than the real one (positions up to SAVE_MS, pings up to
   *  TOUCH_SAVE_MS), so a room still in memory is checked against its real activity time and waits out the rest. */
  async alarm() {
    const room = await this.load();
    if (!room) {
      const told = await this.giveBack(await this.ctx.storage.get('ended'));
      if (!(await this.flush()) || !told) await this.ctx.storage.setAlarm(Date.now() + RETRY_MS);
      return;
    }
    const now = Date.now(), due = room.touched + IDLE_MS;
    if (now >= due) return this.wipe('expired');
    if (room.heldDue && now >= room.heldDue) {
      room.heldDue = (await this.flush()) ? null : now + RETRY_MS;
      return this.save();
    }
    await this.ctx.storage.setAlarm(Math.min(due, room.heldDue ?? Infinity));
  }
}
