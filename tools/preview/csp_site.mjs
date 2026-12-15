// Opens a deployed site (the test site by default) in headless Chrome with the policy it really sends, and fails on
// anything the Content-Security-Policy blocks (#323, docs/SECURITY_HEADERS.md "Turning the full policy on").
//   node tools/preview/csp_site.mjs [https://skiwithme-preview.cjmcg10.workers.dev] [--this-policy] [--checkout]
// Covers the start screen and globe, a mountain's 3D map (its ground worker and map tiles), the weather sheet's radar,
// More and the legal viewer, the Forecast pin map, a legal page on its own, the group connection (a WebSocket to a code
// that does not exist: the policy is checked, no group is joined) and Paddle's checkout opened up to its form. On the test
// site that checkout is Paddle's sandbox (test account, no money); on the live site it is skipped unless --checkout is
// given, because opening it there leaves a draft sale in the live account.
import { chromium } from 'playwright';

const ORIGIN = new URL(process.argv.find((a) => /^https?:\/\//.test(a)) || 'https://skiwithme-preview.cjmcg10.workers.dev').origin;
const MOUNTAIN = process.env.CSP_MOUNTAIN || 'jay-peak';
const problems = [], notes = [];

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: 'weski-build' });
await context.exposeBinding('cspViolation', (src, v) => problems.push(`blocked ${v.directive}: ${v.blocked} (on ${v.page})`));
await context.addInitScript(() => {
  localStorage.setItem('weski:installSeen', 'true');
  globalThis.document.addEventListener('securitypolicyviolation', (e) => globalThis.cspViolation({ directive: e.effectiveDirective, blocked: e.blockedURI || e.sample, page: globalThis.location.href }));
});
// --this-policy: the policy in worker/headers.js, enforced on the site's pages and scripts in place of what it sends (to try
// a change on the live site before its release)
if (process.argv.includes('--this-policy')) {
  const { CSP } = await import('../../worker/headers.js');
  await context.route((url) => url.origin === ORIGIN && !url.pathname.startsWith('/api/'), async (route) => {
    if (!['document', 'script'].includes(route.request().resourceType())) return route.fallback();
    const res = await route.fetch(), headers = { ...res.headers(), 'content-security-policy': CSP };
    delete headers['content-security-policy-report-only'];
    await route.fulfill({ response: res, headers });
  });
}
const page = await context.newPage();
const step = async (name, fn) => {
  const before = problems.length;
  try { await fn(); } catch (e) { problems.push(`${name}: ${e.message.split('\n')[0]}`); }
  console.log(`${problems.length === before ? 'ok  ' : 'FAIL'} ${name}`);
};
page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
page.on('worker', (w) => w.evaluate(() => {
  globalThis.addEventListener('securitypolicyviolation', (e) => console.error(`Content Security Policy blocked ${e.effectiveDirective} in a worker: ${e.blockedURI}`));
}).catch(() => {}));
page.on('console', (m) => { if (/content security policy|report only/i.test(m.text())) problems.push(`console: ${m.text()}`); });
page.on('requestfailed', (r) => { if (/csp|BLOCKED_BY_CLIENT|BLOCKED_BY_RESPONSE/i.test(r.failure()?.errorText || '')) problems.push(`request blocked: ${r.url()}`); });
const seen = new Set();
page.on('response', (r) => { try { seen.add(new URL(r.url()).host); } catch { /* data: */ } });
await page.addLocatorHandler(page.locator('#modal:not(.hidden) .modal-box [data-act="modal-cancel"]'), async (b) => { await b.first().click(); });

const res = await page.goto(ORIGIN);
// report-only breaches fire the same event, so a site still on report-only is checked too: nothing is blocked there yet
const sent = res.headers(), full = /script-src/.test(sent['content-security-policy'] || '');
if (!full && !/script-src/.test(sent['content-security-policy-report-only'] || '')) problems.push('the page sends no full policy, enforced or report-only');
notes.push(full ? 'the full policy is enforced' : 'the full policy is report-only here: what it would block is still caught');

await step('start screen and globe', async () => {
  await page.locator('#f-consent').check({ timeout: 30000 });
  await page.locator('#consent-ok').click();
  await page.locator('#resort-list .mrow').first().waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(2000);
});
await step(`3D map (${MOUNTAIN}), its ground worker and map tiles`, async () => {
  await page.locator('#f-resort').fill(MOUNTAIN.replace(/-/g, ' '));
  await page.locator(`[data-act="pick-resort"][data-id="${MOUNTAIN}"]`).click({ timeout: 15000 });
  await page.locator(`[data-act="ski-here"][data-id="${MOUNTAIN}"]`).click({ timeout: 15000 });
  await page.locator('#map canvas').first().waitFor({ state: 'visible', timeout: 60000 });
  await page.waitForTimeout(8000);
  const tiles = await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => /\/data\//.test(e.name)).length);
  if (!tiles) throw new Error('no map files were loaded');
  notes.push(`${tiles} map files loaded`);
});
await step('weather sheet and radar', async () => {
  await page.locator('[data-act="weather"]').first().click({ timeout: 15000 });
  await page.waitForTimeout(8000);
  const radar = await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => /\/api\/radar/.test(e.name)).length);
  notes.push(radar ? `${radar} radar requests` : 'no radar requests (no radar for this mountain, or none needed)');
  await page.locator('[data-act="weather"]').first().click().catch(() => {});
});
await step('More and the legal viewer (a frame of the app\'s own page)', async () => {
  await page.locator('[data-act="tab"][data-tab="more"]').click();
  await page.locator('#sheet a[href^="/legal/"]').first().click({ timeout: 15000 });
  await page.locator('#docview iframe').waitFor({ state: 'visible', timeout: 15000 });
  await page.frameLocator('#docview iframe').locator('h1').first().waitFor({ timeout: 15000 });
  await page.locator('#docview [data-doc="close"]').click();
});
await step('group connection (WebSocket)', async () => {
  const got = await page.evaluate(() => new Promise((done) => {
    const ws = new globalThis.WebSocket(`${globalThis.location.protocol === 'https:' ? 'wss' : 'ws'}://${globalThis.location.host}/api/groups/ZZZZZZ/ws`);
    const t = setTimeout(() => done('no answer in 15 s'), 15000);
    ws.onopen = () => { clearTimeout(t); ws.close(); done('open'); };
    ws.onerror = () => { clearTimeout(t); done('error'); };
  }));
  notes.push(`group WebSocket: ${got}`);
  if (got !== 'open') throw new Error(`the group connection did not open (${got})`);
});
await step('Paddle checkout up to its form', async () => {
  const cfg = await page.evaluate(() => fetch('/api/config').then((r) => r.json()));
  if (!cfg.paddle) throw new Error('no Paddle set-up in /api/config');
  if (cfg.paddle.env !== 'sandbox' && !process.argv.includes('--checkout')) { notes.push('checkout skipped: live Paddle account (pass --checkout)'); return; }
  // the same script and calls as src/account.js checkout(), without the sign-in the test site does not have yet
  await page.evaluate((p) => new Promise((ok, fail) => {
    const s = globalThis.document.createElement('script');
    s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    s.onload = () => {
      if (p.env === 'sandbox') globalThis.Paddle.Environment.set('sandbox');
      globalThis.Paddle.Initialize({ token: p.token });
      globalThis.Paddle.Checkout.open({ items: [{ priceId: p.prices.day, quantity: 1 }] });
      ok();
    };
    s.onerror = () => fail(new Error('Paddle script did not load'));
    globalThis.document.head.appendChild(s);
  }), cfg.paddle);
  const frame = page.frameLocator('iframe[name="paddle_frame"], iframe.paddle-frame').first();
  await frame.locator('input').first().waitFor({ timeout: 45000 });
  await page.waitForTimeout(4000);
  notes.push(`checkout form shown (${cfg.paddle.env})`);
  await page.evaluate(() => globalThis.Paddle.Checkout.close());
});
await step('Forecast pin map', async () => {
  await page.locator('[data-act="tab"][data-tab="forecast"]').click();
  const add = page.locator('.fc-actions [data-act="fc-add"]');
  if (!(await add.waitFor({ timeout: 30000 }).then(() => true, () => false))) { notes.push('no "Add" button on the Forecast tab: pin map not checked'); return; }
  await add.click();
  const pin = page.locator('[data-act="fc-pin-new"]');
  if (!(await pin.isVisible({ timeout: 5000 }).catch(() => false))) { notes.push('pin map not offered without a pass: not checked'); return; }
  await pin.click();
  await page.locator('[data-act="fc-pin-set"][data-v="base"]:not([disabled])').waitFor({ timeout: 30000 });
});
await step('a legal page and About on their own', async () => {
  for (const path of ['/legal/credits', '/legal/terms', '/about']) { await page.goto(ORIGIN + path); await page.waitForTimeout(2500); }
});

await browser.close();
console.log(`\nhosts answered: ${[...seen].sort().join(', ')}`);
for (const n of notes) console.log(`note: ${n}`);
if (problems.length) {
  console.error(`\nCSP check of ${ORIGIN} FAILED:\n${[...new Set(problems)].map((p) => ` - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`\nCSP check of ${ORIGIN} passed: nothing was blocked.`);
