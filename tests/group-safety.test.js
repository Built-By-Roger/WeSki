// Group safety (App Store guideline 1.2): a name filter, and the creator can remove someone who then cannot rejoin.
import { describe, it, expect } from 'vitest';
import { applyMessage, newRoom, publicState, rude, unrude, REPORTS_PER_MEMBER, REPORTS_PER_DAY, REPORTERS_MAX, AWAY_MS, PINGS_KEEP_MS } from '../worker/room.js';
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

  it('a phone that sends no key joins, and is told to update when it comes back', () => {
    const room = newRoom('ABCDEF', 0);
    expect(join(room, 'member001').join).toBe('member001');
    const before = structuredClone(room);
    expect(join(room, 'member001')).toEqual({ error: 'bad_id', message: 'Update the app to come back to this group.', close: true });
    expect(room).toEqual(before);
  });

  it('a member with no key on record is nobody\'s to come back as, the creator included', () => {
    const room = newRoom('ABCDEF', 0);
    for (const id of ['owner0001', 'member001']) { join(room, id); delete room.members[id].key; }
    const before = structuredClone(room.members);
    for (const id of ['owner0001', 'member001']) {
      for (const key of [undefined, null, 5]) expect(join(room, id, key).error).toBe('bad_id');
      const res = join(room, id, '');
      expect(res.join).not.toBe(id);
      expect(res.key).toMatch(/^[0-9a-f]{32}$/);
      expect(applyMessage(room, res.join, { t: 'close' }, 2).error).toBe('not_owner');
      expect(applyMessage(room, res.join, { t: 'remove', id: 'member001' }, 2).error).toBe('not_owner');
    }
    expect(room.owner).toBe('owner0001');
    expect(room.members.owner0001).toEqual(before.owner0001);
    expect(room.members.member001).toEqual(before.member001);
  });

  it('a phone that lost its key comes back as a new member, and its old entry is gone after three hours', () => {
    const room = newRoom('ABCDEF', 0);
    const creator = join(room, 'owner0001', '');
    join(room, 'member001', '');
    const back = join(room, 'owner0001', '');                                     // the creator's phone, storage cleared
    expect(join(room, back.join, back.key)).toMatchObject({ join: back.join });   // and from then on with its new key
    applyMessage(room, back.join, { t: 'ping' }, AWAY_MS + 1);
    expect(publicState(room, new Set(), AWAY_MS + 1).members.map((m) => m.id)).toEqual([back.join]);
    expect(room.owner).toBe('owner0001');                                         // the role waits for the creator's key
    expect(applyMessage(room, back.join, { t: 'close' }, AWAY_MS + 2).error).toBe('not_owner');
    join(room, 'owner0001', creator.key);
    expect(applyMessage(room, 'owner0001', { t: 'close' }, AWAY_MS + 3)).toEqual({ closed: true });
  });

  it('a profile change on the joined connection needs no key, and keys never reach other phones', () => {
    const room = newRoom('ABCDEF', 0);
    const { key } = join(room, 'member001', '');
    expect(applyMessage(room, 'member001', { t: 'hello', id: 'member001', name: 'Sam' }, 2).join).toBe('member001');
    expect(room.members.member001).toMatchObject({ name: 'Sam', key });
    expect(JSON.stringify(publicState(room, new Set(), 3))).not.toContain(key);
  });
});

describe('member numbers', () => {
  const join = (room, id, key, now = 1) => applyMessage(room, null, { t: 'hello', id, name: 'Sam', key }, now);
  const remove = (room, id, now = 5) => applyMessage(room, 'owner0001', { t: 'remove', id }, now);

  it('only numbers of real members count as members', () => {
    const room = newRoom('ABCDEF', 0);
    join(room, 'owner0001', '');
    for (const id of ['constructor', 'toString', 'hasOwnProperty', '__proto__']) {
      expect(join(room, id, '').error, id).toBe('bad_id');
      expect(applyMessage(room, id, { t: 'ping' }, 2).error, id).toBe('not_joined');
      for (const t of ['remove', 'block', 'report']) expect(applyMessage(room, 'owner0001', { t, id }, 2).error, `${t} ${id}`).toBe('bad_member');
    }
    expect(Object.keys(room.members)).toEqual(['owner0001']);
    expect(room.removed).toBeUndefined();
  });

  it('removing a member covers the number their phone gave as well', () => {
    const room = newRoom('ABCDEF', 0);
    join(room, 'owner0001', '');
    join(room, 'member001', '');
    const back = join(room, 'member001', '', 2);
    expect(join(room, back.join, back.key, 3).join).toBe(back.join);              // a reconnect does not forget it
    expect(JSON.stringify(publicState(room, new Set(), 4).members.find((m) => m.id === back.join))).not.toContain('member001');
    remove(room, back.join);
    expect(join(room, back.join, back.key, 6).error).toBe('removed');
    expect(join(room, 'member001', '', 6).error).toBe('removed');
  });

  it('removing someone never shuts out another member whose number they gave', () => {
    for (const active of [true, false]) {
      const room = newRoom('ABCDEF', 0);
      join(room, 'owner0001', '');
      const sue = join(room, 'member001', '');
      const other = join(room, 'member001', 'guess', 2);
      if (active) applyMessage(room, 'member001', { t: 'ping' }, 3);
      remove(room, other.join);
      expect(join(room, 'member001', sue.key, 6).join).toBe('member001');
      if (!active) continue;
      expect(join(room, 'member001', '', 6).error).toBeUndefined();                // also when her phone lost its key
      applyMessage(room, 'member001', { t: 'leave' }, 7);
      expect(join(room, 'member001', sue.key, 8).join).toBe('member001');
    }
  });

  // Sue gives up her number by leaving; another phone gives the same one before or after that, and is removed
  const copied = {
    before: (room) => { const o = join(room, 'member001', '', 2); applyMessage(room, 'member001', { t: 'ping' }, 3); applyMessage(room, 'member001', { t: 'leave' }, 4); remove(room, o.join); return o; },
    'before, and Sue left without another message': (room) => { const o = join(room, 'member001', '', 2); room.members.member001.seen = 1; applyMessage(room, 'member001', { t: 'leave' }, 2); remove(room, o.join); return o; },
    after: (room) => { applyMessage(room, 'member001', { t: 'leave' }, 2); const o = join(room, 'member001', '', 3); remove(room, o.join); return o; },
    'before, and Sue was quiet until it was removed': (room) => { const o = join(room, 'member001', '', 2); remove(room, o.join); applyMessage(room, 'member001', { t: 'leave' }, 6); return o; },
  };
  for (const [when, play] of Object.entries(copied)) {
    it(`a member who left can come back, with or without their key (number given ${when})`, () => {
      for (const withKey of [true, false]) {
        const room = newRoom('ABCDEF', 0);
        join(room, 'owner0001', '');
        const sue = join(room, 'member001', ''), other = play(room);
        expect(other.join).not.toBe('member001');
        const back = join(room, 'member001', withKey ? sue.key : '', 8);
        expect(back.error).toBeUndefined();
        expect(back.join === 'member001').toBe(withKey);
        expect(join(room, other.join, other.key, 9).error).toBe('removed');
      }
    });
  }

  it('a phone that left and came back with its key is the same member, so removing it holds', () => {
    const room = newRoom('ABCDEF', 0);
    join(room, 'owner0001', '');
    join(room, 'member001', '');
    const me = join(room, 'member001', '', 2);                                     // its key was lost: a new number
    applyMessage(room, me.join, { t: 'leave' }, 3);
    expect(room.left).toEqual({ [me.join]: { key: me.key, from: 'member001' } }); // nothing else is kept
    expect(join(room, me.join, me.key, 4).join).toBe(me.join);
    expect(room.left).toEqual({});
    remove(room, me.join);
    expect(join(room, me.join, me.key, 6).error).toBe('removed');
    expect(join(room, 'member001', '', 6).error).toBe('removed');
  });

  it('someone who gave up their place in a full list comes back as the same member with their key', () => {
    const room = newRoom('ABCDEF', 0);
    join(room, 'owner0001', '');
    const sue = join(room, 'member001', '');
    for (let i = 100; i < 119; i++) join(room, `member${i}`, '', AWAY_MS + 1);
    expect(room.members.member001).toBeUndefined();
    applyMessage(room, 'member100', { t: 'leave' }, AWAY_MS + 2);
    expect(join(room, 'member001', '', AWAY_MS + 3).join).not.toBe('member001');
    expect(join(room, 'member001', sue.key, AWAY_MS + 3).join).toBe('member001');
  });

  it('the numbers of members who left are a bounded list that no phone is sent', () => {
    const room = newRoom('ABCDEF', 0);
    join(room, 'owner0001', '');
    for (let i = 100; i < 205; i++) { join(room, `member${i}`, ''); applyMessage(room, `member${i}`, { t: 'leave' }, 2); }
    expect(Object.keys(room.left)).toHaveLength(100);
    expect(room.left.member204.key).toMatch(/^[0-9a-f]{32}$/);
    expect(JSON.stringify(publicState(room, new Set(), 3))).not.toContain('member204');
  });
});

describe('a creator who comes back (#451)', () => {
  const join = (room, id, key = '', now = 1) => applyMessage(room, null, { t: 'hello', id, name: 'Sam', key }, now);
  const say = (room, id, t, now = 5, more = {}) => applyMessage(room, id, { t, ...more }, now);
  /** A group whose creator left, so that member001 has the role. */
  const left = (change = () => {}) => {
    const room = newRoom('ABCDEF', 0), { key } = join(room, 'owner0001');
    change(room);
    join(room, 'member001'); join(room, 'member002');
    say(room, 'owner0001', 'leave', 2);
    expect(room.owner).toBe('member001');
    return { room, key };
  };

  it('has the role again, and the member it had passed to does not', () => {
    const { room, key } = left();
    expect(join(room, 'owner0001', key, 3).join).toBe('owner0001');
    expect(publicState(room, new Set(), 3, 'member001').owner).toBe('owner0001');
    for (const t of ['close', 'remove']) expect(say(room, 'member001', t, 4, { id: 'member002' }).error, t).toBe('not_owner');
    expect(say(room, 'owner0001', 'remove', 4, { id: 'member002' }).kick).toBe('member002');
    say(room, 'owner0001', 'leave');                                               // and so every time
    expect(room.owner).toBe('member001');
    join(room, 'owner0001', key, 6);
    expect(room.owner).toBe('owner0001');
  });

  it('is someone new without the right key, also after many others left', () => {
    const { room, key } = left();
    for (let i = 100; i < 205; i++) { join(room, `member${i}`); say(room, `member${i}`, 'leave'); }
    const other = join(room, 'owner0001', 'guess', 6);
    expect(other.join).not.toBe('owner0001');
    join(room, other.join, other.key, 7);
    join(room, 'member002', room.members.member002.key, 7);
    expect(room.owner).toBe('member001');
    expect(join(room, 'owner0001', key, 8).join).toBe('owner0001');
    expect(room.owner).toBe('owner0001');
  });

  it('stays out when the member with the role took them out, and the role stays there', () => {
    const { room } = left(), back = join(room, 'owner0001', '', 3);                // their key was lost: a number of their own
    expect(say(room, 'member001', 'remove', 4, { id: back.join }).kick).toBe(back.join);
    expect(join(room, back.join, back.key, 5).error).toBe('removed');
    expect(room.owner).toBe('member001');
  });

  it('in a group from before this was recorded, the role stays with whom it passed to', () => {
    const { room, key } = left((r) => { delete r.creator; });
    join(room, 'owner0001', key, 3);
    expect(room.owner).toBe('member001');
    expect(say(room, 'member001', 'remove', 4, { id: 'owner0001' }).kick).toBe('owner0001');
    expect(join(room, 'owner0001', key, 5).error).toBe('removed');
    const { key: theirs } = room.members.member001;                                // nobody is taken for the creator instead
    say(room, 'member001', 'leave', 6);
    join(room, 'member001', theirs, 7);
    expect(room.owner).toBe('member002');
  });
});

describe('what counts as activity', () => {
  const LATE = PINGS_KEEP_MS + 1000;
  /** Is the group kept going by this message, long after the last thing someone did? */
  const counts = (msg, before = []) => {
    const room = newRoom('ABCDEF', 0);
    hello(room, 'member001', 'Ann');
    for (const m of before) applyMessage(room, 'member001', m, 2);
    applyMessage(room, 'member001', msg, LATE);
    expect(room.heard).toBe(LATE);
    return room.touched === LATE;
  };
  const ON = { t: 'share', on: true }, POS = { t: 'pos', lat: 44, lon: -72 };

  it('a position while sharing, a meeting point and switching sharing count', () => {
    expect(counts(POS, [ON])).toBe(true);
    expect(counts({ t: 'meet', point: { lat: 44, lon: -72 } })).toBe(true);
    expect(counts(ON)).toBe(true);
    expect(counts({ t: 'share', on: false }, [ON])).toBe(true);
  });

  it('a position while paused, the same sharing choice again and refused messages do not', () => {
    expect(counts(POS)).toBe(false);
    expect(counts(ON, [ON])).toBe(false);
    expect(counts({ t: 'pos', lat: 95, lon: -72 }, [ON])).toBe(false);
    expect(counts({ t: 'meet', point: { lat: 'x' } })).toBe(false);
    expect(counts({ t: 'remove', id: 'nobody001' })).toBe(false);
  });
});

describe('member report limits', () => {
  const DAY = 86400000;
  const at = (room, id, now, key) => applyMessage(room, null, { t: 'hello', id, name: id, key }, now);
  const pad = (i) => String(i).padStart(3, '0');

  it('a member who reached the limit cannot report again, and earlier reports are not forgotten', () => {
    const room = newRoom('ABCDEF', 0);
    hello(room, 'reporter1', 'Ann');
    let first;
    for (let i = 0; i <= REPORTS_PER_MEMBER; i++) {
      const now = 2 + i * DAY;
      const { key } = at(room, `target${pad(i)}`, now);
      first ||= key;
      const res = applyMessage(room, 'reporter1', { t: 'report', id: `target${pad(i)}` }, now);
      if (i < REPORTS_PER_MEMBER) expect(res.report).toBeTruthy(); else expect(res.error).toBe('report_limit');
    }
    at(room, 'target000', 3 + REPORTS_PER_MEMBER * DAY, first);                    // it had given up its place in the list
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
