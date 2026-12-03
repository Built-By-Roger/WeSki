import { describe, it, expect } from 'vitest';
import { randomBelow, randomChars } from '../src/random.js';
import { isPackedCopy } from '../tools/heights_pack.mjs';

const GROUP_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const feed = (values) => { let i = 0; return (words) => { words[0] = values[i++ % values.length]; }; };
const everyWord = (bits) => feed(Array.from({ length: 2 ** bits }, (_, i) => i));

describe('fair random picks', () => {
  it('stay inside the range for every size asked', () => {
    for (const n of [1, 2, 3, 10, 31, 36, 1e6, 2 ** 32]) {
      for (let i = 0; i < 300; i++) {
        const v = randomBelow(n);
        expect(Number.isInteger(v) && v >= 0 && v < n).toBe(true);
      }
    }
  });

  it('throw away a draw that is too big instead of folding it back into range', () => {
    expect(randomBelow(36, feed([63, 36, 35]))).toBe(35);
    expect(randomBelow(31, feed([31, 30]))).toBe(30);
    expect(randomBelow(1e6, feed([1048575, 1e6, 999999]))).toBe(999999);
    expect(randomBelow(36, feed([2 ** 32 - 1, 64 + 7]))).toBe(7);
    expect(randomBelow(2 ** 32, feed([2 ** 32 - 1]))).toBe(2 ** 32 - 1);
  });

  it('give every value the same chance over all possible draws', () => {
    for (const [n, bits] of [[31, 5], [36, 6], [10, 4]]) {
      const fill = everyWord(bits), seen = new Array(n).fill(0);
      for (let i = 0; i < n * 4; i++) seen[randomBelow(n, fill)]++;
      expect(new Set(seen).size).toBe(1);
    }
  });

  it('refuse a range that is not a whole number from 1 up', () => {
    for (const n of [0, -1, 1.5, NaN, 2 ** 32 + 1]) expect(() => randomBelow(n)).toThrow(RangeError);
  });

  it('make codes of the asked length from the alphabet only', () => {
    for (let i = 0; i < 300; i++) expect(randomChars(GROUP_ALPHABET, 6)).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
    expect(randomChars(GROUP_ALPHABET, 6, feed([0, 31, 30, 1, 2, 3, 4]))).toBe('A9BCDE');
    const used = new Set();
    for (let i = 0; i < 400; i++) for (const c of randomChars(GROUP_ALPHABET, 6)) used.add(c);
    expect([...used].sort().join('')).toBe([...GROUP_ALPHABET].sort().join(''));
  });
});

describe('older packed height files', () => {
  it('match only this resort\'s copies of this grid', () => {
    expect(isPackedCopy('data/stowe/terrain.z16', 'stowe', 'terrain.z16')).toBe(true);
    expect(isPackedCopy('data/stowe/terrain.0123456789ab.z16', 'stowe', 'terrain.z16')).toBe(true);
    expect(isPackedCopy('data/stowe/surround.0123456789ab.z16', 'stowe', 'terrain.z16')).toBe(false);
    expect(isPackedCopy('data/stowe/terrain.0123456789AB.z16', 'stowe', 'terrain.z16')).toBe(false);
    expect(isPackedCopy('data/stowe/terrain.bin', 'stowe', 'terrain.z16')).toBe(false);
    expect(isPackedCopy('data/stowe-2/terrain.z16', 'stowe', 'terrain.z16')).toBe(false);
  });

  it('read a resort id as plain text, never as a pattern', () => {
    expect(isPackedCopy('data/stowe/terrain.z16', '.*', 'terrain.z16')).toBe(false);
    expect(isPackedCopy('data/stowe/terrain.z16', 'st.we', 'terrain.z16')).toBe(false);
    expect(isPackedCopy('data/stowe/terrain.z16', '(stowe|jay-peak)', 'terrain.z16')).toBe(false);
    expect(isPackedCopy('data/a+b/terrain.z16', 'a+b', 'terrain.z16')).toBe(true);
  });
});
