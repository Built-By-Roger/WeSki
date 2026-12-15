#!/usr/bin/env node
// Checks the way the app's lift carriers move: for every lift with chairs, cabins or bars, where a carrier is on its
// way up (the first half of its loop) at app time t and at t + 1 s, and whether it climbed. A lift whose carriers
// lose height on the way up runs backwards on the map.
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/store/promo/liftcheck.mjs stowe park-city jay-peak
/* global window */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const ORIGIN = process.env.SHOTS_ORIGIN || 'http://127.0.0.1:5311';
const termsV = readFileSync('src/main.js', 'utf8').match(/TERMS_V = '([^']+)'/)[1];
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
for (const id of process.argv.slice(2)) {
  const ctx = await browser.newContext({ viewport: { width: 540, height: 960 } });
  await ctx.addInitScript((v) => { const put = (k, x) => localStorage.setItem('weski:' + k, JSON.stringify(x)); put('installSeen', true); put('consent', { v, at: Date.now() }); put('ageGate', 'ok'); }, termsV);
  const page = await ctx.newPage();
  await page.goto(`${ORIGIN}/?skip=${id}`);
  await page.waitForFunction((want) => window.__map?.resort?.id === want && !window.__map.flight && window.__map.liftPaths?.length, id, { timeout: 180000 });
  await page.waitForTimeout(2000);
  const out = await page.evaluate(() => {
    const m = window.__map, V = m.cam3.position.clone(), rows = [];
    const at = (p, u) => { m.loopPointInto(p, u, V); return V.clone(); };
    for (const p of m.liftPaths) {
      if (!p.chairs) continue;
      const bot = at(p, 0.02 * p.L), top = at(p, 0.98 * p.L), mid = at(p, 0.5 * p.L);
      // where carrier 0 is now and a second later (the app's own formula), while it is on the up run
      let u0 = null, u1 = null;
      for (let t = 0; t < 4000 && u0 === null; t += 1) {
        const ua = p.timer ? p.timer.at(t) : (t * p.speed) % p.loop, ub = p.timer ? p.timer.at(t + 1) : ((t + 1) * p.speed) % p.loop;
        if (ua > 0.2 * p.L && ub < 0.8 * p.L && ub > ua) { u0 = ua; u1 = ub; }
      }
      const a = u0 === null ? null : at(p, u0), b = u0 === null ? null : at(p, u1);
      rows.push({ name: p.l.name, kind: p.carrier, rise: Math.round(top.y - bot.y), upRunClimbs: a ? b.y > a.y : null,
        botNearStart: (() => { const w = m.world(p.l.pts[0], p.l.pts[1], 0); return Math.round(Math.hypot(w.x - bot.x, w.z - bot.z)); })(), mid: Math.round(mid.y) });
    }
    return rows;
  });
  const bad = out.filter((r) => r.rise < 0 || r.upRunClimbs === false);
  console.log(`${id}: ${out.length} lifts with carriers; going up the wrong way: ${bad.length ? bad.map((r) => `${r.name} (${r.kind}, rise ${r.rise} m, climbs ${r.upRunClimbs})`).join('; ') : 'none'}`);
  for (const r of out) console.log(`  ${r.name}: ${r.kind}, bottom-to-top rise ${r.rise} m, carrier climbing on the up run: ${r.upRunClimbs}, first point ${r.botNearStart} m from the lift's bottom station`);
  await ctx.close();
}
await browser.close();
