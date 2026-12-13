import { describe, it, expect } from 'vitest';
import { middleSquare, windowKeys, windowRect, squareHeight, SQ_HYST } from '../src/squares.js';

// a map 5 squares wide and 4 high, squares of 2,000 m at 10 m; the last column is narrower (the map's edge)
const tiles = {};
for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) tiles[`${i}_${j}`] = [i * 2000, j * 2000, i === 4 ? 101 : 201, 201];
const idx = { sq: 2000, cell: 10, tiles };

describe('map in squares', () => {
  it('puts the skier in the middle square', () => {
    expect(middleSquare(idx, null, 5100, 3900)).toEqual([2, 1]);
    expect(middleSquare(idx, null, -10, 100)).toBe(null);
    expect(middleSquare(idx, null, 100, 9000)).toBe(null);
  });

  it('keeps the middle while the skier is just over its edge, then moves it', () => {
    const cur = [2, 1];
    expect(middleSquare(idx, cur, 6000 + SQ_HYST - 1, 3000)).toBe(cur);
    expect(middleSquare(idx, cur, 6000 + SQ_HYST + 1, 3000)).toEqual([3, 1]);
    expect(middleSquare(idx, cur, 4000 - SQ_HYST + 1, 2000 - SQ_HYST + 1)).toBe(cur);
    expect(middleSquare(idx, cur, 3000, 1000)).toEqual([1, 0]);
  });

  it('loads 3 x 3 squares around the middle, fewer at the edge, as one rectangle', () => {
    expect(windowKeys(idx, [2, 1]).sort()).toEqual(['1_0', '1_1', '1_2', '2_0', '2_1', '2_2', '3_0', '3_1', '3_2'].sort());
    expect(windowKeys(idx, [0, 0]).length).toBe(4);
    expect(windowKeys(idx, null)).toEqual([]);
    expect(windowRect(idx, windowKeys(idx, [2, 1]))).toEqual([2000, 0, 8000, 6000]);
    expect(windowRect(idx, windowKeys(idx, [4, 3]))).toEqual([6000, 4000, 9000, 8000]);
  });

  it('moving one square right swaps one column: three squares in, three out', () => {
    const a = new Set(windowKeys(idx, [1, 1])), b = new Set(windowKeys(idx, [2, 1]));
    expect([...b].filter((k) => !a.has(k)).sort()).toEqual(['3_0', '3_1', '3_2']);
    expect([...a].filter((k) => !b.has(k)).sort()).toEqual(['0_0', '0_1', '0_2']);
  });

  it('reads heights on the drawn triangles, as the map does', () => {
    const sq = { x0: 1000, y0: 2000, nx: 3, ny: 3, cell: 10, h: Uint16Array.from([0, 10, 20, 0, 10, 20, 100, 110, 120]) };
    expect(squareHeight(sq, 1000, 2000)).toBe(0);
    expect(squareHeight(sq, 1020, 2010)).toBeCloseTo(20, 1);
    expect(squareHeight(sq, 1005, 2000)).toBe(5);
    expect(squareHeight(sq, 1010, 2015)).toBeCloseTo(60);
  });
});
