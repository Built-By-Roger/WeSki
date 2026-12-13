// Panels for keyboards and screen readers, in headless Chrome (run by `npm run smoke`, issue #217):
//  1. Opening a panel moves the focus to its title; Escape closes it and puts the focus back on the button that opened it.
//  2. While the Forecast shows, everything behind it is inert except the tab bar; other panels leave the map usable.
//  3. Escape on a Forecast screen behind the calendar goes back to the calendar.
//  4. Pocket mode can be unlocked by holding Enter.
//  5. "Before you ski" and the legal viewer over it are named, hold the focus and make everything behind them inert.
//  6. A pop-up is a named dialog that holds the focus; Escape closes it and puts the focus back.
//  7. "Resume sharing" after opening the app again in a group: offered, announced, covers no button, asks location only then.
//  8. the same on the way to the group's mountain, when the creator closes the group, and with the app open twice.
// SHOT_DIR=<folder> keeps screenshots at 360 px and desktop width.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { landed, until } from './wait.mjs';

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

const focusInside = (sel) => page.evaluate((s) => !!document.querySelector(s)?.contains(document.activeElement), sel);
const dialogName = (sel) => page.evaluate((s) => {
  const d = document.querySelector(s);
  const by = d?.getAttribute('aria-labelledby');
  return by ? document.getElementById(by)?.textContent.trim() : d?.getAttribute('aria-label');
}, sel);
async function tabStaysInside(sel, what) {
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press(i % 3 === 2 ? 'Shift+Tab' : 'Tab');
    if (!(await focusInside(sel))) { fail(`${what}: Tab moved the focus out to ${await focusId()}`); return; }
  }
}

async function newPage(width, height, mobile, agreed = true) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 1 });
  await context.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];
  await context.addInitScript(([termsV, agreed]) => {
    localStorage.setItem('weski:installSeen', 'true');
    localStorage.setItem('weski:ageGate', '"ok"'); // the year-of-birth question (13+) already answered
    if (agreed) localStorage.setItem('weski:consent', JSON.stringify({ v: termsV, at: Date.now() }));
    localStorage.setItem('weski:trackNoteOff', 'true');
  }, [termsV, agreed]);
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

  // 5. "Before you ski": named, holds the focus, cannot be closed with Escape; the legal viewer over it does the same
  page = await newPage(360, 780, true, false);
  await page.goto(ORIGIN);
  await page.locator('#consent .consent-box').waitFor({ timeout: 30000 });
  await page.waitForFunction(() => document.activeElement?.id === 'consent-h', null, { timeout: 5000 }).catch(async () => fail(`agreement screen: focus on ${await focusId()}, not its title`));
  if (await dialogName('#consent .consent-box') !== 'Before you ski') fail(`agreement screen is named "${await dialogName('#consent .consent-box')}"`);
  if (!(await inert('#app'))) fail('the app behind the agreement screen is not inert');
  await tabStaysInside('#consent', 'agreement screen');
  await page.keyboard.press('Escape');
  if (!(await page.locator('#consent').count())) fail('Escape closed the agreement screen');
  await page.locator('#consent a[href="/legal/terms"]').focus();
  await page.keyboard.press('Enter');
  await page.locator('#docview:not(.hidden)').waitFor({ timeout: 10000 });
  if (!(await page.evaluate(() => document.activeElement?.classList.contains('doc-back')))) fail(`legal viewer opened: focus on ${await focusId()}, not its Back button`);
  if (!(await page.evaluate(() => document.querySelector('#docview').getAttribute('aria-modal') === 'true'))) fail('the legal viewer is not a modal dialog');
  if (!(await page.evaluate(() => !!document.querySelector('#docview iframe').title))) fail('the legal viewer frame has no title');
  if (!(await dialogName('#docview'))) fail('the legal viewer has no name');
  if (!(await inert('#consent'))) fail('the agreement screen behind the legal viewer is not inert');
  await page.keyboard.press('Escape');
  await page.locator('#docview').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => fail('Escape did not close the legal viewer'));
  if (!(await page.evaluate(() => document.activeElement?.getAttribute('href') === '/legal/terms'))) fail(`after the legal viewer the focus is on ${await focusId()}, not the Terms link`);
  if (await inert('#consent')) fail('the agreement screen is still inert after the legal viewer closed');
  if (!(await inert('#app'))) fail('the app came back to life behind the agreement screen after the legal viewer closed');
  await page.locator('#f-consent').check();
  await page.locator('#consent-ok').click();
  await page.locator('#consent').waitFor({ state: 'detached', timeout: 5000 });
  if (await inert('#app')) fail('the app is still inert after agreeing');
  await page.context().close();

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
  await landed(page);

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

  // 6. a pop-up (the exit choice): named dialog, focus moved in and held, map inert, Escape = "Stay", focus back
  await page.locator('#resort-btn').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !document.querySelector('#modal').classList.contains('hidden'), null, { timeout: 5000 }); // not locator.waitFor: the pop-up handler would close it
  if (await page.getAttribute('#modal', 'role') !== 'dialog' || await page.getAttribute('#modal', 'aria-modal') !== 'true') fail('the pop-up is not a modal dialog');
  if (await dialogName('#modal') !== 'Choose a different resort?') fail(`the pop-up is named "${await dialogName('#modal')}"`);
  if (!(await focusInside('#modal'))) fail(`pop-up opened: focus on ${await focusId()}, not inside it`);
  if (!(await inert('#map'))) fail('the map behind the pop-up is not inert');
  await tabStaysInside('#modal', 'pop-up');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#modal').classList.contains('hidden'), null, { timeout: 5000 }).catch(() => fail('Escape did not close the pop-up'));
  if (await focusId() !== 'resort-btn') fail(`after the pop-up the focus is on ${await focusId()}, not the mountain button`);
  if (await inert('#map')) fail('the map is still inert after the pop-up closed');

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
    // timed inside the page, from the key going down to the screen going away
    await page.evaluate(() => {
      const el = document.querySelector('#pocket');
      document.addEventListener('keydown', () => {
        const t0 = performance.now();
        new MutationObserver((_, o) => { if (el.classList.contains('hidden')) { window.__held = performance.now() - t0; o.disconnect(); } }).observe(el, { attributeFilter: ['class'] });
      }, { once: true, capture: true });
    });
    await page.keyboard.down('Enter');
    await until(page, 'pocket mode to unlock while Enter is held', () => window.__held !== undefined, null, 10000);
    await page.keyboard.up('Enter');
    const held = Math.round(await page.evaluate(() => window.__held));
    // the app promises 1.5 s; a busy machine can only make it later
    if (held < 1400 || held > 4000) fail(`pocket mode unlocked after Enter was held for ${held} ms, not about 1500`);
    if (!(await page.locator('#pocket.hidden').count())) fail('holding Enter did not unlock pocket mode');
  }

  // 7. opened again in a group with sharing on: rejoined with sharing off, and "Resume sharing" is offered (#323)
  await page.context().close();
  for (const [width, height, theme] of [[360, 640, 'dark'], [430, 932, 'light']]) {
    page = await newPage(width, height, true);
    const sent = [];
    await page.context().routeWebSocket(/\/api\/groups\/ABC234\/ws/, (ws) => ws.onMessage((m) => {
      const msg = JSON.parse(m);
      sent.push(msg);
      if (msg.t === 'hello') ws.send(JSON.stringify({ t: 'state', now: Date.now(), resort: 'jay-peak', members: [{ id: msg.id, name: 'Ann', sharing: false }], closures: [] }));
    }));
    await page.addInitScript((theme) => {
      localStorage.setItem('weski:theme', JSON.stringify(theme));
      localStorage.setItem('weski:contribAsked', 'true');
      if (!localStorage.getItem('weski:group')) localStorage.setItem('weski:group', JSON.stringify({ code: 'ABC234', sharing: true, resort: 'jay-peak' }));
      window.gpsAsked = 0;
      navigator.geolocation.watchPosition = () => ++window.gpsAsked;
      navigator.geolocation.getCurrentPosition = () => { window.gpsAsked++; };
    }, theme);
    const bar = page.locator('#resume-bar:not(.hidden)');
    const open = async () => { sent.length = 0; await page.goto(ORIGIN); await page.locator('#group-pill:not(.hidden)').waitFor({ timeout: 60000 }); for (let i = 0; i < 50 && sent.length < 2; i++) await page.waitForTimeout(100); await page.waitForTimeout(1500); };
    const shares = () => sent.filter((m) => m.t === 'share').map((m) => m.on).join();
    for (const time of ['first', 'second']) {
      await open();
      if (!(await bar.isVisible())) fail(`opened again, ${time} time: "Resume sharing" is not offered`);
      if (shares() !== 'false') fail(`opened again, ${time} time: the group was told sharing "${shares()}", not off`);
      if (await page.evaluate(() => window.gpsAsked)) fail(`opened again, ${time} time: location was asked for before "Resume sharing" was tapped`);
    }
    if (!(await page.locator('#sr-status').textContent()).includes('Sharing paused')) fail('the offer to resume sharing was not announced');
    const covered = await page.evaluate(() => {
      const box = (el) => el.getBoundingClientRect(), b = box(document.querySelector('#resume-bar'));
      const small = [...document.querySelectorAll('#resume-bar button')].filter((el) => box(el).height < 38).length;
      return [...document.querySelectorAll('#fabs button, #searchbtn, #infobar, #tabs, #topbar button')].filter((el) => { const r = box(el); return r.width && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top; })
        .map((el) => el.id || el.dataset.act).concat(small ? ['(its own buttons are too small)'] : []);
    });
    if (covered.length) fail(`the offer to resume sharing at ${width} px covers ${covered.join(', ')}`);
    await shot(`a11y-resume-${width}-${theme}`);
    await page.getByRole('button', { name: 'Resume sharing' }).click();
    if (await bar.count()) fail('the offer stayed after "Resume sharing"');
    if (shares() !== 'false,true') fail(`"Resume sharing" told the group "${shares()}"`);
    if (!(await page.evaluate(() => window.gpsAsked))) fail('"Resume sharing" did not turn location on');
    if (await focusId() !== 'group-pill') fail(`after "Resume sharing" the focus is on ${await focusId()}`);
    await open();
    await page.locator('#resume-bar').getByRole('button', { name: 'Not now' }).click();
    if (await bar.count()) fail('the offer stayed after "Not now"');
    // the ski day in the group is being recorded: it needs location, which this tap may ask for
    if (!(await page.evaluate(() => window.gpsAsked))) fail('after "Not now" the ski day is tracked without ever asking for location');
    await open();
    if (await bar.count()) fail('the offer came back after "Not now"');
    await page.context().close();
  }

  // 8. a group whose server remembers the choice: the trip to its mountain, a group closed by its creator, two windows (#323)
  const groupPage = async (p, resort) => {
    const g = { on: false, sent: [], sockets: new Set(), away: false };
    const say = () => { for (const ws of g.sockets) ws.send(JSON.stringify({ t: 'state', now: Date.now(), resort, members: [{ id: ws.member, name: 'Ann', sharing: g.on }], closures: [] })); };
    g.serve = (pg, own = []) => pg.routeWebSocket(/\/api\/groups\/ABC234\/ws/, (ws) => {
      if (g.away === pg) { ws.close(); return; }
      ws.onMessage((m) => {
        const msg = JSON.parse(m);
        g.sent.push(msg); own.push(msg);
        if (msg.t === 'hello') { ws.member = msg.id; ws.of = pg; g.sockets.add(ws); }
        if (msg.t === 'share') g.on = msg.on;
        if (msg.t === 'leave') g.sockets.delete(ws); else if (msg.t === 'hello' || msg.t === 'share') say();
      });
    });
    await g.serve(p);
    await p.context().addInitScript(() => {
      localStorage.setItem('weski:contribAsked', 'true');
      localStorage.setItem('weski:crumbsOn', 'true');
      if (!localStorage.getItem('weski:group')) localStorage.setItem('weski:group', JSON.stringify({ code: 'ABC234', sharing: true, resort: 'jay-peak' }));
      window.gpsAsked = 0;
      navigator.geolocation.watchPosition = () => ++window.gpsAsked;
    });
    return g;
  };
  const shown = (p, what, ms = 60000) => until(p, what, () => !document.querySelector('#resume-bar').classList.contains('hidden'), null, ms);
  const pill = (p) => p.evaluate(() => document.querySelector('#group-pill').textContent);

  page = await newPage(390, 844, true);
  const trip = await groupPage(page, 'stowe');
  // only Jay Peak's map is here for sure: the other mountain gets its files
  await page.route('**/data/stowe/**', async (route) => route.fulfill({ response: await route.fetch({ url: route.request().url().replace('/stowe/', '/jay-peak/') }) }));
  await page.goto(ORIGIN);
  // clicked in the page: the handler in newPage closes a pop-up that a Playwright click finds open
  await until(page, 'the offer to go to the group\'s mountain', () => !!document.querySelector('#modal:not(.hidden) [data-act="go-group-mtn"]'), null, 60000);
  trip.sent.length = 0;
  await page.evaluate(() => document.querySelector('[data-act="go-group-mtn"]').click());
  await until(page, 'the group on its own mountain', () => window.skiwithme.place.id === 'stowe' && !!window.skiwithme.group?.state, null, 90000);
  await page.waitForTimeout(500);
  if (trip.sent.some((m) => m.t === 'share' && m.on)) fail('going to the group\'s mountain turned sharing on without "Resume sharing"');
  if (await page.evaluate(() => window.gpsAsked)) fail('going to the group\'s mountain asked for location before "Resume sharing" was tapped');
  if (!(await page.locator('#resume-bar:not(.hidden)').count())) fail('the offer to resume sharing was lost on the way to the group\'s mountain');
  for (const ws of trip.sockets) ws.send(JSON.stringify({ t: 'closed' }));
  await until(page, 'the closed group to go', () => !window.skiwithme.group && !!window.skiwithme.crumbRec, null, 10000);
  if (await page.evaluate(() => window.gpsAsked)) fail('the creator closing the group made the app ask for location');
  await page.context().close();

  page = await newPage(390, 844, true);
  const two = await groupPage(page, 'jay-peak'), first = [];
  await two.serve(page, first);
  await page.goto(ORIGIN);
  await shown(page, 'the offer in the first window');
  await page.getByRole('button', { name: 'Resume sharing' }).click();
  if (!(await pill(page)).includes('sharing')) fail(`first window, sharing: the pill says "${await pill(page)}"`);
  const other = await page.context().newPage();
  await two.serve(other);
  await other.goto(ORIGIN);
  await shown(other, 'the offer in the second window');
  await shown(page, 'the first window to notice that sharing is off', 10000);
  if ((await pill(page)).includes('sharing')) fail(`sharing went off in the second window, the first still says "${await pill(page)}"`);
  // the first window loses its connection while the choice changes: coming back, it must not switch sharing on again
  await page.evaluate(() => document.querySelector('[data-act="resume-sharing"]').click());
  await until(other, 'the second window to notice that sharing is on', () => document.querySelector('#group-pill').textContent.includes('sharing'), null, 10000);
  two.away = page;
  for (const ws of two.sockets) if (ws.of === page) { two.sockets.delete(ws); await ws.close(); }
  await other.evaluate(() => { document.querySelector('[data-act="group"], #group-pill').click(); });
  await other.locator('#f-share').evaluate((el) => el.click());
  first.length = 0; two.away = false;
  for (let i = 0; i < 200 && !first.some((m) => m.t === 'share'); i++) await page.waitForTimeout(100);
  if (first.find((m) => m.t === 'share')?.on !== false) fail('a window that was offline switched sharing on again after it was paused in the other one');
  await page.context().close();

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
console.log('Accessibility test passed: panel focus, Escape, inert background, pocket mode by keyboard, agreement screen, legal viewer, pop-ups and "Resume sharing".');
process.exit(0);
