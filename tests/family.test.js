// Family groups (#534): a parent adds a child under 13; the child is seen by the parent only, the server never sends
// the child to anyone else, everyone else waits for the parent's yes, and everything about the child goes with the group.
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));

const { applyMessage, newRoom, publicState, roomInfo, INVITE_MS, INVITE_TRIES, MAX_CHILDREN, MAX_MEMBERS, AWAY_MS } = await import('../worker/room.js');
const { Accounts } = await import('../worker/stores.js');
const { default: worker, GroupRoom } = await import('../worker/index.js');
const { FAMILY_NOTICE_V, FAMILY_CONFIRM_MS } = await import('../src/familynotice.js');
const { confirmEmail, confirmDelay } = await import('../worker/family.js');
const { accountsEnv, ownRoute } = await import('../tools/preview/testsite.js');

const T = 1_800_000_000_000;
const PK = 'P'.repeat(24);
const familyRoom = () => { const r = newRoom('FAMILY', T); r.family = { pk: PK, invites: [] }; return r; };
const hello = (room, id, extra = {}, now = T) => applyMessage(room, null, { t: 'hello', id, name: id.slice(0, 8), ...extra }, now);
/** A parent in, sharing, with one child added through a code. */
function withChild() {
  const room = familyRoom();
  expect(hello(room, 'parent-0001', { pk: PK }).join).toBe('parent-0001');
  const inv = applyMessage(room, 'parent-0001', { t: 'invite' }, T);
  expect(inv.invite.code).toMatch(/^[A-Z2-9]{6}$/);
  const kid = hello(room, 'child-00001', { invite: inv.invite.code, name: 'Mia' });
  expect(kid.join).toBe('child-00001');
  applyMessage(room, 'child-00001', { t: 'share', on: true }, T);
  applyMessage(room, 'child-00001', { t: 'pos', lat: 45, lon: 7 }, T);
  return room;
}
const ids = (st) => st.members.map((m) => m.id);
const everyText = (x) => JSON.stringify(x);

describe('who sees a child', () => {
  it('the parent sees the child and its position; the child is marked as a child', () => {
    const room = withChild();
    const st = publicState(room, new Set(), T, 'parent-0001');
    expect(ids(st)).toEqual(['parent-0001', 'child-00001']);
    expect(st.members[1]).toMatchObject({ kid: true, name: 'Mia', pos: { lat: 45, lon: 7 } });
  });

  it('nothing about the child is ever sent to another member: not the id, the nickname or the position', () => {
    const room = withChild();
    hello(room, 'friend-0001');
    applyMessage(room, 'parent-0001', { t: 'approve', id: 'friend-0001' }, T);
    for (const viewer of ['friend-0001', null, 'nobody-0001']) {
      const text = everyText(publicState(room, new Set(['child-00001']), T, viewer));
      expect(text).not.toContain('child-00001');
      expect(text).not.toContain('Mia');
      expect(text).not.toContain('"lat":45');
    }
    expect(roomInfo(room, T)).toEqual({ code: 'FAMILY', resort: null, members: 2 });   // not counted, and code alone does not reveal family status
  });

  it('a non-parent adult\'s meeting point is hidden from a child; the parent\'s meeting point is shown', () => {
    const room = withChild();
    hello(room, 'friend-0001');
    applyMessage(room, 'parent-0001', { t: 'approve', id: 'friend-0001' }, T);
    applyMessage(room, 'friend-0001', { t: 'meet', point: { lat: 45.1, lon: 7.1, name: 'Pub' } }, T);
    expect(publicState(room, new Set(), T, 'child-00001').meet).toBeNull();
    expect(publicState(room, new Set(), T, 'parent-0001').meet?.name).toBe('Pub');
    applyMessage(room, 'parent-0001', { t: 'meet', point: { lat: 45.2, lon: 7.2, name: 'Lodge' } }, T);
    expect(publicState(room, new Set(), T, 'child-00001').meet?.name).toBe('Lodge');
  });

  it('evicting an away child or waiting member at MAX_MEMBERS never puts them in room.left or promotes them to an adult', () => {
    const room = withChild();
    const kidKey = room.members['child-00001'].key;
    for (let i = 1; i <= MAX_MEMBERS - 2; i++) {
      const id = `adult-${String(i).padStart(4, '0')}`;
      hello(room, id, {}, T + AWAY_MS + 1000);
      applyMessage(room, 'parent-0001', { t: 'approve', id }, T + AWAY_MS + 1000);
    }
    const later = T + AWAY_MS + 2000;
    room.members['parent-0001'].seen = later;
    const inv2 = applyMessage(room, 'parent-0001', { t: 'invite' }, later);
    hello(room, 'child-00002', { invite: inv2.invite.code, name: 'Leo' }, later);
    expect(room.left?.['child-00001']).toBeUndefined();
    const back = hello(room, 'child-00001', { key: kidKey, name: 'Mia' }, later);
    expect(back.wait).toBe(true);
    expect(room.members['child-00001']?.kid).toBeUndefined();
    expect(everyText(publicState(room, new Set(), later, 'adult-0001'))).not.toContain('Mia');
  });

  it('approving a waiting member respects MAX_MEMBERS', () => {
    const room = withChild();
    for (let i = 1; i <= MAX_MEMBERS - 2; i++) {
      const id = `full-${String(i).padStart(4, '0')}`;
      hello(room, id);
      applyMessage(room, 'parent-0001', { t: 'approve', id }, T);
    }
    expect(hello(room, 'extra-0001').wait).toBe(true);
    expect(applyMessage(room, 'parent-0001', { t: 'approve', id: 'extra-0001' }, T).error).toBe('full');
  });

  it('a bad child invite sets save:true so try counters and lockout persist across hibernation', () => {
    const room = withChild();
    const r = hello(room, 'bad-0000001', { invite: 'ZZZZZZ' });
    expect(r.error).toBe('bad_invite');
    expect(r.save).toBe(true);
  });

  it('a child sees only the parent; another member cannot block, report or remove the child', () => {
    const room = withChild();
    hello(room, 'friend-0001');
    applyMessage(room, 'parent-0001', { t: 'approve', id: 'friend-0001' }, T);
    expect(ids(publicState(room, new Set(), T, 'child-00001'))).toEqual(['parent-0001', 'child-00001']);
    expect(publicState(room, new Set(), T, 'child-00001').kid).toBe(true);
    for (const t of ['block', 'report', 'remove']) expect(applyMessage(room, 'friend-0001', { t, id: 'child-00001', why: 'other' }, T).error).toBeTruthy();
  });

  it('a child phone can only share its position, ping and leave', () => {
    const room = withChild();
    for (const t of ['meet', 'closures', 'invite', 'approve', 'close', 'block', 'report']) {
      expect(applyMessage(room, 'child-00001', { t, point: { lat: 1, lon: 1 }, list: [], id: 'parent-0001' }, T).error, t).toBeTruthy();
    }
    expect(room.meet).toBeNull();
  });
});

describe('joining a family group', () => {
  it('nobody gets in before the parent, and the parent needs the group\'s parent key', () => {
    const room = familyRoom();
    expect(hello(room, 'early-00001').error).toBe('not_open');
    expect(hello(room, 'early-00001', { pk: 'X'.repeat(24) }).error).toBe('not_open');
    expect(hello(room, 'parent-0001', { pk: PK }).join).toBe('parent-0001');
    expect(room.owner).toBe('parent-0001');
  });

  it('anyone else waits for the parent\'s yes, sees nothing of the group, sends no position and gets no directions', () => {
    const room = withChild();
    expect(hello(room, 'friend-0001').wait).toBe(true);
    const st = publicState(room, new Set(), T, 'friend-0001');
    expect(st.waiting).toBe(true);
    expect(ids(st)).toEqual(['friend-0001']);
    expect(everyText(st)).not.toContain('parent-0001');
    applyMessage(room, 'friend-0001', { t: 'share', on: true }, T);
    expect(applyMessage(room, 'friend-0001', { t: 'pos', lat: 1, lon: 1 }, T).error).toBe('waiting');
    expect(room.members['friend-0001'].pos).toBeNull();
    expect(applyMessage(room, 'friend-0001', { t: 'meet', point: { lat: 1, lon: 1 } }, T).error).toBe('waiting');
    // the parent sees who is waiting, apart from the members
    const p = publicState(room, new Set(), T, 'parent-0001');
    expect(p.waiting).toEqual([{ id: 'friend-0001', name: 'friend-0' }]);
    expect(ids(p)).not.toContain('friend-0001');
  });

  it('only the parent lets people in; once in, they see the adults and never the child', () => {
    const room = withChild();
    hello(room, 'friend-0001');
    hello(room, 'friend-0002');
    expect(applyMessage(room, 'friend-0002', { t: 'approve', id: 'friend-0001' }, T).error).toBe('waiting');
    expect(applyMessage(room, 'parent-0001', { t: 'approve', id: 'friend-0001' }, T).changed).toBe(true);
    expect(ids(publicState(room, new Set(), T, 'friend-0001'))).toEqual(['parent-0001', 'friend-0001']);
    // refused: out, and that phone cannot come back
    expect(applyMessage(room, 'parent-0001', { t: 'remove', id: 'friend-0002' }, T)).toMatchObject({ kick: 'friend-0002', refused: true });
    expect(hello(room, 'friend-0002').error).toBe('removed');
  });

  it('someone let in who leaves comes back with their key without waiting again', () => {
    const room = withChild();
    hello(room, 'friend-0001');
    applyMessage(room, 'parent-0001', { t: 'approve', id: 'friend-0001' }, T);
    const key = room.members['friend-0001'].key;
    applyMessage(room, 'friend-0001', { t: 'leave' }, T);
    expect(hello(room, 'friend-0001', { key }).wait).toBeUndefined();
    expect(room.members['friend-0001'].wait).toBeUndefined();
  });

  it('a child code works once, only for INVITE_MS, and only the parent can make one', () => {
    const room = withChild();
    hello(room, 'friend-0001');
    applyMessage(room, 'parent-0001', { t: 'approve', id: 'friend-0001' }, T);
    expect(applyMessage(room, 'friend-0001', { t: 'invite' }, T).error).toBe('not_owner');
    const { code } = applyMessage(room, 'parent-0001', { t: 'invite' }, T).invite;
    expect(hello(room, 'child-00002', { invite: code }, T + INVITE_MS + 1).error).toBe('bad_invite');
    const fresh = applyMessage(room, 'parent-0001', { t: 'invite' }, T).invite.code;
    expect(hello(room, 'child-00002', { invite: fresh }).join).toBe('child-00002');
    expect(hello(room, 'child-00003', { invite: fresh }).error).toBe('bad_invite');
  });

  it('too many wrong child codes cancel every open code', () => {
    const room = withChild();
    const { code } = applyMessage(room, 'parent-0001', { t: 'invite' }, T).invite;
    for (let i = 0; i < INVITE_TRIES; i++) hello(room, `guess-${String(i).padStart(5, '0')}`, { invite: 'ZZZZZZ' });
    expect(hello(room, 'child-00002', { invite: code }).error).toBe('bad_invite');
  });

  it(`at most ${MAX_CHILDREN} children`, () => {
    const room = withChild();
    for (let i = 2; i <= MAX_CHILDREN + 1; i++) {
      const { code } = applyMessage(room, 'parent-0001', { t: 'invite' }, T).invite;
      const r = hello(room, `child-0000${i}`, { invite: code });
      expect(!!r.error).toBe(i > MAX_CHILDREN);
    }
  });

  it('an ordinary group is unchanged: no waiting, no child codes', () => {
    const room = newRoom('PLAINS', T);
    hello(room, 'a-00000001');
    expect(hello(room, 'b-00000001').wait).toBeUndefined();
    expect(applyMessage(room, 'a-00000001', { t: 'invite' }, T).error).toBe('not_owner');
    expect(ids(publicState(room, new Set(), T, 'b-00000001'))).toEqual(['a-00000001', 'b-00000001']);
  });
});

describe('deleting a child', () => {
  it('the parent removes the child: its nickname and position are gone, and it needs a new code to come back', () => {
    const room = withChild();
    expect(applyMessage(room, 'parent-0001', { t: 'remove', id: 'child-00001' }, T).kick).toBe('child-00001');
    expect(everyText(room)).not.toContain('Mia');
    expect(everyText(room)).not.toContain('child-00001');
    expect(hello(room, 'child-00001').wait).toBe(true);   // not back as a child without a new code
  });

  it('a child that leaves leaves nothing behind', () => {
    const room = withChild();
    applyMessage(room, 'child-00001', { t: 'leave' }, T);
    expect(everyText(room)).not.toContain('child-00001');
  });

  it('the parent leaving ends the group', () => {
    const room = withChild();
    expect(applyMessage(room, 'parent-0001', { t: 'leave' }, T).closed).toBe(true);
  });
});

// ---------- the room and the Worker, end to end with stand-ins for Cloudflare
function fakeSql() {
  const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
  const db = new DatabaseSync(':memory:');
  return {
    exec(q, ...a) {
      if (!a.length && (q.match(/;/g) || []).length > 1) { db.exec(q); return []; }
      const st = db.prepare(q);
      return /^\s*(SELECT|PRAGMA)/i.test(q) ? st.all(...a) : (st.run(...a), []);
    },
  };
}
function fakeStorage() {
  const kv = new Map();
  let alarm = null;
  return {
    kv, sql: fakeSql(),
    get: async (k) => kv.get(k), put: async (k, v) => { kv.set(k, structuredClone(v)); }, delete: async (k) => { for (const x of [].concat(k)) kv.delete(x); },
    deleteAll: async () => kv.clear(), list: async ({ prefix }) => new Map([...kv].filter(([k]) => k.startsWith(prefix))),
    setAlarm: async (t) => { alarm = t; }, getAlarm: async () => alarm,
  };
}
function fakeSocket() {
  let att = null;
  return { sent: [], closed: null, send(m) { this.sent.push(JSON.parse(m)); }, close(c, r) { this.closed = [c, r]; },
    serializeAttachment(a) { att = a; }, deserializeAttachment() { return att; } };
}
function fakeRoom() {
  const sockets = [], storage = fakeStorage();
  const room = new GroupRoom({ storage, getWebSockets: () => sockets, acceptWebSocket: (s) => sockets.push(s), waitUntil() {} }, {});
  const connect = () => { const s = fakeSocket(); sockets.push(s); s.serializeAttachment({ at: Date.now() }); return s; };
  return { room, sockets, storage, connect };
}

describe('the room sends the child to the parent only', () => {
  it('every state message the room sends to a non-parent leaves the child out; the child code goes to the parent alone', async () => {
    vi.useFakeTimers();
    try {
      const { room, connect, storage } = fakeRoom();
      await room.create('FAMILY', Date.now(), undefined, PK);
      const parent = connect(), friend = connect(), child = connect();
      await room.webSocketMessage(parent, JSON.stringify({ t: 'hello', id: 'parent-0001', pk: PK }));
      await room.webSocketMessage(parent, JSON.stringify({ t: 'invite' }));
      const inv = parent.sent.find((m) => m.t === 'invite');
      expect(inv.code).toMatch(/^[A-Z2-9]{6}$/);
      await room.webSocketMessage(friend, JSON.stringify({ t: 'hello', id: 'friend-0001', name: 'Sam' }));
      await room.webSocketMessage(parent, JSON.stringify({ t: 'approve', id: 'friend-0001' }));
      await room.webSocketMessage(child, JSON.stringify({ t: 'hello', id: 'child-00001', name: 'Mia', invite: inv.code }));
      await room.webSocketMessage(child, JSON.stringify({ t: 'share', on: true }));
      await room.webSocketMessage(child, JSON.stringify({ t: 'pos', lat: 45, lon: 7 }));
      vi.advanceTimersByTime(5000);
      expect(everyText(friend.sent)).not.toContain('child-00001');
      expect(everyText(friend.sent)).not.toContain('Mia');
      expect(friend.sent.some((m) => m.t === 'invite')).toBe(false);
      expect(child.sent.some((m) => m.t === 'invite')).toBe(false);
      expect(parent.sent.filter((m) => m.t === 'state').at(-1).members.map((m) => m.id)).toContain('child-00001');
      // the parent removes the child: the child's phone is told, and the stored room no longer holds it
      await room.webSocketMessage(parent, JSON.stringify({ t: 'remove', id: 'child-00001' }));
      expect(child.closed?.[0]).toBe(4005);
      expect(everyText(storage.kv.get('room'))).not.toContain('Mia');
      // closing the group deletes everything stored
      await room.webSocketMessage(parent, JSON.stringify({ t: 'close' }));
      expect(storage.kv.size).toBe(0);
    } finally { vi.useRealTimers(); }
  });

  it('withdrawn consent ends a family group and wipes it; an ordinary group is left alone', async () => {
    const fam = fakeRoom(), plain = fakeRoom();
    await fam.room.create('FAMILY', Date.now(), undefined, PK);
    await plain.room.create('PLAINS', Date.now());
    expect(await fam.room.endFamily()).toBe(true);
    expect(fam.storage.kv.size).toBe(0);
    expect(await plain.room.endFamily()).toBe(false);
    expect(plain.storage.kv.has('room')).toBe(true);
  });
});

describe('the parent\'s consent', () => {
  async function store(env = {}) {
    const storage = fakeStorage();
    const s = new Accounts({ storage, waitUntil() {} }, env);
    const { session } = await s.openSession('parent@example.com', 'test');
    return { s, session, storage };
  }

  it('is recorded with who, when and which notice; the confirmation email is due a day later', async () => {
    const { s, session, storage } = await store();
    expect(await s.familyOk(session)).toBe(false);
    expect((await s.familyConsent(session, 'old', 'https://app.test')).error).toBe('old_notice');
    const r = await s.familyConsent(session, FAMILY_NOTICE_V, 'https://app.test');
    expect(r.consent.v).toBe(FAMILY_NOTICE_V);
    expect(r.consent.mailDue - r.consent.at).toBe(FAMILY_CONFIRM_MS);
    expect(await storage.getAlarm()).toBe(r.consent.mailDue);
    expect(await s.familyOk(session)).toBe(true);
    const row = s.one('SELECT * FROM family_consents');
    expect(Object.keys(row).sort()).toEqual(['account', 'at', 'link', 'mail_due', 'mailed', 'method', 'site', 'tries', 'v', 'withdrawn']);
    expect(row.method).toBe('email'); // the consent names how the parent signed in (#625)
    expect(await s.familyConsent(null, FAMILY_NOTICE_V)).toEqual({ error: 'signed_out' });
  });

  it('the delayed email goes out with a link that withdraws the consent; the link works once', async () => {
    const sent = [];
    vi.stubGlobal('fetch', async (url, init) => { sent.push(JSON.parse(init.body)); return new Response('{}', { status: 200 }); });
    try {
      const { s, session } = await store({ RESEND_API_KEY: 're_x', MAIL_FROM: 'a@b.c' });
      const { consent } = await s.familyConsent(session, FAMILY_NOTICE_V, 'https://app.test');
      await s.sendFamilyConfirmations(consent.mailDue - 1);
      expect(sent).toHaveLength(0);
      await s.sendFamilyConfirmations(consent.mailDue);
      expect(sent).toHaveLength(1);
      expect(sent[0].to).toEqual(['parent@example.com']);
      const link = /withdraw\?t=([0-9a-f]{64})/.exec(sent[0].text)[1];
      expect(sent[0].text).toContain(`https://app.test/api/family/withdraw?t=${link}`);
      await s.sendFamilyConfirmations(consent.mailDue + 1);
      expect(sent).toHaveLength(1);                                  // once
      s.sql.exec("INSERT INTO made_groups VALUES ('FAMILY', (SELECT account FROM family_consents), 1)");
      expect(await s.familyLinkValid(link)).toBe(true);
      expect(await s.familyWithdraw({ link })).toEqual(['FAMILY']);
      expect(await s.familyLinkValid(link)).toBe(false);
      expect(await s.familyWithdraw({ link })).toBeNull();
      expect(await s.familyOk(session)).toBe(false);
      expect(s.one('SELECT withdrawn FROM family_consents').withdrawn).toBeGreaterThan(0);  // the record says when
    } finally { vi.unstubAllGlobals(); }
  });

  it('the test site sends the email only to its testers, five minutes after agreeing', async () => {
    const env = accountsEnv({ TEST_EMAILS: 'tester@example.com', RESEND_API_KEY: 're_x', MAIL_FROM: 'a@b.c' });
    expect(env.FAMILY_MAIL.only).toEqual(['tester@example.com']);
    expect(env.RESEND_API_KEY).toBeUndefined();
    expect(confirmDelay(env)).toBe(5 * 60 * 1000);
    expect(ownRoute('/api/family/consent')).toBe(true);
    const sent = [];
    vi.stubGlobal('fetch', async (url, init) => { sent.push(JSON.parse(init.body)); return new Response('{}'); });
    try {
      const { s, session } = await store(env);   // parent@example.com is not a tester
      const { consent } = await s.familyConsent(session, FAMILY_NOTICE_V, 'https://app.test');
      await s.sendFamilyConfirmations(consent.mailDue);
      expect(sent).toHaveLength(0);
    } finally { vi.unstubAllGlobals(); }
  });

  it('deleting the account deletes the consent record', async () => {
    const { s, session } = await store();
    await s.familyConsent(session, FAMILY_NOTICE_V, 'https://app.test');
    await s.deleteAccount(session);
    expect(s.rows('SELECT * FROM family_consents')).toEqual([]);
  });

  it('the email says what was agreed and how to withdraw', () => {
    const m = confirmEmail(T, FAMILY_NOTICE_V, 'https://x/l');
    expect(m.text).toContain('https://x/l');
    expect(m.text).toContain(FAMILY_NOTICE_V);
    expect(m.text).toContain('Only you');
  });
});

describe('the Worker', () => {
  it('a family group needs a signed-in parent who agreed to the notice', async () => {
    const env = {
      PAYWALL: 'off', IP_SALT: 'x',
      ACCOUNTS: { idFromName: () => 'main', get: () => ({ familyOk: async () => false }) },
      RESORTLOG: { idFromName: (id) => id, get: () => ({ netAllow: async () => true }) },
    };
    const res = await worker.fetch(new Request('https://app.test/api/groups', { method: 'POST', body: JSON.stringify({ family: true }) }), env, { waitUntil() {} });
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe('family_consent');
  });

  it('the email\'s link opens a page that asks for a tap; a bad link says there is nothing to withdraw', async () => {
    const env = { ACCOUNTS: { idFromName: () => 'main', get: () => ({ familyLinkValid: async (t) => t === 'a'.repeat(64) }) } };
    const good = await worker.fetch(new Request(`https://app.test/api/family/withdraw?t=${'a'.repeat(64)}`), env, { waitUntil() {} });
    expect(good.status).toBe(200);
    expect(await good.text()).toContain('method="post"');
    const bad = await worker.fetch(new Request('https://app.test/api/family/withdraw?t=zz'), env, { waitUntil() {} });
    expect(bad.status).toBe(410);
  });

  it('deleting a parent account calls endFamily on its active groups', async () => {
    const ended = [];
    const env = {
      ACCOUNTS: {
        idFromName: () => 'main',
        get: () => ({
          paddleSubs: async () => [],
          accountGroups: async () => ['FAM001'],
          deleteAccount: async () => true,
        }),
      },
      GROUPS: {
        idFromName: (code) => code,
        get: (code) => ({ endFamily: async () => { ended.push(code); } }),
      },
    };
    const res = await worker.fetch(new Request('https://app.test/api/account/delete', { method: 'POST', headers: { cookie: 'weski_s=tok' } }), env, { waitUntil() {} });
    expect(res.status).toBe(200);
    expect(ended).toEqual(['FAM001']);
  });
});
