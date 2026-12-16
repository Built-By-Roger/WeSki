#!/usr/bin/env node
// The group chat for the v05 story: a generic chat screen (our own neutral design, not any messaging app's look) run
// from a timeline. Each friend's message comes after their typing dots; the viewer types at a human pace (uneven,
// slower after spaces and commas), can hold delete to clear it all, and sends. Phone-shaped frames (886 x 1920) to
// play on phone3d.mjs's screen; one render holds the whole chat, and the cut takes windows of it.
//
//   node tools/store/promo/chatstory.mjs --out <dir> [--fps 60] [--secs 22]
//        --ev "1.4|Maya|where'd you guys go?"     a friend's message at 1.4 s, their typing dots for the 1.1 s before
//        --ev "5.2|type|I'm at the bottom..."     the viewer starts typing this at 5.2 s
//        --ev "12|del"                            holds delete from 12 s until the field is empty
//        --ev "16|send"                           sends what is typed (it becomes the viewer's bubble)
/* global document */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const all = (k) => args.flatMap((a, i) => (a === k ? [args[i + 1]] : []));
const OUT = opt('--out'), FPS = +opt('--fps', '60'), SECS = +opt('--secs', '22'), W = 443, H = 960, DOTS = 1.1;
if (!OUT) { console.error('usage: chatstory.mjs --out <dir> --ev ...'); process.exit(1); }
const COLOR = { Maya: '#ff2d92', Sam: '#ff9f0a', Jo: '#34c759' };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// a fixed pseudo-random sequence, so every render types the same way
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// the field's text at time t, and the rows (friends' messages and the viewer's sent ones) in order
const evs = all('--ev').map((e) => { const [t, a, ...r] = e.split('|'); return { t: +t, a, text: r.join('|') }; }).sort((x, y) => x.t - y.t);
const rows = [], field = [[0, '']];          // field: [time, text] steps
let typed = '';
for (const e of evs) {
  if (e.a === 'type') {
    let t = e.t;
    for (const ch of e.text) {
      typed += ch; field.push([t, typed]);
      t += 0.085 + rnd() * 0.09 + (ch === ' ' ? 0.05 : 0) + (ch === ',' ? 0.22 : 0);
    }
  } else if (e.a === 'del') {
    // holding delete: one at a time, then faster
    let t = e.t, gap = 0.11;
    while (typed) { typed = typed.slice(0, -1); field.push([t, typed]); t += gap; gap = Math.max(0.03, gap * 0.9); }
  } else if (e.a === 'send') {
    rows.push({ me: true, text: typed, at: e.t }); typed = ''; field.push([e.t, '']);
  } else rows.push({ who: e.a, text: e.text, at: e.t, dots: e.t - DOTS });
}
const fieldAt = (t) => { let s = ''; for (const [ft, tx] of field) if (ft <= t) s = tx; return s; };
const lastType = (t) => { let l = -9; for (const [ft] of field) if (ft <= t) l = ft; return l; };

const mont = `data:font/woff2;base64,${readFileSync('node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2').toString('base64')}`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Montserrat'; src: url(${mont}) format('woff2'); font-weight: 100 900; }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
body { background: linear-gradient(180deg, #f4f6f9, #eceff4); font-family: 'Montserrat', 'Noto Color Emoji', sans-serif; color: #14202e; }
.top { position: absolute; z-index: 2; left: 0; right: 0; top: 0; height: 128px; background: rgba(255,255,255,.96); border-bottom: 1px solid #dde3ea;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: 12px; box-sizing: border-box; }
.faces { display: flex; } .faces i { width: 30px; height: 30px; border-radius: 50%; border: 2px solid #fff; margin-left: -8px; display: grid; place-items: center;
  font: 700 12px 'Montserrat'; color: #fff; font-style: normal; }
.top b { margin-top: 6px; font-size: 18px; font-weight: 700; } .top small { font-size: 11px; color: #6b7a8a; }
.list { position: absolute; left: 14px; right: 14px; bottom: 96px; display: flex; flex-direction: column; }
.row { overflow: visible; height: 0; opacity: 0; display: flex; flex-direction: column; }
.row.me { align-items: flex-end; }
.inner { padding-top: 10px; max-width: 76%; transform-origin: left bottom; }
.row.me .inner { transform-origin: right bottom; }
.who { font-size: 16px; font-weight: 700; margin: 0 0 3px 12px; }
.b { background: #fff; border-radius: 24px 24px 24px 7px; padding: 15px 19px; font-size: 27px; font-weight: 500; line-height: 1.3; box-shadow: 0 1px 2px rgba(20,32,46,.08); }
.row.me .b { background: #0f7a6a; color: #fff; border-radius: 24px 24px 7px 24px; }
.dots { display: none; gap: 7px; padding: 4px 2px; height: 27px; align-items: center; } .dots u { width: 11px; height: 11px; border-radius: 50%; background: #9aa7b4; display: block; }
.typing .dots { display: flex; } .typing .tx { display: none; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 84px; background: rgba(255,255,255,.96); border-top: 1px solid #dde3ea; padding: 12px 14px 30px; box-sizing: border-box; display: flex; gap: 10px; }
.field { flex: 1; border: 1.5px solid #cfd8e2; border-radius: 22px; padding: 10px 15px; font-size: 21px; font-weight: 500; color: #14202e; min-height: 20px; white-space: nowrap; overflow: hidden; display: flex; justify-content: flex-start; }
.field span { white-space: pre; } .field.long { justify-content: flex-end; }
.field.empty::before { content: 'Message'; color: #9aa7b4; }
.caret { display: inline-block; width: 2px; height: 25px; background: #0b84ff; vertical-align: -3px; margin-left: 1px; flex: none; }
.send { width: 40px; height: 40px; border-radius: 50%; background: #c9d2dc; display: grid; place-items: center; color: #fff; font-weight: 800; flex: none; }
.send.on { background: #0f7a6a; }
</style></head><body>
<div class="top"><div class="faces">${['Maya', 'Sam', 'Jo'].map((n) => `<i style="background:${COLOR[n]}">${n[0]}</i>`).join('')}</div><b>Saturday crew</b><small>4 people</small></div>
<div class="list">${rows.map((r, i) => `<div class="row${r.me ? ' me' : ''}" id="r${i}"><div class="inner">${r.me ? '' : `<p class="who" style="color:${COLOR[r.who] || '#445'}">${esc(r.who)}</p>`}<div class="b"><span class="tx">${esc(r.text)}</span><span class="dots"><u></u><u></u><u></u></span></div></div></div>`).join('')}</div>
<div class="bar"><div class="field empty" id="f"></div><div class="send" id="s">↑</div></div>
</body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await page.setContent(html); await page.evaluate(() => document.fonts.ready);
  // each row's full height (with its text), so rows grow in smoothly and push the others up
  const hs = await page.evaluate((n) => Array.from({ length: n }, (_, i) => document.querySelector(`#r${i} .inner`).offsetHeight), rows.length);
  rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, 'fps.txt'), String(FPS));
  const N = Math.round(SECS * FPS);
  for (let f = 0; f < N; f++) {
    const t = f / FPS, text = fieldAt(t);
    const st = rows.map((r, i) => {
      const from = r.me ? r.at : r.dots, k = Math.max(0, Math.min(1, (t - from) / 0.3)), e = 1 - Math.pow(1 - k, 3);
      const typing = !r.me && t < r.at, pop = !r.me && t >= r.at ? Math.max(0, Math.min(1, (t - r.at) / 0.25)) : 1;
      // the dots pulse one after another
      const dot = [0, 1, 2].map((j) => 0.45 + 0.55 * Math.max(0, Math.sin((t * 5.2 - j * 0.9) % (2 * Math.PI))));
      return { h: hs[i] * e, o: e, typing, s: 0.96 + 0.04 * e * (typing ? 1 : 0.6 + 0.4 * (1 - Math.pow(1 - pop, 3))), dot };
    });
    const blink = t - lastType(t) < 0.5 || Math.floor(t * 2.2) % 2 === 0;
    await page.evaluate(([st, text, blink]) => {
      st.forEach((s, i) => {
        const el = document.getElementById('r' + i);
        el.style.height = s.h + 'px'; el.style.opacity = s.o; el.classList.toggle('typing', s.typing);
        el.querySelector('.inner').style.transform = `translateY(${8 * (1 - s.o)}px) scale(${s.s})`;
        el.querySelectorAll('.dots u').forEach((u, j) => { u.style.opacity = s.dot[j]; u.style.transform = `translateY(${-3 * (s.dot[j] - 0.45)}px)`; });
      });
      const f = document.getElementById('f');
      f.classList.toggle('empty', !text);
      f.innerHTML = (text ? `<span>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>` : '') + (blink ? '<span class="caret"></span>' : '');
      f.classList.toggle('long', f.scrollWidth > f.clientWidth);
      document.getElementById('s').classList.toggle('on', !!text);
    }, [st, text, blink]);
    writeFileSync(join(OUT, `${String(f).padStart(4, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 93 }));
  }
  console.log(`chatstory: ${N} frames in ${OUT}; ` + rows.map((r) => `${r.me ? 'Alex' : r.who} ${r.at.toFixed(2)} s`).join(', ') + `; field empty again at ${field[field.length - 1][0].toFixed(2)} s`);
} finally { await browser.close(); }
