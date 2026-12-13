#!/usr/bin/env node
// A phone showing one of the app's real screens, moving on a see-through layer (PNG frames, 1080 x 1920, 60 fps; PROMO_FPS changes it)
// for montage.py to lay over a (blurred) flyover. The screens are the raw store pictures (design/store/.raw/iphone,
// made by tools/store/shots.mjs --raw), never mock-ups.
//
//   node tools/store/promo/phone.mjs --screen <png> --out <dir> [--secs 3.8] [--enter up|left|right|fade|none]
//        [--size 0.74] [--y 0.56] [--tilt 8] [--zoom "fx,fy,scale"] [--zoom-at 1.2] [--exit]
//
// --size is the phone's height as a share of the frame; --y where its centre sits (0 top, 1 bottom). --tilt turns it
// a few degrees in 3D and lets it turn back slowly while on screen. --zoom pushes in on a point of the screen (fx, fy
// as shares of the screen) from --zoom-at seconds, to show the detail that matters. --exit drops it out at the end.
/* global document */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const SCREEN = opt('--screen'), OUT = opt('--out'), SECS = +opt('--secs', '3.8'), ENTER = opt('--enter', 'up');
// kept inside what TikTok, Reels and Shorts leave visible: below the title band (27% down) and above the caption and
// username area (bottom 22%); a bigger or lower phone is shrunk and moved to fit
const SAFE_TOP = 0.27, SAFE_BOT = 0.78;
let SIZE = Math.min(+opt('--size', '0.74'), SAFE_BOT - SAFE_TOP), Y = +opt('--y', '0.56');
Y = Math.min(Math.max(Y, SAFE_TOP + SIZE / 2), SAFE_BOT - SIZE / 2);
const TILT = +opt('--tilt', '8'), EXIT = args.includes('--exit');
const ZOOM = opt('--zoom', ''), ZAT = +opt('--zoom-at', '1.2');
if (!SCREEN || !OUT) { console.error('usage: phone.mjs --screen <png> --out <dir> [...]'); process.exit(1); }
const FPS = +(process.env.PROMO_FPS || 60), FRAMES = Math.round(SECS * FPS);  // 60 fps: smooth motion (the flyovers are 30 and are shown twice each)
const img = `data:image/${SCREEN.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(SCREEN).toString('base64')}`;
const H = 960 * SIZE, W = H * (1320 / 2868) + 18;          // the screen's own shape plus the bezel
const [fx, fy, zs] = ZOOM ? ZOOM.split(',').map(Number) : [0.5, 0.5, 1];
const enter = { up: 'translate3d(0, 420px, 0)', left: 'translate3d(-520px, 0, 0)', right: 'translate3d(520px, 0, 0)', fade: 'scale(.94)', none: 'none' }[ENTER];

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
html, body { margin: 0; width: 540px; height: 960px; overflow: hidden; background: transparent; }
.stage { position: absolute; inset: 0; perspective: 1400px; }
.ph { position: absolute; left: 50%; top: ${Y * 100}%; width: ${W}px; height: ${H}px; margin: ${-H / 2}px 0 0 ${-W / 2}px;
  animation: in .9s cubic-bezier(.16,.84,.24,1) both${EXIT ? `, out .55s cubic-bezier(.6,0,.8,.4) ${(SECS - 0.55).toFixed(2)}s forwards` : ''}; }
.tilt { width: 100%; height: 100%; transform-style: preserve-3d; animation: turn ${SECS}s cubic-bezier(.3,.1,.3,1) both; }
.body { position: absolute; inset: 0; border-radius: ${H * 0.085}px; background: linear-gradient(145deg, #3a3f47, #0c0e12 40%, #1d2026);
  box-shadow: 0 30px 70px rgba(0,0,0,.55), 0 8px 22px rgba(0,0,0,.4), inset 0 0 0 1.5px #5a606a; }
.scr { position: absolute; inset: 9px; border-radius: ${H * 0.075}px; overflow: hidden; background: #000; }
.scr img { width: 100%; height: 100%; display: block; transform-origin: ${fx * 100}% ${fy * 100}%; ${ZOOM ? `animation: zoom 1.6s cubic-bezier(.45,0,.2,1) ${ZAT}s both;` : ''} }
.isl { position: absolute; top: ${9 + H * 0.014}px; left: 50%; width: ${W * 0.3}px; height: ${H * 0.032}px; margin-left: ${-W * 0.15}px; border-radius: 99px; background: #000; }
.glare { position: absolute; inset: 9px; border-radius: ${H * 0.075}px; background: linear-gradient(115deg, rgba(255,255,255,.12) 0%, rgba(255,255,255,0) 32%); pointer-events: none; }
@keyframes in { from { opacity: 0; transform: ${enter}; } to { opacity: 1; transform: none; } }
@keyframes out { to { opacity: 0; transform: translate3d(0, 380px, 0); } }
@keyframes turn { from { transform: rotateY(${TILT}deg) rotateX(${TILT * 0.4}deg); } to { transform: rotateY(${-TILT * 0.35}deg) rotateX(${TILT * 0.15}deg); } }
@keyframes zoom { from { transform: none; } to { transform: scale(${zs}); } }
</style></head><body><div class="stage"><div class="ph"><div class="tilt"><div class="body"></div><div class="scr"><img src="${img}"></div><div class="isl"></div><div class="glare"></div></div></div></div></body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await page.setContent(html);
  await page.waitForFunction(() => document.querySelector('img').complete);
  rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, 'fps.txt'), String(FPS));
  for (let f = 0; f < FRAMES; f++) {
    await page.evaluate((ms) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; } }, (f / FPS) * 1000);
    writeFileSync(join(OUT, `${String(f).padStart(4, '0')}.png`), await page.screenshot({ type: 'png', omitBackground: true }));
  }
  console.log(`phone: ${FRAMES} frames in ${OUT}`);
} finally { await browser.close(); }
