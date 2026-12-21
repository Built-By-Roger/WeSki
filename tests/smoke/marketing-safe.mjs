/* global document */
// The marketing videos' words stay where TikTok and Instagram do not cover them (docs/MARKETING_VIDEOS.md, owner
// 2026-12-20): every overlay of tools/marketing/social.mjs (weather with both panels, flyover, guess, story reveal and the
// end card), drawn at the video's size with the app's own fonts and the longest mountain names in public/data/index.json,
// must keep every word, card and badge inside SAFE. No app or map is needed: only the overlay is drawn.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { CSS, W, H, SAFE, safeCheck, fitTitles, overlay } from '../../tools/marketing/social.mjs';

const font = (f) => 'data:font/woff2;base64,' + readFileSync(f).toString('base64');
const FONTS = `@font-face { font-family: "Bowlby One"; src: url(${font('public/fonts/bowlby-one.woff2')}) format("woff2"); }
  @font-face { font-family: "Nunito Sans Variable"; font-weight: 200 1000; src: url(${font('node_modules/@fontsource-variable/nunito-sans/files/nunito-sans-latin-wght-normal.woff2')}) format("woff2"); }`;

const index = JSON.parse(readFileSync('public/data/index.json', 'utf8'));
const longest = [...index].sort((a, b) => b.name.length - a.name.length);
const [A, B] = longest;
const site = { hiF: '−12', loF: '−24', hiC: '−24', loC: '−31' };
const card = {
  name: A.name, region: A.region, date: '2026-12-20', dayName: 'Wednesday, Dec 30', short: 'Wed Dec 30', today: false, sky: 'Heavy snow showers',
  summit: site, base: site, topFt: 12999, baseFt: 10999, wind: { mph: '145', kmh: '233', gust: '188' },
  past: { in: '28', cm: '71' }, next: { in: '44', cm: '112' }, sources: { forecast: 'nws', fill: null, measured: [] },
};
const days = Array.from({ length: 5 }, (_, i) => ({ date: `2026-12-${30 + (i % 2)}`, wd: 'Wed', dn: 30, hi: '−12', lo: '−24', snow: '14', score: { n: 100, band: 5, word: 'Epic' }, best: i === 0 }));
const stats = { name: A.name, region: A.region, summit: '12,999', vert: '10,888', runs: [99, 99, 99, 99], total: 999, lifts: 99 };
const jobs = [
  { kind: 'weather', resort: A, card, days },
  { kind: 'weather', resort: A, card: { ...card, today: true }, days },
  { kind: 'flyover', resort: A, stats },
  { kind: 'guess', resort: A, options: [A, B] },
  { kind: 'reveal', resort: A, answer: A },
];
// every mountain's name as the largest title (the story reveal's): a short name in wide letters can overflow too
for (const r of index) if (r !== A) jobs.push({ kind: 'reveal', resort: r, answer: r });

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const bad = [];
for (const job of jobs) {
  await page.setContent(`<!doctype html><html><head><style>${FONTS}${CSS}</style></head><body style="margin:0;background:#123"><div id="app"></div><div id="mk">${overlay(job)}</div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(fitTitles);
  for (const v of await page.evaluate(safeCheck, [SAFE, true])) bad.push(`${job.kind}${job.kind === 'reveal' ? ` ${job.answer.name}` : ''}${job.card ? (job.card.today ? ' today' : ' tomorrow') : ''}: "${v[0]}" at ${v.slice(1).join(', ')}`);
}
await browser.close();
if (bad.length) {
  console.error(`marketing videos: words outside the safe zone x ${SAFE.x0}..${SAFE.x1}, y ${SAFE.y0}..${SAFE.y1} (CSS px):\n  ${bad.join('\n  ')}`);
  process.exit(1);
}
console.log(`marketing videos: every overlay inside the safe zone (${jobs.length} layouts, every mountain's name, names up to "${A.name}")`);
