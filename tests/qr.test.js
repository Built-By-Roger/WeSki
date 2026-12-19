// The QR code maker (src/qr.js), read back by a small reader written separately here: the format information must
// pass its own check, every block's Reed-Solomon check must come out zero, and the text must come back unchanged.
// (No QR reader package or camera is available in the build container; a phone camera has not been tried.)
import { describe, it, expect } from 'vitest';
import { qrMatrix, qrSvg } from '../src/qr.js';

const EXP = [], LOG = [];
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = (x << 1) ^ (x & 0x80 ? 0x11d : 0); x &= 0xff; }
const gmul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], NB = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const ALIGN = { 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };

function read(g) {
  const n = g.length, ver = (n - 17) / 4;
  // format information (around the top-left finder), checked against its BCH code
  const fb = [];
  for (let i = 0; i <= 5; i++) fb.push(g[i][8]);
  fb.push(g[7][8], g[8][8], g[8][7]);
  for (let i = 9; i < 15; i++) fb.push(g[8][14 - i]);
  const bits = fb.reduce((a, b, i) => a | ((b ? 1 : 0) << i), 0) ^ 0x5412;
  let rem = bits >>> 10;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  expect(rem & 0x3ff).toBe(bits & 0x3ff);
  expect(bits >>> 13).toBe(0);                       // level M
  const mask = (bits >>> 10) & 7;
  // which modules are not data
  const fn = Array.from({ length: n }, () => new Array(n).fill(false));
  const box = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x >= 0 && y >= 0 && x < n && y < n) fn[y][x] = true; };
  box(0, 0, 9, 9); box(n - 8, 0, 8, 9); box(0, n - 8, 9, 8);
  box(6, 0, 1, n); box(0, 6, n, 1);
  const al = ALIGN[ver] || [];
  const last = al[al.length - 1];
  for (const ax of al) for (const ay of al) if (!((ax === 6 && ay === 6) || (ax === 6 && ay === last) || (ax === last && ay === 6))) box(ax - 2, ay - 2, 5, 5);
  if (ver >= 7) { box(n - 11, 0, 3, 6); box(0, n - 11, 6, 3); }
  const M = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0][mask];
  const stream = [];
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let v = 0; v < n; v++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j, y = ((right + 1) & 2) === 0 ? n - 1 - v : v;
        if (!fn[y][x]) stream.push(g[y][x] !== M(x, y));
      }
    }
  }
  const words = [];
  for (let i = 0; i + 8 <= stream.length; i += 8) words.push(stream.slice(i, i + 8).reduce((a, b) => (a << 1) | (b ? 1 : 0), 0));
  // de-interleave and check each block: its polynomial must vanish at the first ECC powers of 2
  const nb = NB[ver], ec = ECC[ver], total = words.length, short = nb - (total % nb), sl = Math.floor(total / nb);
  const blocks = Array.from({ length: nb }, (_, b) => []);
  let k = 0;
  for (let i = 0; i < sl - ec + 1; i++) for (let b = 0; b < nb; b++) if (i < sl - ec || b >= short) blocks[b].push(words[k++]);
  for (let i = 0; i < ec; i++) for (let b = 0; b < nb; b++) blocks[b].push(words[k++]);
  const data = [];
  for (const blk of blocks) {
    for (let i = 0; i < ec; i++) {
      let s = 0;
      for (const w of blk) s = gmul(s, EXP[i]) ^ w;
      expect(s).toBe(0);
    }
    data.push(...blk.slice(0, blk.length - ec));
  }
  const db = data.flatMap((w) => [7, 6, 5, 4, 3, 2, 1, 0].map((s) => (w >>> s) & 1));
  const take = (len) => { let v = 0; for (let i = 0; i < len; i++) v = (v << 1) | db.shift(); return v; };
  expect(take(4)).toBe(4);                            // byte mode
  const len = take(ver < 10 ? 8 : 16);
  return new TextDecoder().decode(Uint8Array.from({ length: len }, () => take(8)));
}

describe('QR codes', () => {
  for (const text of ['A', 'https://skiwithme-preview.cjmcg10.workers.dev/?child=ABCDEF-GHJKMN', 'https://skiwithme.builtbyroger.app/?child=ZZZZZZ-222222', 'x'.repeat(100), 'é'.repeat(90)]) {
    it(`reads back ${text.slice(0, 30)}… (${text.length} characters)`, () => {
      const g = qrMatrix(text);
      expect(g.length).toBeGreaterThanOrEqual(21);
      expect(read(g)).toBe(text);
    });
  }
  it('is too long beyond version 10', () => {
    expect(qrMatrix('x'.repeat(300))).toBeNull();
    expect(qrSvg('x'.repeat(300))).toBe('');
    expect(qrSvg('hi')).toMatch(/^<svg /);
  });
});
