// Smoke test with the real server (#327): starts the Worker on this computer (`wrangler dev`, no Cloudflare account, a
// fresh empty store) with the pass needed, and checks in a browser what the other smoke tests cannot, as they have no
// server: the "pass needed" answers, signing in with a code, directions and a group with a pass, two people in one group
// seeing each other, and the weather figures. Needs `npm run build:assets` first, like the others.
// Every page here is served with the live site's security headers (public/_headers, worker/headers.js), so the full
// Content-Security-Policy is enforced: anything it blocks fails the run (#323), on the 3D map, the weather sheet and its
// radar, the group connection and the pass screen loading Paddle's checkout script. Outside servers cannot be reached
// here, but the policy is checked before a request goes out, so a host missing from it is still caught.
// The Worker and the browser never reach outside addresses: tests/smoke/server-worker.js answers for them, and the browser
// cannot look them up. (Wrangler itself may ask npm for its newest version; the test does not need the answer.)
// Writes a screenshot of each person's screen to smoke-output/server/ if it fails.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { closeSync, mkdirSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join as file, resolve } from 'node:path';
import { landed, settled, until } from './wait.mjs';
import { CSP } from '../../worker/headers.js';

const freePort = () => new Promise((res) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
const PORT = await freePort(), INSPECTOR = await freePort();
const ORIGIN = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = 'smoke-output/server';
const EMAIL = 'reviewer@example.com', CODE = '246810'; // made up: the store reviewers' account (worker/stores.js) of this run only
// at the bottom of the Flyer chair, and on the snow above it
const ANNA = { latitude: 44.93885, longitude: -72.50741 }, BEN = { latitude: 44.93848, longitude: -72.50772 }, BEN_LATER = { latitude: 44.93795, longitude: -72.50825 };
const problems = [];
mkdirSync(SHOT_DIR, { recursive: true });

// the live Worker's own settings (which addresses the Worker answers, its stores), without its web address, map bucket
// and payment account
const dir = mkdtempSync(file(tmpdir(), 'skiwithme-server-'));
const live = JSON.parse(readFileSync('wrangler.assets.jsonc', 'utf8').replace(/(^|\s)\/\/.*$/gm, '').replace(/,(\s*[}\]])/g, '$1'));
const { compatibility_date, durable_objects, migrations, assets } = live;
writeFileSync(file(dir, 'wrangler.json'), JSON.stringify({
  name: 'skiwithme-smoke', main: resolve('tests/smoke/server-worker.js'), compatibility_date, durable_objects, migrations,
  assets: { ...assets, directory: resolve('dist') },
  vars: { PAYWALL: 'on', PADDLE_ENV: 'sandbox', PADDLE_CLIENT_TOKEN: 'test_smoke', PADDLE_PRICES: JSON.stringify(Object.fromEntries(['day', 'week', 'season', 'crew'].map((k) => [`pri_smoke_${k}`, k]))), MAIL_FROM: 'Test <test@example.com>', RESEND_API_KEY: 'made-up', REVIEW_EMAIL: EMAIL, REVIEW_CODE: CODE },
}));
const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_CF_FETCH_ENABLED: 'false', WRANGLER_LOG_PATH: file(dir, 'logs'), CI: 'true' };
for (const k of Object.keys(env)) if (/^(CLOUDFLARE_(API|ACCOUNT|EMAIL)|CF_)/.test(k)) delete env[k];
const LOG = file(dir, 'server.log'), log = openSync(LOG, 'w');
// its own process group, so stopping it also stops the processes wrangler starts
const server = spawn('npx', ['wrangler', 'dev', '--config', file(dir, 'wrangler.json'), '--local', '--ip', '127.0.0.1', '--port', String(PORT), '--inspector-port', String(INSPECTOR), '--persist-to', file(dir, 'state')], { stdio: ['ignore', log, log], detached: true, env });
closeSync(log);
const serverLog = () => readFileSync(LOG, 'utf8');
const stop = () => { try { process.kill(-server.pid); } catch { server.kill(); } };
process.on('exit', () => { stop(); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); });
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));

async function waitForServer() {
  for (let i = 0; i < 120; i++) {
    if (server.exitCode != null || server.signalCode) break;
    try { if ((await fetch(`${ORIGIN}/api/config`)).ok) return; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('the server did not start');
}

let browser, step = 'starting the server';
const people = {}, places = {}, requested = [];

/** Someone with a phone of their own, standing at `at` in Jay Peak's map. */
async function person(name, at) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'en-US', geolocation: { ...at, accuracy: 5 }, permissions: ['geolocation'] });
  await context.addInitScript(() => {
    const set = (k, v) => localStorage.setItem(`weski:${k}`, JSON.stringify(v));
    set('installSeen', true); set('ageGate', 'ok'); set('contribAsked', true); set('trackNoteOff', true);
  });
  await context.exposeBinding('cspViolation', (src, v) => problems.push(`${name}: the security policy blocked ${v.directive}: ${v.blocked} (on ${v.page})`));
  await context.addInitScript(() => {
    globalThis.document.addEventListener('securitypolicyviolation', (e) => globalThis.cspViolation({ directive: e.effectiveDirective, blocked: e.blockedURI || e.sample, page: globalThis.location.pathname }));
  });
  const page = people[name] = await context.newPage();
  // inside a worker the page is not told: the worker reports it in the console
  page.on('worker', (w) => w.evaluate(() => {
    globalThis.addEventListener('securitypolicyviolation', (e) => console.error(`Content Security Policy blocked ${e.effectiveDirective} in a worker: ${e.blockedURI}`));
  }).catch(() => { /* the ground worker is done and closed within moments */ }));
  page.on('request', (r) => requested.push(r.url()));
  places[name] = at;
  // a phone reports its place every second; the app takes one that stops for a lost signal
  const gps = setInterval(() => context.setGeolocation({ ...places[name], accuracy: 5 }).catch(() => {}), 1000);
  context.on('close', () => clearInterval(gps));
  page.on('pageerror', (e) => problems.push(`${name}: page error: ${e.message}`));
  // an answer of 402 and an outside address that cannot be reached are expected here
  page.on('console', (m) => {
    if (/content security policy/i.test(m.text())) problems.push(`${name}: ${m.text()}`);
    else if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) problems.push(`${name}: console.error: ${m.text()}`);
  });
  page.on('dialog', (d) => d.accept());
  const first = await page.goto(`${ORIGIN}/?skip=jay-peak`);
  // the run means something only if the page really has the policy
  if (first.headers()['content-security-policy'] !== CSP) problems.push(`${name}: the app was served without the full security policy enforced`); // straight into the mountain: the start screen has its own test (start.mjs)
  await page.locator('#f-consent').check({ timeout: 30000 });
  await page.locator('#consent-ok').click();
  await page.locator('#map canvas').first().waitFor({ state: 'visible', timeout: 60000 });
  await landed(page);
  return page;
}
const tab = (page, name) => page.locator(`[data-act="tab"][data-tab="${name}"]:not(.pill)`).click();
/** The Group panel open, whether or not it already was (tapping its tab again closes it). */
const groupOpen = async (page) => { if (!(await page.locator('#sheet:not(.hidden) #f-family, #sheet:not(.hidden) [data-act="leave-group"], #sheet:not(.hidden) #f-code').count())) await tab(page, 'group'); };
const inSheet = (page, text) => until(page, `the panel to show "${text}"`, (text) => globalThis.document.querySelector('#sheet:not(.hidden)')?.innerText.includes(text), text);
const closeSheet = (page) => page.locator('#sheet [data-act="close-sheet"]').click();
async function expectUpsell(page, title) {
  const shown = (title) => !!globalThis.document.querySelector('#modal:not(.hidden) .modal-box.upsell')?.textContent.includes(title);
  await until(page, `the pass pop-up "${title}"`, shown, title);
  await page.locator('#modal [data-act="modal-cancel"]').first().click();
  await page.locator('#modal').waitFor({ state: 'hidden', timeout: 5000 });
}
/** Ask for directions to the top of the tram through the search, as a skier would. */
async function askDirections(page) {
  await page.locator('#searchbtn').click();
  await page.locator('#f-search').fill('Aerial Tram (top)');
  await page.locator('#sheet [data-act="search-go"]', { hasText: 'Aerial Tram (top)' }).first().click();
  await page.locator('#sheet [data-act="nav-poi"]').click({ timeout: 15000 });
}
/** The server's answer to a request the page itself makes, with the page's sign-in. */
const ask = (page, path, method = 'GET') => page.evaluate(async ([p, m]) => {
  const r = await fetch(p, { method: m });
  return { status: r.status, text: (await r.text()).slice(0, 80) };
}, [path, method]);
async function expectStatus(page, what, status, path, method) {
  const got = await ask(page, path, method);
  if (got.status !== status) throw new Error(`${what}: the server answered ${got.status} (${got.text}), expected ${status}`);
}
/** `page` shows `other` in its group as live, at the place their phone reports. */
async function sees(page, me, other, at) {
  await until(page, `${me} to see ${other} live at ${other}'s place`, ({ other, at }) => {
    const row = [...globalThis.document.querySelectorAll('#sheet .member')].find((e) => e.textContent.includes(other));
    const pos = globalThis.window.skiwithme.group?.state?.members.find((m) => m.name === other)?.pos;
    return !!row?.querySelector('[data-st]')?.textContent.startsWith('Live') && !!pos && Math.abs(pos.lat - at.latitude) < 1e-4 && Math.abs(pos.lon - at.longitude) < 1e-4;
  }, { other, at });
}
async function join(page, code) {
  await page.locator('#f-code').fill(code);
  await page.locator('#sheet [data-act="join-group"]').click();
}

try {
  await waitForServer();
  step = 'opening Jay Peak';
  browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--no-proxy-server'] });
  const anna = await person('Anna', ANNA);

  step = 'without a pass';
  await askDirections(anna);
  await expectUpsell(anna, 'Directions anywhere on the mountain');
  await expectStatus(anna, 'directions data without a pass', 402, '/data/jay-peak/graph.json');
  await tab(anna, 'group');
  await anna.locator('#f-name').fill('Anna');
  await anna.locator('#sheet [data-act="create-group"]').click();
  // free, but from an account (#1012): the pass screen opens at its sign-in
  await inSheet(anna, 'Creating a group is free, but it needs an account.');
  await expectStatus(anna, 'creating a group signed out', 401, '/api/groups', 'POST');

  step = 'the weather sheet';
  // what server-worker.js answers (-10 C at 1000 m, 10 m/s of wind, 1 cm of snow an hour), in the units on screen
  await closeSheet(anna);
  await anna.locator('#infobar').click();
  await until(anna, 'the weather sheet to show the weather', () => globalThis.document.querySelector('#sheet:not(.hidden) [data-act="wx-site"]'));
  for (const [site, figures] of [['summit', ['12°F', 'Feels like 1°F', '9 in', '70%', '22 mph', '34 mph']], ['base', ['19°F', 'Feels like 8°F']]]) {
    await anna.locator(`#sheet [data-act="wx-site"][data-v="${site}"]`).click({ timeout: 15000 });
    await until(anna, `the ${site} weather to show ${figures.join(', ')}`, (want) => {
      const text = globalThis.document.querySelector('#sheet').innerText.replace(/\s+/g, '');
      return want.every((w) => text.includes(w.replace(/\s+/g, '')));
    }, figures);
  }
  // the radar card asks the server for its pictures (they draw from blob: addresses the policy allows)
  for (let i = 0; i < 60 && !requested.some((u) => u.includes('/api/radar')); i++) await anna.waitForTimeout(500);
  if (!requested.some((u) => u.includes('/api/radar'))) throw new Error('the radar did not ask the server for its plan');

  step = 'signing in';
  await tab(anna, 'more');
  await anna.locator('#sheet [data-act="open-sheet"][data-s="pass"]').click();
  await anna.locator('#f-email').fill(EMAIL);
  await anna.locator('#sheet [data-act="signin-start"]').click();
  await anna.locator('#f-signcode').fill('111111', { timeout: 15000 });
  await anna.locator('#sheet [data-act="signin-code"]').click();
  await until(anna, 'a wrong code to be refused', () => /code is wrong/.test(globalThis.document.querySelector('#toast').textContent));
  await anna.locator('#f-signcode').fill(CODE);
  await anna.locator('#sheet [data-act="signin-code"]').click();
  await inSheet(anna, EMAIL);
  await inSheet(anna, 'App review access');

  step = 'settings follow the account';
  // the name typed before signing in goes to the account on sign-in (#488), and the account answers only its owner
  for (let i = 0; ; i++) {
    const got = await anna.evaluate(async () => (await (await fetch('/api/settings')).json()).settings?.v?.profile?.name);
    if (got === 'Anna') break;
    if (i > 30) throw new Error(`waited for the account to hold the name Anna, which it did not (it holds ${JSON.stringify(got)})`);
    await anna.waitForTimeout(500);
  }

  step = 'the pass screen opening checkout';
  // Paddle's checkout script cannot load here (no outside servers), but the policy decides before that: a request that
  // went out was allowed, a blocked one is reported above
  requested.length = 0;
  await anna.locator('#sheet [data-act="buy"]').first().click({ timeout: 15000 });
  await until(anna, 'checkout to give up without Paddle', () => /checkout/i.test(globalThis.document.querySelector('#toast').textContent));
  if (!requested.some((u) => u.startsWith('https://cdn.paddle.com/paddle/v2/'))) throw new Error("the pass screen did not ask for Paddle's checkout script");

  step = 'directions with a pass';
  await expectStatus(anna, 'directions data with a pass', 200, '/data/jay-peak/graph.json');
  await closeSheet(anna);
  await askDirections(anna);
  await until(anna, 'directions to the tram to show', () => /To Aerial Tram \(top\)/.test(globalThis.document.querySelector('#navbar:not(.hidden)')?.textContent) && globalThis.window.skiwithme.nav?.route?.pts.length > 1);
  await anna.locator('#navbar [data-act="end-nav"]').click();

  step = 'creating a group';
  // One tap on "Invite your crew" (#606) right after creating gives the invite or its code, also when the group's first
  // news comes, and draws the panel again, between press and release or just after the tap (#743)
  await anna.evaluate(() => {
    const held = globalThis.heldNews = [], Socket = globalThis.WebSocket;
    globalThis.WebSocket = class extends Socket {
      set onmessage(f) { super.onmessage = (e) => { if (globalThis.holdNews) held.push(() => f(e)); else f(e); }; }
    };
  });
  const news = () => anna.evaluate(() => { globalThis.holdNews = false; for (const f of globalThis.heldNews.splice(0)) f(); if (!globalThis.window.skiwithme.group.state) throw new Error('the group had sent no news yet'); });
  let code;
  for (const during of [false, true]) {
    await anna.evaluate(() => { globalThis.holdNews = true; });
    await groupOpen(anna);
    await anna.locator('#sheet [data-act="create-group"]').click();
    code = (await anna.locator('#sheet .bigcode').innerText({ timeout: 15000 })).trim();
    if (!/^[A-Z0-9]{6}$/.test(code)) throw new Error(`the group code reads "${code}"`);
    await anna.locator('#sheet', { hasText: 'Your group is ready.' }).waitFor({ timeout: 5000 });
    await until(anna, 'the group to answer', () => globalThis.heldNews.length > 0);
    await settled(anna, '#sheet [data-act="share-code"]');
    await anna.locator('#sheet [data-act="share-code"]').hover();
    await anna.mouse.down();
    if (during) await news();
    await anna.mouse.up();
    await until(anna, 'the invite to be copied or its code shown', () => /^(Invite copied\.|Code: [A-Z0-9]{6})$/.test(globalThis.document.querySelector('#toast:not(.hidden)')?.textContent));
    if (!during) await news();
    await until(anna, 'the panel to show who is in the group', () => globalThis.document.querySelectorAll('#sheet .member').length === 1);
    const said = await anna.locator('#toast').innerText();
    if (!/^(Invite copied\.|Code: [A-Z0-9]{6})$/.test(said)) throw new Error(`the invite's message was replaced by "${said}"`);
    if (said === 'Invite copied.') await until(anna, 'the ready prompt to clear after copying', () => !/Your group is ready\./.test(globalThis.document.querySelector('#sheet')?.textContent || ''));
    if (!during) {
      await anna.locator('#sheet [data-act="close-group"]').click();
      await until(anna, 'the group to be closed', () => !globalThis.window.skiwithme.group && !!globalThis.document.querySelector('#sheet [data-act="create-group"]'));
    }
  }

  step = 'two people in one group';
  const ben = await person('Ben', BEN); // never signs in: joining is free
  await tab(ben, 'group');
  await ben.locator('#f-name').fill('Ben');
  await join(ben, code);
  if (/Your group is ready\./.test(await ben.locator('#sheet').innerText())) throw new Error('joiner saw the creator ready prompt');
  await sees(anna, 'Anna', 'Ben', BEN);
  await sees(ben, 'Ben', 'Anna', ANNA);
  places.Ben = BEN_LATER;
  await sees(anna, 'Anna', 'Ben', BEN_LATER);

  step = 'comparing totals (#1015)';               // off for both; the table is only for members who both show theirs
  const compareOn = async (page, on) => { await groupOpen(page); await page.locator('#f-compare').setChecked(on, { force: true }); };
  const names = (page, n) => until(page, `${n} in the totals table`, (n) => globalThis.document.querySelectorAll('#sheet table.cmp tbody tr').length === n, n);
  for (const p of [anna, ben]) { await groupOpen(p); if (await p.locator('#f-compare').isChecked()) throw new Error('comparing was switched on without being asked for'); }
  await compareOn(ben, true);
  await names(ben, 1);
  if (await anna.evaluate(() => globalThis.window.skiwithme.group.state.members.some((m) => m.totals))) throw new Error("Anna was sent Ben's totals without showing hers");
  await compareOn(anna, true);
  await names(anna, 2);
  await names(ben, 2);
  await compareOn(ben, false);
  await names(anna, 1);

  step = 'directions to a friend';                 // free in a group
  await ben.locator('#sheet [data-act="nav-friend"]').click();
  await until(ben, 'directions to Anna to show without a pass', () => /To Anna/.test(globalThis.document.querySelector('#navbar:not(.hidden)')?.textContent) && !!globalThis.window.skiwithme.nav?.route);

  step = 'leaving and closing the group';
  await tab(ben, 'group');
  await ben.locator('#sheet [data-act="leave-group"]').click();
  await until(anna, "Ben to go from Anna's group when he leaves", () => globalThis.document.querySelectorAll('#sheet .member').length === 1);
  await join(ben, code);
  if (/Your group is ready\./.test(await ben.locator('#sheet').innerText())) throw new Error('joiner saw the creator ready prompt');
  await sees(anna, 'Anna', 'Ben', BEN_LATER);
  // someone who has only just joined has nothing to save, and is told all the same
  await until(ben, "Ben's ski day to start", () => !!globalThis.window.skiwithme.session);
  await ben.evaluate(() => { globalThis.window.skiwithme.session.points.length = 0; });
  await anna.locator('#sheet [data-act="close-group"]').click();
  await until(ben, 'Ben to be told that the group was closed', () => /The group was closed/.test(globalThis.document.querySelector('#toast').textContent) && !globalThis.window.skiwithme.group);

  step = 'a family group (#534)';
  // Anna starts a group with her child in it: the notice, her consent, then a one-time child code
  await groupOpen(anna);
  await anna.locator('label.switch:has(#f-family)').click(); // opens the notice
  await anna.locator('#f-family-ok').check({ timeout: 15000 });
  await anna.locator('#modal [data-act="family-agree"]').click();
  const famCode = (await anna.locator('#sheet .bigcode').innerText({ timeout: 15000 })).trim();
  await anna.locator('#sheet [data-act="kid-add"]').click();
  const childCode = (await anna.locator('#modal .bigcode').innerText({ timeout: 15000 })).trim();
  if (!new RegExp(`^${famCode}-[A-Z0-9]{6}$`).test(childCode)) throw new Error(`the child code reads "${childCode}"`);
  if (!(await anna.locator('#modal svg').count())) throw new Error('the child code has no QR code');
  await anna.locator('#modal [data-act="modal-cancel"]').first().click();
  // the child's phone types the code and picks a nickname: no account, no name
  const kid = await person('Kid', BEN);
  await tab(kid, 'group');
  await join(kid, childCode);
  await kid.locator('#f-nick').fill('Sparrow', { timeout: 15000 });
  await kid.locator('#modal [data-act="kid-go"]').click();
  await inSheet(kid, 'Nobody else in the group can see you.');
  await sees(anna, 'Anna', 'Sparrow', BEN);
  // Ben joins with the group code and waits until Anna lets him in; he never sees the child
  await groupOpen(ben);
  await join(ben, famCode);
  await inSheet(ben, 'lets in everyone who joins');
  await until(anna, 'Ben to wait for Anna', () => !!globalThis.document.querySelector('#sheet [data-act="wait-yes"]'));
  await anna.locator('#sheet [data-act="wait-yes"]').click();
  await sees(ben, 'Ben', 'Anna', ANNA);
  await sees(anna, 'Anna', 'Ben', BEN_LATER);
  const benSees = await ben.evaluate(() => globalThis.window.skiwithme.group?.state?.members.map((m) => m.name));
  if (benSees.includes('Sparrow') || (await ben.locator('#sheet').innerText()).includes('Sparrow')) throw new Error(`Ben can see the child (${benSees.join(', ')})`);
  // Anna removes the child, which deletes it at once
  await anna.locator('#sheet [data-act="kid-remove"]').click();
  await until(kid, 'the child to be out of the group', () => !globalThis.window.skiwithme.group);
  await until(anna, 'the child to be gone from Anna\'s group', () => !globalThis.window.skiwithme.group?.state?.members.some((m) => m.name === 'Sparrow'));
} catch (e) {
  problems.push(`stopped at "${step}": ${e.message}`);
  for (const [name, page] of Object.entries(people)) await page.screenshot({ path: `${SHOT_DIR}/failure-${name}.png` }).catch(() => {});
}
await browser?.close();
stop();
if (server.exitCode == null && server.signalCode == null) await once(server, 'exit');
if (/outside request refused: https:\/\/api\.resend\.com/.test(serverLog())) problems.push('the server tried to send an email');
if (problems.length) {
  console.error('Server smoke test FAILED:\n' + problems.map((p) => ' - ' + p).join('\n'));
  console.error(`\nThe server's last lines, without the plain successes:\n${serverLog().split('\n').filter((l) => !/ (200 OK|304 Not Modified) /.test(l)).slice(-25).join('\n')}`);
  process.exit(1);
}
console.log('Server smoke test passed, under the enforced security policy: pass needed (402), sign-in with a code, settings kept with the account, checkout script asked for, directions and a group with a pass, two people seeing each other, leaving and closing, a family group with a child seen by the parent only, weather figures and radar.');
process.exit(0);
