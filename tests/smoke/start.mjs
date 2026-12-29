// Start screen checks in headless Chrome at iPhone size (run by `npm run smoke` after smoke.mjs):
//  1. Tapping the search field pulls the mountain list up to the top of the screen in one step, never past it, and
//     while a (simulated) keyboard covers the bottom of the screen the list stays inside the part still visible.
//     A real iPhone keyboard cannot be reproduced here: the keyboard is imitated by shrinking a stand-in for
//     window.visualViewport, which is what the app listens to.
//  2. Picking a mountain does not build its 3D map while the globe is still turning toward it (that froze the turn),
//     and Ski Here still opens the mountain.
//  4. The list opens A to Z the first time, and the Filters choices come back when the app opens again; the search
//     text does not; "Clear filters" goes back to A to Z (#544).
//  5. The powder alert's line goes with the start screen, and a tapped notification opens the Forecast over the map too (#1020).
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { landed, settled, until } from './wait.mjs';

// any free port (4173 is smoke.mjs's, and another checkout on the same machine may be using a fixed one)
const PORT = await new Promise((res) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
const ORIGIN = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = 'smoke-output';
const problems = [];
const fail = (m) => problems.push(m);

// its own process group, so stopping it also stops the vite process npx starts (or it keeps the port)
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
try {
  await waitForServer();
  browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  await context.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  // the terms version the app asks for, read from the app, so a terms change does not stop this test
  const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];
  await context.addInitScript((termsV) => {
    localStorage.setItem('weski:installSeen', 'true');
    localStorage.setItem('weski:ageGate', '"ok"'); // the year-of-birth question (13+) already answered
    localStorage.setItem('weski:consent', JSON.stringify({ v: termsV, at: Date.now() }));
    // A stand-in for window.visualViewport whose size the test can change, to imitate the on-screen keyboard.
    const real = window.visualViewport;
    const fake = new EventTarget();
    window.__kb = null;   // { height, offsetTop } while the imitated keyboard is up
    for (const k of ['width', 'height', 'offsetTop', 'offsetLeft', 'pageTop', 'pageLeft', 'scale']) {
      Object.defineProperty(fake, k, { get: () => (window.__kb && k in window.__kb ? window.__kb[k] : real ? real[k] : (k === 'scale' ? 1 : 0)) });
    }
    Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => fake });
    window.__kbSet = (kb) => { window.__kb = kb; fake.dispatchEvent(new Event('resize')); fake.dispatchEvent(new Event('scroll')); };
    // Note down sample() now, on every frame and every 15 ms between frames, for at least `ms` and until recorded() says
    // the step is over. Frames alone are not enough: drawn in software, the globe leaves them 0.2 to 2 s apart, also for a
    // while after it is paused. `gap` is the longest time nothing was noted down.
    window.__record = (sample, ms) => {
      const rec = window.__rec = { frames: [], gap: 0, over: false, done: false }, t0 = performance.now();
      let last = t0;
      const note = () => { const now = performance.now(); rec.gap = Math.max(rec.gap, now - last); last = now; rec.frames.push(sample()); };
      const f = () => { note(); if (performance.now() - t0 < ms || !rec.over) requestAnimationFrame(f); else rec.done = true; };
      const between = () => { if (!rec.done) { note(); setTimeout(between, 15); } };
      f(); setTimeout(between, 15);
    };
  }, termsV);
  page = await context.newPage();
  page.on('pageerror', (e) => fail(`page error: ${e.message}`));
  await page.goto(ORIGIN);
  await page.locator('#start-panel').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('#resort-list .mrow').first().waitFor({ state: 'visible', timeout: 15000 });
  // ---- 4a. the first time, A to Z by the name shown
  const shownNames = (pg) => pg.evaluate(() => [...document.querySelectorAll('#resort-list .mrow .nm b')].map((b) => b.textContent));
  {
    const names = await shownNames(page), col = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
    if (names.length < 5) fail(`the first list shows only ${names.length} mountains`);
    const sorted = [...names].sort(col.compare);
    if (names.join('|') !== sorted.join('|')) fail(`the first list is not A to Z: ${names.slice(0, 6).join(', ')}`);
  }
  // The list rests: no finger on it, no slide running or still to be tidied up, and it takes taps (for half a second
  // after a tap or drag on its bar it swallows them, src/drag.js; the click tried here reaches only the list itself).
  const listSettled = () => until(page, 'the mountain list to come to rest', () => {
    const p = document.querySelector('#start-panel'), still = (e) => !e.getAnimations().length;
    return p.getBoundingClientRect().height > 0 && !p.classList.contains('dragging') && !p.style.height && !p.style.transform
      && still(p) && still(p.querySelector('.grab')) && p.dispatchEvent(new MouseEvent('click', { cancelable: true }));
  });
  const recorded = async () => {
    await page.evaluate(() => { window.__rec.over = true; });
    await until(page, 'the frame recorder to finish', () => window.__rec.done);
    const frames = await page.evaluate(() => window.__rec.frames);
    if (frames.length < 10) fail(`a recording of the list has only ${frames.length} entries, too few to prove anything: the machine is too slow`);
    return frames;
  };
  // Before checking that the list did not move.
  const stayed = async () => {
    await page.waitForTimeout(400);   // a fixed time on purpose: a move that starts late has to show too
    await listSettled();
  };
  await until(page, 'the fonts to load', () => document.fonts.status === 'loaded');
  await listSettled();

  // ---- 1. search field
  const rect = (sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, height: r.height }; }, sel);
  // where the panel's top is on every frame, for at least 600 ms and until the list rests
  await page.evaluate(() => {
    const p = document.querySelector('#start-panel'), field = document.querySelector('#f-resort');
    field.addEventListener('focus', () => { window.__atFocus = [p.getBoundingClientRect().top, field.getBoundingClientRect().top]; }, { once: true });
    window.__record(() => p.getBoundingClientRect().top, 600);
  });
  await page.locator('#f-resort').tap();
  const atFocus = await page.evaluate(() => window.__atFocus);
  if (!atFocus) fail('search field never got focus');
  // the field must already be at the top when focus arrives: that is when an iPhone decides how to scroll for the keyboard
  else if (atFocus[0] !== 0 || atFocus[1] > 120) fail(`list not at the top when the search got focus (panel top ${atFocus[0]}, field top ${atFocus[1]})`);
  await listSettled();
  const tops = await recorded();
  if (!(await page.locator('#start-panel.full').count())) fail('tapping search did not pull the list up to the whole screen');
  if (tops.some((t) => t < 0)) fail(`list went past the top of the screen (lowest top ${Math.min(...tops)})`);
  const field = await rect('#f-resort');
  if (field.top < 0) fail(`search field above the screen (top ${field.top})`);

  // imitate the keyboard: visible part 450 px high. The list keeps its whole-screen size and place (the keyboard covers
  // its lower part, as with the panels), the field stays visible and the results get room to scroll clear of the keyboard.
  await page.evaluate(() => window.__kbSet({ height: 450, offsetTop: 0 }));
  await until(page, 'the list to notice the keyboard', () => document.querySelector('#start-panel.kb'));
  await stayed();
  const up = await rect('#start-panel');
  if (Math.abs(up.top) > 1 || Math.abs(up.height - 844) > 1) fail(`with the keyboard up the list moved or changed size (top ${up.top}, height ${up.height}; want 0 and 844)`);
  const f2 = await rect('#f-resort');
  if (f2.top < 0 || f2.bottom > 450) fail(`with the keyboard up the search field is not visible (top ${f2.top})`);
  const room = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#resort-list')).paddingBottom));
  if (room < 380) fail(`with the keyboard up the results cannot scroll clear of it (room at the bottom ${room} px)`);
  // keyboard closed (Done): the list does not move at all. A jolt can be over in 0.1 s, so a recording that looked away
  // for that long is made again, up to five times.
  let frames, gap, moved;
  const gaps = [];
  for (let i = 1; i <= 5; i++) {
    if (i > 1) {
      await page.evaluate(() => { document.querySelector('#f-resort').focus(); window.__kbSet({ height: 450, offsetTop: 0 }); });
      await until(page, 'the list to notice the keyboard again', () => document.querySelector('#start-panel.kb'));
      await listSettled();
    }
    // frames close together again now that the globe is paused; after 10 s go on without, the recorder looks between frames
    await page.evaluate(() => new Promise((res) => {
      const t0 = performance.now(); let last = t0, n = 0;
      const f = () => { const now = performance.now(); n = now - last < 50 ? n + 1 : 0; last = now; if (n >= 10 || now - t0 > 10000) res(); else requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }));
    await page.evaluate(() => { const p = document.querySelector('#start-panel'), field = document.querySelector('#f-resort'); window.__record(() => { const r = p.getBoundingClientRect(); return [r.top, r.height, field.getBoundingClientRect().height]; }, 600); field.blur(); window.__kbSet(null); });
    await listSettled();
    frames = await recorded();
    gap = Math.round(await page.evaluate(() => window.__rec.gap));
    gaps.push(gap);
    moved = frames.find(([t, h]) => Math.abs(t) > 1 || Math.abs(h - 844) > 1);
    if (moved || gap < 90) break;
  }
  console.log(`Keyboard closing: looked away for at most ${gaps.join(', ')} ms (90 or more is recorded again), ${gaps.length - 1} repeat(s) of at most 4.`);
  if (gap >= 90 && !moved) fail(`could not check that the list stays still when the keyboard closes: each of five recordings looked away too long (the last one for ${gap} ms), the machine is too slow`);
  if (moved) fail(`the list jolted when the keyboard closed (top ${moved[0]}, height ${moved[1]})`);
  if (new Set(frames.map((x) => x[2])).size > 1) fail('the search field changed height when the keyboard closed');
  // dragging the list down and back up: the search field keeps its height on every frame
  const fh = (await rect('#f-resort')).height;
  await page.evaluate(() => { const field = document.querySelector('#f-resort'); window.__record(() => { const fb = document.querySelector('[data-act="start-forecast"]').getBoundingClientRect(); return [field.getBoundingClientRect().height, Math.round(fb.top) + ':' + (fb.height > 0 ? 1 : 0)]; }, 2400); });
  for (const dy of [600, -600]) {
    const g = await page.locator('#start-panel .grab').boundingBox();
    await page.evaluate(async ({ x, y, dy }) => { const el = document.elementFromPoint(x, y); const ev = (t, yy) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: yy, pointerId: 1, pointerType: 'touch', isPrimary: true }));
      ev('pointerdown', y); for (let i = 1; i <= 12; i++) { await new Promise((r) => requestAnimationFrame(r)); ev('pointermove', y + dy * i / 12); } ev('pointerup', y + dy); }, { x: g.x + g.width / 2, y: g.y + g.height / 2, dy });
    await listSettled();
    if (dy > 0) {
      // shrunk to its title: the title still shows above the Join Group / Forecast bar
      const [t2, bar] = [await rect('#start-panel h2'), await rect('#start > .start-actions')];
      if (t2.bottom > bar.top + 1) fail(`with the list shrunk, its title is hidden behind the Join Group / Forecast bar (title bottom ${t2.bottom}, bar top ${bar.top})`);
    }
  }
  // Join Group and Forecast stay exactly where they are while the list slides (owner, 2026-11-25)
  const slid = await recorded();
  const fbs = [...new Set(slid.map((x) => x[1]))];
  if (fbs.length !== 1 || !fbs[0].endsWith(':1')) fail(`the Forecast button moved or vanished while the list slid (${fbs.slice(0, 6).join(', ')})`);
  const hs = slid.map((x) => x[0]);
  if (hs.some((h) => Math.abs(h - fh) > 0.5)) fail(`the search field changed height while the list was dragged (${Math.min(...hs)} to ${Math.max(...hs)} px, at rest ${fh})`);
  if (fh < 40) fail(`the search field is squeezed (${fh} px high)`);
  // back to the whole screen for the next step
  if (!(await page.locator('#start-panel.full').count())) { await page.locator('#f-resort').tap(); await listSettled(); await page.evaluate(() => document.querySelector('#f-resort').blur()); }
  // tapping search again while it already fills the screen: still at the top
  await page.locator('#f-resort').tap();
  await stayed();
  if ((await rect('#start-panel')).top !== 0) fail('second tap on search moved the list');
  await page.evaluate(() => document.querySelector('#f-resort').blur());
  // back to the normal place by tapping the grab bar
  await page.locator('#start-panel .grab').tap();
  await listSettled();
  if (await page.locator('#start-panel.full').count()) fail('tapping the grab bar did not bring the list back down');
  // sliding the bar up much further than the screen: the list stops at the top and never goes past it (#138)
  {
    const g = await page.locator('#start-panel .grab').boundingBox();
    await page.evaluate(() => { const p = document.querySelector('#start-panel'); window.__record(() => p.getBoundingClientRect().top, 1400); });
    await page.evaluate(async ({ x, y }) => { const el = document.elementFromPoint(x, y); const ev = (t, yy) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: yy, pointerId: 1, pointerType: 'touch', isPrimary: true }));
      ev('pointerdown', y); for (let i = 1; i <= 12; i++) { await new Promise((r) => requestAnimationFrame(r)); ev('pointermove', y - 900 * i / 12); } ev('pointerup', y - 900); }, { x: g.x + g.width / 2, y: g.y + g.height / 2 });
    await listSettled();
    const up = await recorded();
    if (up.some((t) => t < 0)) fail(`sliding the list up took it past the top of the screen (lowest top ${Math.min(...up)})`);
    if (!(await page.locator('#start-panel.full').count())) fail('sliding the list up did not open it to the whole screen');
    await page.locator('#start-panel .grab').tap();
    await listSettled();
  }
  // with an iPhone notch (imitated: a 47 px safe area at the top), a quick slide up that is let go part-way glides to the
  // whole screen with the grab bar and title below the notch on every frame: they used to glide up under the camera and
  // drop back down once the glide ended (#140)
  {
    await page.addStyleTag({ content: ':root { --sat: 47px !important; }' });
    await until(page, 'the imitated notch to apply', () => getComputedStyle(document.documentElement).getPropertyValue('--sat').trim() === '47px');
    await listSettled();
    const g = await page.locator('#start-panel .grab').boundingBox();
    await page.evaluate(() => { const pn = document.querySelector('#start-panel'), h = pn.querySelector('h2'), b = pn.querySelector('.grab'); window.__record(() => [Math.round(h.getBoundingClientRect().top), Math.round(b.getBoundingClientRect().top), Math.round(pn.getBoundingClientRect().top), Math.round(pn.getBoundingClientRect().height),
      // whether the panel's slide animation is running, and when: places alone can miss it on a slow machine
      pn.getAnimations().some((a) => a.transitionProperty === 'transform'), performance.now()], 1400); });
    await page.evaluate(async ({ x, y }) => { const el = document.elementFromPoint(x, y); const ev = (t, yy) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: yy, pointerId: 1, pointerType: 'touch', isPrimary: true }));
      ev('pointerdown', y); for (let i = 1; i <= 6; i++) { await new Promise((r) => requestAnimationFrame(r)); ev('pointermove', y - 40 * i); } window.__rel = [window.__rec.frames.length, performance.now()]; ev('pointerup', y - 240); }, { x: g.x + g.width / 2, y: g.y + g.height / 2 });
    await listSettled();
    const nt = await recorded(), [rel, relAt] = await page.evaluate(() => window.__rel);
    if (!(await page.locator('#start-panel.full').count())) fail('a quick slide up did not open the list to the whole screen');
    const under = nt.filter(([h, b]) => h < 47 || b < 47);
    if (under.length) fail(`with a notch, the list's title or grab bar went under it while gliding up (highest title ${Math.min(...nt.map((r) => r[0]))}, grab bar ${Math.min(...nt.map((r) => r[1]))})`);
    const end = nt[nt.length - 1];
    // it glides up as one piece, the same way it slides down to its bar: whole height from the first frame after letting
    // go, and its slide (0.34 s) is running whenever it is looked at in the first 0.25 s (measuring it used to stop it dead)
    const after = nt.slice(rel);
    if (new Set(after.map((r) => r[3])).size > 1) fail(`the list changed its height while gliding up (${[...new Set(after.map((r) => r[3]))].join(', ')} px): it should slide as one piece`);
    if (!after.some((r) => r[4]) || after.some((r) => !r[4] && r[5] - relAt < 250)) fail('the list jumped to the top instead of gliding there');
    if (nt.some(([h]) => h < end[0] - 4)) fail(`the title went above its final place and came back down (lowest ${Math.min(...nt.map((r) => r[0]))}, final ${end[0]})`);
    await page.locator('#start-panel .grab').tap();
    await listSettled();
  }

  // ---- 1b. "All mountains" on a mountain's card puts the list back where it was when the mountain was picked
  // Jay Peak is the one mountain whose map is in git (the others are in R2, which the checks do not have)
  const searchFor = (v) => page.evaluate((v) => { const f = document.querySelector('#f-resort'); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  await searchFor('Jay Peak');
  await page.locator('[data-act="pick-resort"][data-id="jay-peak"]').waitFor({ state: 'attached', timeout: 15000 });
  for (const want of ['normal', 'full']) {
    if (want === 'full') { await page.locator('#start-panel .grab').tap(); await listSettled(); }
    const was = await page.evaluate(() => { const c = document.querySelector('#start-panel').classList; return c.contains('full') ? 'full' : c.contains('mini') ? 'mini' : 'normal'; });
    if (was !== want) fail(`could not put the list in its ${want} place before picking a mountain (it is ${was})`);
    await page.evaluate(() => document.querySelector('[data-act="pick-resort"][data-id="jay-peak"]').click());
    await page.locator('[data-act="resort-back"]').waitFor({ state: 'visible', timeout: 15000 });
    await page.locator('[data-act="resort-back"]').click();
    await listSettled();
    const now = await page.evaluate(() => { const p = document.querySelector('#start-panel'), c = p.classList; return [c.contains('hidden') ? 'hidden' : c.contains('full') ? 'full' : c.contains('mini') ? 'mini' : 'normal', Math.round(p.getBoundingClientRect().top)]; });
    if (now[0] !== want) fail(`after "All mountains" the list is ${now[0]}, it was ${want} when the mountain was picked`);
    if (want === 'full' && now[1] !== 0) fail(`after "All mountains" the whole-screen list is not at the top (top ${now[1]})`);
  }
  await page.locator('#start-panel .grab').tap();
  await listSettled();
  if (await page.locator('#start-panel.full').count()) fail('tapping the grab bar did not bring the list back down after "All mountains"');
  // a mountain whose runs have no names in our data: its card leaves the number of trails out instead of saying "0 Trails"
  {
    const index = JSON.parse(readFileSync('public/data/index.json', 'utf8'));
    const facts = async (r) => {
      await searchFor(r.name);
      await page.locator(`[data-act="pick-resort"][data-id="${r.id}"]`).waitFor({ state: 'attached', timeout: 15000 });
      await page.evaluate((id) => document.querySelector(`[data-act="pick-resort"][data-id="${id}"]`).click(), r.id);
      await page.locator('[data-act="resort-back"]').waitFor({ state: 'visible', timeout: 15000 });
      const got = await page.evaluate(() => [...document.querySelectorAll('#resort-card .facts > div')].map((d) => ({ label: d.querySelector('span').textContent, top: d.getBoundingClientRect().top, w: Math.round(d.getBoundingClientRect().width) })));
      await page.locator('[data-act="resort-back"]').click();
      await listSettled();
      if (new Set(got.map((g) => g.top)).size !== 1 || Math.max(...got.map((g) => g.w)) - Math.min(...got.map((g) => g.w)) > 1) fail(`the numbers on the card of ${r.name} are not one row of equal parts: ${JSON.stringify(got)}`);
      return got.map((g) => g.label).join(', ');
    };
    const none = index.find((r) => r.trails === 0), jay = index.find((r) => r.id === 'jay-peak');
    // its map is in R2, which the checks do not have: Jay Peak's stands in when the app fetches it ahead of opening
    if (none) await context.route(`**/data/${none.id}/**`, (route) => route.continue({ url: route.request().url().replace(none.id, jay.id) }));
    const jayFacts = await facts(jay);
    if (jayFacts !== 'Summit, Vertical, Trails, Lifts') fail(`the card of Jay Peak shows ${jayFacts}`);
    const noneFacts = none ? await facts(none) : 'Summit, Vertical, Lifts';   // none left once every mountain has named runs
    if (noneFacts !== 'Summit, Vertical, Lifts') fail(`the card of ${none.name}, whose runs have no names, shows ${noneFacts}`);
  }
  await searchFor('');

  // ---- 2. picking a mountain: no map building during the globe's turn (1.8 s)
  // its files fetched once first, so they come from the cache and the map could otherwise be built straight away
  await page.evaluate(() => Promise.all(['resort.json', 'terrain.z16', 'terrain.bin', 'surround.z16', 'surround.bin', 'canopy.z8'].map((f) => fetch('/data/jay-peak/' + f).then((r) => r.arrayBuffer()).catch(() => null))));
  await page.evaluate(() => {
    window.__mapAt = null;
    const m = document.querySelector('#map');
    new MutationObserver(() => { if (!window.__mapAt && m.querySelector('canvas')) window.__mapAt = performance.now(); }).observe(m, { childList: true, subtree: true });
    window.__pickAt = performance.now();
  });
  // the list draws its first 50 mountains (src/listpage.js): search to bring Jay Peak into it
  await page.evaluate(() => { const f = document.querySelector('#f-resort'); f.value = 'Jay Peak'; f.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.locator('[data-act="pick-resort"][data-id="jay-peak"]').waitFor({ state: 'attached', timeout: 15000 });
  // picked from the whole-screen list, for step 3
  await page.locator('#start-panel .grab').tap();
  await listSettled();
  if (!(await page.locator('#start-panel.full').count())) fail('could not pull the list up before picking the mountain to ski');
  await page.evaluate(() => { window.__pickAt = performance.now(); document.querySelector('[data-act="pick-resort"][data-id="jay-peak"]').click(); });
  await page.locator('[data-act="ski-here"][data-id="jay-peak"]').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => window.__mapAt, null, { timeout: 30000 });
  const builtAfter = await page.evaluate(() => Math.round(window.__mapAt - window.__pickAt));
  if (builtAfter < 1700) fail(`the 3D map was built ${builtAfter} ms after the pick, while the globe was still turning`);
  await page.locator('[data-act="ski-here"][data-id="jay-peak"]').click();
  await page.locator('#start').waitFor({ state: 'hidden', timeout: 60000 });
  console.log(`Start screen: map built ${builtAfter} ms after the pick (the turn takes 1800 ms).`);

  // ---- 3. leaving the mountain: the list opens in its normal half-way place with the globe in view, wherever it was before
  await landed(page);
  await page.locator('#resort-btn').click();
  await page.locator('[data-act="exit-nosave"], [data-act="exit-save"]').first().click({ timeout: 5000 }).catch(() => {});   // asked only when there is a day or a group to leave
  await page.locator('#start-panel').waitFor({ state: 'visible', timeout: 30000 });
  await until(page, 'the flight back up to the globe to end', () => !document.body.classList.contains('flying'));
  await listSettled();
  const back = await page.evaluate(() => { const p = document.querySelector('#start-panel'), c = p.classList, g = document.querySelector('#globe, #start canvas'); return [c.contains('full') ? 'full' : c.contains('mini') ? 'mini' : 'normal', Math.round(p.getBoundingClientRect().top), document.querySelector('#start').classList.contains('full'), !!g]; });
  if (back[0] !== 'normal' || back[2]) fail(`after leaving a mountain the list is ${back[0]}, not in its normal half-way place`);
  if (back[1] < 150) fail(`after leaving a mountain the list covers the globe (top ${back[1]})`);

  // ---- 4b. filters are kept for next time, the search text is not, and Clear filters still resets them
  {
    const tap = (pg, sel) => pg.evaluate((sel) => document.querySelector(sel).click(), sel);
    const pg = await context.newPage();
    pg.on('pageerror', (e) => fail(`page error: ${e.message}`));
    await pg.goto(ORIGIN);
    await pg.locator('#resort-list .mrow').first().waitFor({ state: 'visible', timeout: 30000 });
    await tap(pg, '#filt-btn');
    await pg.locator('[data-act="mf-set"][data-k="pass"][data-v="ikon"]').waitFor({ state: 'attached', timeout: 5000 });
    await tap(pg, '[data-act="mf-set"][data-k="pass"][data-v="ikon"]');
    await tap(pg, '[data-act="mf-set"][data-k="sort"][data-v="runs"]');
    await pg.evaluate(() => { const f = document.querySelector('#f-resort'); f.value = 'zzz'; f.dispatchEvent(new Event('input', { bubbles: true })); });
    const saved = await pg.evaluate(() => JSON.parse(localStorage.getItem('weski:startFilters') || 'null'));
    if (saved?.pass !== 'ikon' || saved?.sort !== 'runs' || 'q' in (saved || {})) fail(`the filters were not saved as chosen: ${JSON.stringify(saved)}`);
    await pg.close();
    const again = await context.newPage();
    again.on('pageerror', (e) => fail(`page error: ${e.message}`));
    await again.goto(ORIGIN);
    await again.locator('#resort-list .mrow').first().waitFor({ state: 'visible', timeout: 30000 });
    const back4 = await again.evaluate(() => ({ n: document.querySelector('#filt-n').textContent, q: document.querySelector('#f-resort').value, rows: document.querySelectorAll('#resort-list .mrow').length }));
    if (back4.n !== '2') fail(`after opening again the Filters button shows "${back4.n}", not 2 (pass and sort)`);
    if (back4.q) fail(`the search text came back ("${back4.q}")`);
    if (!back4.rows) fail('after opening again the list is empty');
    await tap(again, '[data-act="mf-clear"]');
    const cleared = await again.evaluate(() => JSON.parse(localStorage.getItem('weski:startFilters') || 'null'));
    if (cleared?.pass !== '' || cleared?.sort !== 'name') fail(`Clear filters did not go back to A to Z with nothing chosen: ${JSON.stringify(cleared)}`);
    await again.close();
  }

  // ---- 5. powder alerts (#1020): the line belongs to the start screen and never covers the map; a tapped notification
  // opens the Forecast, also when the app goes straight to the map
  {
    const pg = await context.newPage();
    pg.on('pageerror', (e) => fail(`page error: ${e.message}`));
    const time = Array.from({ length: 96 }, (_, i) => new Date(Math.floor(Date.now() / 36e5) * 36e5 + (i - 24) * 36e5).toISOString().slice(0, 16));
    const point = { hourly: { time, snowfall: time.map(() => 2) } };
    await pg.route('**/api/weather?**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ source: 'test', summit: point, base: point }) }));
    await pg.addInitScript(() => {
      localStorage.setItem('weski:fcList', JSON.stringify([{ id: 'jay-peak', name: 'Jay Peak', lat: 44.926, lon: -72.524, top: 1180, base: 550, tz: 'America/New_York' }]));
      localStorage.setItem('weski:powder', JSON.stringify({ on: true, ids: ['jay-peak'], cm: 15, last: {} }));
    });
    await pg.goto(ORIGIN);
    await settled(pg, '#powder-bar');
    await pg.evaluate(() => { const f = document.querySelector('#f-resort'); f.value = 'Jay Peak'; f.dispatchEvent(new Event('input', { bubbles: true })); });
    await pg.locator('[data-act="pick-resort"][data-id="jay-peak"]').waitFor({ state: 'attached', timeout: 15000 });
    await pg.evaluate(() => document.querySelector('[data-act="pick-resort"][data-id="jay-peak"]').click());
    await pg.locator('[data-act="ski-here"][data-id="jay-peak"]').click({ timeout: 30000 });
    await pg.locator('#start').waitFor({ state: 'hidden', timeout: 60000 });
    if (await pg.locator('#powder-bar').isVisible()) fail('the powder line stays on top of the map');
    await pg.goto(`${ORIGIN}/?skip=jay-peak&open=forecast`);
    await until(pg, 'the Forecast to open over the map', () => !document.querySelector('#sheet').classList.contains('hidden') && document.querySelector('#sheet-title').textContent.trim() === 'Forecast');
    if (new URL(pg.url()).search) fail('the notification’s address stays in the address bar');
    await pg.close();
  }

} catch (e) {
  fail(`start screen test stopped: ${e.stack || e.message}`);
}

if (problems.length && page) {
  mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: `${SHOT_DIR}/start-failure.png` }).catch(() => {});
}
await browser?.close();
stop();

if (problems.length) {
  console.error('Start screen test FAILED:\n' + problems.map((p) => ' - ' + p).join('\n'));
  process.exit(1);
}
console.log('Start screen test passed: search pulls the list to the top and no further, keyboard handled, map built after the globe turn, A to Z first, filters kept.');
process.exit(0);
