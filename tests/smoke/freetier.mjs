// Smoke test of the free tier (issue #115): with "Simulate free tier" on, the paid parts show the pass pop-up and
// free parts keep working. Saved days are seeded straight into the phone's database: one today, two earlier.
// Writes screenshots at 390 px to smoke-output/freetier/.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { landed, until } from './wait.mjs';

const PORT = 4175;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = 'smoke-output/freetier';
const problems = [];
mkdirSync(SHOT_DIR, { recursive: true });

// its own process group, so stopping it also stops the vite process npx starts: a vite left running would keep the
// port, and Vite 8 refuses to start another preview of the same project while one is running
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
const isIgnorable = (url) => {
  const u = new URL(url);
  if (u.origin !== ORIGIN) return true;
  if (u.pathname.startsWith('/api/')) return true;
  return u.pathname.startsWith('/data/') && !u.pathname.startsWith('/data/jay-peak/');
};

let browser, page;
const shot = (name) => page.screenshot({ path: `${SHOT_DIR}/${name}.png` });
async function expectUpsell(title, name) {
  const box = page.locator('#modal:not(.hidden) .modal-box.upsell');
  await box.waitFor({ state: 'visible', timeout: 10000 });
  const text = await box.innerText();
  if (!text.includes(title)) throw new Error(`pass pop-up says "${text.slice(0, 120)}", expected "${title}"`);
  await shot(name);
  await page.locator('#modal [data-act="modal-cancel"]').first().click();
  await box.waitFor({ state: 'hidden', timeout: 5000 });
}

try {
  await waitForServer();
  browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  page = await context.newPage();
  await page.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !(m.location().url && isIgnorable(m.location().url))) problems.push(`console.error: ${m.text()}`); });
  await context.addInitScript(() => { localStorage.setItem('weski:installSeen', 'true'); localStorage.setItem('weski:ageGate', '"ok"'); sessionStorage.setItem('weski:simFree', '1'); });

  await page.goto(ORIGIN);
  // three saved days at Jay Peak: today, three days ago, last month
  await page.evaluate(async () => {
    const day = (id, ago) => {
      const start = ago ? Date.now() - ago * 864e5 - 60e3 : Math.max(Date.now() - 60e3, new Date().setHours(0, 0, 0, 0));
      return { id, resort: 'jay-peak', kind: 'solo', start, end: start + 3 * 3600e3, active: false, points: [], routes: [],
        stats: { runCount: 7, vert: 2100, skiDist: 12000, topSpeed: 18, avgSpeed: 9, skiTime: 5400, liftCount: 7, liftVert: 2100, liftDist: 9000, liftTime: 3000, runs: [] } };
    };
    await new Promise((resolve, reject) => {
      const req = globalThis.indexedDB.open('weski', 1);
      req.onupgradeneeded = () => { const d = req.result; d.createObjectStore('sessions', { keyPath: 'id' }); d.createObjectStore('kv'); };
      req.onsuccess = () => {
        const t = req.result.transaction('sessions', 'readwrite');
        for (const s of [day('d-today', 0), day('d-3', 3), day('d-30', 30)]) t.objectStore('sessions').put(s);
        t.oncomplete = () => { req.result.close(); resolve(); };
        t.onerror = () => reject(t.error);
      };
      req.onerror = () => reject(req.error);
    });
  });
  await page.reload();
  await page.locator('#f-consent').check({ timeout: 30000 });
  await page.locator('#consent-ok').click();
  await page.locator('#start-panel').waitFor({ state: 'visible', timeout: 30000 });

  // Start screen: History lists every day, open
  await page.locator('#hist-btn').click();
  await page.locator('.mrow.day').first().waitFor({ state: 'visible', timeout: 10000 });
  if ((await page.locator('.mrow.day[data-act="start-day"]').count()) !== 3) throw new Error('start-screen history should list all three days, open');
  await shot('start-history');
  await page.locator('#hist-btn').click();

  // the mountain's card: just the Download for offline button (the explanations are in More), and it needs the pass
  // the list draws its first 50 mountains (src/listpage.js): search to bring Jay Peak into it
  await page.locator('#f-resort').fill('Jay Peak');
  const jay = page.locator('[data-act="pick-resort"][data-id="jay-peak"]');
  await jay.waitFor({ state: 'visible', timeout: 15000 });
  await jay.click();
  await page.locator('#resort-card [data-act="download"]').waitFor({ state: 'visible', timeout: 15000 });
  if (await page.locator('#resort-card .card-offline .sub').count()) throw new Error('mountain card shows offline explanations again (they belong in More; the card keeps just the button)');
  await shot('start-card');
  // "Simulate free tier" is only in a build with the testing switches (src/testtools.js); without them nothing needs a pass
  if (!(await page.locator('#resort-card [data-act="download"] .pass-badge').count())) throw new Error('nothing needs a pass: "Simulate free tier" is not in this build. Build with the testing switches first: VITE_TEST_TOOLS=1 npm run build:assets');
  await page.locator('#resort-card [data-act="download"]').click();
  await expectUpsell('Download mountains for offline', 'start-card-upsell');
  await page.locator('[data-act="ski-here"][data-id="jay-peak"]').click({ timeout: 15000 });
  await page.locator('#map canvas').first().waitFor({ state: 'visible', timeout: 60000 });
  await landed(page);

  // map layers (#1013): the icons unfold, today's snow colours the mountain, a later day and steepness need the pass
  await page.locator('#layers-btn').click();
  await page.locator('#layers-tray [data-id="steep"]').click();
  await expectUpsell('Every map layer, every day', 'layers-upsell');
  await page.locator('#layers-tray [data-id="snow"]').click();
  await page.locator('#layer-panel').waitFor({ state: 'visible', timeout: 5000 });
  await shot('layers-no-forecast');   // this test answers no weather: the panel says so and offers to try again
  await page.locator('#layer-panel [data-act="layer-day"]').first().click({ timeout: 5000 });   // the ✕'s tap area once covered the days
  if (!(await page.locator('#layer-panel').isVisible())) throw new Error('tapping a day closed the map layer');
  await page.locator('#layer-panel [data-act="layer-off"]').click();
  await page.locator('#layer-panel').waitFor({ state: 'hidden', timeout: 5000 });

  // History inside the mountain: every day is open without a pass, also the earlier ones
  await page.locator('[data-act="tab"][data-tab="history"]').click();
  await page.locator('#sheet [data-act="open-session"]').first().waitFor({ state: 'visible', timeout: 15000 });
  if ((await page.locator('#sheet [data-act="open-session"]').count()) !== 3) throw new Error('history should show all three days, open');
  if (await page.locator('#sheet .pass-badge').count()) throw new Error('history should not ask for a pass');
  await shot('history');
  await page.locator('#sheet [data-act="open-session"][data-id="d-30"]').click();
  await page.locator('#sheet', { hasText: 'Replay on map' }).waitFor({ state: 'visible', timeout: 10000 });

  // Forecast: the free days at Jay Peak, the rest behind the pass
  await page.locator('[data-act="tab"][data-tab="forecast"]').click();
  await page.locator('#sheet .fc-lock').waitFor({ state: 'visible', timeout: 15000 });
  await page.locator('#sheet .fc-taste .fc-taste-day').first().waitFor({ state: 'visible', timeout: 30000 }).catch(() => {});
  await shot('forecast');
  if (await page.locator('#sheet .fc-grid').count()) throw new Error('the calendar should not show without a pass');
  await page.locator('#sheet [data-act="fc-upsell"]').first().click();
  await expectUpsell('The full ski forecast', 'forecast-upsell');

  // Customize: on your own without a pass the costumes show locked and open the pass offer (#477)
  await page.locator('[data-act="tab"][data-tab="group"]:not(#group-pill)').click();
  await page.locator('#sheet [data-act="create-group"]').waitFor({ state: 'visible', timeout: 15000 });
  if (await page.locator('#sheet [data-act="create-group"] .pass-badge').count()) throw new Error('creating a group should not need a pass');
  await shot('group');
  await page.locator('#sheet [data-act="open-sheet"][data-s="customize"]').click({ timeout: 15000 });
  await page.locator('#sheet [data-act="cust-tab"][data-v="outfit"]').click({ timeout: 10000 });
  await page.locator('#sheet [data-act="fun-locked"]').first().waitFor({ state: 'visible', timeout: 10000 });
  await shot('customize-costumes');
  await page.locator('#sheet [data-act="fun-locked"]').first().click();
  await expectUpsell('Costumes any time', 'customize-upsell');

  // More: offline card, download needs the pass, weather stays free
  await page.locator('[data-act="tab"][data-tab="more"]').click();
  await page.locator('#sheet [data-act="download"]').waitFor({ state: 'visible', timeout: 10000 });
  // More redraws once the phone reports its storage use, which would replace the button mid-scroll: scroll after that
  await until(page, 'the phone to report its storage use in More', () => globalThis.window.skiwithme.storage?.used !== undefined);
  await page.locator('#sheet [data-act="download"]').scrollIntoViewIfNeeded({ timeout: 5000 });
  await shot('more-offline');
  await page.locator('#sheet [data-act="download"]').click();
  await expectUpsell('Download mountains for offline', 'more-offline-upsell');

  if (!(await page.locator('#sheet', { hasText: 'stays on your phone today' }).count())) throw new Error('More lacks the "stays on your phone today" line');
  // Emergency stays free
  await page.locator('#sheet [data-act="close-sheet"]').click();
  await page.locator('#sos-btn').click();
  await page.locator('#sheet', { hasText: 'Ski patrol at this mountain' }).waitFor({ state: 'visible', timeout: 15000 });
  if (await page.locator('#modal:not(.hidden)').count()) throw new Error('the emergency sheet must never ask for a pass');

  // the pass sheet lists the new free/paid split and prices are not shown without the server
  await page.locator('#sheet [data-act="close-sheet"]').click();
  await page.locator('[data-act="tab"][data-tab="more"]').click();
  await page.locator('#sheet [data-act="open-sheet"][data-s="pass"]').click();
  await page.locator('#sheet', { hasText: 'Download mountains for offline use' }).waitFor({ state: 'visible', timeout: 10000 });
  await shot('pass-sheet');

  // the simulation is never silent: a marker in the header and a Turn off button in the pass sheet, which end it
  if (!(await page.locator('#free-pill.sim').count())) throw new Error('the header should show "Free tier simulation" while it is on');
  await page.locator('#sheet .sim-note [data-act="simfree-off"]').click();
  await page.locator('#sheet .sim-note').waitFor({ state: 'detached', timeout: 5000 });
  if (!(await page.locator('#free-pill.hidden').count())) throw new Error('the header marker should go when the simulation is turned off');
  const left = await page.locator('.pass-badge').evaluateAll((els) => els.map((e) => (e.closest('[id]')?.id || '?') + ': ' + (e.parentElement?.textContent || '').slice(0, 60)));
  if (left.length) throw new Error(left.join(' | ') + ' : Pass badges should go once the simulation is off (the paywall is off in this build)');

  // back from Apple's or Google's sign-in page on the way to creating a group: the mountain and its Group panel open again
  await page.evaluate(() => sessionStorage.setItem('weski:reopen', JSON.stringify({ resort: 'jay-peak', at: Date.now() - 5 * 60e3, pin: null, group: true })));
  await page.goto(ORIGIN);
  await page.locator('#sheet [data-act="create-group"]').waitFor({ state: 'visible', timeout: 60000 });
} catch (e) {
  problems.push(`free-tier smoke test stopped: ${e.message}`);
  if (page) await page.screenshot({ path: `${SHOT_DIR}/failure.png` }).catch(() => {});
}
await browser?.close();
stop();
if (problems.length) {
  console.error('Free-tier smoke test FAILED:\n' + problems.map((p) => ' - ' + p).join('\n'));
  process.exit(1);
}
console.log('Free-tier smoke test passed: every saved day open, free forecast, offline download and their pass pop-ups, emergency free.');
process.exit(0);
