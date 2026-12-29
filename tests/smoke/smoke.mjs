import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { landed } from './wait.mjs';

const PORT = 4173;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = 'smoke-output';
const problems = [];

// its own process group, so stopping it also stops the vite process npx starts: a vite left running would keep the
// port. --bypass-lock: Vite 8 refuses to start a second preview of the same project while one is running, and the
// previous smoke script's server can still be shutting down when the next script starts (each uses its own port)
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

// Under `vite preview` there is no Worker, so /api/* calls (weather, accounts, groups) cannot succeed: those are
// answered with an empty reply here and never count as failures. Map files of resorts kept in R2 are not in a
// plain build either (only Jay Peak is in git), so failed requests under /data/ for any other resort are ignored.
const isIgnorable = (url) => {
  const u = new URL(url);
  if (u.origin !== ORIGIN) return true;
  if (u.pathname.startsWith('/api/')) return true;
  return u.pathname.startsWith('/data/') && !u.pathname.startsWith('/data/jay-peak/');
};

let browser;
let page;
try {
  await waitForServer();
  browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  page = await context.newPage();

  await page.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));

  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const where = m.location().url;
    if (where && isIgnorable(where)) return;
    problems.push(`console.error: ${m.text()}`);
  });
  page.on('requestfailed', (r) => { if (!isIgnorable(r.url())) problems.push(`request failed: ${r.url()} ${r.failure()?.errorText}`); });
  page.on('response', (r) => { if (r.status() >= 400 && !isIgnorable(r.url())) problems.push(`HTTP ${r.status()}: ${r.url()}`); });

  await context.addInitScript(() => { localStorage.setItem('weski:installSeen', 'true'); localStorage.setItem('weski:ageGate', '"ok"'); localStorage.setItem('weski:fullLandscape', 'true'); });
  await page.addLocatorHandler(page.locator('#modal:not(.hidden) .modal-box'), async () => {
    await page.locator('#modal:not(.hidden) [data-act="modal-cancel"]').first().click();
  });

  await page.goto(ORIGIN);

  await page.locator('#f-consent').check({ timeout: 30000 });
  await page.locator('#consent-ok').click();

  await page.locator('#start-panel').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('#resort-list .mrow').first().waitFor({ state: 'visible', timeout: 15000 });
  // the list draws its first 50 mountains (src/listpage.js): search to bring Jay Peak into it
  await page.locator('#f-resort').fill('Jay Peak');
  const jay = page.locator('[data-act="pick-resort"][data-id="jay-peak"]');
  await jay.waitFor({ state: 'visible', timeout: 15000 });

  await jay.click();
  await page.locator('[data-act="ski-here"][data-id="jay-peak"]').click({ timeout: 15000 });

  await page.locator('#map canvas').first().waitFor({ state: 'visible', timeout: 60000 });
  await landed(page);
  // The full landscape, which a browser without a graphics chip leaves out unless asked (src/testtools.js): its shaders
  // compiled and the plain ground did not take over. A shader error is also written to the console, which fails the test.
  const land = await page.evaluate(() => {
    const m = globalThis.window.skiwithme.map, made = m.renderer.info.programs.map((p) => p.cacheKey);
    return { on: m.landscape, detail: m.detail(), ground: made.some((k) => k.includes('groundtrue')), around: made.some((k) => k.includes('landtrue')) };
  });
  if (!land.on || !(land.detail > 0) || !land.ground || !land.around) throw new Error(`the full landscape was not drawn: ${JSON.stringify(land)} (the app must be built with VITE_TEST_TOOLS=1)`);

  // Emergency: the red SOS button opens the numbers sheet: Jay Peak's patrol line and 911, both as tel: links
  await page.locator('#sos-btn').click();
  await page.locator('#sheet', { hasText: 'Ski patrol at this mountain' }).waitFor({ state: 'visible', timeout: 15000 });
  for (const href of ['tel:+18023272187', 'tel:911']) {
    if (!(await page.locator(`#sheet a[href="${href}"]`).count())) throw new Error(`emergency sheet has no ${href} link`);
  }
  await page.locator('#sheet [data-act="sos-locate"]').waitFor({ state: 'visible', timeout: 5000 });
  mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: `${SHOT_DIR}/emergency.png` });
  await page.locator('#sheet [data-act="close-sheet"]').click();
  // and from More
  await page.locator('[data-act="tab"][data-tab="more"]').click();
  await page.locator('#sheet [data-act="sos"]').click();
  await page.locator('#sheet', { hasText: 'General emergency number' }).waitFor({ state: 'visible', timeout: 15000 });

  await page.locator('[data-act="tab"][data-tab="forecast"]').click();
  // opened inside Jay Peak: its forecast comes first ("You're here") and mountains can still be added
  await page.locator('.fc-rowhead', { hasText: 'Jay Peak' }).locator('.fc-here').waitFor({ state: 'visible', timeout: 30000 });
  // its days open without adding it to the list first
  await page.locator('[data-act="fc-day"][data-r="jay-peak"]').first().click();
  await page.locator('.fc-back').first().waitFor({ state: 'visible', timeout: 15000 });
  await page.locator('.fc-back').first().click();
  await page.locator('.fc-rowhead', { hasText: 'Jay Peak' }).waitFor({ state: 'visible', timeout: 15000 });
  // the calendar grid is one Tab stop and the arrow keys move inside it (#218)
  const stops = page.locator('.fc-grid [tabindex="0"]');
  if ((await stops.count()) !== 1) throw new Error(`Forecast grid has ${await stops.count()} Tab stops, not 1`);
  await stops.first().focus();
  const at = () => page.evaluate(() => { const a = globalThis.document.activeElement; return a.dataset.act ? `${a.dataset.act} ${a.dataset.d || ''}` : a.dataset.row; });
  const before = await at();
  // the first day's cell holds the Tab stop; without weather data (no server here) there is no date row above it,
  // so move left, towards the row header
  await page.keyboard.press('ArrowLeft');
  if ((await at()) === before) throw new Error('ArrowLeft did not move inside the Forecast grid');
  if ((await stops.count()) !== 1) throw new Error('after an arrow key the Forecast grid no longer has exactly one Tab stop');
  await page.locator('.fc-actions [data-act="fc-add"]').click();
  await page.locator('#fc-q').waitFor({ state: 'visible', timeout: 15000 });
  for (const [query, name] of [['Zermatt', 'Zermatt'], ['Mt Buller', 'Mount Buller']]) {
    const box = page.locator('#fc-q');
    await box.fill(query);
    if ((await box.inputValue()) !== query) throw new Error(`search box holds "${await box.inputValue()}", not "${query}"`);
    try {
      await page.locator('#fc-results .fc-res', { hasText: name }).first().waitFor({ state: 'visible', timeout: 30000 });
    } catch (e) {
      const shown = await page.locator('#fc-results').innerText().catch(() => '(no results panel)');
      mkdirSync(SHOT_DIR, { recursive: true });
      await page.screenshot({ path: `${SHOT_DIR}/search-failure.png` }).catch(() => {});
      throw new Error(`search for "${query}" never showed ${name}; results panel says: ${shown.slice(0, 300)}`, { cause: e });
    }
  }
  await page.locator('[data-act="fc-pin-new"]').click();
  await page.locator('#fc-name').fill('Smoke Hill');
  await page.locator('[data-act="fc-pin-coords"]').click();
  await page.locator('#fc-lat').fill('44.5');
  await page.locator('#fc-lon').fill('-72.78');
  await page.locator('#fc-lon').press('Tab');
  await page.locator('#fc-hbase').fill('400');
  await page.locator('#fc-hbase').press('Tab');
  await page.locator('[data-act="fc-pin-save"]').click();
  await page.locator('.fc-rowhead', { hasText: 'Pinned' }).waitFor({ state: 'visible', timeout: 15000 });
  await page.locator('[data-act="fc-trip"]').click();
  // Jay Peak (you're here) and the pinned hill make two mountains: the trip planner asks for the days
  await page.locator('.sheet-body, #sheet', { hasText: 'Which days will you ski?' }).first().waitFor({ state: 'visible', timeout: 15000 });
} catch (e) {
  problems.push(`smoke test stopped: ${e.message}`);
}

if (problems.length && page) {
  mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: `${SHOT_DIR}/failure.png` }).catch(() => {});
}
await browser?.close();
stop();

if (problems.length) {
  console.error('Smoke test FAILED:\n' + problems.map((p) => ' - ' + p).join('\n'));
  process.exit(1);
}
console.log('Smoke test passed: start screen shown, Jay Peak opened, map canvas drawn, Forecast tab opened, no errors.');
process.exit(0);
