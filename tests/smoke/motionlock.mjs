// Motion lock checks in headless Chrome at iPhone size (run by `npm run smoke`), with the browser's own location
// moved along Jay Peak the way a phone's GPS would report a skier (positions only, no speed, one a second):
//  1. Skiing down a run locks the screen within a few seconds, and the lock shows the speed.
//  2. The SOS button on the lock opens the emergency panel above it. Other panels stay behind the lock, and a pop-up
//     asked for during the lock waits until it unlocks, so the lock's SOS button and slider always work.
//  3. The slider does nothing until "I'm a passenger" is ticked; then dragging it all the way across unlocks.
//  4. Skiing again later (after the passenger time) locks again; stopping unlocks it by itself.
//  5. Riding a chairlift up never locks.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { LOCK } from '../../src/motionlock.js';
import { settled, until } from './wait.mjs';

const PORT = await new Promise((res) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
const ORIGIN = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = 'smoke-output';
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

let browser, page, context;
const shot = async (name) => { mkdirSync(SHOT_DIR, { recursive: true }); await page.screenshot({ path: `${SHOT_DIR}/motionlock-${name}.png` }); };
const locked = () => page.evaluate(() => !globalThis.document.querySelector('#mlock').classList.contains('hidden'));

/** Move the browser's location along a flat local line, `speed` m/s, one fix a second; returns lock states. */
async function travel(pts, speed, { secs = Infinity, from = 0 } = {}) {
  const ll = await page.evaluate(({ pts, speed, secs, from }) => {
    const S = globalThis.window.skiwithme, out = [];
    let acc = 0, d = from;
    const seg = [];
    for (let i = 0; i + 3 < pts.length; i += 2) { const l = Math.hypot(pts[i + 2] - pts[i], pts[i + 3] - pts[i + 1]); seg.push([pts[i], pts[i + 1], pts[i + 2], pts[i + 3], acc, l]); acc += l; }
    for (let k = 0; k < secs && d <= acc; k++, d += speed) {
      const s = seg.find((g) => d <= g[4] + g[5]) || seg.at(-1), f = s[5] ? (d - s[4]) / s[5] : 0;
      out.push(S.geo.toLatLon(s[0] + (s[2] - s[0]) * f, s[1] + (s[3] - s[1]) * f));
    }
    return out;
  }, { pts, speed, secs, from });
  const states = [];
  for (const [latitude, longitude] of ll) {
    await context.setGeolocation({ latitude, longitude, accuracy: 5 });
    await page.waitForTimeout(1000);   // a fixed time on purpose: the app works out the speed from one position a second
    states.push(await locked());
  }
  return states;
}

try {
  await waitForServer();
  browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, permissions: ['geolocation'], geolocation: { latitude: 0, longitude: 0, accuracy: 5 } });
  await context.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];
  await context.addInitScript((termsV) => {
    localStorage.setItem('weski:installSeen', 'true');
    localStorage.setItem('weski:ageGate', '"ok"'); // the year-of-birth question (13+) already answered
    localStorage.setItem('weski:consent', JSON.stringify({ v: termsV, at: Date.now() }));
    localStorage.setItem('weski:trackNoteOff', 'true');
    localStorage.setItem('weski:contribAsked', 'true');
    localStorage.setItem('weski:units', JSON.stringify('imperial'));
  }, termsV);
  page = await context.newPage();
  page.on('pageerror', (e) => fail(`page error: ${e.message}`));
  await page.addLocatorHandler(page.locator('#modal:not(.hidden) .modal-box [data-act="modal-cancel"]').first(), async () => {
    await page.locator('#modal:not(.hidden) [data-act="modal-cancel"]').first().click();
  });
  await page.goto(ORIGIN);
  await page.locator('#resort-list .mrow').first().waitFor({ state: 'visible', timeout: 30000 });
  await page.evaluate(() => { const f = globalThis.document.querySelector('#f-resort'); f.value = 'Jay Peak'; f.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.locator('[data-act="pick-resort"][data-id="jay-peak"]').waitFor({ state: 'attached', timeout: 15000 });
  await page.evaluate(() => globalThis.document.querySelector('[data-act="pick-resort"][data-id="jay-peak"]').click());
  await page.locator('[data-act="ski-here"][data-id="jay-peak"]').click({ timeout: 15000 });
  await page.locator('#start').waitFor({ state: 'hidden', timeout: 60000 });
  await page.locator('#searchbtn').waitFor({ state: 'visible', timeout: 30000 });

  // a long run, top to bottom, and a chairlift, bottom to top
  const { run, lift } = await page.evaluate(() => {
    const S = globalThis.window.skiwithme, R = S.resort, z = (p, i) => S.geo.elev(p[i], p[i + 1]);
    const flip = (p) => { const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; };
    const r = R.trails.filter((t) => !t.hide && !t.glade && t.len > 900).sort((a, b) => b.len - a.len)[0];
    const l = R.lifts.filter((x) => !x.hide && x.kind === 'chair' && x.len > 600).sort((a, b) => b.len - a.len)[0];
    let run = r.pts.slice(), lift = l.pts.slice();
    if (z(run, 0) < z(run, run.length - 2)) run = flip(run);
    if (z(lift, 0) > z(lift, lift.length - 2)) lift = flip(lift);
    return { run, lift };
  });
  const [lat0, lon0] = await page.evaluate((p) => globalThis.window.skiwithme.geo.toLatLon(p[0], p[1]), run);
  await context.setGeolocation({ latitude: lat0, longitude: lon0, accuracy: 5 });
  await page.locator('#fab-fold').click();   // the map buttons start folded
  await page.locator('#fabs [data-act="locate"]').click();
  await until(page, 'the first position to reach the app', () => globalThis.window.skiwithme.me);

  // ---- 1. skiing locks
  let st = await travel(run, 9, { secs: 8 });
  const at = st.indexOf(true);
  if (at < 0) fail(`skiing at 9 m/s for 8 s did not lock the screen (${st.join(',')})`);
  else if (at > 6) fail(`the lock came late: after ${at + 1} s`);
  const v = Number(await page.textContent('#mlock-v'));
  if (!(v >= 12 && v <= 30)) fail(`lock screen speed ${v} mph, expected about 20`);
  await shot('locked');

  // ---- 2. SOS opens above the lock
  await page.locator('#mlock [data-act="sos"]').click();
  await settled(page, '#sheet');
  const sosTop = await page.evaluate(() => { const r = globalThis.document.querySelector('#sheet').getBoundingClientRect(); const e = globalThis.document.elementFromPoint(r.left + r.width / 2, r.top + 40); return !!e && !!e.closest('#sheet'); });
  if (!sosTop) fail('the emergency panel opened from the lock is not on top of it');
  if (await page.evaluate(() => !!globalThis.document.querySelector('#sheet').closest('[inert]'))) fail('the emergency panel opened from the lock is inert');
  await shot('sos');
  await page.locator('#sheet [data-act="close-sheet"]').click();
  if (!(await locked())) fail('closing the emergency panel ended the lock');

  // ---- 2b. other panels and pop-ups never cover the lock's own controls
  const act = (a, extra = {}) => page.evaluate(({ a, extra }) => {
    const b = globalThis.document.createElement('button');
    Object.assign(b.dataset, { act: a, ...extra });
    globalThis.document.body.append(b); b.click(); b.remove();
  }, { a, extra });
  await act('tab', { tab: 'more' });
  await until(page, 'More to open behind the lock', () => globalThis.window.skiwithme.sheet === 'more' && !globalThis.document.querySelector('#sheet').classList.contains('hidden'));
  if (!(await page.evaluate(() => !!globalThis.document.querySelector('#sheet').closest('[inert]')))) fail('a panel other than the emergency one is reachable behind the lock');
  await act('close-sheet');
  await act('change-resort');
  await page.waitForTimeout(300);   // a fixed time on purpose: checks that no pop-up opens
  const lockLive = await page.evaluate(() => {
    const d = globalThis.document, sos = d.querySelector('#mlock [data-act="sos"]');
    sos.focus();
    return {
      modal: !d.querySelector('#modal').classList.contains('hidden'),
      inert: ['#mlock [data-act="sos"]', '#f-mlock-pass', '#mlock-knob'].filter((s) => d.querySelector(s).closest('[inert]')),
      focused: d.activeElement === sos,
    };
  });
  if (lockLive.modal) fail('a pop-up opened over the lock');
  if (lockLive.inert.length) fail(`a pop-up made the lock's controls inert: ${lockLive.inert.join(', ')}`);
  if (!lockLive.focused) fail('the lock\'s SOS button cannot take the focus while a pop-up waits');

  // ---- 3. slider: nothing before the tick, unlock after a full drag
  const box = await page.locator('#mlock-knob').boundingBox(), track = await page.locator('#mlock-slide').boundingBox();
  const drag = async (to) => {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(to, box.y + box.height / 2, { steps: 12 });
    await page.mouse.up();
  };
  // a fixed time on purpose: checks that a drag does not unlock
  const stillLocked = async () => { await page.waitForTimeout(350); return locked(); };
  await drag(track.x + track.width - 10);
  if (!(await stillLocked())) fail('the slider unlocked without the passenger box ticked');
  await page.locator('#f-mlock-pass').check();
  await drag(track.x + track.width / 2);
  if (!(await stillLocked())) fail('a half drag unlocked');
  const back = await page.evaluate(() => globalThis.document.querySelector('#mlock-knob').getAttribute('aria-valuenow'));
  if (back !== '0') fail(`the slider did not go back after a half drag (${back})`);
  await shot('passenger-ticked');
  await drag(track.x + track.width - 10);
  // unlocked by the slider (passenger time started), not by the app letting go of a lock that got no positions for 20 s
  await until(page, 'a full drag after ticking to unlock', () => globalThis.document.querySelector('#mlock').classList.contains('hidden') && globalThis.window.skiwithme.mlock.passengerUntil > 0, null, 10000);
  const waited = await page.evaluate(() => {
    const m = globalThis.document.querySelector('#modal'), shown = !m.classList.contains('hidden');
    m.querySelector('[data-act="modal-cancel"]')?.click();
    return shown;
  });
  if (!waited) fail('the pop-up asked for during the lock did not show once it unlocked');
  st = await travel(run, 9, { secs: 6, from: 80 });
  if (st.some(Boolean)) fail('locked again during the 10 passenger minutes');

  // ---- 4. after the passenger time it locks again, and stopping unlocks
  await page.evaluate(() => { globalThis.window.skiwithme.mlock.passengerUntil = 0; });
  st = await travel(run, 9, { secs: 8, from: 140 });
  if (!st.some(Boolean)) fail('did not lock again after the passenger time');
  const [la, lo] = await page.evaluate(() => [globalThis.window.skiwithme.me.lat, globalThis.window.skiwithme.me.lon]);
  const stopped = [];
  // a fixed time on purpose, as in travel(): standing still is one unchanged position a second
  for (let i = 0; i < 7; i++) { await context.setGeolocation({ latitude: la, longitude: lo, accuracy: 5 }); await page.waitForTimeout(1000); stopped.push(await locked()); }
  if (stopped.at(-1)) fail(`stopping did not unlock (${stopped.join(',')})`);
  if (!stopped[0]) fail('unlocked the moment the skier stopped (it should wait about 3 s)');

  // ---- 5. a chairlift ride never locks
  // a gap in positions, as long as the app itself counts as one: the next ones start afresh
  await until(page, 'the last position to be old enough to count as a gap', (gap) => Date.now() - globalThis.window.skiwithme.me.t > gap, LOCK.GAP_MS);
  st = await travel(lift, 5, { secs: 40 });
  if (st.some(Boolean)) fail(`riding a chairlift locked the screen (${st.join(',')})`);
  await shot('lift');
} catch (e) {
  fail(e.stack || String(e));
  if (page) await shot('error').catch(() => {});
} finally {
  await browser?.close();
  stop();
}
if (problems.length) { console.error('Motion lock smoke test FAILED:\n - ' + problems.join('\n - ')); process.exit(1); }
console.log('Motion lock smoke test passed.');
