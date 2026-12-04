// Draws Apple's App Store badge (SVG) as a PNG of a given height for tools/store/add_store_badges.py:
//   node tools/store/render_badge.js <badge.svg> <out.png> <height px>
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [svgPath, out, h] = process.argv.slice(2);
  let svg = fs.readFileSync(svgPath, 'utf8');
  const H = Number(h), W = H * 119.66407 / 40;
  svg = svg.replace(/width="119.66407" height="40"/, `width="${W}" height="${H}"`);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: Math.ceil(W), height: H }, deviceScaleFactor: 1 });
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  await p.locator('svg').screenshot({ path: out, omitBackground: true });
  await b.close();
})();
