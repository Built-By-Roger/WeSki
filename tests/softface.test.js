import { describe, it, expect } from 'vitest';
import { inflateSync } from 'node:zlib';
import { facePixels, facePicture, png } from '../src/softface.js';
import { lookString, defaults } from '../src/look.js';

const at = (p, size, x, y) => [...p.subarray(4 * (y * size + x), 4 * (y * size + x) + 4)];

describe('a rider\'s face without the graphics chip (Apple Watch)', () => {
  it('shows the jacket colour low down, the head in the middle, and nothing in the top corners', () => {
    const p = facePixels('boy-ski', '#1c7ed6', 48), jacket = at(p, 48, 20, 44);
    expect(jacket[3]).toBe(255);
    expect(jacket[2]).toBeGreaterThan(jacket[0] + 60);
    expect(at(p, 48, 24, 12)[3]).toBe(255);
    expect(at(p, 48, 1, 1)[3]).toBe(0);
    expect(at(p, 48, 46, 1)[3]).toBe(0);
  });

  it('shows the costume', () => {
    const plain = facePixels('boy-ski', '#1c7ed6', 48), dressed = facePixels(lookString({ ...defaults('boy', 'ski'), outfit: 1 }), '#1c7ed6', 48);
    expect(Buffer.from(dressed).equals(Buffer.from(plain))).toBe(false);
  });

  it('makes a real PNG, also when it needs more than one block', () => {
    const size = 150, rgba = Uint8Array.from({ length: size * size * 4 }, (_, i) => (i * 7) & 255), file = Buffer.from(png(rgba, size));
    expect(file.subarray(1, 4).toString()).toBe('PNG');
    const length = file.readUInt32BE(33), rows = inflateSync(file.subarray(41, 41 + length));   // checks the sums too
    expect(rows.length).toBe(size * (size * 4 + 1));
    expect([...rows.subarray(1, 9)]).toEqual([...rgba.subarray(0, 8)]);
    expect(Buffer.from(facePicture('girl-board', '#f2b705', 32), 'base64').subarray(1, 4).toString()).toBe('PNG');
  });
});
