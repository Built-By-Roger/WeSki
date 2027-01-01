// The full Content-Security-Policy (worker/headers.js) against the app's screens (#323). The live site enforces it; here
// it is put on every page and script of a local build, and any violation the browser reports fails the run. Covers the
// start screen and globe, Jay Peak's 3D map (its ground worker), More, the legal viewer (it frames the app's own pages), the
// Forecast tab and its pin map (outside library, tiles and blob workers; the map must really draw), the legal pages on
// their own and the Map Studio page. Not covered: Paddle's checkout (only the live account is set up; opening it would
// leave a draft sale there).
// The deploy runs this too, so an outside server being down or slow only gives a warning: the run fails on what the policy
// blocks, on the app's own files, and on a pin map that does not draw although its outside servers answered.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { CSP } from '../../worker/headers.js';
import { STYLE_URL } from '../../src/forecast/pinmap.js';

const PORT = 4179;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = 'smoke-output';
const PIN_HOSTS = ['cdnjs.cloudflare.com', new URL(STYLE_URL).host];   // the pin map's library; its style and tiles
const problems = [];
const warnings = [];
const outside = [];            // failed requests to outside servers: { host, url, why }
const waiting = new Set();     // requests to outside servers whose answer has not fully arrived
const cancelled = [];          // those the app or a page change cancelled before that: { url, at }

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1', '--bypass-lock'], { stdio: 'ignore', detached: true });
const stop = () => { try { process.kill(-server.pid); } catch { server.kill(); } };
process.on('exit', stop);

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(ORIGIN)).ok) return; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('vite preview did not start');
}

/** Addresses the pin map still waited for when it gave up, a moment ago. Giving up cancels them, so those count too. */
const pinWaiting = () => [...[...waiting].map((r) => r.url()), ...cancelled.filter((c) => Date.now() - c.at < 2000).map((c) => c.url)]
  .filter((url) => PIN_HOSTS.includes(new URL(url).host) && !problems.some((p) => p.includes(url)));   // not what the policy blocked

let browser;
let page;
let pinMapDrawn = false;

/** The share (0 to 1) of a picture that is its most common colour: close to 1 for a map that drew nothing. */
const commonestColour = (png) => page.evaluate(async (src) => {
  const img = new globalThis.Image();
  img.src = src;
  await img.decode();
  const c = new globalThis.OffscreenCanvas(img.width, img.height).getContext('2d');
  c.drawImage(img, 0, 0);
  const seen = new Map(), px = new Uint32Array(c.getImageData(0, 0, img.width, img.height).data.buffer);
  for (const v of px) seen.set(v, (seen.get(v) || 0) + 1);
  return Math.max(...seen.values()) / px.length;
}, `data:image/png;base64,${png.toString('base64')}`);

try {
  await waitForServer();
  browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  // no Worker under vite preview: the API answers empty
  await context.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  // every page and script of the app gets the policy, enforced (a worker started from a file follows that file's own headers)
  await context.route((url) => url.origin === ORIGIN && !url.pathname.startsWith('/api/'), async (route) => {
    if (!['document', 'script'].includes(route.request().resourceType())) return route.fallback();
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': CSP } });
  });
  await context.exposeBinding('cspViolation', (src, v) => problems.push(`CSP blocked ${v.directive}: ${v.blocked} (on ${v.page})`));
  await context.addInitScript(() => {
    localStorage.setItem('weski:installSeen', 'true');
    globalThis.document.addEventListener('securitypolicyviolation', (e) => globalThis.cspViolation({ directive: e.effectiveDirective, blocked: e.blockedURI || e.sample, page: globalThis.location.pathname }));
  });
  page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  // the page is not told what is blocked inside a worker (the pin map fetches its tiles in one): listen in there too
  page.on('worker', (w) => w.evaluate(() => {
    globalThis.addEventListener('securitypolicyviolation', (e) => console.error(`Content Security Policy blocked ${e.effectiveDirective} in a worker: ${e.blockedURI}`));
  }).catch(() => { /* the ground worker is done and closed within moments */ }));
  page.on('console', (m) => { if (m.type() === 'error' && /content security policy/i.test(m.text())) problems.push(`console: ${m.text()}`); });
  const isOwn = (url) => new URL(url).origin === ORIGIN;
  const isOutside = (url) => /^https?:/.test(url) && !isOwn(url);
  const outsideFailed = (url, why) => outside.push({ host: new URL(url).host, url, why });
  page.on('request', (r) => { if (isOutside(r.url())) waiting.add(r); });
  page.on('requestfinished', (r) => waiting.delete(r));
  page.on('response', (r) => {
    const url = r.url(), status = r.status();
    if (status < 400) return;
    if (isOutside(url)) {
      // "not found" or "gone" for the library or the style: the address in src/forecast/pinmap.js is wrong. Any other
      // refusal (403, 429) can be the outside server turning this machine away
      const wrongAddress = [404, 410].includes(status) && (url.startsWith(new URL('.', STYLE_URL).href) || new URL(url).host === PIN_HOSTS[0]);
      if (wrongAddress) problems.push(`HTTP ${status} for an address the pin map needs: ${url}`);
      else outsideFailed(url, `HTTP ${status}`);
    // only Jay Peak's map files are in git: the other mountains' are not in a plain build
    } else if (!/^\/data\/(?!jay-peak\/)[^/]+\//.test(new URL(url).pathname)) problems.push(`HTTP ${status}: ${url}`);
  });
  page.on('requestfailed', (r) => {
    const url = r.url(), why = r.failure()?.errorText ?? 'failed', waited = waiting.delete(r);
    if (why === 'net::ERR_ABORTED') { if (waited) cancelled.push({ url, at: Date.now() }); return; }   // the app or a page change cancelled it
    if (isOutside(url) && !/csp|ERR_BLOCKED_BY/i.test(why)) outsideFailed(url, why);   // "csp": the policy blocked it
    else problems.push(`request failed: ${url} ${why}`);
  });
  await page.addLocatorHandler(page.locator('#modal:not(.hidden) .modal-box'), async () => {
    await page.locator('#modal:not(.hidden) [data-act="modal-cancel"]').first().click();
  });

  await page.goto(ORIGIN);
  await page.locator('#f-consent').check({ timeout: 30000 });
  await page.locator('#consent-ok').click();
  await page.locator('#resort-list .mrow').first().waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(1500);   // the globe draws

  await page.locator('#f-resort').fill('Jay Peak');
  await page.locator('[data-act="pick-resort"][data-id="jay-peak"]').click({ timeout: 15000 });
  await page.locator('[data-act="ski-here"][data-id="jay-peak"]').click({ timeout: 15000 });
  await page.locator('#map canvas').first().waitFor({ state: 'visible', timeout: 60000 });
  await page.waitForTimeout(4000);   // ground worker, trees, labels

  // More, then a legal page in the in-app viewer (a frame of the app's own page)
  await page.locator('[data-act="tab"][data-tab="more"]').click();
  // the credits are in a closed fold at the end of the page (src/infofold.js)
  await page.locator('#sheet-body > .info-fold summary').click();
  const legal = page.locator('#sheet a[href^="/legal/"]').first();
  if (await legal.count()) {
    await legal.click();
    await page.locator('#docview iframe').waitFor({ state: 'visible', timeout: 15000 });
    await page.frameLocator('#docview iframe').locator('h1').first().waitFor({ timeout: 15000 });
    await page.locator('#docview [data-doc="close"]').click();
  } else problems.push('no legal link found under More');

  // Forecast and its pin map (outside map library, tiles, blob workers)
  await page.locator('[data-act="tab"][data-tab="forecast"]').click();
  await page.locator('.fc-actions [data-act="fc-add"]').click({ timeout: 30000 });
  await page.locator('[data-act="fc-pin-new"]').click({ timeout: 15000 });
  // the app turns the first button on once the map has loaded its tiles, and shows the second when it gives up (20 s)
  const ready = page.locator('[data-act="fc-pin-set"][data-v="base"]:not([disabled])'), again = page.locator('#fc-pin-retry:visible');
  const slow = [];
  const loaded = async () => {
    await ready.or(again).first().waitFor({ timeout: 30000 }).catch(() => {});
    if (await ready.isVisible()) return true;
    slow.push(...pinWaiting());
    return false;
  };
  if (!(await loaded()) && await again.isVisible()) {   // one lost tile is enough to stop the map: try once more
    await again.click();
    await loaded();
  }
  await page.waitForTimeout(1000);   // the tiles fade in
  mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: `${SHOT_DIR}/csp-pinmap.png` });
  if (await ready.isVisible()) {
    const share = await commonestColour(await page.locator('#fc-map canvas').screenshot());
    if (share > 0.8) problems.push(`the Forecast pin map is blank (${Math.round(share * 100)}% of it is one colour)`);
    else pinMapDrawn = true;
  } else if (!problems.length) {   // a problem found already fails the run, and is the likelier reason
    const failed = outside.find((f) => PIN_HOSTS.includes(f.host));
    const why = failed ? `a request failed: ${failed.url} ${failed.why}` : slow.length ? `an answer was still missing when it gave up: ${slow[0]}` : null;
    if (why) warnings.push(`the Forecast pin map did not load and was not checked, because of an outside server: ${why}`);
    else problems.push('the Forecast pin map did not load, although its outside servers answered');
  }

  // pages on their own
  for (const path of ['/legal/credits', '/about', '/studio/']) {
    await page.goto(ORIGIN + path);
    await page.waitForTimeout(2500);
  }
} catch (e) {
  problems.push(`CSP smoke test stopped: ${e.message}`);
}

if (problems.length && page) {
  mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: `${SHOT_DIR}/csp-failure.png` }).catch(() => {});
}
await browser?.close();
stop();

for (const host of new Set(outside.map((f) => f.host))) {
  const of = outside.filter((f) => f.host === host);
  warnings.push(`${of.length} failed request(s) to ${host}, not blocked by the policy; the first: ${of[0].url} ${of[0].why}`);
}
for (const w of warnings) console.log(`::warning::CSP smoke test: ${w.replace(/%/g, '%25').replace(/\r?\n/g, ' ')}`);
if (problems.length) {
  console.error('CSP smoke test FAILED:\n' + [...new Set(problems)].map((p) => ' - ' + p).join('\n'));
  process.exit(1);
}
console.log('CSP smoke test passed: start screen, Jay Peak map, legal viewer, legal pages and Map Studio page load under the enforced policy with no violation. '
  + (pinMapDrawn ? 'The Forecast pin map was drawn.' : 'The Forecast pin map was NOT checked: see the warning above.'));
process.exit(0);
