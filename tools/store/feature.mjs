// Google Play's feature graphic (1024 x 500) and store icon (512 x 512), from the logo and the app's title font.
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/store/feature.mjs
/* global document */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import process from 'node:process';
const { chromium } = createRequire(import.meta.url)('playwright');
const b64 = (f, type) => `data:${type};base64,` + readFileSync(f).toString('base64');
mkdirSync('design/store/google', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const page = await (await browser.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })).newPage();
await page.setContent(`<style>
  @font-face { font-family: Bowlby; src: url(${b64('public/fonts/bowlby-one.woff2', 'font/woff2')}); }
  html, body { margin: 0; width: 1024px; height: 500px; overflow: hidden; background: radial-gradient(120% 140% at 20% 10%, #0b3558 0%, #010c1b 62%); font-family: Bowlby, sans-serif; }
  img.logo { position: absolute; left: 70px; top: 90px; width: 320px; height: 320px; border-radius: 70px; box-shadow: 0 16px 50px #000b, 0 0 0 4px #1b3a5c; }
  h1 { position: absolute; left: 436px; top: 160px; margin: 0; font-size: 78px; line-height: 1; color: #fff; text-shadow: 0 5px 0 #0b3c5d; font-weight: 400; }
  h1 b { color: #2ee6c5; font-weight: 400; }
  p { position: absolute; left: 440px; top: 262px; margin: 0; font: 600 23px/1.3 system-ui, sans-serif; letter-spacing: .2em; color: #cfe6f5; }
  .peaks { position: absolute; left: 0; right: 0; bottom: 0; height: 120px; opacity: .5; }
</style>
<svg class="peaks" viewBox="0 0 1024 120" preserveAspectRatio="none"><path d="M0 120 120 50 190 90 300 20 400 95 520 40 640 100 760 30 860 85 960 45 1024 80V120Z" fill="#12395c"/><path d="M300 20 330 48 300 44 276 52ZM760 30 792 62 760 54 736 60ZM520 40 546 64 520 60 500 66Z" fill="#e8f4fb"/></svg>
<img class="logo" src="${b64('design/logo.png', 'image/png')}">
<h1>Ski<b>With</b>Me</h1><p>YOUR MOUNTAIN. YOUR CREW.</p>`);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
writeFileSync('design/store/google/feature-graphic.png', await page.screenshot({ type: 'png' }));
copyFileSync('public/icons/icon-512.png', 'design/store/google/icon-512.png');
console.log('saved design/store/google/feature-graphic.png and icon-512.png');
await browser.close();
