#!/usr/bin/env node
// The title for the App Store's product page header and search results pictures (iOS 27 "creative assets"): the
// tag line and the SkiWithMe name with its teal 3D edge, as on the end card, drawn on a see-through PNG of the asset's
// full size and placed at the top of Apple's art safe area, so it is never cropped on any device.
//
//   node tools/store/promo/banner.mjs --out title.png --size 3840x1646 --safe 1097,493,1646,661 [--title-px 180]
//
// Apple's sizes and safe areas: developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications
/* global document */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const OUT = opt('--out'), [W, H] = opt('--size').split('x').map(Number), [sx, sy, sw, sh] = opt('--safe').split(',').map(Number);
const PX = +opt('--title-px', Math.round(sw / 8.4));
const b64 = (f) => readFileSync(f).toString('base64');
const bowlby = `data:font/woff2;base64,${b64('public/fonts/bowlby-one.woff2')}`;
const mont = `data:font/woff2;base64,${b64('node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2')}`;
const e = PX / 72;   // the end card's 3D edge, scaled from its 72 px title

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Bowlby One'; src: url(${bowlby}) format('woff2'); }
@font-face { font-family: 'Montserrat'; src: url(${mont}) format('woff2'); font-weight: 100 900; }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: transparent; }
.glow { position: absolute; left: ${sx - sw * 0.35}px; width: ${sw * 1.7}px; top: ${sy - PX * 1.2}px; height: ${PX * 3.6}px;
  background: radial-gradient(ellipse 50% 50% at 50% 50%, rgba(3,11,22,.62), rgba(3,11,22,0) 75%); }
.blk { position: absolute; left: ${sx}px; width: ${sw}px; top: ${sy + PX * 0.12}px; text-align: center; color: #fff; }
.kick { margin: 0 0 ${PX * 0.16}px; font: 800 ${PX * 0.2}px 'Montserrat', sans-serif; letter-spacing: ${PX * 0.045}px; color: #3ee6c4;
  text-shadow: 0 ${e * 2}px ${e * 10}px rgba(0,0,0,.75); }
h1 { margin: 0; font: 400 ${PX}px/1 'Bowlby One', sans-serif; letter-spacing: ${e * 0.5}px;
  text-shadow: ${[1, 2, 3, 4, 5].map((k) => `${-e * Math.ceil(k * 0.6)}px ${e * k}px 0 #3ee6c4`).join(', ')}, 0 ${e * 10}px ${e * 24}px rgba(0,0,0,.6); }
</style></head><body><div class="glow"></div><div class="blk"><p class="kick">EVERY RUN. EVERY LIFT. IN 3D.</p><h1><span id="t">SkiWithMe</span></h1></div></body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const fit = await page.evaluate(() => document.getElementById("t").getBoundingClientRect().width);
  if (fit > sw) console.error(`warning: title ${fit} px is wider than the safe area (${sw} px); lower --title-px`);
  writeFileSync(OUT, await page.screenshot({ type: 'png', omitBackground: true }));
  console.log(`banner title: ${OUT} (${W} x ${H}, title ${fit} px wide in a ${sw} px safe area)`);
} finally { await browser.close(); }
