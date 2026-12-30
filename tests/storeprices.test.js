// The phone store's prices on the pass screen (src/storeprices.js): asked again after a failure, never in circles.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createStorePrices } from '../src/storeprices.js';

const ALL = { day: '$1', season: '$2' };
/** answers: what the store says each time it is asked (an Error: it fails); the last one repeats. */
function shop(...answers) {
  const prices = vi.fn(async () => { const a = answers.length > 1 ? answers.shift() : answers[0]; if (a instanceof Error) throw a; return a; });
  const changed = vi.fn();
  return { prices, changed, p: createStorePrices({ store: () => ({ prices }), plans: () => ['day', 'season'], changed }) };
}
afterEach(() => vi.useRealTimers());

describe('store prices', () => {
  it.each([['fails (iPhone)', new Error('offline')], ['answers with nothing (Android)', {}]])('a store that %s is asked again at the next opening', async (_, first) => {
    const { p, prices, changed } = shop(first, ALL);
    const asked = p.ask();
    expect([p.busy(), p.lost()]).toEqual([true, false]);
    await asked;
    expect([p.busy(), p.lost(), p.any(), p.of('day')]).toEqual([false, true, false, '']);
    expect([prices.mock.calls.length, changed.mock.calls.length]).toEqual([1, 1]);
    await p.ask();
    expect([p.lost(), p.of('day'), p.of('season')]).toEqual([false, '$1', '$2']);
    await p.ask();
    expect(prices).toHaveBeenCalledTimes(2);   // all known: not asked again
  });
  it('a redraw after an empty answer does not ask again', async () => {
    const { p, prices, changed } = shop({});
    changed.mockImplementation(() => { p.of('day'); p.busy(); p.lost(); });
    await p.ask();
    await new Promise((r) => setTimeout(r, 20));
    expect([prices.mock.calls.length, changed.mock.calls.length]).toEqual([1, 1]);
  });
  it('asks once at a time, and keeps a price it has when a later answer lacks it', async () => {
    const { p, prices } = shop({ day: '$1' }, {});
    await Promise.all([p.ask(), p.ask()]);
    expect(prices).toHaveBeenCalledTimes(1);
    expect(p.lost()).toBe(true);   // the Season Pass has none
    await p.ask();
    expect(p.of('day')).toBe('$1');
  });
  it('gives up on a store that never answers, so it can be asked again', async () => {
    vi.useFakeTimers();
    const prices = vi.fn(() => new Promise(() => {})), p = createStorePrices({ store: () => ({ prices }), plans: () => ['day'], changed() {} }, 1000);
    p.ask();
    await vi.advanceTimersByTimeAsync(1000);
    expect(p.lost()).toBe(true);
    p.ask();
    await vi.advanceTimersByTimeAsync(0);
    expect(prices).toHaveBeenCalledTimes(2);
  });
  it('asks nobody on the website', async () => {
    const changed = vi.fn();
    await createStorePrices({ store: () => null, plans: () => ['day'], changed }).ask();
    expect(changed).not.toHaveBeenCalled();
  });
});
