#!/usr/bin/env node
// Moving titles for the promo videos, drawn on a see-through background (PNG frames, 1080 x 1920, 60 fps; PROMO_FPS changes it) so
// montage.py can lay them over any footage. One title per run:
//
//   node tools/store/promo/text.mjs --out <dir> --secs 1.9 --style punch|kicker|lower|count|stamp|badges
//        --text "Every run. *Every lift.*" [--sub "small line"] [--kick "SMALL CAPS"] [--pos top|mid|low]
//        [--to 211] [--hold]          (count: counts up to --to; --hold keeps it on screen, no fade out at the end)
//
// punch: big words that pop in one after another. kicker: a small teal line over a big one. lower: a name bar that
// slides in at the bottom left (mountain name and region). count: a number that counts up. stamp: a tilted offer
// badge. badges: the App Store and Google Play badges. *Teal* marks words in the brand colour.
/* global document */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const flag = (k) => args.includes(k);
const OUT = opt('--out'), SECS = +opt('--secs', '1.9'), STYLE = opt('--style', 'punch'), POS = opt('--pos', 'mid');
const CHIPS = opt('--chips', ''), TEXT = opt('--text', ''), SUB = opt('--sub', ''), KICK = opt('--kick', ''), TO = +opt('--to', '0'), HOLD = flag('--hold');
if (!OUT) { console.error('usage: text.mjs --out <dir> --style punch|kicker|lower|count|stamp|badges --text "..."'); process.exit(1); }
const FPS = +(process.env.PROMO_FPS || 60), FRAMES = Math.round(SECS * FPS);  // 60 fps: smooth motion (the flyovers are 30 and are shown twice each)
const here = dirname(new URL(import.meta.url).pathname);
const CSSW = +(process.env.PROMO_CSSW || 540);   // 443 for an App Store preview (886 x 1920)
const b64 = (f) => readFileSync(f).toString('base64');
const font = `data:font/woff2;base64,${b64('public/fonts/bowlby-one.woff2')}`;
// the app's own Montserrat, as in the flyovers (without it the small lines fell back to a plain system font)
const mont = `data:font/woff2;base64,${b64('node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2')}`;
const appleB = `data:image/png;base64,${b64(join(here, '.apple_110.png'))}`, googleB = `data:image/png;base64,${b64(join(here, '.google_trim.png'))}`;
// words one by one, keeping *teal* spans: each word gets its own delay
const words = (s, d0, step) => {
  let i = 0, teal = false;
  return s.split(/(\s+)/).map((w) => {
    if (/^\s+$/.test(w)) return w === '\n' ? '<br>' : ' ';
    let out = '';
    for (const part of w.split(/(\*)/)) { if (part === '*') { teal = !teal; continue; } if (part) out += teal ? `<em>${part}</em>` : part; }
    return `<span class="w" style="animation-delay:${(d0 + step * i++).toFixed(2)}s">${out}</span>`;
  }).join('');
};
const em = (s) => s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
// framed like the flyovers: titles sit in a band near the top over a dark fade from the top edge ('top', 'mid'),
// or above a fade from the bottom edge ('low'); a percentage keeps its place with the softer glow behind it
const BAND = { top: '128px', mid: '128px', low: '64%' };  // 128 px = 256 px in the video: clear of the apps' top bar
const top = BAND[POS] || POS;
const scrim = POS === 'low' || STYLE === 'lower' ? '<div class="scrim b"></div>' : (BAND[POS] ? '<div class="scrim t"></div>' : '');

let body = '';
if (STYLE === 'punch') body = `<div class="blk" style="top:${top}"><h2>${words(TEXT, 0.05, 0.12)}</h2>${SUB ? `<p class="sub">${em(SUB)}</p>` : ''}</div>`;
// quiet: one short line, the way a friend would say it: Montserrat, sentence case, a slow fade, no pop-in, low left
else if (STYLE === 'quiet') body = `<div class="quiet" style="top:${top === '128px' ? '66%' : top}"><p>${em(TEXT)}</p>${SUB ? `<span>${em(SUB)}</span>` : ''}</div>`;
else if (STYLE === 'kicker') body = `<div class="blk" style="top:${top}"><p class="kick">${KICK}</p><h2 class="slide">${em(TEXT)}</h2>${SUB ? `<p class="sub">${em(SUB)}</p>` : ''}</div>`;
else if (STYLE === 'lower') body = `<div class="lower"><i></i><div><b>${em(TEXT)}</b><span>${SUB}</span></div></div>`;
else if (STYLE === 'count') body = `<div class="blk" style="top:${top}"><p class="kick">${KICK}</p><h2 class="num" id="n">0</h2><p class="sub big">${em(TEXT)}</p></div>`;
else if (STYLE === 'stamp') body = `<div class="blk" style="top:${top}"><div class="stamp"><p>${KICK || 'LIMITED OFFER'}</p><h2>${em(TEXT)}</h2>${SUB ? `<span>${em(SUB)}</span>` : ''}</div></div>`;
else if (STYLE === 'big') body = `<div class="blk" style="top:${top}"><h2 class="huge">${em(TEXT)}</h2></div>`;
else if (STYLE === 'reveal') body = `<div class="blk" style="top:${top}"><p class="kick">${KICK}</p><h2 class="rv">${em(TEXT)}</h2>${SUB ? `<p class="reg">${SUB}</p>` : ''}
  <div class="chips">${CHIPS.split(';').filter(Boolean).map((c, i) => { const [v, l] = c.split(':'); return `<div class="chip" style="animation-delay:${0.45 + i * 0.12}s"><b>${v}</b><span>${l}</span></div>`; }).join('')}</div></div>`;
else if (STYLE === 'vs') {
  // two mountains stacked: --text "A|B" --sub "region A|region B" --chips "v:L;v:L|v:L;v:L"
  const [na, nb] = TEXT.split('|'), [ra, rb] = SUB.split('|'), [ca, cb] = CHIPS.split('|');
  const half = (n, r, c, y, d) => `<div class="blk vsb" style="top:${y}"><h2 class="rv" style="animation-delay:${d}s">${em(n)}</h2><p class="reg" style="animation-delay:${d + 0.2}s">${r || ''}</p>
    <div class="chips">${(c || '').split(';').filter(Boolean).map((x, i) => { const [v, l] = x.split(':'); return `<div class="chip" style="animation-delay:${d + 0.4 + i * 0.12}s"><b>${v}</b><span>${l}</span></div>`; }).join('')}</div></div>`;
  body = half(na, ra, ca, '13.5%', 0) + half(nb, rb, cb, '55.5%', 0.35) + `<div class="vs"><span>VS</span></div>`;
}
else if (STYLE === 'line') {
  // words fade in one by one; *teal* may span several words
  let on = false;
  const ws = TEXT.replace(/<br>/g, ' <br> ').split(/ +/).map((w, i) => {
    if (w === '<br>') return w;
    const start = /^[“"]?\*/.test(w), end = w.endsWith('*') || /\*[.,!?…”"]+$/.test(w);
    if (start) on = true;
    const html = `<span class="lw" style="animation-delay:${(0.1 + i * 0.07).toFixed(2)}s">${on ? `<em>${w.replace(/\*/g, '')}</em>` : w.replace(/\*/g, '')}</span>`;
    if (end) on = false;
    return html;
  });
  body = `<div class="blk" style="top:${top}"><p class="line">${ws.join(' ')}</p></div>`;
}
else if (STYLE === 'badges') body = `<div class="blk" style="top:${top}">${TEXT ? `<p class="sub big">${em(TEXT)}</p>` : ''}<div class="badges"><img src="${appleB}"><img src="${googleB}"></div></div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Bowlby One'; src: url(${font}) format('woff2'); }
@font-face { font-family: 'Montserrat'; src: url(${mont}) format('woff2'); font-weight: 100 900; }
html, body { margin: 0; width: ${CSSW}px; height: 960px; overflow: hidden; background: transparent; }
body { color: #fff; font-family: 'Montserrat', sans-serif; }
.quiet { position: absolute; left: 44px; right: 60px; animation: qin .9s cubic-bezier(.25,.6,.2,1) both; }
.quiet p { margin: 0; font: 600 34px/1.18 'Montserrat', sans-serif; letter-spacing: -.2px; color: #fff; text-shadow: 0 2px 18px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.4); }
.quiet span { display: block; margin-top: 10px; font: 500 16px/1.3 'Montserrat', sans-serif; color: rgba(255,255,255,.86); text-shadow: 0 1px 10px rgba(0,0,0,.6); }
.quiet em { color: #fff; }
@keyframes qin { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.scrim { position: absolute; left: 0; right: 0; z-index: -2; animation: fade .5s ease both; }
.scrim.t { top: 0; height: 36%; background: linear-gradient(180deg, rgba(3,11,22,.82), rgba(3,11,22,0)); }
.scrim.b { bottom: 0; height: 40%; background: linear-gradient(0deg, rgba(3,11,22,.78), rgba(3,11,22,0)); }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
#all { position: absolute; inset: 0; ${HOLD ? '' : `animation: out .35s ease ${(SECS - 0.35).toFixed(2)}s both;`} }
em { font-style: normal; color: #3ee6c4; }
.blk { position: absolute; left: 70px; right: 70px; text-align: center; }  /* clear of the like/comment/share column on the right */
h2 { margin: 0; font: 400 54px/1.06 'Bowlby One', sans-serif; letter-spacing: .5px; text-shadow: 0 3px 0 rgba(2,12,24,.9), 0 6px 18px rgba(0,0,0,.55); }
.w { display: inline-block; animation: pop .5s cubic-bezier(.2,.9,.25,1.3) both; }
.kick + h2 { font-size: 48px; }
body.framed .blk::before { display: none; }
.blk::before { content: ''; position: absolute; left: -60px; right: -60px; top: -70px; bottom: -70px; z-index: -1;
  background: radial-gradient(ellipse 60% 50% at 50% 50%, rgba(2,10,20,.62), rgba(2,10,20,0) 72%); animation: up .4s ease both; }
.slide { animation: up .6s cubic-bezier(.2,.7,.2,1) .18s both; }
.kick { margin: 0 0 10px; font-size: 15px; font-weight: 800; letter-spacing: 3px; color: #3ee6c4; text-shadow: 0 2px 10px rgba(0,0,0,.7); animation: up .5s ease both; }
.sub { margin: 16px 0 0; font-size: 21px; font-weight: 800; line-height: 1.3; color: #eef5fb; text-shadow: 0 2px 12px rgba(0,0,0,.8); animation: up .6s ease .45s both; }
.sub.big { font-size: 26px; }
.num, .kick + h2.num { font-size: 132px; line-height: 1; color: #fff; }
.lower { position: absolute; left: 26px; bottom: 245px; display: flex; gap: 12px; align-items: stretch; animation: slide .6s cubic-bezier(.2,.7,.2,1) both; }
.lower i { width: 6px; border-radius: 3px; background: #3ee6c4; box-shadow: 0 0 14px #3ee6c4aa; }
.lower b { display: block; font: 400 38px/1.05 'Bowlby One', sans-serif; text-shadow: 0 3px 0 rgba(2,12,24,.9), 0 5px 14px rgba(0,0,0,.6); }
.lower span { display: block; margin-top: 6px; font-size: 15px; font-weight: 900; letter-spacing: 3.5px; text-transform: uppercase; color: #dfe9f3; text-shadow: 0 2px 8px rgba(0,0,0,.8); }
.stamp { display: inline-block; padding: 22px 30px 24px; border-radius: 26px; background: linear-gradient(160deg, #0f3a5c, #05182c); border: 3px solid #3ee6c4;
  box-shadow: 0 0 40px rgba(62,230,196,.45), 0 14px 40px rgba(0,0,0,.5); transform: rotate(-4deg); animation: stamp .55s cubic-bezier(.2,.9,.3,1.35) both; }
.stamp p { margin: 0 0 8px; font-size: 15px; font-weight: 900; letter-spacing: 4px; color: #3ee6c4; }
.stamp h2 { font-size: 40px; }
.stamp span { display: block; margin-top: 10px; font-size: 18px; font-weight: 800; color: #cfe0ee; }
.badges { display: flex; justify-content: center; gap: 16px; margin-top: 20px; animation: up .6s ease .3s both; }
.badges img { height: 54px; filter: drop-shadow(0 6px 16px rgba(0,0,0,.5)); }
.vsb .rv { font-size: 44px; line-height: 1.02; }
.vsb .chips { gap: 9px; } .vsb .chip { min-width: 92px; padding: 9px 8px 8px; } .vsb .chip b { font-size: 27px; }
.vs { position: absolute; left: 50%; top: 49.5%; width: 92px; height: 92px; margin: -46px 0 0 -46px; border-radius: 50%; background: #3ee6c4; color: #04223a;
  display: flex; align-items: center; justify-content: center; font: 400 34px 'Bowlby One', sans-serif; box-shadow: 0 0 0 6px rgba(4,20,36,.85), 0 10px 30px rgba(0,0,0,.5);
  animation: stamp2 .5s cubic-bezier(.2,.9,.3,1.3) .2s both; }
.line { margin: 0; font-size: 40px; font-weight: 800; text-shadow: 0 2px 0 rgba(2,12,24,.8), 0 4px 16px rgba(0,0,0,.6); line-height: 1.25; letter-spacing: -.3px; text-shadow: 0 3px 18px rgba(0,0,0,.75), 0 1px 3px rgba(0,0,0,.6); }
.lw { display: inline-block; animation: soft .7s ease both; }
@keyframes soft { from { opacity: 0; transform: translateY(10px); filter: blur(4px); } to { opacity: 1; transform: none; filter: none; } }
.huge { font-size: 170px; line-height: 1; animation: stamp2 .5s cubic-bezier(.2,.9,.3,1.3) both; }
@keyframes stamp2 { from { opacity: 0; transform: scale(1.8); } to { opacity: 1; transform: none; } }
.rv { font-size: 62px; animation: pop .55s cubic-bezier(.2,.9,.25,1.3) .1s both; }
.reg { margin: 8px 0 0; font-size: 17px; font-weight: 900; letter-spacing: 4px; text-transform: uppercase; color: #dfe9f3; text-shadow: 0 2px 8px rgba(0,0,0,.7); animation: up .5s ease .3s both; }
.chips { display: flex; justify-content: center; gap: 12px; margin-top: 26px; }
.chip { min-width: 108px; padding: 10px 12px 9px; border-radius: 16px; background: rgba(4,20,36,.8); border: 2px solid rgba(62,230,196,.75); box-shadow: 0 6px 20px rgba(0,0,0,.35); animation: pop .6s cubic-bezier(.2,.8,.25,1.2) both; }
.chip b { display: block; font-size: 30px; font-weight: 900; line-height: 1; }
.chip span { display: block; margin-top: 5px; font-size: 11px; font-weight: 800; letter-spacing: 1.6px; color: #3ee6c4; }
@keyframes pop { from { opacity: 0; transform: translateY(18px) scale(.7); } to { opacity: 1; transform: none; } }
@keyframes up { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
@keyframes slide { from { opacity: 0; transform: translateX(-40px); } to { opacity: 1; transform: none; } }
@keyframes stamp { from { opacity: 0; transform: rotate(-14deg) scale(1.6); } to { opacity: 1; transform: rotate(-4deg); } }
@keyframes out { from { opacity: 1; } to { opacity: 0; } }
</style></head><body class="${scrim ? 'framed' : ''}"><div id="all">${scrim}${body}</div></body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
try {
  const page = await browser.newPage({ viewport: { width: CSSW, height: 960 }, deviceScaleFactor: 2 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, 'fps.txt'), String(FPS));
  for (let f = 0; f < FRAMES; f++) {
    await page.evaluate(([ms, to, dur]) => {
      for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; }
      const n = document.getElementById('n');
      if (n) { const k = Math.min(1, ms / (dur * 1000)); n.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US'); }
    }, [(f / FPS) * 1000, TO, +opt('--count-secs', Math.min(1.2, SECS * 0.6))]);
    writeFileSync(join(OUT, `${String(f).padStart(4, '0')}.png`), await page.screenshot({ type: 'png', omitBackground: true }));
  }
  console.log(`text: ${FRAMES} frames in ${OUT}`);
} finally { await browser.close(); }
