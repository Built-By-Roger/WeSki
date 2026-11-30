import { describe, it, expect, vi } from 'vitest';
import { debounce, pageRows, LIST_FIRST, TYPE_WAIT_MS } from '../src/listpage.js';

describe('search list paging', () => {
  it('redraws once, after typing pauses', () => {
    vi.useFakeTimers();
    const seen = [];
    const d = debounce((q) => seen.push(q));
    d('s'); vi.advanceTimersByTime(50); d('st'); vi.advanceTimersByTime(50); d('sto');
    expect(seen).toEqual([]);
    vi.advanceTimersByTime(TYPE_WAIT_MS);
    expect(seen).toEqual(['sto']);
    d('x'); d.cancel(); vi.advanceTimersByTime(1000);
    expect(seen).toEqual(['sto']);
    vi.useRealTimers();
  });

  it('draws the first rows and counts the rest', () => {
    const list = Array.from({ length: 2000 }, (_, i) => i);
    const a = pageRows(list, LIST_FIRST);
    expect(a.rows.length).toBe(LIST_FIRST);
    expect(a.more).toBe(2000 - LIST_FIRST);
    expect(pageRows([1, 2], LIST_FIRST)).toEqual({ rows: [1, 2], more: 0 });
  });
});
