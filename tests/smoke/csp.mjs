// The full Content-Security-Policy (worker/headers.js) against the app's screens (#323). The live site sends it as
// report-only; here it is enforced on every page, and any violation the browser reports fails the run. Covers the start
// screen and globe, Jay Peak's 3D map (its ground worker), More, the legal viewer (it frames the app's own pages), the
// Forecast tab and its pin map (outside library, tiles and blob workers; the map must really draw), the legal pages on
// their own and the Map Studio page. Not covered: Paddle's checkout (only the live account is set up; opening it would
// leave a draft sale there).
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { CSP } from '../../worker/headers.js';

const PORT = 4179;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = 'smoke-output';
const problems = [];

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

let browser;
let page;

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
  page.on('requestfailed', (r) => {
    const why = r.failure()?.errorText;
    if (why !== 'net::ERR_ABORTED') problems.push(`request failed: ${r.url()} ${why}`);   // aborted: the app or a page change cancelled it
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
  // the app turns this button on once the map has loaded its tiles; it gives up after 20 s
  const drew = await page.locator('[data-act="fc-pin-set"][data-v="base"]:not([disabled])').waitFor({ timeout: 30000 }).then(() => true, () => false);
  await page.waitForTimeout(1000);   // the tiles fade in
  mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: `${SHOT_DIR}/csp-pinmap.png` });
  if (!drew) problems.push('the Forecast pin map did not load (blocked by the policy, or its outside servers did not answer)');
  else {
    const share = await commonestColour(await page.locator('#fc-map canvas').screenshot());
    if (share > 0.9) problems.push(`the Forecast pin map is blank: ${Math.round(share * 100)}% of it is one colour`);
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

if (problems.length) {
  console.error('CSP smoke test FAILED:\n' + [...new Set(problems)].map((p) => ' - ' + p).join('\n'));
  process.exit(1);
}
console.log('CSP smoke test passed: start screen, Jay Peak map, legal viewer, Forecast pin map (drawn), legal pages and Map Studio page load under the enforced policy with no violation.');
process.exit(0);
