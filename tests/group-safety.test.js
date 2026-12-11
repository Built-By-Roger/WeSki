// Group safety (App Store guideline 1.2): a name filter, and the creator can remove someone who then cannot rejoin.
import { describe, it, expect } from 'vitest';
import { applyMessage, newRoom, rude, unrude } from '../worker/room.js';
import { cleanReport } from '../worker/evidence.js';

const hello = (room, id, name) => applyMessage(room, null, { t: 'hello', id, name }, 1);

describe('name filter', () => {
  it('catches obscenities and slurs, also with letter swaps', () => {
    for (const s of ['fuckface', 'Sh1t head', 'big dick', 'you cunt', 'n1gga', 'bitch']) expect(rude(s), s).toBe(true);
  });
  it('lets ordinary names through', () => {
    for (const s of ['Hancock', 'Grape', 'Spicy Sam', 'Dickson', 'Scunthorpe', 'Cocktail bar', 'Ana', 'Skier 2']) expect(rude(s), s).toBe(false);
  });
  it('a caught display name becomes Skier N, a caught meeting point Meeting point', () => {
    const room = newRoom('ABCDEF', 0);
    hello(room, 'aaaaaaaa1', 'shithead');
    expect(room.members.aaaaaaaa1.name).toBe('Skier 1');
    applyMessage(room, 'aaaaaaaa1', { t: 'meet', point: { lat: 1, lon: 2, name: 'fuck off' } }, 2);
    expect(room.meet.name).toBe('Meeting point');
  });
  it('map-report notes have filtered words removed', () => {
    const r = cleanReport({ resort: 'stowe', kind: 'other', x: 1, y: 2, text: 'this run is shit' });
    expect(r.report.text).toBe('this run is [removed]');
    expect(unrude('fine run')).toBe('fine run');
  });
});

describe('removing a member', () => {
  it('only the creator can remove, and the removed phone cannot rejoin', () => {
    const room = newRoom('ABCDEF', 0);
    hello(room, 'owner0001', 'Ann');
    hello(room, 'member001', 'Bob');
    hello(room, 'member002', 'Cat');
    expect(applyMessage(room, 'member001', { t: 'remove', id: 'member002' }, 2).error).toBe('not_owner');
    const res = applyMessage(room, 'owner0001', { t: 'remove', id: 'member002' }, 3);
    expect(res.kick).toBe('member002');
    expect(room.members.member002).toBeUndefined();
    expect(hello(room, 'member002', 'Cat').error).toBe('removed');
    expect(applyMessage(room, 'owner0001', { t: 'remove', id: 'owner0001' }, 4).error).toBe('bad_member');
  });
});
