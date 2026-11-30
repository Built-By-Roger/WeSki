// Keyboard moves in the Forecast calendar grid (issue #218).
import { describe, it, expect } from 'vitest';
import { gridMove } from '../src/forecast/gridkeys.js';

// header row: corner (no stop) + 9 date buttons in columns 1-9; two mountain rows: row header (col 0) + 9 cells;
// a failed row: row header + one "Try again" button in the spanning cell (col 1)
const dates = Array.from({ length: 9 }, (_, i) => ({ col: i + 1 }));
const rows = [dates, [{ col: 0 }, ...dates], [{ col: 0 }, { col: 1 }], [{ col: 0 }, ...dates]];

describe('gridMove', () => {
  it('moves left and right inside a row and stops at its ends', () => {
    expect(gridMove(rows, { r: 1, i: 0 }, 'ArrowRight')).toEqual({ r: 1, i: 1 });
    expect(gridMove(rows, { r: 1, i: 0 }, 'ArrowLeft')).toBeNull();
    expect(gridMove(rows, { r: 1, i: 9 }, 'ArrowRight')).toBeNull();
  });
  it('moves up and down to the same day, or the nearest stop before it', () => {
    expect(gridMove(rows, { r: 1, i: 3 }, 'ArrowUp')).toEqual({ r: 0, i: 2 });     // day 3 header
    expect(gridMove(rows, { r: 0, i: 2 }, 'ArrowDown')).toEqual({ r: 1, i: 3 });
    expect(gridMove(rows, { r: 1, i: 5 }, 'ArrowDown')).toEqual({ r: 2, i: 1 });   // failed row: its Try again
    expect(gridMove(rows, { r: 2, i: 1 }, 'ArrowDown')).toEqual({ r: 3, i: 1 });
    expect(gridMove(rows, { r: 3, i: 4 }, 'ArrowDown')).toBeNull();
    expect(gridMove(rows, { r: 1, i: 0 }, 'ArrowUp')).toEqual({ r: 0, i: 0 });     // row header up: first date
  });
  it('Home and End go to the row ends, with Ctrl to the grid corners', () => {
    expect(gridMove(rows, { r: 1, i: 4 }, 'Home')).toEqual({ r: 1, i: 0 });
    expect(gridMove(rows, { r: 1, i: 4 }, 'End')).toEqual({ r: 1, i: 9 });
    expect(gridMove(rows, { r: 3, i: 4 }, 'Home', true)).toEqual({ r: 0, i: 0 });
    expect(gridMove(rows, { r: 0, i: 4 }, 'End', true)).toEqual({ r: 3, i: 9 });
  });
  it('PageDown and PageUp move seven days, stopping at the row ends', () => {
    expect(gridMove(rows, { r: 1, i: 1 }, 'PageDown')).toEqual({ r: 1, i: 8 });
    expect(gridMove(rows, { r: 1, i: 5 }, 'PageDown')).toEqual({ r: 1, i: 9 });
    expect(gridMove(rows, { r: 1, i: 9 }, 'PageUp')).toEqual({ r: 1, i: 2 });
    expect(gridMove(rows, { r: 1, i: 3 }, 'PageUp')).toEqual({ r: 1, i: 0 });
  });
  it('ignores other keys', () => {
    expect(gridMove(rows, { r: 1, i: 1 }, 'a')).toBeNull();
  });
});
