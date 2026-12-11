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

describe('blocking a member', () => {
  it('any member can block another; neither then sees the other, or a meeting point the other set', async () => {
    const { publicState } = await import('../worker/room.js');
    const room = newRoom('ABCDEF', 0);
    hello(room, 'owner0001', 'Ann');
    hello(room, 'member001', 'Bob');
    hello(room, 'member002', 'Cat');
    applyMessage(room, 'member002', { t: 'meet', point: { lat: 1, lon: 2, name: 'Lodge' } }, 2);
    expect(applyMessage(room, 'member001', { t: 'block', id: 'member002' }, 3).changed).toBe(true);
    const ids = (v) => publicState(room, new Set(), 4, v).members.map((m) => m.id).sort();
    expect(ids('member001')).toEqual(['member001', 'owner0001']);
    expect(ids('member002')).toEqual(['member002', 'owner0001']);
    expect(ids('owner0001')).toEqual(['member001', 'member002', 'owner0001']);
    expect(publicState(room, new Set(), 4, 'member001').meet).toBeNull();
    expect(publicState(room, new Set(), 4, 'owner0001').meet.name).toBe('Lodge');
    expect(applyMessage(room, 'member001', { t: 'block', id: 'member001' }, 5).error).toBe('bad_member');
  });
});

describe('reporting a member in the app', () => {
  it('any member can report another once; the report carries what we need to act on it', async () => {
    const { reportEmail } = await import('../worker/room.js');
    const room = newRoom('ABCDEF', 0);
    hello(room, 'owner0001', 'Ann');
    hello(room, 'member001', 'Bob');
    const res = applyMessage(room, 'member001', { t: 'report', id: 'owner0001', why: 'tracking', note: 'kept following me' }, 5);
    expect(res.report).toMatchObject({ code: 'ABCDEF', why: 'tracking', note: 'kept following me', target: { id: 'owner0001', name: 'Ann' }, by: { id: 'member001', name: 'Bob' } });
    expect(applyMessage(room, 'member001', { t: 'report', id: 'owner0001' }, 6).error).toBe('already_reported');
    expect(applyMessage(room, 'member001', { t: 'report', id: 'member001' }, 6).error).toBe('bad_member');
    expect(applyMessage(room, 'owner0001', { t: 'report', id: 'member001', why: 'bogus' }, 7).report.why).toBe('other');
    const mail = reportEmail(res.report);
    expect(mail.subject).toContain('ABCDEF');
    expect(mail.text).toContain('Unwanted tracking or following');
    expect(mail.text).toContain('kept following me');
  });
});
