// Ski days as files, in headless Chrome (#1024): import a watch's GPX file and a broken one in History, the same file again,
// export the day, delete it, import the export and find the same totals; a day away from every map; and nothing sent.
// Build first (VITE_TEST_TOOLS=1 npm run build:assets). SHOT_DIR=<folder> keeps screenshots, dark and light, phone and desktop.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { landed } from './wait.mjs';

const PORT = await new Promise((res) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
const ORIGIN = `http://127.0.0.1:${PORT}`, SHOT_DIR = process.env.SHOT_DIR;
const problems = [], sent = [];
if (SHOT_DIR) mkdirSync(SHOT_DIR, { recursive: true });
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1', '--bypass-lock'], { stdio: 'ignore', detached: true });
const stop = () => { try { process.kill(-server.pid); } catch { server.kill(); } };
process.on('exit', stop);
const WATCH = readFileSync('tests/fixtures/days/watch.gpx', 'utf8');
const file = (name, text) => ({ name, mimeType: 'application/octet-stream', buffer: Buffer.from(text) });
const must = (ok, what) => { if (!ok) throw new Error(what); };

let browser;
try {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(ORIGIN)).ok) break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  await context.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  // map help was on long before the imported day: it must still not be sent
  await context.addInitScript(() => { localStorage.setItem('weski:installSeen', 'true'); localStorage.setItem('weski:ageGate', '"ok"'); localStorage.setItem('weski:contrib', '1'); localStorage.setItem('weski:contribW', '1'); });
  const page = await context.newPage();
  page.setDefaultTimeout(120000);   // a busy computer draws the 3D map slowly
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('request', (r) => { if (r.method() !== 'GET') sent.push(`${r.method()} ${new URL(r.url()).pathname}`); });
  const shot = async (name) => {
    if (!SHOT_DIR) return;
    for (const theme of ['dark', 'light']) for (const [w, h] of [[390, 844], [1280, 800]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.evaluate((v) => { globalThis.document.documentElement.dataset.theme = v; }, theme);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${SHOT_DIR}/${name}-${theme}-${w}.png` });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { globalThis.document.documentElement.dataset.theme = 'dark'; });
  };
  const enter = async () => {
    await page.locator('#f-resort').fill('Jay Peak');
    await page.locator('[data-act="pick-resort"][data-id="jay-peak"]').click();
    await page.locator('[data-act="ski-here"][data-id="jay-peak"]').click();
    await page.locator('#map canvas').first().waitFor({ state: 'visible' });
    await landed(page);
    await page.locator('#tabs [data-tab="history"]').click();
    await page.locator('#dayfiles').waitFor();
  };
  const bring = async (...files) => {
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('[data-act="days-import"]').click()]);
    await chooser.setFiles(files);
    await page.locator('.dayfile-row').nth(0).waitFor();
    await page.locator('[data-act="days-import"]:not([disabled])').waitFor();
    return page.locator('.dayfile-row').allInnerTexts();
  };
  const totals = async () => { await page.locator('.day-card').first().click(); await page.locator('[data-act="day-export"]').waitFor(); return (await page.locator('#sheet-body .boxes').allInnerTexts()).join('|'); };

  await page.goto(ORIGIN);
  await page.locator('#f-consent').check();
  await page.locator('#consent-ok').click();
  await page.locator('#start-panel').waitFor({ state: 'visible' });
  await enter();
  await shot('empty');

  let rows = await bring(file('watch.gpx', WATCH), file('<img src=x onerror=alert(1)>.gpx', WATCH.slice(0, 9000)));
  must(rows.length === 2 && /Jay Peak · 2 runs/.test(rows[0]) && /damaged/.test(rows[1]) && rows[1].includes('<img src=x'), `import says ${JSON.stringify(rows)}`);
  must(await page.locator('.day-card .imported').count() === 1, 'the day is not marked as imported');
  must(await page.evaluate(() => globalThis.document.activeElement?.dataset.act) === 'days-import', 'the focus did not go back to the import button');
  await page.locator('#dayfiles').scrollIntoViewIfNeeded();
  await shot('imported');
  rows = await bring(file('again.gpx', WATCH));
  must(/Already saved/.test(rows[0]) && await page.locator('.day-card').count() === 1, `the same file again says ${rows[0]}`);

  const before = await totals();
  await shot('day');
  await page.locator('[data-act="day-export"]').click();
  await page.locator('[data-act="dayfile-save"]').waitFor();
  await shot('export');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-act="dayfile-save"]').click()]);
  must(/^skiwithme-2026-12-\d\d\.gpx$/.test(download.suggestedFilename()), `file is called ${download.suggestedFilename()}`);
  const ours = readFileSync(await download.path(), 'utf8');
  page.once('dialog', (d) => d.accept());
  await page.locator('[data-act="delete-session"]').click();
  await page.locator('.day-card').waitFor({ state: 'detached' });
  await bring(file('ours.gpx', ours));
  const after = await totals();
  must(after === before, `totals changed: ${before} became ${after}`);

  // the same day moved into the sea: no map there
  await page.locator('#sheet-body [data-act="tab"][data-tab="history"]').click();
  rows = await bring(file('sea.gpx', WATCH.replace(/lat="44/g, 'lat="34').replace(/2026-12-20/g, '2026-12-21').replace('Resort skiing', 'Sea &lt;b&gt;Hill&lt;/b&gt;')));
  must(/Sea <b>Hill<\/b> · 2 runs/.test(rows[0]) && await page.locator('.day-card').count() === 2, `the day away from every map says ${rows[0]}`);
  await totals();
  must(/no map of this mountain/.test(await page.locator('#sheet-body').innerText()), 'the day without a map does not say so');
  await shot('nomap');
  await page.locator('#sheet-body [data-act="tab"][data-tab="history"]').click();
  await page.locator('[data-act="days-export"]').click();
  await page.locator('#modal .modal-box').waitFor();
  must(/Ski days in it: 2/.test(await page.locator('#modal').innerText()), 'exporting all days leaves one out');
  await page.locator('#modal [data-act="modal-cancel"]').click();

  // opened again the next time: map help is on, and the imported days are still not sent
  await page.reload();
  await page.locator('#start-panel').waitFor({ state: 'visible' });
  await page.locator('#hist-btn').click();
  await page.locator('.mrow.day').first().waitFor();
  must(await page.locator('.mrow.day .imported').count() === 2, 'the start screen does not mark imported days');
  await shot('start');
  await page.locator('#hist-btn').click();
  await enter();
  await page.waitForTimeout(3000);
  must(!sent.some((x) => /contrib|feedback|waits/.test(x)), `something was sent: ${sent.join(', ')}`);

  // without a pass both days are locked: marked as imported, and the one without a map has its own name
  await page.evaluate(() => globalThis.sessionStorage.setItem('weski:simFree', '1'));
  await page.reload();
  await page.locator('#start-panel').waitFor({ state: 'visible' });
  await enter();
  const locked = await page.locator('.day-card.locked').allInnerTexts();
  must(locked.length === 2 && locked.every((x) => /Imported/.test(x)) && /Sea <b>Hill<\/b>/.test(locked[0]) && /Jay Peak/.test(locked[1]), `locked days say ${JSON.stringify(locked)}`);
} catch (e) { problems.push(e.message); } finally { await browser?.close(); stop(); }
if (problems.length) { console.error('Ski day files: FAILED\n- ' + problems.join('\n- ')); process.exit(1); }
console.log('Ski day files: ok');
process.exit(0);
