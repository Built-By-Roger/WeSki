import { describe, it, expect } from 'vitest';
import { pickHit } from '../src/taphit.js';

const pin = { x: 100, y: 100, r: 28, ev: { type: 'pin' } };
const meet = { x: 100, y: 96, r: 30, ev: { type: 'meet' } };
const poi = { x: 104, y: 100, r: 20, ev: { type: 'poi', id: 4 } };
const friend = { x: 120, y: 100, r: 30, ev: { type: 'friend', id: 'a' } };

describe('which marker a tap means', () => {
  it('opens the meeting point, not the pin it was made from', () => {
    expect(pickHit([pin, meet], 100, 100).ev.type).toBe('meet');
    expect(pickHit([meet, pin], 100, 100).ev.type).toBe('meet');
  });
  it('opens a friend standing by a place or a pin', () => {
    expect(pickHit([poi, pin, friend], 104, 100).ev.type).toBe('friend');
  });
  it('a pin wins over a place, and a place alone still opens', () => {
    expect(pickHit([poi, pin], 104, 100).ev.type).toBe('pin');
    expect(pickHit([poi], 104, 100).ev.id).toBe(4);
  });
  it('between two friends, the one tapped most squarely', () => {
    const b = { x: 150, y: 100, r: 30, ev: { type: 'friend', id: 'b' } };
    expect(pickHit([friend, b], 145, 100).ev.id).toBe('b');
  });
  it('a tap on open snow hits nothing', () => {
    expect(pickHit([pin, meet, friend], 300, 300)).toBe(null);
  });
});
