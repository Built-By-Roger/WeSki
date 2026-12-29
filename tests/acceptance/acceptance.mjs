// Opens the Forecast on a running site (the live one unless an address is given) as a visitor would, at two screen sizes
// in light and dark, and writes a report and screenshots to smoke-output/acceptance/. See docs/FORECAST.md.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { FREE_FORECAST_DAYS } from '../../src/passrules.js';

const BASE = process.argv[2] || 'https://skiwithme.builtbyroger.app';
const OUT = 'smoke-output/acceptance';
mkdirSync(OUT, { recursive: true });

const FIRST = ['Jay Peak', 'Burke Mountain', 'Cannon Mountain'];
const SECOND = ['Sundown Mountain', 'Zermatt', 'Mount Buller'];
const CONFIGS = [
  { name: '360-light', width: 360, height: 780, scheme: 'light', mobile: true },
  { name: '360-dark', width: 360, height: 780, scheme: 'dark', mobile: true },
  { name: '1280-light', width: 1280, height: 800, scheme: 'light', mobile: false },
  { name: '1280-dark', width: 1280, height: 800, scheme: 'dark', mobile: false },
];

const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();

async function run(browser, cfg, report) {
  const ctx = await browser.newContext({
    viewport: { width: cfg.width, height: cfg.height }, hasTouch: cfg.mobile, isMobile: cfg.mobile,
    colorScheme: cfg.scheme, locale: 'en-US', timezoneId: 'America/New_York',
  });
  await ctx.addInitScript((theme) => {
    localStorage.setItem('weski:installSeen', 'true');
    localStorage.setItem('weski:ageGate', '"ok"'); // the year-of-birth question (13+) already answered
    if (!localStorage.getItem('weski:theme')) localStorage.setItem('weski:theme', JSON.stringify(theme));
  }, cfg.scheme);
  const page = await ctx.newPage();
  const r = { errors: [], steps: {}, layout: [] };
  report[cfg.name] = r;
  const live = new URL(BASE).origin;
  page.on('pageerror', (e) => r.errors.push(`page error: ${e.message}`));
  const noHistory = new Set();
  page.on('console', (m) => { if (m.type() === 'error' && !/status of 404/.test(m.text())) r.errors.push(`console: ${m.text().slice(0, 200)}`); });
  page.on('response', (res) => {
    const path = res.url().replace(live, '');
    if (res.status() < 400 || !res.url().startsWith(live)) return;
    if (res.status() === 404 && path.startsWith('/api/history/')) noHistory.add(path.slice(13));
    else r.errors.push(`HTTP ${res.status()} ${path}`);
  });
  r.noHistoryYet = noHistory;
  const shot = (n) => page.screenshot({ path: `${OUT}/${cfg.name}-${n}.png` });
  const layout = async (label) => {
    const o = await page.evaluate(() => {
      const w = window.innerWidth;
      const sheet = document.querySelector('#sheet');
      const wide = [...document.querySelectorAll('#sheet *')].filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === 'visible').slice(0, 3).map((e) => `${e.tagName}.${e.className}`);
      return { doc: document.documentElement.scrollWidth <= w + 1, sheet: !sheet || sheet.scrollWidth <= sheet.clientWidth + 1, textOverflow: wide };
    });
    r.layout.push({ label, ...o });
  };
  r.fail = () => page.screenshot({ path: `${OUT}/${cfg.name}-failure.png` }).catch(() => {});
  const settled = () => page.waitForFunction(() => document.querySelectorAll('.fc-cell').length > 0 && document.querySelectorAll('.fc-cell.skeleton').length === 0, null, { timeout: 45000 });
  const rows = () => page.$$eval('.fc-rowhead b', (els) => els.map((e) => e.textContent));
  const cells = () => page.$$eval('tbody tr', (trs) => trs.map((tr) => ({
    row: tr.querySelector('.fc-rowhead b')?.textContent,
    cells: [...tr.querySelectorAll('.fc-cell')].map((c) => c.getAttribute('aria-label')),
  })));
  const add = async (query, name) => {
    await page.fill('#fc-q', query);
    const hit = page.locator('#fc-results .fc-res', { hasText: name }).first();
    await hit.waitFor({ state: 'visible', timeout: 30000 });
    await hit.locator('[data-act="fc-doadd"]').click();
    await hit.locator('[data-act="fc-unadd"]').waitFor({ timeout: 10000 });
  };
  const openDay = async (index, cell = 'tbody .fc-cell') => {
    await page.locator(cell).nth(index).click();
    await page.waitForSelector('.fc-dateline', { timeout: 30000 });
    return { title: flat(await page.textContent('#sheet-title')), text: flat(await page.textContent('#sheet-body')).slice(0, 900) };
  };

  const config = page.waitForResponse((res) => new URL(res.url()).pathname === '/api/config', { timeout: 30000 }).then((res) => res.json()).catch(() => null);
  await page.goto(BASE);
  await page.locator('#f-consent').check({ timeout: 30000 });
  await page.locator('#consent-ok').click();
  await page.waitForSelector('[data-act="start-forecast"]', { timeout: 30000 });
  await page.click('[data-act="start-forecast"]');
  await page.waitForSelector('.fc-empty');
  r.steps.s1_empty = flat(await page.textContent('.fc-empty'));
  await shot('1-empty');
  const finish = async () => {
    r.errors = [...new Set(r.errors)];
    r.noHistoryYet = [...noHistory];
    await ctx.close();
  };
  // the site asks for a pass (since 2026-11-23): check what a visitor without one gets; the rest needs a site with PAYWALL off
  if ((await config)?.paywall) { await freeSteps(page, r, { shot, layout, openDay: (i) => openDay(i, '.fc-taste-day') }); await finish(); return; }

  await page.click('.fc-empty [data-act="fc-add"]');
  await page.waitForSelector('#fc-q');
  await shot('2-add-search');
  for (const [q, n] of [['jay', FIRST[0]], ['burke', FIRST[1]], ['cannon', FIRST[2]]]) await add(q, n);
  await page.click('[data-act="fc-home"][data-first]');
  await page.waitForSelector('.fc-grid');
  await settled();
  r.steps.s1_dates = await page.$$eval('.fc-datehead', (e) => e.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  r.steps.s1_calendar = await cells();
  await page.locator('.fc-datehead').nth(2).click();
  await page.waitForSelector('.fc-sortline .btn');
  r.steps.s1_sortedRows = await rows();
  await page.$eval('.fc-scroll', (s) => { s.scrollLeft = 120; });
  await page.waitForTimeout(100);
  const scrollBefore = await page.$eval('.fc-scroll', (s) => s.scrollLeft);
  const label = await page.locator('tbody .fc-cell').nth(3).getAttribute('aria-label');
  r.steps.s1_day = await openDay(3);
  await page.click('.fc-back');
  await page.waitForSelector('.fc-grid');
  await page.waitForTimeout(200);
  r.steps.s1_backSamePlace = {
    scroll: Math.abs((await page.$eval('.fc-scroll', (s) => s.scrollLeft)) - scrollBefore) < 2,
    sortKept: (await rows()).join() === r.steps.s1_sortedRows.join(),
    focus: await page.evaluate((a) => document.activeElement?.getAttribute('aria-label') === a, label),
  };

  await page.click('[data-act="fc-edit"]');
  await page.waitForSelector('.fc-edit');
  for (let i = 0; i < 3; i++) await page.locator('.fc-edit-row:not(.undo) [data-act="fc-remove"]').first().click();
  r.steps.s2_removedAll = await page.$$eval('.fc-edit-row.undo', (e) => e.length);
  await page.click('[data-act="fc-home"]:has-text("Done")');
  await page.waitForSelector('.fc-empty, .fc-actions');
  r.steps.s2_emptyPromptAfterRemovingAll = (await page.locator('.fc-empty').count()) > 0;
  await page.click('[data-act="fc-add"]');
  await page.waitForSelector('#fc-q');
  for (const n of SECOND) await add(n, n);
  await page.click('[data-act="fc-home"][data-first]');
  await page.waitForSelector('.fc-grid');
  await settled();
  await page.click('[data-act="fc-edit"]');
  await page.waitForSelector('.fc-edit');
  await page.locator('[data-act="fc-move"][data-dir="up"]').last().click();
  await page.click('[data-act="fc-home"]:has-text("Done")');
  await page.waitForSelector('.fc-grid');
  r.steps.s2_rowsAfterReorder = await rows();
  await page.reload();
  await page.waitForSelector('[data-act="start-forecast"]');
  await page.click('[data-act="start-forecast"]');
  await page.waitForSelector('.fc-grid');
  await settled();
  r.steps.s2_rowsAfterReload = await rows();
  r.steps.s2_calendar = await cells();
  await shot('3-calendar');
  await layout('calendar');
  r.steps.s2_days = [];
  const rowCount = (await rows()).length;
  for (let i = 0; i < rowCount; i++) {
    const day = await openDay(i * (await page.locator('tbody tr:first-child .fc-cell').count()) + 1);
    r.steps.s2_days.push(day);
    if (i === 0) { await shot('4-day'); await layout('day'); }
    await page.click('.fc-back');
    await page.waitForSelector('.fc-grid');
  }

  await page.click('[data-act="fc-add"]');
  await page.waitForSelector('#fc-q');
  await page.fill('#fc-q', 'zer');
  await page.waitForSelector('#fc-results .fc-res');
  await shot('5-add');
  await layout('add');
  await page.click('.fc-back');
  await page.waitForSelector('.fc-grid');

  await page.click('[data-act="fc-trip"]');
  await page.waitForSelector('#fc-trip-out');
  const picks = page.locator('[data-act="fc-trip-pick"]');
  const n = await picks.count();
  for (let i = 0; i < Math.min(3, n); i++) await picks.nth(i).click();
  await page.waitForTimeout(500);
  r.steps.s2_trip = flat(await page.textContent('#fc-trip-out')).slice(0, 700);
  await shot('6-trip');
  await layout('trip');
  await page.locator('.fc-back').first().click();
  await page.waitForSelector('.fc-grid');

  await page.click('[data-act="fc-add"]');
  await page.waitForSelector('#fc-q');
  await page.click('[data-act="fc-pin-new"]');
  await page.fill('#fc-name', 'Acceptance Hill');
  r.steps.s3_mapDrawn = await page.locator('.maplibregl-canvas').first().waitFor({ state: 'visible', timeout: 15000 }).then(() => true, () => false);
  await page.waitForTimeout(3000);
  await shot('7-pin');
  await layout('pin');
  await page.click('[data-act="fc-pin-coords"]');
  await page.fill('#fc-lat', '44.5');
  await page.fill('#fc-lon', '-72.78');
  await page.press('#fc-lon', 'Tab');
  await page.fill('#fc-hbase', '400');
  await page.press('#fc-hbase', 'Tab');
  await page.click('[data-act="fc-pin-save"]');
  await page.locator('.fc-rowhead', { hasText: 'Pinned' }).waitFor({ state: 'visible', timeout: 20000 });
  await settled();
  const pinRow = (await cells()).find((x) => x.row === 'Acceptance Hill');
  r.steps.s3_pinRow = flat(await page.locator('.fc-rowhead', { hasText: 'Pinned' }).innerText());
  r.steps.s3_pinCells = pinRow?.cells;
  const pinIndex = (await rows()).indexOf('Acceptance Hill');
  r.steps.s3_pinDay = await openDay(pinIndex * (await page.locator('tbody tr:first-child .fc-cell').count()) + 1);

  await finish();
}

/** Without a pass: the free days at one mountain at a time, kept through a reload, and everything else behind the pass pop-up. */
async function freeSteps(page, r, { shot, layout, openDay }) {
  const taste = async (query, name) => {
    await page.click('#sheet [data-act="fc-choose"]');
    await page.fill('#fc-q', query);
    await page.locator('#fc-results .fc-res', { hasText: name }).first().locator('[data-act="fc-pick"]').click({ timeout: 30000 });
    return shown(name);
  };
  const shown = async (name) => {
    await page.locator('.fc-taste-head', { hasText: name }).waitFor({ timeout: 30000 });
    await page.locator('.fc-taste .fc-taste-day').first().waitFor({ timeout: 45000 });
    return (await page.locator('.fc-taste .fc-taste-day').allInnerTexts()).map(flat);
  };
  const passPopup = async () => {
    await page.locator('#modal .upsell', { hasText: 'The full ski forecast' }).waitFor({ timeout: 10000 });
    await page.locator('#modal [data-act="modal-cancel"]').first().click();
  };
  r.steps.free_firstDays = await taste('jay', FIRST[0]);
  await shot('2-free');
  await layout('free');
  r.steps.free_day = await openDay(0);
  await shot('3-free-day');
  await layout('free day');
  // the free days after today, then the first one behind the pass
  for (let i = 0; i < FREE_FORECAST_DAYS - 1; i++) await page.click('.fc-stepper [data-act="fc-step"][data-dir="next"]');
  await page.click('.fc-stepper [data-act="fc-upsell"]');
  await passPopup();
  await page.click('.fc-back');
  r.steps.free_secondDays = await taste('zermatt', 'Zermatt');
  await page.reload();
  await page.click('[data-act="start-forecast"]', { timeout: 30000 });
  r.steps.free_daysAfterReload = await shown('Zermatt');
  await page.click('.fc-lock [data-act="fc-upsell"]');
  await passPopup();
}

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const report = {};
for (const cfg of CONFIGS) {
  if (process.env.ONLY && !cfg.name.startsWith(process.env.ONLY)) continue;
  try { await run(browser, cfg, report); } catch (e) {
    const r = (report[cfg.name] ||= { errors: [] });
    r.fatal = e.message.split('\n').slice(0, 3).join(' ');
    await r.fail?.();
    delete r.fail;
  }
}
await browser.close();
writeFileSync(`${OUT}/report.json`, JSON.stringify({ base: BASE, at: new Date().toISOString(), report }, null, 1));
const checks = (v) => {
  const s = v.steps || {};
  return [
    ...['free_firstDays', 'free_secondDays', 'free_daysAfterReload'].map((k) => s[k] && (s[k].length !== FREE_FORECAST_DAYS || s[k].some((x) => /No forecast/.test(x))) && `${k}: expected a forecast for ${FREE_FORECAST_DAYS} days, got ${JSON.stringify(s[k])}`),
    s.s2_emptyPromptAfterRemovingAll === false && 'no "Where should you ski?" prompt after removing every mountain',
    s.s1_backSamePlace && !Object.values(s.s1_backSamePlace).every(Boolean) && `Back did not return to the same place: ${JSON.stringify(s.s1_backSamePlace)}`,
    s.s2_rowsAfterReorder && s.s2_rowsAfterReload && s.s2_rowsAfterReorder.join() !== s.s2_rowsAfterReload.join() && 'row order changed through reload',
  ].filter(Boolean);
};
const ran = Object.entries(report);
const bad = ran.filter(([, v]) => v.fatal || v.errors?.length || v.layout?.some((l) => !l.doc || !l.sheet) || checks(v).length);
console.log(`Acceptance run against ${BASE}: ${ran.length - bad.length}/${ran.length} configurations clean. Report: ${OUT}/report.json`);
for (const [k, v] of bad) console.log(` - ${k}: ${v.fatal || ''} ${(v.errors || []).slice(0, 5).join(' | ')} ${JSON.stringify((v.layout || []).filter((l) => !l.doc || !l.sheet))} ${checks(v).join('; ')}`);
process.exit(bad.length ? 1 : 0);
