// Draws the small riders for the iPhone's lock screen card (ios-beta/livecard/, #1083) from the app's own flat drawings
// (src/riderpic.js). A card may only hold pictures that are in the app, and a friend's jacket can have any colour, so each
// rider is two layers: <rider>.png, and <rider>-jacket.png, whose see-through part the card fills with the jacket's colour.
// Run it again after changing src/riderpic.js: node tools/dev/card_riders.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { avatarSvg } from '../../src/riderpic.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const SIZE = 96, OUT = new URL('../../ios-beta/livecard/riders/', import.meta.url);
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined }), page = await browser.newPage();
for (const rider of ['boy-ski', 'girl-ski', 'boy-board', 'girl-board']) {
  const svg = (c) => avatarSvg(rider, c).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" `);
  const [base, jacket] = await page.evaluate(async ([black, white, n]) => {
    const canvas = () => { const c = document.createElement('canvas'); c.width = c.height = n; return c.getContext('2d'); };
    const read = async (svg) => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg); await i.decode(); const g = canvas(); g.drawImage(i, 0, 0); return g.getImageData(0, 0, n, n); };
    const b = await read(black), w = await read(white);
    for (let i = 0; i < b.data.length; i += 4) {
      // the jacket's share of this point: how much brighter it is with a white jacket than with a black one
      const a = Math.max(0, w.data[i] - b.data[i]) / 255;
      for (let k = 0; k < 3; k++) b.data[i + k] = a < 0.99 ? Math.min(255, b.data[i + k] / (1 - a)) : 0;
      w.data.set([255, 255, 255, Math.round(a * w.data[i + 3])], i);
    }
    return [b, w].map((d) => { const g = canvas(); g.putImageData(d, 0, 0); return g.canvas.toDataURL('image/png').split(',')[1]; });
  }, [svg('#000000'), svg('#ffffff'), SIZE]);
  writeFileSync(new URL(`${rider}.png`, OUT), Buffer.from(base, 'base64'));
  writeFileSync(new URL(`${rider}-jacket.png`, OUT), Buffer.from(jacket, 'base64'));
}
await browser.close();
