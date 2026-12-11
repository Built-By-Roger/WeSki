// Group safety (App Store guideline 1.2): a name filter, and the creator can remove someone who then cannot rejoin.
import { describe, it, expect } from 'vitest';
import { applyMessage, newRoom, publicState, rude, unrude, REPORTS_PER_MEMBER, REPORTS_PER_DAY, REPORTERS_MAX } from '../worker/room.js';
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

describe('member keys', () => {
  const join = (room, id, key, socketId = null) => applyMessage(room, socketId, { t: 'hello', id, name: id.slice(0, 4), key }, 1);

  it('a new member gets a key only the right phone can use to come back as that member', () => {
    const room = newRoom('ABCDEF', 0);
    const first = join(room, 'owner0001', '');
    expect(first.join).toBe('owner0001');
    expect(first.key).toMatch(/^[0-9a-f]{32}$/);
    expect(join(room, 'owner0001', first.key)).toMatchObject({ join: 'owner0001' });
    expect(join(room, 'owner0001', first.key).key).toBeUndefined();
    const other = join(room, 'owner0001', 'wrong');
    expect(other.join).not.toBe('owner0001');
    expect(other.key).toMatch(/^[0-9a-f]{32}$/);
    expect(room.owner).toBe('owner0001');
    expect(applyMessage(room, other.join, { t: 'close' }, 2).error).toBe('not_owner');
    expect(applyMessage(room, other.join, { t: 'remove', id: 'owner0001' }, 2).error).toBe('not_owner');
  });

  it('a phone on an older app, with no key, joins and rejoins as before', () => {
    const room = newRoom('ABCDEF', 0);
    expect(join(room, 'member001')).toEqual({ changed: true, join: 'member001' });
    expect(join(room, 'member001')).toEqual({ changed: true, join: 'member001' });
    expect(room.members.member001.key).toBeUndefined();
  });

  it('a phone with keys cannot take over the id of a member who has no key, the creator included', () => {
    const room = newRoom('ABCDEF', 0);
    join(room, 'owner0001');
    join(room, 'member001');
    const before = structuredClone(room.members);
    for (const id of ['owner0001', 'member001']) {
      const res = join(room, id, '');
      expect(res.join).not.toBe(id);
      expect(res.key).toMatch(/^[0-9a-f]{32}$/);
      expect(applyMessage(room, res.join, { t: 'close' }, 2).error).toBe('not_owner');
      expect(applyMessage(room, res.join, { t: 'remove', id: 'member001' }, 2).error).toBe('not_owner');
    }
    expect(room.owner).toBe('owner0001');
    expect(room.members.owner0001).toEqual(before.owner0001);
    expect(room.members.member001).toEqual(before.member001);
    expect(join(room, 'owner0001')).toEqual({ changed: true, join: 'owner0001' });
  });

  it('a profile change on the joined connection needs no key, and keys never reach other phones', () => {
    const room = newRoom('ABCDEF', 0);
    const { key } = join(room, 'member001', '');
    expect(applyMessage(room, 'member001', { t: 'hello', id: 'member001', name: 'Sam' }, 2).join).toBe('member001');
    expect(room.members.member001).toMatchObject({ name: 'Sam', key });
    expect(JSON.stringify(publicState(room, new Set(), 3))).not.toContain(key);
  });
});

describe('member report limits', () => {
  const DAY = 86400000;
  const at = (room, id, now) => applyMessage(room, null, { t: 'hello', id, name: id }, now);
  const pad = (i) => String(i).padStart(3, '0');

  it('a member who reached the limit cannot report again, and earlier reports are not forgotten', () => {
    const room = newRoom('ABCDEF', 0);
    hello(room, 'reporter1', 'Ann');
    for (let i = 0; i <= REPORTS_PER_MEMBER; i++) {
      const now = 2 + i * DAY;
      at(room, `target${pad(i)}`, now);
      const res = applyMessage(room, 'reporter1', { t: 'report', id: `target${pad(i)}` }, now);
      if (i < REPORTS_PER_MEMBER) expect(res.report).toBeTruthy(); else expect(res.error).toBe('report_limit');
    }
    at(room, 'target000', 3 + REPORTS_PER_MEMBER * DAY);
    expect(applyMessage(room, 'reporter1', { t: 'report', id: 'target000' }, 3 + REPORTS_PER_MEMBER * DAY).error).toBe('already_reported');
  });

  it('reports past the group\'s daily email limit are still accepted; only how they are emailed changes', () => {
    const room = newRoom('ABCDEF', 0);
    hello(room, 'target001', 'Bob');
    const report = (i, now) => {
      at(room, `member${pad(i)}`, now);
      const res = applyMessage(room, `member${pad(i)}`, { t: 'report', id: 'target001' }, now);
      applyMessage(room, `member${pad(i)}`, { t: 'leave' }, now);
      return res;
    };
    for (let i = 0; i < REPORTS_PER_DAY; i++) expect(report(i, 1000).mail).toBe('each');
    expect(report(REPORTS_PER_DAY, 2000)).toMatchObject({ mail: 'notice', report: { target: { id: 'target001' } } });
    expect(report(REPORTS_PER_DAY + 1, 3000)).toMatchObject({ mail: 'held', report: { by: { id: `member${pad(REPORTS_PER_DAY + 1)}` } } });
    expect(report(REPORTS_PER_DAY + 2, DAY + 1000).mail).toBe('each');
  });

  it('the room remembers who reported whom for a bounded number of reporters, keeping those still in the group', () => {
    const room = newRoom('ABCDEF', 0);
    hello(room, 'target001', 'Bob');
    hello(room, 'stayer001', 'Sue');
    applyMessage(room, 'stayer001', { t: 'report', id: 'target001' }, 2);
    for (let i = 0; i < REPORTERS_MAX + 5; i++) {
      const id = `member${pad(i)}`, now = 3 + i * DAY;
      at(room, id, now);
      applyMessage(room, id, { t: 'report', id: 'target001' }, now);
      applyMessage(room, id, { t: 'leave' }, now);
    }
    expect(Object.keys(room.reported).length).toBeLessThanOrEqual(REPORTERS_MAX);
    expect(room.reported.stayer001).toEqual(['target001']);
  });
});
