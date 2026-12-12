#!/usr/bin/env node
// Still pictures for social posts: a feed post (1080 x 1350), a story (1080 x 1920) or a square (1080 x 1080), from a
// real frame of the app's 3D map (or a screen on a phone), a headline and the store badges.
//
//   node tools/store/promo/poster.mjs --out <file.jpg> [--size post|story|square] [--bg <frame.jpg>] [--blur]
//        [--kick "SMALL CAPS"] [--title "Big *teal* words"] [--sub "line"] [--stamp "FIRST 100"] [--phone <screen>]
//        [--badges] [--logo] [--num "01"] [--foot "small print"] [--title-at top|mid|bottom]
/* global document */
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const flag = (k) => args.includes(k);
const OUT = opt('--out'); if (!OUT) { console.error('usage: poster.mjs --out <file.jpg> [...]'); process.exit(1); }
const [W, H] = { post: [540, 675], story: [540, 960], square: [540, 540] }[opt('--size', 'post')];
const here = dirname(new URL(import.meta.url).pathname);
const uri = (f) => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(f).toString('base64')}`;
const em = (s) => s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
const BG = opt('--bg'), PHONE = opt('--phone'), AT = opt('--title-at', 'top');
const KICK = opt('--kick', ''), TITLE = opt('--title', ''), SUB = opt('--sub', ''), STAMP = opt('--stamp', ''), NUM = opt('--num', ''), FOOT = opt('--foot', '');
const font = uri('public/fonts/bowlby-one.woff2').replace('image/jpeg', 'font/woff2');
const ph = H * (PHONE ? (AT === 'top' ? 0.58 : 0.6) : 0), pw = ph * (1320 / 2868) + 14;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Bowlby One'; src: url(${font}) format('woff2'); }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
body { position: relative; color: #fff; font-family: 'Montserrat', 'Nunito Sans', 'DejaVu Sans', system-ui, sans-serif;
  background: radial-gradient(ellipse 90% 70% at 50% 28%, #163a5c 0%, #0a2340 45%, #020d1c 100%); }
.bg { position: absolute; inset: 0; background: url(${BG ? uri(BG) : ''}) center / cover; ${flag('--blur') ? 'filter: blur(10px) brightness(.8) saturate(1.1); transform: scale(1.08);' : ''} }
.shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(2,10,20,.78) 0%, rgba(2,10,20,.15) 34%, rgba(2,10,20,.1) 58%, rgba(2,10,20,.85) 100%); }
em { font-style: normal; color: #3ee6c4; }
.top { z-index: 1; position: absolute; left: 30px; right: 30px; text-align: center; ${AT === 'bottom' ? 'bottom: 150px;' : AT === 'mid' ? 'top: 50%; transform: translateY(-60%);' : 'top: 44px;'} }
.top::before { content: ''; position: absolute; left: -80px; right: -80px; top: -60px; bottom: -60px; z-index: -1;
  background: radial-gradient(ellipse 58% 52% at 50% 50%, rgba(2,10,20,.72), rgba(2,10,20,0) 75%); }
.kick { margin: 0 0 10px; font-size: 14px; font-weight: 900; letter-spacing: 4px; color: #3ee6c4; }
h1 { margin: 0; font: 400 ${TITLE.length > 34 ? 36 : 44}px/1.08 'Bowlby One', sans-serif; text-shadow: 0 4px 18px rgba(0,0,0,.6); }
.sub { margin: 12px 0 0; font-size: 17px; font-weight: 800; line-height: 1.35; color: #e6eef6; text-shadow: 0 2px 10px rgba(0,0,0,.7); }
.num { position: absolute; top: 26px; left: 30px; font: 400 22px 'Bowlby One'; color: #3ee6c4; }
.stamp { display: inline-block; margin-top: 18px; padding: 10px 18px; border: 2.5px solid #3ee6c4; border-radius: 14px; background: rgba(4,20,36,.8);
  font: 400 22px 'Bowlby One'; transform: rotate(-3deg); box-shadow: 0 0 26px rgba(62,230,196,.4); }
.phone { position: absolute; left: 50%; ${AT === 'top' ? `bottom: ${H * 0.1}px` : `top: ${H * 0.06}px`}; width: ${pw}px; height: ${ph}px; margin-left: ${-pw / 2}px;
  border-radius: ${ph * 0.085}px; background: linear-gradient(145deg, #3a3f47, #0c0e12 40%, #1d2026); box-shadow: 0 24px 60px rgba(0,0,0,.6), inset 0 0 0 1.5px #5a606a;
  transform: rotate(-4deg); }
.phone img { position: absolute; inset: 7px; width: calc(100% - 14px); height: calc(100% - 14px); border-radius: ${ph * 0.075}px; }
.foot { position: absolute; left: 0; right: 0; bottom: 22px; text-align: center; }
.badges { display: flex; justify-content: center; gap: 12px; }
.badges img { height: 40px; }
.logo { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 14px; font: 400 22px 'Bowlby One'; }
.logo img { width: 38px; height: 38px; border-radius: 9px; }
.small { margin-top: 10px; font-size: 10.5px; font-weight: 700; color: #9fb3c6; }
</style></head><body>${BG ? '<div class="bg"></div><div class="shade"></div>' : ''}
${PHONE ? `<div class="phone"><img src="${uri(PHONE)}"></div>` : ''}
${NUM ? `<div class="num">${NUM}</div>` : ''}
<div class="top">${KICK ? `<p class="kick">${KICK}</p>` : ''}${TITLE ? `<h1>${em(TITLE)}</h1>` : ''}${SUB ? `<p class="sub">${em(SUB)}</p>` : ''}${STAMP ? `<div class="stamp">${em(STAMP)}</div>` : ''}</div>
<div class="foot">${flag('--logo') ? `<div class="logo"><img src="${uri('design/logo.png')}">SkiWithMe</div>` : ''}
${flag('--badges') ? `<div class="badges"><img src="${uri(join(here, '.apple_110.png'))}"><img src="${uri(join(here, '.google_trim.png'))}"></div>` : ''}
${FOOT ? `<div class="small">${FOOT}</div>` : ''}</div></body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  mkdirSync(dirname(OUT), { recursive: true });
  await page.screenshot({ path: OUT, type: 'jpeg', quality: 93 });
  console.log(OUT);
} finally { await browser.close(); }
