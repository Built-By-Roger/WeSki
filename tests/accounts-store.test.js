// The Accounts store (worker/stores.js) on a real SQLite database (Node's built-in node:sqlite), for the account
// sharing rules of issue #134: 2 devices per account, the new-sign-in notice and its "sign out everywhere" link,
// "Sign out of all devices", and one purchase belonging to one account.
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { deviceName, newSignInEmail, sendRenewalReminders, renewalEmail, purchaseFromEvent, PLANS, GRACE_MS, MAX_SESSIONS, REVOKE_TTL_MS, TRIAL_GONE_DAYS } from '../worker/accounts.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it
const { Accounts, SIGN_IN_MAILS } = await import('../worker/stores.js');
const worker = (await import('../worker/index.js')).default;

// node:sqlite is loaded at run time so the bundler does not try to resolve it
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');

/** The small part of Cloudflare's `ctx.storage.sql` the store uses: exec(query, ...args) → rows. */
function fakeSql() {
  const db = new DatabaseSync(':memory:');
  return {
    exec(q, ...args) {
      if (!args.length && (q.match(/;/g) || []).length > 1) { db.exec(q); return []; }
      const st = db.prepare(q);
      return /^\s*(SELECT|PRAGMA)/i.test(q) ? st.all(...args) : (st.run(...args), []);
    },
  };
}
const store = () => new Accounts({ storage: { sql: fakeSql() } }, {});
const UA = {
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15',
  android: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36',
};

describe('device names', () => {
  it('names the kind of device from the browser, and gives up rather than guess', () => {
    expect(deviceName(UA.iphone)).toBe('iPhone');
    expect(deviceName(UA.mac)).toBe('Mac');
    expect(deviceName(UA.android)).toBe('Android phone');
    expect(deviceName('Mozilla/5.0 (Linux; Android 15; SM-X710) AppleWebKit/537.36 Chrome/131.0 Safari/537.36')).toBe('Android tablet');
    expect(deviceName('Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X)')).toBe('iPad');
    expect(deviceName('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0')).toBe('Windows computer');
    expect(deviceName('curl/8.5')).toBeNull();
    expect(deviceName(undefined)).toBeNull();
  });

  it('the new-sign-in email names the device and carries the sign-out link', () => {
    const m = newSignInEmail('iPhone', Date.UTC(2026, 10, 24, 15, 4), 'https://x.example/api/auth/revoke?t=abc');
    expect(m.subject).toBe('New sign-in to your SkiWithMe account');
    expect(m.text).toContain('signed in on an iPhone, on 2026-11-24 at 15:04 UTC');
    expect(m.text).toContain('https://x.example/api/auth/revoke?t=abc');
    expect(m.html).toContain('Sign out everywhere');
    expect(newSignInEmail('Mac', 0, 'l').text).toContain('on a Mac');
    expect(newSignInEmail(null, 0, 'l').text).toContain('on a new device');
  });
});

describe('two devices per account', () => {
  it('keeps the two most recent sign-ins and signs out the one used longest ago', async () => {
    expect(MAX_SESSIONS).toBe(2);
    const a = store();
    const one = await a.openSession('ski@example.com', UA.iphone);
    const two = await a.openSession('ski@example.com', UA.mac);
    expect(await a.accountFor(one.session)).toBe(one.account);
    expect(await a.accountFor(two.session)).toBe(one.account);
    const three = await a.openSession('ski@example.com', UA.android);
    expect(await a.accountFor(one.session)).toBeNull();          // the first is signed out
    expect(await a.accountFor(two.session)).toBe(one.account);
    expect(await a.accountFor(three.session)).toBe(one.account);
  });

  it('lists the signed-in devices by name and marks this one, without the raw browser string', async () => {
    const a = store();
    await a.openSession('ski@example.com', UA.iphone);
    const mac = await a.openSession('ski@example.com', UA.mac);
    const me = await a.me(mac.session);
    expect(me.devices.map((d) => [d.name, d.current]).sort()).toEqual([['Mac', true], ['iPhone', false]]);
    expect(JSON.stringify(me.devices)).not.toContain('Mozilla');
  });

  it('another account is not touched', async () => {
    const a = store();
    const other = await a.openSession('friend@example.com', UA.iphone);
    for (let i = 0; i < 3; i++) await a.openSession('ski@example.com', UA.mac);
    expect(await a.accountFor(other.session)).toBe(other.account);
  });
});

describe('new-sign-in notice and "sign out everywhere"', () => {
  it('sends no notice when the sign-in creates the account, and one for every later sign-in', async () => {
    const a = store();
    expect((await a.openSession('ski@example.com', UA.iphone)).notice).toBeNull();
    const later = await a.openSession('ski@example.com', UA.mac);
    expect(later.notice).toMatchObject({ email: 'ski@example.com', device: 'Mac' });
    expect(later.notice.token).toMatch(/^[0-9a-f]{64}$/);
  });

  it('the link signs out every device of that account, once; looking at it does nothing', async () => {
    const a = store();
    const first = await a.openSession('ski@example.com', UA.iphone);
    const second = await a.openSession('ski@example.com', UA.mac);
    const { token } = second.notice;
    expect(await a.revokeValid(token)).toBe(true);
    expect(await a.accountFor(first.session)).toBe(first.account);   // a look (GET) signs nobody out
    expect(await a.revokeAll(token)).toBe(true);
    expect(await a.accountFor(first.session)).toBeNull();
    expect(await a.accountFor(second.session)).toBeNull();
    expect(await a.revokeAll(token)).toBe(false);                    // once only
    expect(await a.revokeValid(token)).toBe(false);
    expect(await a.revokeAll('f'.repeat(64))).toBe(false);
  });

  it('the link stops working after 7 days', async () => {
    const a = store();
    await a.openSession('ski@example.com', UA.iphone);
    const { notice } = await a.openSession('ski@example.com', UA.mac);
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + REVOKE_TTL_MS + 1);
    try {
      expect(await a.revokeValid(notice.token)).toBe(false);
      expect(await a.revokeAll(notice.token)).toBe(false);
    } finally { vi.restoreAllMocks(); }
  });

  it('"Sign out of all devices" needs a signed-in device and signs out all of them', async () => {
    const a = store();
    const first = await a.openSession('ski@example.com', UA.iphone);
    const second = await a.openSession('ski@example.com', UA.mac);
    expect(await a.signOutAll('0'.repeat(64))).toBe(false);
    expect(await a.signOutAll(second.session)).toBe(true);
    expect(await a.accountFor(first.session)).toBeNull();
    expect(await a.accountFor(second.session)).toBeNull();
  });
});

describe('one purchase, one account', () => {
  const season = (account, ends) => ({ id: 'sub_1', account, plan: 'season', status: 'active', starts: Date.now() - 1000, ends, sub: 'sub_1' });

  it('a purchase never moves to another account, but its own account gets its updates', async () => {
    const a = store();
    const owner = await a.openSession('owner@example.com', UA.iphone);
    const other = await a.openSession('other@example.com', UA.iphone);
    const later = Date.now() + 365 * 864e5;
    expect(a.applyPurchase('evt_1', season(owner.account, later))).toBe(true);
    expect((await a.me(owner.session)).pass.active).toBe(true);
    // the same purchase arriving again for someone else changes nothing
    a.applyPurchase('evt_2', season(other.account, later));
    expect((await a.me(other.session)).pass.active).toBe(false);
    expect((await a.me(owner.session)).pass.active).toBe(true);
    // a renewal or cancellation for the right account still applies
    a.applyPurchase('evt_3', season(owner.account, Date.now() - 1));
    expect((await a.me(owner.session)).pass.active).toBe(false);
  });

  it('a late, older Paddle message never brings back a cancelled subscription (#208)', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    const now = Date.now(), year = now + 365 * 864e5;
    a.applyPurchase('evt_1', { ...season(s.account, year), at: now - 3000 });                         // created
    a.applyPurchase('evt_3', { ...season(s.account, now - 1), status: 'canceled', at: now - 1000 });  // canceled
    a.applyPurchase('evt_2', { ...season(s.account, year), at: now - 2000 });                         // an older "active", delivered last
    expect((await a.me(s.session)).pass.active).toBe(false);
    // a genuinely newer message (a new subscription period after resuming) still applies
    a.applyPurchase('evt_4', { ...season(s.account, year), at: now });
    expect((await a.me(s.session)).pass.active).toBe(true);
  });

  it('each payment event is applied once', () => {
    const a = store();
    expect(a.applyPurchase('evt_1', null)).toBe(true);
    expect(a.applyPurchase('evt_1', null)).toBe(false);
  });
});

describe('the crew list', () => {
  it('an app that shows only 3 crew fields keeps the friends it cannot show; one that shows all replaces the list', async () => {
    const a = store(), s = await a.openSession('ski@example.com', UA.iphone), now = Date.now();
    a.applyPurchase('evt_1', { id: 'sub_1', account: s.account, plan: 'crew', status: 'active', starts: now, ends: now + 864e5, sub: 'sub_1' });
    const five = ['a', 'b', 'c', 'd', 'e'].map((n) => `${n}@example.com`);
    await a.setCrew(s.session, five, true);
    const shown = (await a.me(s.session)).crew.slice(0, 3);
    await a.setCrew(s.session, [shown[0], 'new@example.com']);
    expect((await a.me(s.session)).crew.sort()).toEqual([shown[0], 'new@example.com', ...five.filter((e) => !shown.includes(e))].sort());
    await a.setCrew(s.session, ['a@example.com'], true);
    expect((await a.me(s.session)).crew).toEqual(['a@example.com']);
  });
});

describe('Day and Week passes add up; Season upgrades to Crew (owner, 2026-11-24)', () => {
  const H = 3600e3, D = 24 * H;
  const week = (id, account, at) => ({ id, account, plan: 'week', status: 'active', starts: at, ends: at + 7 * D, sub: null });

  it('a second Week Pass bought during the first starts when the first ends', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    const t0 = Date.now();
    a.applyPurchase('evt_1', week('txn_1', s.account, t0));
    a.applyPurchase('evt_2', week('txn_2', s.account, t0 + 3 * D));
    const me = await a.me(s.session);
    const second = me.purchases.find((p) => p.ends > t0 + 8 * D);
    expect(second.starts).toBe(t0 + 7 * D);
    expect(second.ends).toBe(t0 + 14 * D);
    expect(me.pass.until).toBe(t0 + 14 * D);          // the pass shows the whole stretch
  });

  it('a repeated payment message never restarts or moves a Day or Week Pass', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    const t0 = Date.now();
    a.applyPurchase('evt_1', week('txn_1', s.account, t0));
    a.applyPurchase('evt_1b', week('txn_1', s.account, t0 + 2 * D)); // same purchase, new message
    const me = await a.me(s.session);
    expect(me.purchases).toHaveLength(1);
    expect(me.purchases[0].ends).toBe(t0 + 7 * D);
  });

  it('a pass bought after the last one ended starts at once', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    const t0 = Date.now() - 10 * D;
    a.applyPurchase('evt_1', week('txn_1', s.account, t0));
    const now = Date.now();
    a.applyPurchase('evt_2', { ...week('txn_2', s.account, now), plan: 'day', ends: now + D });
    const me = await a.me(s.session);
    expect(me.purchases.find((p) => p.plan === 'day').starts).toBe(now);
  });

  it('another account\'s passes do not delay yours', async () => {
    const a = store();
    const one = await a.openSession('one@example.com', UA.iphone);
    const two = await a.openSession('two@example.com', UA.iphone);
    const t0 = Date.now();
    a.applyPurchase('evt_1', week('txn_1', one.account, t0));
    a.applyPurchase('evt_2', week('txn_2', two.account, t0 + H));
    expect((await a.me(two.session)).purchases[0].starts).toBe(t0 + H);
  });

  it('a refunded Day Pass ends, and a Week Pass queued behind it moves up (#208)', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    const t0 = Date.now() - 2 * H;
    a.applyPurchase('evt_1', { ...week('txn_1', s.account, t0), plan: 'day', ends: t0 + D });
    a.applyPurchase('evt_2', week('txn_2', s.account, t0 + H));     // queued: starts when the Day Pass ends
    const at = Date.now() - 1000;
    expect(a.applyRefund('evt_r', { transaction: 'txn_1', at })).toBe(true);
    expect(a.applyRefund('evt_r', { transaction: 'txn_1', at })).toBe(false); // each event once
    const me = await a.me(s.session);
    const day = me.purchases.find((p) => p.plan === 'day'), wk = me.purchases.find((p) => p.plan === 'week');
    expect(day.status).toBe('refunded');
    expect(day.ends).toBe(at);
    expect(wk.starts).toBe(at);
    expect(wk.ends).toBe(at + 7 * D);
    expect(me.pass).toMatchObject({ active: true, plan: 'week', until: at + 7 * D });
    // refunding the Week Pass too leaves no pass
    a.applyRefund('evt_r2', { transaction: 'txn_2', at: Date.now() });
    expect((await a.me(s.session)).pass.active).toBe(false);
  });

  it('a refund that arrives before its purchase stops the purchase from opening a pass (#208)', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    a.applyRefund('evt_r', { transaction: 'txn_1', at: Date.now() });
    a.applyPurchase('evt_1', week('txn_1', s.account, Date.now() - H));
    const me = await a.me(s.session);
    expect(me.pass.active).toBe(false);
    expect(me.purchases[0].status).toBe('refunded');
  });

  it('a refund naming no known pass, or a subscription, changes nothing', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    a.applyPurchase('evt_1', { id: 'sub_1', account: s.account, plan: 'season', status: 'active', starts: Date.now() - D, ends: Date.now() + 300 * D, sub: 'sub_1' });
    expect(a.applyRefund('evt_r', { transaction: 'sub_1', at: Date.now() })).toBe(true);
    expect(a.applyRefund('evt_r2', null)).toBe(true);
    expect((await a.me(s.session)).pass.active).toBe(true);
  });

  it('finds the website Season Pass to upgrade, and not when there is none or a Crew Pass already', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    expect(await a.seasonToUpgrade(s.session)).toEqual({ error: 'no_season' });
    const now = Date.now();
    a.applyPurchase('evt_1', { id: 'sub_9', account: s.account, plan: 'season', status: 'active', starts: now - D, ends: now + 300 * D, sub: 'sub_9' });
    expect(await a.seasonToUpgrade(s.session)).toEqual({ sub: 'sub_9' });
    expect((await a.me(s.session)).purchases[0].store).toBe('paddle');
    // Paddle's message after the upgrade: the same subscription, now the Crew price
    a.applyPurchase('evt_2', { id: 'sub_9', account: s.account, plan: 'crew', status: 'active', starts: now - D, ends: now + 300 * D, sub: 'sub_9' });
    expect((await a.me(s.session)).pass.plan).toBe('crew');
    expect(await a.seasonToUpgrade(s.session)).toEqual({ error: 'has_crew' });
    expect(await a.seasonToUpgrade('0'.repeat(64))).toEqual({ error: 'signed_out' });
  });
});

describe('Apple purchases from the iPhone app (issue #118)', () => {
  const D = 86400000;
  const rec = (over = {}) => ({ id: 'apple:100', plan: 'week', status: 'active', starts: Date.now(), ends: Date.now() + 7 * D, sub: null, ...over });

  it('gives each account its own App Store token, kept between visits', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    const t = (await a.me(s.session)).appleToken;
    expect(t).toMatch(/^[0-9a-f-]{36}$/);
    expect((await a.me(s.session)).appleToken).toBe(t);
  });

  it('records a purchase the app sends, once, and shows it as an Apple purchase', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    const t = (await a.me(s.session)).appleToken;
    expect(await a.appleFromApp(s.session, 'apple-tx:100', t, rec())).toEqual({ ok: true });
    expect(await a.appleFromApp(s.session, 'apple-tx:100', t, rec())).toEqual({ ok: true });
    const me = await a.me(s.session);
    expect(me.purchases).toHaveLength(1);
    expect(me.purchases[0].store).toBe('apple');
    expect(me.pass).toMatchObject({ active: true, plan: 'week' });
  });

  it("refuses a purchase made for another account, and keeps one account's purchase from moving", async () => {
    const a = store();
    const one = await a.openSession('one@example.com', UA.iphone);
    const two = await a.openSession('two@example.com', UA.iphone);
    const t1 = (await a.me(one.session)).appleToken;
    expect(await a.appleFromApp(two.session, 'apple-tx:100', t1, rec())).toEqual({ error: 'other_account' });
    await a.appleFromApp(one.session, 'apple-tx:100', t1, rec());
    expect(await a.appleFromApp(two.session, 'apple-tx:100b', null, rec())).toEqual({ error: 'other_account' });
    expect((await a.me(two.session)).pass.active).toBe(false);
    expect(await a.appleFromApp('0'.repeat(64), 'apple-tx:1', null, rec())).toEqual({ error: 'signed_out' });
  });

  it('adds up Day and Week passes as on the website', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    const now = Date.now();
    await a.appleFromApp(s.session, 'apple-tx:1', null, rec({ id: 'apple:1', starts: now, ends: now + 7 * D }));
    await a.appleFromApp(s.session, 'apple-tx:2', null, rec({ id: 'apple:2', starts: now + 1000, ends: now + 1000 + 7 * D }));
    expect((await a.me(s.session)).pass.until).toBe(now + 14 * D);
  });

  it('follows a subscription through renewal, upgrade, out-of-order messages and a refund', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    const t = (await a.me(s.session)).appleToken;
    const now = Date.now();
    const season = rec({ id: 'apple:500', plan: 'season', starts: now, ends: now + 365 * D, sub: 'apple:500' });
    await a.appleFromApp(s.session, 'apple-tx:500', t, season);
    // renewal message from Apple: the account comes from the token
    a.appleFromApple('apple-n:1', t, { ...season, ends: now + 730 * D });
    // an older message arriving late does not shorten it
    a.appleFromApple('apple-n:2', null, season);
    let me = await a.me(s.session);
    expect(me.purchases[0].ends).toBe(now + 730 * D);
    // upgrade to Crew within the subscription group: same record, now Crew
    a.appleFromApple('apple-n:3', t, { ...season, plan: 'crew', ends: now + 730 * D });
    expect((await a.me(s.session)).pass.plan).toBe('crew');
    // refund: Apple revokes it
    a.appleFromApple('apple-n:4', t, { ...season, plan: 'crew', status: 'revoked', revoked: true, ends: now - 1000 });
    me = await a.me(s.session);
    expect(me.pass.active).toBe(false);
    expect(me.purchases[0].status).toBe('revoked');
  });

  it('ignores Apple messages about purchases it does not know', () => {
    const a = store();
    expect(a.appleFromApple('apple-n:9', null, rec())).toEqual({ ok: true, unknown: true });
    expect(a.appleFromApple('apple-n:10', null, null)).toEqual({ ok: true });
  });
});

describe('deleting an account (#209)', () => {
  const D = 864e5;
  const sub = (account, id, status = 'active') => ({ id, account, plan: 'season', status, starts: Date.now() - D, ends: Date.now() + 300 * D, sub: id });

  it('lists the website subscriptions that could still charge, not cancelled or Apple ones', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    expect(await a.paddleSubs(s.session)).toEqual([]);
    a.applyPurchase('evt_1', sub(s.account, 'sub_live'));
    a.applyPurchase('evt_2', sub(s.account, 'sub_old', 'canceled'));
    a.applyPurchase('evt_3', { ...sub(s.account, 'txn_1'), plan: 'day', sub: null });
    await a.appleFromApp(s.session, 'apple-tx:1', null, { ...sub(s.account, 'apple:1'), sub: 'apple:1' });
    expect(await a.paddleSubs(s.session)).toEqual(['sub_live']);
    expect(await a.paddleSubs('0'.repeat(64))).toBeNull();
  });

  it('removes the sign-out links too, and later Paddle messages for the account are ignored', async () => {
    const a = store();
    await a.openSession('ski@example.com', UA.iphone);
    const s = await a.openSession('ski@example.com', UA.mac); // a second sign-in makes a "sign out everywhere" link
    expect(await a.revokeValid(s.notice.token)).toBe(true);
    a.applyPurchase('evt_1', sub(s.account, 'sub_1'));
    expect(await a.deleteAccount(s.session)).toBe(true);
    expect(await a.revokeValid(s.notice.token)).toBe(false);
    expect(a.rows('SELECT * FROM revokes')).toEqual([]);
    // Paddle's "canceled" (or a late renewal) arrives after the account is gone: no row without an account
    expect(a.applyPurchase('evt_2', { ...sub(s.account, 'sub_1', 'canceled'), ends: Date.now() })).toBe(true);
    expect(a.applyPurchase('evt_3', sub(s.account, 'sub_2'))).toBe(true);
    expect(a.rows('SELECT * FROM purchases')).toEqual([]);
    expect(a.rows('SELECT * FROM accounts')).toEqual([]);
  });

  it('a new account with the same email starts clean', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    a.applyPurchase('evt_1', sub(s.account, 'sub_1'));
    await a.deleteAccount(s.session);
    const again = await a.openSession('ski@example.com', UA.iphone);
    expect(again.account).not.toBe(s.account);
    expect((await a.me(again.session)).pass.active).toBe(false);
  });
});

describe('the free day (#227)', () => {
  it('is once per account', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.iphone);
    expect(await a.startTrial(s.session, 'net1')).toEqual({ ok: true });
    expect((await a.me(s.session)).pass).toMatchObject({ active: true, trial: true });
    expect(await a.startTrial(s.session, 'net2')).toEqual({ error: 'used' });
    expect(await a.startTrial('0'.repeat(64), 'net3')).toEqual({ error: 'signed_out' });
  });

  it('plus-addresses and Gmail dot variants share one free day, whatever the network', async () => {
    const a = store();
    const one = await a.openSession('joe@gmail.com', UA.iphone);
    expect(await a.startTrial(one.session, 'net1')).toEqual({ ok: true });
    for (const [i, e] of ['joe+2@gmail.com', 'j.o.e@gmail.com', 'Joe@googlemail.com'].entries()) {
      const s = await a.openSession(e, UA.iphone);
      expect(await a.startTrial(s.session, 'other' + i)).toEqual({ error: 'used' });
    }
    // a different person on another network still gets theirs
    const other = await a.openSession('ann@gmail.com', UA.iphone);
    expect(await a.startTrial(other.session, 'net9')).toEqual({ ok: true });
  });

  it('has no limit per network: people sharing a Wi-Fi each get their own free day', async () => {
    const a = store();
    for (const e of ['one@example.com', 'two@example.org', 'three@example.net']) {
      const s = await a.openSession(e, UA.iphone);
      expect(await a.startTrial(s.session)).toEqual({ ok: true });
    }
  });
});

describe('the free day after the account is deleted (#599)', () => {
  const salted = () => new Accounts({ storage: { sql: fakeSql() } }, { IP_SALT: 'test-salt' });

  it('is not given again to the same address, however it is written, and only a one-way code is kept', async () => {
    const a = salted();
    const s = await a.openSession('joe@gmail.com', UA.iphone);
    expect(await a.startTrial(s.session, 'net1')).toEqual({ ok: true });
    expect(await a.deleteAccount(s.session)).toBe(true);
    expect(a.rows('SELECT * FROM accounts')).toEqual([]);
    const kept = a.rows('SELECT * FROM trial_gone');
    expect(kept).toHaveLength(1);
    expect(kept[0].code).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(kept)).not.toMatch(/joe|gmail/);
    expect(kept[0].at % 864e5).toBe(0);                      // the day only
    for (const [i, e] of ['joe@gmail.com', 'J.oe+ski@googlemail.com'].entries()) {
      const again = await a.openSession(e, UA.iphone);
      expect(await a.startTrial(again.session, 'fresh' + i)).toEqual({ error: 'used' });
      expect((await a.me(again.session)).trialUsed).toBe(false);
    }
    // someone else is not affected
    const ann = await a.openSession('ann@gmail.com', UA.iphone);
    expect(await a.startTrial(ann.session, 'net9')).toEqual({ ok: true });
  });

  it('an account that never used its free day leaves nothing behind', async () => {
    const a = salted();
    const s = await a.openSession('ski@example.com', UA.iphone);
    await a.deleteAccount(s.session);
    expect(a.rows('SELECT * FROM trial_gone')).toEqual([]);
    const again = await a.openSession('ski@example.com', UA.iphone);
    expect(await a.startTrial(again.session, 'net1')).toEqual({ ok: true });
  });

  it('the code depends on the server secret, and is deleted after two years', async () => {
    const a = salted();
    const s = await a.openSession('ski@example.com', UA.iphone);
    await a.startTrial(s.session, 'net1');
    await a.deleteAccount(s.session);
    const other = new Accounts({ storage: { sql: fakeSql() } }, { IP_SALT: 'another' });
    expect(await other.trialCode('ski@example.com')).not.toBe(a.rows('SELECT code FROM trial_gone')[0].code);
    expect(TRIAL_GONE_DAYS).toBe(730);
    const real = Date.now;
    try {
      Date.now = () => real() + (TRIAL_GONE_DAYS - 2) * 864e5;
      const soon = await a.openSession('ski@example.com', UA.iphone);
      expect(await a.startTrial(soon.session, 'soon')).toEqual({ error: 'used' });
      Date.now = () => real() + (TRIAL_GONE_DAYS + 2) * 864e5;
      const again = await a.openSession('ski@example.com', UA.mac);
      expect(await a.startTrial(again.session, 'later')).toEqual({ ok: true });
      expect(a.rows('SELECT * FROM trial_gone')).toEqual([]);
    } finally { Date.now = real; }
  });
});

describe('the free day after the account is deleted (#599)', () => {
  const salted = () => new Accounts({ storage: { sql: fakeSql() } }, { IP_SALT: 'test-salt' });

  it('is not given again to the same address, however it is written, and only a one-way code is kept', async () => {
    const a = salted();
    const s = await a.openSession('joe@gmail.com', UA.iphone);
    expect(await a.startTrial(s.session, 'net1')).toEqual({ ok: true });
    expect(await a.deleteAccount(s.session)).toBe(true);
    expect(a.rows('SELECT * FROM accounts')).toEqual([]);
    const kept = a.rows('SELECT * FROM trial_gone');
    expect(kept).toHaveLength(1);
    expect(kept[0].code).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(kept)).not.toMatch(/joe|gmail/);
    expect(kept[0].at % 864e5).toBe(0);                      // the day only
    for (const [i, e] of ['joe@gmail.com', 'J.oe+ski@googlemail.com'].entries()) {
      const again = await a.openSession(e, UA.iphone);
      expect(await a.startTrial(again.session, 'fresh' + i)).toEqual({ error: 'used' });
      expect((await a.me(again.session)).trialUsed).toBe(false);
    }
    // someone else is not affected
    const ann = await a.openSession('ann@gmail.com', UA.iphone);
    expect(await a.startTrial(ann.session, 'net9')).toEqual({ ok: true });
  });

  it('an account that never used its free day leaves nothing behind', async () => {
    const a = salted();
    const s = await a.openSession('ski@example.com', UA.iphone);
    await a.deleteAccount(s.session);
    expect(a.rows('SELECT * FROM trial_gone')).toEqual([]);
    const again = await a.openSession('ski@example.com', UA.iphone);
    expect(await a.startTrial(again.session, 'net1')).toEqual({ ok: true });
  });

  it('the code depends on the server secret, and is deleted after two years', async () => {
    const a = salted();
    const s = await a.openSession('ski@example.com', UA.iphone);
    await a.startTrial(s.session, 'net1');
    await a.deleteAccount(s.session);
    const other = new Accounts({ storage: { sql: fakeSql() } }, { IP_SALT: 'another' });
    expect(await other.trialCode('ski@example.com')).not.toBe(a.rows('SELECT code FROM trial_gone')[0].code);
    expect(TRIAL_GONE_DAYS).toBe(730);
    const real = Date.now;
    try {
      Date.now = () => real() + (TRIAL_GONE_DAYS - 2) * 864e5;
      const soon = await a.openSession('ski@example.com', UA.iphone);
      expect(await a.startTrial(soon.session, 'soon')).toEqual({ error: 'used' });
      Date.now = () => real() + (TRIAL_GONE_DAYS + 2) * 864e5;
      const again = await a.openSession('ski@example.com', UA.mac);
      expect(await a.startTrial(again.session, 'later')).toEqual({ ok: true });
      expect(a.rows('SELECT * FROM trial_gone')).toEqual([]);
    } finally { Date.now = real; }
  });
});

describe("store reviewers' sign-in (#265)", () => {
  const withEnv = (env) => new Accounts({ storage: { sql: fakeSql() } }, env);
  it('a low draw still makes a 6-digit code, with its leading zeros, and that code signs in', async () => {
    const a = store();
    const start = await a.startLogin('low@example.com', 'ip', (words) => { words[0] = 42; });
    expect(start.code).toBe('000042');
    expect(await a.finishCode('low@example.com', '42', UA.iphone)).toBeNull();
    expect((await a.finishCode('low@example.com', '000042', UA.iphone))?.session).toBeTruthy();
  });
  it('the review account signs in with the fixed code; nobody else does', async () => {
    const a = withEnv({ REVIEW_EMAIL: 'Review@Example.com', REVIEW_CODE: '482913' });
    const start = await a.startLogin('review@example.com', 'ip');
    expect(start.review).toBe(true);
    expect(start.code).toBe('482913');
    expect(await a.finishCode('review@example.com', '000000', UA.iphone)).toBeNull();
    expect((await a.finishCode('review@example.com', '482913', UA.iphone))?.session).toBeTruthy();
    const other = await a.startLogin('someone@example.com', 'ip');
    expect(other.review).toBe(false);
    expect(other.code).toMatch(/^\d{6}$/);
    expect(await a.finishCode('someone@example.com', '482913', UA.iphone)).toBeNull();
  });
  for (const [who, env] of [['an ordinary account', {}], ['the review account', { REVIEW_EMAIL: 'many@example.com', REVIEW_CODE: '482913' }]]) {
    it(`${who}: codes sent all at once are counted one by one, and the fifth wrong one ends the code`, async () => {
      const a = withEnv(env);
      const { code } = await a.startLogin('many@example.com', 'ip');
      const wrong = code === '000000' ? '000001' : '000000';
      const out = await Promise.all(Array.from({ length: 49 }, () => a.finishCode('many@example.com', wrong, UA.iphone)));
      expect(out.every((r) => r === null)).toBe(true);
      expect(a.one('SELECT n FROM limits WHERE k = ?', 'codefail:many@example.com').n).toBe(5);
      expect(a.rows('SELECT 1 FROM logins WHERE email = ?', 'many@example.com')).toEqual([]);
      expect(await a.finishCode('many@example.com', code, UA.iphone)).toBeNull();
    });
  }
  it('a network may try 30 codes an hour: the next is answered 429, another network is not held up', async () => {
    const a = store();
    const env = { ACCOUNTS: { idFromName: () => 'main', get: () => a } };
    const tryCode = (ip, email, code) => worker.fetch(new Request('https://app.test/api/auth/code', {
      method: 'POST', headers: { 'cf-connecting-ip': ip }, body: JSON.stringify({ email, code }),
    }), env, { waitUntil() {} });
    const { code } = await a.startLogin('net@example.com', 'ip');
    const tries = await Promise.all(Array.from({ length: 31 }, (_, i) => tryCode('203.0.113.7', `n${i}@example.com`, '123456')));
    expect(tries.map((r) => r.status).sort((x, y) => x - y)).toEqual([...Array(30).fill(401), 429]);
    expect((await tryCode('203.0.113.7', 'net@example.com', code)).status).toBe(429);
    const ok = await tryCode('198.51.100.9', 'net@example.com', code);
    expect(ok.status).toBe(200);
    expect(ok.headers.get('set-cookie')).toContain('sw_session=');
  });
  it('sign-in emails: one network\'s daily share for an address does not stop another network', async () => {
    const a = store();
    const real = Date.now;
    let at = real();
    Date.now = () => at;
    const sendAll = async (email, net, hours) => {
      let sent = 0;
      for (let h = 0; h < hours; h++, at += 3600e3 + 1000) {
        for (let i = 0; i < SIGN_IN_MAILS.hour + 1; i++) if (await a.startLogin(email, net)) sent++;
      }
      return sent;
    };
    try {
      expect(await sendAll('who@example.com', 'netA', 4)).toBe(SIGN_IN_MAILS.day);
      expect(await a.startLogin('who@example.com', 'netB')).toBeTruthy();
    } finally { Date.now = real; }
  });
  it('sign-in emails: an address has a higher overall daily cap across networks, three times higher for owner addresses', async () => {
    const a = new Accounts({ storage: { sql: fakeSql() } }, { COMP_EMAILS: 'boss@example.com' });
    const usedToday = (email, n) => a.sql.exec('INSERT OR REPLACE INTO limits VALUES (?, ?, ?)', 'mailday:' + email, n, Date.now() + 864e5);
    usedToday('who@example.com', SIGN_IN_MAILS.dayAll - 1);
    expect(await a.startLogin('who@example.com', 'netA')).toBeTruthy();
    expect(await a.startLogin('who@example.com', 'netB')).toBeNull();
    usedToday('boss@example.com', SIGN_IN_MAILS.dayAll);
    expect(await a.startLogin('boss@example.com', 'netA')).toBeTruthy();
    usedToday('boss@example.com', 3 * SIGN_IN_MAILS.dayAll);
    expect(await a.startLogin('boss@example.com', 'netB')).toBeNull();
  });
  it('is off without both secrets, with a code that is not 6 digits, and never for an owner account', async () => {
    expect((await store().startLogin('review@example.com', 'ip')).review).toBe(false);
    expect((await withEnv({ REVIEW_EMAIL: 'review@example.com', REVIEW_CODE: '12ab' }).startLogin('review@example.com', 'ip')).review).toBe(false);
    expect((await withEnv({ REVIEW_EMAIL: 'boss@example.com', REVIEW_CODE: '482913', COMP_EMAILS: 'boss@example.com' }).startLogin('boss@example.com', 'ip')).review).toBe(false);
  });
  it('the review account has every paid feature while the review secrets exist, and nothing once they are gone', async () => {
    const sql = fakeSql();
    const env = { REVIEW_EMAIL: 'review@example.com', REVIEW_CODE: '482913' };
    const a = new Accounts({ storage: { sql } }, env);
    const { session } = await a.openSession('review@example.com', UA.iphone);
    const me = await a.me(session);
    expect(me.pass).toMatchObject({ active: true, review: true });
    expect(me.pass.comp).toBeUndefined();
    expect(await a.hasPass(session)).toBe(true);
    const other = await a.openSession('someone@example.com', UA.iphone);
    expect(await a.hasPass(other.session)).toBe(false);
    delete env.REVIEW_CODE;
    expect(await a.hasPass(session)).toBe(false);
  });
});

describe('Google Play purchases from the Android app (issue #265)', () => {
  const D = 86400000;
  const sub = (over = {}) => ({ id: 'google:aaa', plan: 'season', status: 'active', starts: Date.now() - D, ends: Date.now() + 365 * D, sub: 'gplay:token-aaa-0123456789', account: null, replaces: null, ...over });

  it('records a purchase once, as a Google purchase, and never shows the purchase token', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.android);
    const t = (await a.me(s.session)).appleToken;
    expect(await a.googleFromApp(s.session, 'google-ev:1', sub({ account: t }))).toEqual({ ok: true });
    expect(await a.googleFromApp(s.session, 'google-ev:1', sub({ account: t }))).toEqual({ ok: true });
    const me = await a.me(s.session);
    expect(me.purchases).toHaveLength(1);
    expect(me.purchases[0].store).toBe('google');
    expect(me.pass).toMatchObject({ active: true, plan: 'season' });
    expect(JSON.stringify(me)).not.toContain('token-aaa');
  });

  it('a purchase made for one account is not given to another, and needs a sign-in', async () => {
    const a = store();
    const one = await a.openSession('one@example.com', UA.android);
    const two = await a.openSession('two@example.com', UA.android);
    const t1 = (await a.me(one.session)).appleToken;
    expect(await a.googleFromApp(two.session, 'google-ev:1', sub({ account: t1 }))).toEqual({ error: 'other_account' });
    expect(await a.googleFromApp('0'.repeat(64), 'google-ev:1', sub())).toEqual({ error: 'signed_out' });
  });

  it('the daily check lists subscriptions near their end, moves a renewed one on and ends a lapsed one', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.android);
    const now = Date.now();
    await a.googleFromApp(s.session, 'google-ev:1', sub({ ends: now + D }));
    expect(a.googleDue(now)).toEqual([{ plan: 'season', token: 'token-aaa-0123456789' }]);
    a.googleFromCheck('google-ev:2', sub({ ends: now + 366 * D }));
    expect(a.googleDue(now)).toEqual([]);
    expect((await a.me(s.session)).pass.until).toBe(now + 366 * D);
    a.googleFromCheck('google-ev:3', sub({ status: 'expired', revoked: true, ends: now - 1000 }));
    expect((await a.me(s.session)).pass.active).toBe(false);
    // a subscription nobody recorded is left alone
    expect(a.googleFromCheck('google-ev:4', sub({ id: 'google:zzz' }))).toMatchObject({ unknown: true });
  });

  it('a Crew subscription that took over a Season one ends the Season one', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA.android);
    await a.googleFromApp(s.session, 'google-ev:1', sub());
    await a.googleFromApp(s.session, 'google-ev:2', sub({ id: 'google:bbb', plan: 'crew', sub: 'gplay:token-bbb-0123456789', replaces: 'google:aaa' }));
    const me = await a.me(s.session);
    expect(me.pass).toMatchObject({ active: true, plan: 'crew' });
    expect(me.purchases.filter((p) => p.ends > Date.now()).map((p) => p.plan)).toEqual(['crew']);
  });

  it('keeps an unconfirmed purchase for the daily retry until Google\'s window ends (#316)', () => {
    const a = store();
    const now = Date.now();
    a.googleUnconfirmed('token-old-0123456789', 'day', now - 1);
    a.googleUnconfirmed('token-new-0123456789', 'week', now + D);
    expect(a.googleConfirmDue(now)).toEqual({ due: [{ token: 'token-new-0123456789', plan: 'week' }], expired: 1 });
    expect(a.googleConfirmDue(now)).toEqual({ due: [{ token: 'token-new-0123456789', plan: 'week' }], expired: 0 });
    a.googleConfirmed('token-new-0123456789');
    expect(a.googleConfirmDue(now)).toEqual({ due: [], expired: 0 });
  });

  it('the daily retry asks about at most 20 purchases a run, soonest deadline first (#316)', () => {
    const a = store();
    const now = Date.now();
    for (let i = 0; i < 25; i++) a.googleUnconfirmed(`token-${i}`, 'day', now + D - i);
    const { due } = a.googleConfirmDue(now);
    expect(due).toHaveLength(20);
    expect(due[0].token).toBe('token-24');
  });
});

describe('renewal reminders (#118)', () => {
  const D = 86400000;
  const renewIn = (days) => Date.now() + days * D + GRACE_MS;
  const paddle = (account, over = {}) => ({ id: 'sub_1', account, plan: 'season', status: 'active', starts: Date.now() - 358 * D, ends: renewIn(7) - 1000, sub: 'sub_1', ...over });
  async function setup(email = 'ski@example.com', env = {}) {
    const a = new Accounts({ storage: { sql: fakeSql() } }, env);
    const s = await a.openSession(email, UA.mac);
    return { a, id: s.account };
  }
  const env = { RESEND_API_KEY: 'k', MAIL_FROM: 'SkiWithMe <hi@example.com>' };

  it('sends one reminder at 7 days naming the plan and date, and never a second', async () => {
    const { a, id } = await setup();
    a.applyPurchase('ev1', paddle(id));
    const sent = [];
    const send = async (to, mail) => { sent.push({ to, mail }); return true; };
    expect(await sendRenewalReminders(a, env, send, 'https://x.test', Date.now(), 0)).toBe(1);
    expect(sent[0].to).toBe('ski@example.com');
    expect(sent[0].mail.text).toContain(PLANS.season.name);
    expect(sent[0].mail.text).toContain('plus any applicable tax');
    expect(sent[0].mail.text).toContain(new Date(Date.now() + 7 * D).toISOString().slice(0, 10));
    expect(sent[0].mail.text).toContain(`cancel by ${new Date(Date.now() + 6 * D).toISOString().slice(0, 10)}`);
    expect(sent[0].mail.text).toContain('If you do nothing, the pass simply carries on.');
    expect(await sendRenewalReminders(a, env, send, 'https://x.test', Date.now(), 0)).toBe(0);
    expect(sent).toHaveLength(1);
  });
  it('waits until the renewal is within 7 days', async () => {
    const { a, id } = await setup();
    a.applyPurchase('ev1', paddle(id, { ends: renewIn(30) }));
    expect(a.claimReminders()).toEqual([]);
    expect(a.claimReminders(Date.now() + 24 * D)).toHaveLength(1);
  });
  it('tries again the next day when the email failed to send, and does not double up after it did', async () => {
    const { a, id } = await setup();
    a.applyPurchase('ev1', paddle(id));
    expect(await sendRenewalReminders(a, env, async () => false, 'https://x.test', Date.now(), 0)).toBe(0);
    expect(await sendRenewalReminders(a, env, async () => { throw new Error('down'); }, 'https://x.test', Date.now(), 0)).toBe(0);
    expect(await sendRenewalReminders(a, env, async () => true, 'https://x.test', Date.now(), 0)).toBe(1);
    expect(a.claimReminders()).toEqual([]);
  });
  it('sends nothing without the Resend key', async () => {
    const { a, id } = await setup();
    a.applyPurchase('ev1', paddle(id));
    const send = vi.fn(async () => true);
    expect(await sendRenewalReminders(a, { MAIL_FROM: 'x' }, send, 'https://x.test', Date.now(), 0)).toBe(0);
    expect(send).not.toHaveBeenCalled();
    expect(a.claimReminders()).toHaveLength(1);
  });
  it('skips cancelled passes, passes set not to renew, and one-off passes', async () => {
    const { a, id } = await setup();
    a.applyPurchase('ev1', paddle(id, { status: 'canceled' }));
    a.applyPurchase('ev2', paddle(id, { id: 'sub_2', sub: 'sub_2', cancelling: 1 }));
    a.applyPurchase('ev3', paddle(id, { id: 'txn_3', sub: null, plan: 'week' }));
    expect(a.claimReminders()).toEqual([]);
  });
  it('skips store passes (Apple and Google send their own notices)', async () => {
    const { a, id } = await setup();
    a.applyApple('ev1', id, { id: 'apple:1', plan: 'season', status: 'active', starts: Date.now() - 358 * D, ends: renewIn(7), sub: 'apple:1' });
    a.applyApple('ev2', id, { id: 'google:1', plan: 'season', status: 'active', starts: Date.now() - 358 * D, ends: renewIn(7), sub: 'gplay:token-0123456789' });
    expect(a.claimReminders()).toEqual([]);
  });
  it('skips owner accounts and the store reviewers account', async () => {
    const owner = await setup('boss@example.com', { COMP_EMAILS: 'boss@example.com' });
    owner.a.applyPurchase('ev1', paddle(owner.id));
    expect(owner.a.claimReminders()).toEqual([]);
    const rev = await setup('review@example.com', { REVIEW_EMAIL: 'review@example.com', REVIEW_CODE: '482913' });
    rev.a.applyPurchase('ev1', paddle(rev.id));
    expect(rev.a.claimReminders()).toEqual([]);
  });
  const event = (scheduled, extra = {}) => ({ event_type: 'subscription.updated', data: { id: 'sub_1', status: 'active', currency_code: 'EUR', scheduled_change: scheduled, current_billing_period: { ends_at: '2027-12-01T00:00:00Z' }, custom_data: { account: 'a1' }, items: [{ quantity: 1, price: { id: 'pri_s', unit_price: { amount: '1999', currency_code: 'EUR' } } }], ...extra } });
  it('cancel then resume: no reminder while the cancel is scheduled, one once it is lifted', async () => {
    const { a, id } = await setup();
    const row = (ev) => ({ ...purchaseFromEvent(ev, { pri_s: 'season' }), account: id, ends: renewIn(7) - 1000 });
    a.applyPurchase('ev1', row(event({ action: 'cancel' })));
    expect(a.claimReminders()).toEqual([]);
    a.applyPurchase('ev2', row(event(null)));
    expect(a.claimReminders()).toHaveLength(1);
  });
  it('a scheduled pause stops the reminder like a cancel', () => {
    expect(purchaseFromEvent(event({ action: 'pause' }), { pri_s: 'season' }).cancelling).toBe(1);
  });
  it('quotes the price Paddle will charge, in its currency, and names no figure when it is not known', async () => {
    const { a, id } = await setup();
    a.applyPurchase('ev1', { ...paddle(id), ...(({ amount, currency }) => ({ amount, currency }))(purchaseFromEvent(event(null), { pri_s: 'season' })) });
    const [r] = a.claimReminders();
    expect(r).toMatchObject({ amount: 1999, currency: 'EUR' });
    const mail = renewalEmail('season', Date.now() + 7 * D, 'https://x.test', r);
    expect(mail.text).toContain('€19.99 plus any applicable tax will be charged');
    const unknown = renewalEmail('season', Date.now() + 7 * D, 'https://x.test');
    for (const s of [unknown.text, unknown.html]) { expect(s).toContain('the yearly price of your subscription'); expect(s).not.toMatch(/\$\d/); }
  });
  const charge = (extra, unit) => purchaseFromEvent(event(null, { ...extra, items: [{ quantity: extra.quantity ?? 1, price: { id: 'pri_s', unit_price: { amount: '1999', currency_code: 'EUR', ...unit }, ...extra.price } }] }), { pri_s: 'season' });
  it('multiplies by quantity, and counts decimals per currency (JPY has none, KWD has three)', () => {
    expect(charge({ quantity: 2 })).toMatchObject({ amount: 3998, currency: 'EUR' });
    const yen = charge({ currency_code: 'JPY' }, { amount: '3500', currency_code: 'JPY' });
    expect(renewalEmail('season', Date.now() + 7 * D, 'x', yen).text).toMatch(/¥3,500 plus any applicable tax/);
    const dinar = charge({ currency_code: 'KWD' }, { amount: '7500', currency_code: 'KWD' });
    expect(renewalEmail('season', Date.now() + 7 * D, 'x', dinar).text).toContain('7.500');
  });
  it('stores no amount for a bad amount, a currency mismatch, a discount or a country override', () => {
    const none = { amount: null, currency: null };
    expect(charge({}, { amount: 'abc' })).toMatchObject(none);
    expect(charge({ currency_code: 'USD' })).toMatchObject(none);
    expect(charge({ discount: { id: 'dsc_1' } })).toMatchObject(none);
    expect(charge({ price: { unit_price_overrides: [{ country_codes: ['DE'], unit_price: { amount: '1', currency_code: 'EUR' } }] } })).toMatchObject(none);
    expect(renewalEmail('season', Date.now() + 7 * D, 'x', none).text).toContain('the yearly price of your subscription plus any applicable tax');
  });
  it('prefers the recurring totals when Paddle sends them, less any discount', () => {
    const ev = event(null, { recurring_transaction_details: { totals: { subtotal: '2000', discount: '500', currency_code: 'EUR' } } });
    expect(purchaseFromEvent(ev, { pri_s: 'season' })).toMatchObject({ amount: 1500, currency: 'EUR' });
  });
  it('a reminders table from before plans were added is rebuilt', () => {
    const sql = fakeSql();
    sql.exec('CREATE TABLE reminders (account TEXT, renews INTEGER, at INTEGER, PRIMARY KEY (account, renews))');
    expect(new Accounts({ storage: { sql } }, {}).rows('PRAGMA table_info(reminders)').map((c) => c.name)).toContain('plan');
  });
  it('a Season to Crew upgrade in the window gets its own reminder', async () => {
    const { a, id } = await setup();
    a.applyPurchase('ev1', paddle(id));
    expect(a.claimReminders()).toHaveLength(1);
    a.applyPurchase('ev2', paddle(id, { plan: 'crew', at: 2 }));
    expect(a.claimReminders().map((r) => r.plan)).toEqual(['crew']);
  });
  it('drops reminder marks for renewals long past, and sends at most the cap per run', async () => {
    const { a, id } = await setup();
    a.sql.exec('INSERT INTO reminders VALUES (?, ?, ?, ?)', id, Date.now() - 40 * D, 'season', 0);
    a.claimReminders();
    expect(a.rows('SELECT * FROM reminders')).toEqual([]);
    for (let i = 0; i < 3; i++) a.applyPurchase(`ev${i}`, paddle(id, { id: `sub_${i}`, sub: `sub_${i}`, ends: renewIn(6) + i * 1000 }));
    expect(a.claimReminders(Date.now(), 2)).toHaveLength(2);
    expect(a.claimReminders(Date.now(), 2)).toHaveLength(1);
  });
  it('a database made before the cancelling column existed migrates and keeps its rows', () => {
    const sql = fakeSql();
    sql.exec('CREATE TABLE purchases (id TEXT PRIMARY KEY, account TEXT, plan TEXT, status TEXT, starts INTEGER, ends INTEGER, sub TEXT, updated INTEGER)');
    sql.exec(`INSERT INTO purchases VALUES ('sub_1', 'a1', 'season', 'active', 1, 2, 'sub_1', 3)`);
    const a = new Accounts({ storage: { sql } }, {});
    expect(a.rows('SELECT cancelling, renew_amount FROM purchases')).toEqual([{ cancelling: 0, renew_amount: null }]);
  });
  it('deleting the account removes its reminder rows', async () => {
    const { a, id } = await setup();
    a.applyPurchase('ev1', paddle(id));
    a.claimReminders();
    expect(a.rows('SELECT * FROM reminders')).toHaveLength(1);
    const s = await a.openSession('ski@example.com', UA.iphone);
    await a.deleteAccount(s.session);
    expect(a.rows('SELECT * FROM reminders')).toEqual([]);
  });
  it('reminds again for the next year, and Paddle scheduling a cancel stops it', async () => {
    const { a, id } = await setup();
    a.applyPurchase('ev1', paddle(id));
    expect(a.claimReminders()).toHaveLength(1);
    a.applyPurchase('ev2', paddle(id, { ends: renewIn(7) + 365 * D, at: 1 }));
    expect(a.claimReminders(Date.now() + 365 * D)).toHaveLength(1);
    expect(purchaseFromEvent({ event_type: 'subscription.updated', data: { id: 'sub_1', status: 'active', scheduled_change: { action: 'cancel' }, current_billing_period: { ends_at: '2027-12-01T00:00:00Z' }, custom_data: { account: 'a1' }, items: [{ price: { id: 'pri_s' } }] } }, { pri_s: 'season' }).cancelling).toBe(1);
  });
});
