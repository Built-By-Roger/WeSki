// Google Play's feature graphic (1024 x 500) and store icon (512 x 512): the logo, the name and slogan, and the crew
// picture's screen of the app (design/store/.raw/iphone/crew.png, made by tools/store/shots.mjs) in a phone.
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tools/store/feature.mjs
// Google may lay its own play button over the middle, so the words stay on the left and the phone on the right.
/* global document */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import process from 'node:process';
const { chromium } = createRequire(import.meta.url)('playwright');
const b64 = (f, type) => `data:${type};base64,` + readFileSync(f).toString('base64');
mkdirSync('design/store/google', { recursive: true });
const screen = process.argv[2] || 'design/store/.raw/iphone/crew.png';
if (!existsSync(screen)) throw new Error(`${screen} is missing: run tools/store/shots.mjs iphone crew first`);
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const page = await (await browser.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })).newPage();
await page.setContent(`<style>
  @font-face { font-family: Bowlby; src: url(${b64('public/fonts/bowlby-one.woff2', 'font/woff2')}); }
  html, body { margin: 0; width: 1024px; height: 500px; overflow: hidden; background: radial-gradient(90% 120% at 72% 40%, #0e3a66 0%, #06223f 40%, #010c1b 80%); font-family: Bowlby, sans-serif; position: relative; }
  .peaks { position: absolute; left: 0; right: 0; bottom: 0; height: 170px; }
  img.logo { position: absolute; left: 64px; top: 92px; width: 124px; height: 124px; border-radius: 28px; box-shadow: 0 10px 30px #000b, 0 0 0 3px #1b3a5c; }
  h1 { position: absolute; left: 60px; top: 236px; margin: 0; font-size: 70px; line-height: 1; color: #fff; text-shadow: 0 5px 0 #0b3c5d; font-weight: 400; }
  h1 b { color: #2ee6c5; font-weight: 400; }
  p { position: absolute; left: 64px; top: 330px; margin: 0; font: 600 19px/1.3 Inter, system-ui, sans-serif; letter-spacing: .2em; color: #cfe6f5; }
  .phone { position: absolute; left: 640px; top: 44px; width: 300px; height: 652px; box-sizing: border-box; padding: 9px; border-radius: 52px; transform: rotate(-6deg);
    background: linear-gradient(145deg, #3a4a5e, #121a26 40%, #0a0f17 70%, #2a3646); box-shadow: 0 0 0 1px #5c6f86, 0 18px 50px #000d, 0 0 90px #2ee6c533; }
  .screen { width: 282px; height: 634px; border-radius: 43px; overflow: hidden; position: relative; }
  .screen img { width: 100%; display: block; }
  .island { position: absolute; top: 11px; left: 50%; transform: translateX(-50%); width: 80px; height: 22px; border-radius: 99px; background: #000; }
</style>
<svg class="peaks" viewBox="0 0 1024 170" preserveAspectRatio="none">
  <path d="M0 170 0 90 130 30 220 75 340 10 450 80 560 35 680 95 800 25 900 70 1024 40V170Z" fill="#0b2a4a"/>
  <path d="M340 10 368 34 340 30 318 38ZM130 30 152 50 130 46 112 52ZM800 25 826 48 800 44 780 50ZM560 35 582 55 560 51 542 57Z" fill="#c9dcef" opacity=".55"/>
  <path d="M0 170 0 130 160 95 300 125 470 85 610 128 760 92 900 120 1024 100V170Z" fill="#081d36"/>
</svg>
<img class="logo" src="${b64('design/logo.png', 'image/png')}">
<h1>Ski<b>With</b>Me</h1><p>YOUR MOUNTAIN. YOUR CREW.</p>
<div class="phone"><div class="screen"><img src="${b64(screen, 'image/png')}"><i class="island"></i></div></div>`);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
writeFileSync('design/store/google/feature-graphic.png', await page.screenshot({ type: 'png' }));
copyFileSync('public/icons/icon-512.png', 'design/store/google/icon-512.png');
console.log('saved design/store/google/feature-graphic.png and icon-512.png');
await browser.close();
