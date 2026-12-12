// Instagram highlight covers (1080 x 1920, icon inside the round crop). Usage: node tools/store/promo/covers.mjs <out dir>
import { chromium } from 'playwright';
const out = process.argv[2];
const base = 'fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"';
const I = {
  Maps: `<path ${base} stroke="#3ee6c4" d="M14 92 L46 34 L62 58 L76 40 L106 92 Z"/><path ${base} stroke="#3ee6c4" d="M40 46 L46 34 L53 46"/><path ${base} stroke="#fff" d="M50 92 Q56 74 66 70 T76 56"/>`,
  Friends: `<circle ${base} stroke="#3ee6c4" cx="42" cy="44" r="13"/><circle ${base} stroke="#3ee6c4" cx="80" cy="48" r="11"/><path ${base} stroke="#3ee6c4" d="M18 94 Q20 66 42 66 Q64 66 66 94"/><path ${base} stroke="#3ee6c4" d="M70 92 Q72 70 82 70 Q100 70 102 92"/>`,
  Forecast: `<circle ${base} stroke="#3ee6c4" cx="44" cy="42" r="14"/><path ${base} stroke="#3ee6c4" d="M44 16v-6 M18 42h-6 M26 24l-5-5 M62 24l5-5"/><path ${base} stroke="#fff" d="M40 92 h48 a16 16 0 0 0 -4 -31 a22 22 0 0 0 -42 6 a13 13 0 0 0 -2 25z"/>`,
  Stats: `<path ${base} stroke="#3ee6c4" d="M20 96 V24 M20 96 H104"/><path ${base} stroke="#fff" d="M30 80 L50 58 L66 70 L96 34"/><path ${base} stroke="#3ee6c4" d="M82 34 H96 V48"/>`,
  SOS: `<circle ${base} stroke="#ff6b5b" cx="60" cy="60" r="42"/><path ${base} stroke="#fff" d="M60 38 V82 M38 60 H82" stroke-width="12"/>`,
  Offer: `<path ${base} stroke="#3ee6c4" d="M18 42 V30 H102 V42 a12 12 0 0 0 0 24 V90 H18 V66 a12 12 0 0 0 0 -24z"/><path ${base} stroke="#fff" stroke-dasharray="6 9" d="M44 34 V86"/><path ${base} stroke="#fff" d="M60 72 L84 48 M62 50 h.1 M82 70 h.1" stroke-width="9"/>`,
  'How to': `<rect ${base} stroke="#3ee6c4" x="34" y="12" width="52" height="96" rx="12"/><path ${base} stroke="#fff" d="M50 24 h20"/><path ${base} stroke="#fff" d="M60 50 a10 10 0 1 1 6 9 q-6 3 -6 10 M60 82 v.1"/>`,
  Flyovers: `<path ${base} stroke="#3ee6c4" d="M10 94 L38 50 L52 68 L74 34 L110 94 Z"/><path fill="#fff" d="M50 18 L76 32 L50 46 Z"/>`,
};
const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM });
const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
for (const [n, svg] of Object.entries(I)) {
  await p.setContent(`<html><body style="margin:0;width:540px;height:960px;background:radial-gradient(circle at 50% 50%,#123457 0,#071a30 40%,#020d1c 80%);display:flex;align-items:center;justify-content:center">
  <div style="width:360px;height:360px;border-radius:50%;border:4px solid rgba(62,230,196,.35);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 60px rgba(62,230,196,.12)">
  <svg viewBox="0 0 120 120" width="230" height="230">${svg}</svg></div></body></html>`);
  await p.screenshot({ path: `${out}/${n}.jpg`, quality: 92, type: 'jpeg' });
}
await b.close();
