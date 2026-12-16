#!/usr/bin/env node
// The group-chat opener for the launch ads: a generic chat screen (our own neutral design, not any messaging app's
// look) where the friends' messages come in one by one, then the viewer types a reply letter by letter and deletes
// it again without sending. Phone-shaped frames (886 x 1920 by default) to play on phone3d.mjs's screen.
//
//   node tools/store/promo/chat.mjs --out <dir> [--secs 3.4] [--fps 60] [--w 443]
//        [--msg "Maya|where'd you guys go?" --msg ...] [--reply "hang on, which r"]
/* global document */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const all = (k) => args.flatMap((a, i) => (a === k ? [args[i + 1]] : []));
const OUT = opt('--out'), SECS = +opt('--secs', '3.4'), FPS = +opt('--fps', '60'), W = +opt('--w', '443'), H = 960;
if (!OUT) { console.error('usage: chat.mjs --out <dir>'); process.exit(1); }
const MSGS = (all('--msg').length ? all('--msg') : ["Maya|where'd you guys go?", "Sam|we're on the other run", 'Jo|which one??']).map((m) => m.split('|'));
const REPLY = opt('--reply', 'hang on, which r'), NOREPLY = !REPLY;
const COLOR = { Maya: '#ff2d92', Sam: '#ff9f0a', Jo: '#34c759', Ben: '#af52de' };
const emoji = 'Noto Color Emoji';
const mont = `data:font/woff2;base64,${readFileSync('node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2').toString('base64')}`;

// timing (seconds): each message after the last, then typing, a pause, and deleting
const T_MSG = opt('--times', '0.15,0.75,1.3').split(',').map(Number), T_TYPE = +opt('--type-at', '1.75'), CPS = 16, T_PAUSE = 0.35, DPS = 26;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Montserrat'; src: url(${mont}) format('woff2'); font-weight: 100 900; }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
body { background: linear-gradient(180deg, #f4f6f9, #eceff4); font-family: 'Montserrat', '${emoji}', sans-serif; color: #14202e; }
.top { position: absolute; left: 0; right: 0; top: 0; height: 128px; background: rgba(255,255,255,.92); border-bottom: 1px solid #dde3ea;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: 12px; box-sizing: border-box; }
.faces { display: flex; } .faces i { width: 30px; height: 30px; border-radius: 50%; border: 2px solid #fff; margin-left: -8px; display: grid; place-items: center;
  font: 700 12px 'Montserrat'; color: #fff; font-style: normal; }
.top b { margin-top: 6px; font-size: 18px; font-weight: 700; } .top small { font-size: 11px; color: #6b7a8a; }
.list { position: absolute; left: 14px; right: 14px; bottom: 96px; display: flex; flex-direction: column; gap: 10px; }
.msg { align-self: flex-start; max-width: 74%; opacity: 0; transform: translateY(10px) scale(.96); transform-origin: left bottom; }
.msg .who { font-size: 16px; font-weight: 700; margin: 0 0 3px 12px; }
.msg .b { background: #fff; border-radius: 24px 24px 24px 7px; padding: 15px 19px; font-size: 27px; font-weight: 500; line-height: 1.3; box-shadow: 0 1px 2px rgba(20,32,46,.08); }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 84px; background: rgba(255,255,255,.95); border-top: 1px solid #dde3ea; padding: 12px 14px 30px; box-sizing: border-box; display: flex; gap: 10px; }
.field { flex: 1; border: 1.5px solid #cfd8e2; border-radius: 22px; padding: 10px 15px; font-size: 23px; font-weight: 500; color: #14202e; min-height: 20px; white-space: pre; }
.field.empty::before { content: 'Message'; color: #9aa7b4; }
.caret { display: inline-block; width: 2px; height: 25px; background: #0b84ff; vertical-align: -3px; margin-left: 1px; }
.send { width: 40px; height: 40px; border-radius: 50%; background: #c9d2dc; display: grid; place-items: center; color: #fff; font-weight: 800; }
.send.on { background: #0f7a6a; }
</style></head><body>
<div class="top"><div class="faces">${['Maya', 'Sam', 'Jo'].map((n) => `<i style="background:${COLOR[n]}">${n[0]}</i>`).join('')}</div><b>Saturday crew</b><small>4 people</small></div>
<div class="list">${MSGS.map(([who, text], i) => `<div class="msg" id="m${i}"><p class="who" style="color:${COLOR[who] || '#445'}">${esc(who)}</p><div class="b">${esc(text)}</div></div>`).join('')}</div>
<div class="bar"><div class="field empty" id="f"></div><div class="send" id="s">↑</div></div>
</body></html>`;

const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await page.setContent(html); await page.evaluate(() => document.fonts.ready);
  rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, 'fps.txt'), String(FPS));
  const N = Math.round(SECS * FPS), typedEnd = T_TYPE + REPLY.length / CPS, delStart = typedEnd + T_PAUSE;
  for (let f = 0; f < N; f++) {
    const t = f / FPS;
    const shown = Math.max(0, t < typedEnd ? Math.floor((t - T_TYPE) * CPS) : t < delStart ? REPLY.length : REPLY.length - Math.floor((t - delStart) * DPS));
    const text = NOREPLY || t < T_TYPE ? '' : REPLY.slice(0, Math.max(0, Math.min(REPLY.length, shown)));
    await page.evaluate(([t, T_MSG, text, blink]) => {
      T_MSG.forEach((at, i) => { const el = document.getElementById('m' + i); if (!el) return; const k = Math.max(0, Math.min(1, (t - at) / 0.28)), e = 1 - Math.pow(1 - k, 3);
        el.style.opacity = e; el.style.transform = `translateY(${10 * (1 - e)}px) scale(${0.96 + 0.04 * e})`; });
      const f = document.getElementById('f'); f.classList.toggle('empty', !text);
      f.innerHTML = text ? text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + (blink ? '<span class="caret"></span>' : '') : (blink ? '<span class="caret"></span>' : '');
      document.getElementById('s').classList.toggle('on', !!text);
    }, [t, T_MSG, text, Math.floor(t * 2.2) % 2 === 0 || (t > T_TYPE && t < delStart + 1)]);
    writeFileSync(join(OUT, `${String(f).padStart(4, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 93 }));
  }
  console.log(`chat: ${N} frames in ${OUT} (typed to ${typedEnd.toFixed(2)} s, deleted from ${delStart.toFixed(2)} s)`);
  void ease;
} finally { await browser.close(); }
