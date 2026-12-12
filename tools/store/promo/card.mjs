#!/usr/bin/env node
// The end card of the promo videos (1080 x 1920, 30 fps): the app icon, the name, the slogan, a line chosen per video
// (the launch, the offer, a feature) and the official App Store and Google Play badges, each arriving with a short
// fade and slide, over the night-blue sky with the low-poly peaks of the owner's videos. Also makes title cards
// ("--kind title") used inside the longer videos.
//
//   node tools/store/promo/card.mjs --out <dir> [--secs 2.4] [--line "Now on the App Store and Google Play"]
//        [--big "First 100 sign-ups"] [--kind end|title|offer] [--title "*Teal* words"] [--sub "small line"]
//
// The badges are the stores' own files, unaltered (design/store/badges; Apple's SVG drawn at 110 px high by
// tools/store/render_badge.mjs). Needs PW_CHROMIUM=/opt/pw-browsers/chromium.
/* global document */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const OUT = opt('--out'), SECS = +opt('--secs', '2.4'), KIND = opt('--kind', 'end');
const LINE = opt('--line', 'Now on the App Store and Google Play'), BIG = opt('--big', ''), TITLE = opt('--title', ''), SUB = opt('--sub', '');
if (!OUT) { console.error('usage: card.mjs --out <dir> [--kind end|title|offer] [...]'); process.exit(1); }
const FPS = 30, FRAMES = Math.round(SECS * FPS);
const b64 = (f) => readFileSync(f).toString('base64');
const here = dirname(new URL(import.meta.url).pathname);
const apple = join(here, '.apple_110.png');
if (!existsSync(apple)) execFileSync(process.execPath, ['tools/store/render_badge.mjs', 'design/store/badges/app-store-black.svg', apple, '110']);
const font = `data:font/woff2;base64,${b64('public/fonts/bowlby-one.woff2')}`;
const icon = `data:image/png;base64,${b64('design/logo.png')}`;
const appleB = `data:image/png;base64,${b64(apple)}`, googleB = `data:image/png;base64,${b64(join(here, '.google_trim.png'))}`;
const em = (s) => s.replace(/\*([^*]+)\*/g, '<em>$1</em>');

const peaks = `<svg class="peaks" viewBox="0 0 1080 420" preserveAspectRatio="none"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a5a8c"/><stop offset="1" stop-color="#0d2a4a"/></linearGradient>
<linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a3d66"/><stop offset="1" stop-color="#081a30"/></linearGradient></defs>
<path d="M0 260 L120 150 L200 230 L330 70 L450 210 L560 120 L690 240 L820 100 L940 220 L1080 140 L1080 420 L0 420Z" fill="url(#g1)" opacity=".75"/>
<path d="M330 70 L300 108 L322 100 L338 118 L356 96Z M820 100 L792 136 L812 128 L830 146 L846 124Z" fill="#dbe8f5" opacity=".85"/>
<path d="M0 330 L90 250 L170 320 L290 200 L400 300 L520 230 L640 320 L760 240 L880 310 L1000 250 L1080 300 L1080 420 L0 420Z" fill="url(#g2)"/></svg>`;

const badges = `<div class="badges"><img src="${appleB}"><img class="gp" src="${googleB}"></div>`;
const body = KIND === 'title'
  ? `<div class="mid"><h2>${em(TITLE)}</h2>${SUB ? `<p class="sub">${SUB}</p>` : ''}</div>`
  : `<div class="stack"><img class="icon" src="${icon}"><h1>SkiWithMe</h1><p class="slogan">YOUR MOUNTAIN. YOUR CREW.</p>
     ${BIG ? `<p class="big">${em(BIG)}</p>` : ''}<p class="line">${em(LINE)}</p>${badges}</div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Bowlby One'; src: url(${font}) format('woff2'); }
html, body { margin: 0; width: 540px; height: 960px; overflow: hidden; }
body { background: radial-gradient(ellipse 90% 70% at 50% 28%, #163a5c 0%, #0a2340 45%, #020d1c 100%); color: #fff;
  font-family: 'Montserrat', 'Nunito Sans', 'DejaVu Sans', system-ui, sans-serif; position: relative; }
.stars { position: absolute; inset: 0; background-image: radial-gradient(1.2px 1.2px at 12% 18%, #fff8 50%, transparent 51%), radial-gradient(1px 1px at 34% 9%, #fff6 50%, transparent 51%),
  radial-gradient(1.4px 1.4px at 71% 14%, #fff9 50%, transparent 51%), radial-gradient(1px 1px at 88% 26%, #fff6 50%, transparent 51%), radial-gradient(1px 1px at 55% 22%, #fff5 50%, transparent 51%),
  radial-gradient(1.2px 1.2px at 22% 31%, #fff5 50%, transparent 51%), radial-gradient(1px 1px at 80% 6%, #fff7 50%, transparent 51%); animation: fade 1.2s ease both; }
.peaks { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 210px; animation: rise 1.1s cubic-bezier(.2,.7,.2,1) both; }
.stack { position: absolute; left: 0; right: 0; top: 190px; text-align: center; }
.icon { width: 132px; height: 132px; border-radius: 30px; box-shadow: 0 10px 34px rgba(0,0,0,.5); animation: pop .7s cubic-bezier(.2,.8,.25,1.25) both; }
h1 { margin: 18px 0 0; font: 400 58px/1 'Bowlby One', sans-serif; letter-spacing: .5px; color: #fff; text-shadow: 0 0 1px #3ee6c4, 0 3px 0 #0b6f63, 0 6px 18px rgba(0,0,0,.5);
  animation: up .7s cubic-bezier(.2,.7,.2,1) .15s both; }
.slogan { margin: 12px 0 0; font-size: 13.5px; font-weight: 800; letter-spacing: 3.4px; color: #3ee6c4; animation: up .7s ease .3s both; }
.big { margin: 30px 18px 0; font: 400 34px/1.12 'Bowlby One', sans-serif; animation: up .7s ease .45s both; }
.line { margin: 22px 26px 0; font-size: 19px; font-weight: 800; line-height: 1.3; color: #eaf3fb; animation: up .7s ease .55s both; }
.big + .line { margin-top: 12px; font-size: 17px; color: #b9cadb; }
em { font-style: normal; color: #3ee6c4; }
.badges { display: flex; justify-content: center; gap: 16px; margin-top: 26px; animation: up .7s ease .7s both; }
.badges img { height: 50px; }
.mid { position: absolute; left: 22px; right: 22px; top: 0; bottom: 120px; display: flex; flex-direction: column; justify-content: center; text-align: center; }
h2 { margin: 0; font: 400 50px/1.1 'Bowlby One', sans-serif; text-shadow: 0 4px 18px rgba(0,0,0,.5); animation: up .8s cubic-bezier(.2,.7,.2,1) .1s both; }
.sub { margin: 18px 0 0; font-size: 20px; font-weight: 700; color: #b9cadb; animation: up .8s ease .35s both; }
@keyframes up { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
@keyframes pop { from { opacity: 0; transform: scale(.6); } to { opacity: 1; transform: none; } }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes rise { from { transform: translateY(60px); } to { transform: none; } }
</style></head><body><div class="stars"></div>${peaks}${body}</body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
  for (let f = 0; f < FRAMES; f++) {
    await page.evaluate((ms) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; } }, (f / FPS) * 1000);
    writeFileSync(join(OUT, `${String(f).padStart(4, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 92 }));
  }
  console.log(`card: ${FRAMES} frames in ${OUT}`);
} finally { await browser.close(); }
