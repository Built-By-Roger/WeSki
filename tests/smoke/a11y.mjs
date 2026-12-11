// Panels for keyboards and screen readers, in headless Chrome (run by `npm run smoke`, issue #217):
//  1. Opening a panel moves the focus to its title; Escape closes it and puts the focus back on the button that opened it.
//  2. While the Forecast shows, everything behind it is inert except the tab bar; other panels leave the map usable.
//  3. Escape on a Forecast screen behind the calendar goes back to the calendar.
//  4. Pocket mode can be unlocked by holding Enter.
// SHOT_DIR=<folder> keeps screenshots at 360 px and desktop width.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';

const PORT = await new Promise((res) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
const ORIGIN = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = process.env.SHOT_DIR || 'smoke-output';
const KEEP_SHOTS = !!process.env.SHOT_DIR;
const problems = [];
const fail = (m) => problems.push(m);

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
const shot = async (name) => { if (KEEP_SHOTS) { mkdirSync(SHOT_DIR, { recursive: true }); await page.screenshot({ path: `${SHOT_DIR}/${name}.png` }); } };
const focusId = () => page.evaluate(() => { const a = document.activeElement; return a?.id || a?.dataset?.act || a?.tagName; });
const inert = (sel) => page.evaluate((s) => !!document.querySelector(s)?.inert, sel);

async function newPage(width, height, mobile) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 1 });
  await context.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];
  await context.addInitScript((termsV) => {
    localStorage.setItem('weski:installSeen', 'true');
    localStorage.setItem('weski:ageGate', '"ok"'); // the year-of-birth question (13+) already answered
    localStorage.setItem('weski:consent', JSON.stringify({ v: termsV, at: Date.now() }));
    localStorage.setItem('weski:trackNoteOff', 'true');
  }, termsV);
  const p = await context.newPage();
  p.on('pageerror', (e) => fail(`page error (${width} px): ${e.message}`));
  await p.addLocatorHandler(p.locator('#modal:not(.hidden) .modal-box [data-act="modal-cancel"]').first(), async () => {
    await p.locator('#modal:not(.hidden) [data-act="modal-cancel"]').first().click();
  });
  return p;
}

try {
  await waitForServer();
  browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  page = await newPage(360, 780, true);
  await page.goto(ORIGIN);
  await page.locator('[data-act="start-forecast"]').waitFor({ state: 'visible', timeout: 30000 });

  // 1-2. Forecast over the start screen
  await page.locator('[data-act="start-forecast"]').focus();
  await page.keyboard.press('Enter');
  await page.locator('#sheet:not(.hidden)').waitFor({ timeout: 15000 });
  if (await focusId() !== 'sheet-title') fail(`Forecast opened from the start screen: focus on ${await focusId()}, not the title`);
  if (!(await inert('#start'))) fail('start screen behind the Forecast is not inert');
  if (await inert('#sheet')) fail('the Forecast panel itself is inert');
  await shot('a11y-forecast-start-360');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => fail('Escape did not close the Forecast'));
  if (await focusId() !== 'start-forecast') fail(`after Escape the focus is on ${await focusId()}, not the Forecast button`);
  if (await inert('#start')) fail('start screen still inert after the Forecast closed');

  // into Jay Peak (the list draws its first 50 mountains, src/listpage.js: search to bring Jay Peak into it)
  await page.locator('#f-resort').fill('Jay Peak');
  await page.locator('[data-act="pick-resort"][data-id="jay-peak"]').waitFor({ state: 'attached', timeout: 15000 });
  await page.evaluate(() => document.querySelector('[data-act="pick-resort"][data-id="jay-peak"]').click());
  await page.locator('[data-act="ski-here"][data-id="jay-peak"]').click({ timeout: 15000 });
  await page.locator('#start').waitFor({ state: 'hidden', timeout: 60000 });
  await page.locator('#searchbtn').waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(1000);

  // an ordinary panel: title focused, map still usable, Escape returns to the tab button
  const tab = (name) => page.locator(`#tabs [data-tab="${name}"]`);
  await tab('more').focus();
  await page.keyboard.press('Enter');
  await page.locator('#sheet:not(.hidden)').waitFor({ timeout: 10000 });
  if (await focusId() !== 'sheet-title') fail(`More opened: focus on ${await focusId()}, not the title`);
  if (await inert('#map')) fail('the map is inert behind an ordinary panel');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => fail('Escape did not close More'));
  if (!(await page.evaluate(() => document.activeElement?.dataset?.tab === 'more'))) fail(`after closing More the focus is on ${await focusId()}`);

  // the Forecast inside a mountain: everything but the tab bar inert
  await tab('forecast').focus();
  await page.keyboard.press('Enter');
  await page.locator('#sheet:not(.hidden)').waitFor({ timeout: 10000 });
  for (const sel of ['#map', '#topbar', '#fabs']) if (!(await inert(sel))) fail(`${sel} is not inert behind the Forecast`);
  if (await inert('#tabs')) fail('the tab bar is inert behind the Forecast');
  await page.locator('#sheet .fc-cell').first().waitFor({ timeout: 20000 }).catch(() => {});
  await shot('a11y-forecast-360');

  // 3. Escape on "Add a mountain" goes back to the calendar, Escape there closes
  await page.locator('#sheet [data-act="fc-add"]').first().click({ timeout: 10000 });
  await page.locator('#fc-q').waitFor({ timeout: 10000 });
  await page.locator('#fc-q').fill('jay');
  await page.keyboard.press('Escape');
  if (await page.inputValue('#fc-q') !== '') fail('first Escape in the Forecast search did not empty it');
  await page.keyboard.press('Escape');
  await page.locator('#fc-q').waitFor({ state: 'detached', timeout: 5000 }).catch(() => fail('Escape on "Add a mountain" did not go back to the calendar'));
  if (await page.locator('#sheet.hidden').count()) fail('Escape on "Add a mountain" closed the Forecast instead of going back');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => fail('Escape on the calendar did not close the Forecast'));
  if (await inert('#map')) fail('map still inert after the Forecast closed');

  // 4. pocket mode: hold Enter to unlock
  if (await page.locator('#fabs [data-act="pocket"]').count()) {
    await page.locator('#fabs [data-act="pocket"]').click();
    await page.locator('#pocket:not(.hidden)').waitFor({ timeout: 5000 });
    if (await focusId() !== 'pocket') fail(`pocket mode on: focus on ${await focusId()}, not the pocket screen`);
    await page.keyboard.down('Enter');
    await page.waitForTimeout(1800);
    await page.keyboard.up('Enter');
    if (!(await page.locator('#pocket.hidden').count())) fail('holding Enter did not unlock pocket mode');
  }

  // desktop width picture
  if (KEEP_SHOTS) {
    const desk = await newPage(1280, 800, false);
    await desk.goto(ORIGIN);
    await desk.locator('[data-act="start-forecast"]').click({ timeout: 30000 });
    await desk.locator('#sheet .fc-cell').first().waitFor({ timeout: 20000 }).catch(() => {});
    mkdirSync(SHOT_DIR, { recursive: true });
    await desk.screenshot({ path: `${SHOT_DIR}/a11y-forecast-1280.png` });
  }
} catch (e) {
  fail(`accessibility test stopped: ${e.message}`);
}

if (problems.length && page) {
  mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: `${SHOT_DIR}/a11y-failure.png` }).catch(() => {});
}
await browser?.close();
stop();

if (problems.length) {
  console.error('Accessibility test FAILED:\n' + problems.map((p) => ' - ' + p).join('\n'));
  process.exit(1);
}
console.log('Accessibility test passed: panel focus, Escape, inert background, pocket mode by keyboard.');
process.exit(0);
