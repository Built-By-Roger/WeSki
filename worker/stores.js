// Durable Objects for accounts (one instance, SQLite) and for each resort's map evidence (one per resort).
import { DurableObject } from 'cloudflare:workers';
import {
  sha256, randomToken, entitlement, PLANS, ONE_OFF, TRIAL_HOURS, TRIAL_GONE_DAYS, hmacHex, GRACE_MS, REMINDER_DAYS, trialEmail, MAX_SESSIONS, LOGIN_TTL_MS, SESSION_TTL_MS, REVOKE_TTL_MS, normEmail, deviceName,
} from './accounts.js';
import { addSummary, publicTotals, publicLiftWaits, cellBand, MAX_NET_CELLS_PER_DAY, publicReport, publicProblem, buildOf, K_ANON } from './evidence.js';
import { liveNow, LIVE_WINDOW_S, LIVE_KEEP_S } from '../src/waits.js';
import { randomBelow } from '../src/random.js';
import { HistoryStore } from './history.js';
import { ensembleStep, ensembleRecord } from './meteoswiss.js';
import { keepResort, runStart, runEnd } from './capture.js';
import { flush } from './usage.js';
import { addFeedbackCounts, FEEDBACK_PER_NETWORK_PER_DAY } from './calibration.js';
import { CONFIDENCE, scoreProblems } from './confidence.js';
import { addClientError, clientErrorsOn, NOTES_PER_NETWORK_PER_DAY, NEW_KINDS_PER_NETWORK_PER_DAY } from './clienterrors.js';
import { addCspReport, cspReportsOn, REPORTS_PER_NETWORK_PER_DAY } from './cspreports.js';
import { loadMap, SITE } from './digest.js';
import { inR2 } from './maps.js';
import { sendMail } from './mail.js';
import { FAMILY_NOTICE_V, CONFIRM_RETRY_MS, CONFIRM_TRIES, confirmDelay, confirmMail, confirmEmail } from './family.js';
import { cleanRecord } from '../src/settingsync.js';
import { SOURCE_RE } from './links.js';
import { UNUSED_MS as STRAVA_UNUSED_MS } from './strava.js';
import { powderTables, powderTidy, powderSame, powderSave, powderDaily, powderDelete, powderClaim, powderSent, powderApns, powderEvening } from './powder.js';

export const POWDER_SAVES_PER_HOUR = 30;   // changes to the powder alerts of one account
export const LIVE_BUILD_TTL_MS = 3600e3;
export const LIVE_BUILD_RETRY_MS = 300e3;
/** How long the one-time key of a ski-day upload is kept, to drop a second copy of the same day. */
const SEEN_KEEP_MS = 3 * 86400e3;
const OLD_CREW_FIELDS = 3;
export const NET_PER_HOUR = { weather: 600, snowmap: 120, elevation: 120, radar: 600, groups: 60 };
export const GROUP_MISSES_ALL_PER_HOUR = 500;
export const GROUP_MISSES_BEFORE_ALL = 2;
export const MAP_HELP_PER_NETWORK_PER_DAY = K_ANON - 1;
export const SIGN_IN_MAILS = { hour: 3, day: 6, dayAll: 30 };
/** How long a sign-in nonce (Apple, Google) can be used: a sign-in page left open longer starts again. */
export const NONCE_TTL_MS = 10 * 60 * 1000;
export const HANDOFF_TTL_MS = 5 * 60 * 1000;
export const GROUPS_PER_ACCOUNT = 3;
export const GROUPS_PER_DAY = 10;
export const MAX_LINK_SOURCES = 200;   // different marketing sources stored a day (worker/links.js); more count as get:other

/** One per watched resort: 72 hours of weather history, the last good forecast and the forecast archive (see docs/FORECAST_HISTORY.md). */
export class ForecastHistory extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.store = new HistoryStore(ctx.storage);
  }

  due(now) { return this.store.due(now); }
  record(snapshot, now) { return this.store.record(snapshot, now); }
  history(now) { return this.store.history(now); }
  historyRows(now) { return this.store.historyRows(now); } // /api/history (worker/capture.js)
  lastGood(now) { return this.store.lastGood(now); }
  archive(sinceMs, limit) { return this.store.archive(sinceMs, limit); }
  // the history keeper's note of its own runs, in one extra instance named '_keeper' (issue #639)
  runStart(slot) { return runStart(this.ctx.storage, slot); }
  runEnd(slot) { return runEnd(this.ctx.storage, slot); }
  // MeteoSwiss ensemble ranges (issue #57) live in one extra instance of this class, named '_meteoswiss' (no resort id
  // can start with an underscore). The scheduled job runs its steps here, so the file reading is done by the object.
  async ensembleStep(now) {
    try { return await ensembleStep(this.ctx.storage, (url, init) => fetch(url, init), now); } finally { flush(this.env, this.ctx, { force: true }); }
  }
  ensembleFor(id, now) { return ensembleRecord(this.ctx.storage, id, now); }
  // The history keeper's second way (issue #186; since #639 the scheduled job fetches first, worker/capture.js): the
  // fetching done in the mountain's own instance, which has its own allowance of CPU time and outside requests. Calls
  // running together in one object share it (one shared object for all failed two runs in three).
  // The outside fetches it counts are written to the usage counts here: the Worker's own flush never runs in this object
  // (issue #221). Forced, since the keeper runs only every few minutes.
  async keep(id, now) {
    try { return await keepResort(this.env, id, now, { here: this }); } finally { flush(this.env, this.ctx, { force: true }); }
  }
  /** Powder alerts for this mountain this evening (worker/powder.js), here because sending has this object's own allowance. */
  powderEvening(id, tz, now, bearer) {
    return powderEvening(this, this.env.ACCOUNTS.get(this.env.ACCOUNTS.idFromName('main')), this.env, id, tz, now, { site: SITE, bearer });
  }
}

export class Accounts extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, email TEXT UNIQUE, created INTEGER, trial_until INTEGER DEFAULT 0, trial_used INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, account TEXT, created INTEGER, seen INTEGER, device TEXT);
      CREATE TABLE IF NOT EXISTS logins (hash TEXT PRIMARY KEY, email TEXT, expires INTEGER, code TEXT, tries INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS purchases (id TEXT PRIMARY KEY, account TEXT, plan TEXT, status TEXT, starts INTEGER, ends INTEGER, sub TEXT, updated INTEGER);
      CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, at INTEGER);
      CREATE TABLE IF NOT EXISTS crew (owner TEXT, email TEXT, PRIMARY KEY (owner, email));
      CREATE TABLE IF NOT EXISTS limits (k TEXT PRIMARY KEY, n INTEGER, until INTEGER);
      CREATE TABLE IF NOT EXISTS consents (account TEXT, v TEXT, at INTEGER, PRIMARY KEY (account, v));
      CREATE TABLE IF NOT EXISTS usage (day TEXT, k TEXT, n INTEGER, PRIMARY KEY (day, k));
      CREATE TABLE IF NOT EXISTS revokes (hash TEXT PRIMARY KEY, account TEXT, expires INTEGER);
      CREATE TABLE IF NOT EXISTS google_unconfirmed (token TEXT PRIMARY KEY, plan TEXT, until INTEGER);
      CREATE TABLE IF NOT EXISTS made_groups (code TEXT PRIMARY KEY, account TEXT, at INTEGER);
      CREATE TABLE IF NOT EXISTS settings (account TEXT PRIMARY KEY, at INTEGER, v TEXT);
      CREATE TABLE IF NOT EXISTS trial_gone (code TEXT PRIMARY KEY, at INTEGER);
    `);
    // A parent's consent to adding a child under 13 to their groups (#534): who (the account), when, the notice version,
    // when the confirmation email is due or went out, when it was withdrawn, the hash of the email's withdraw link, and
    // the site the link goes to (the live or the test site). Nothing about the child is kept here.
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS family_consents (account TEXT, v TEXT, at INTEGER, mail_due INTEGER, mailed INTEGER, tries INTEGER DEFAULT 0, withdrawn INTEGER, link TEXT, site TEXT, PRIMARY KEY (account, at));
      CREATE INDEX IF NOT EXISTS idx_family_consents_link ON family_consents(link) WHERE link IS NOT NULL AND withdrawn IS NULL;
      CREATE INDEX IF NOT EXISTS idx_family_consents_due ON family_consents(mail_due) WHERE mailed IS NULL AND withdrawn IS NULL AND mail_due IS NOT NULL;
      CREATE TABLE IF NOT EXISTS pending_family_ends (code TEXT PRIMARY KEY, tries INTEGER DEFAULT 0, next_at INTEGER);
    `);
    // each account's App Store token (a UUID the iPhone app attaches to purchases, so Apple's messages name the account)
    if (!this.rows('PRAGMA table_info(accounts)').some((c) => c.name === 'apple_token')) this.sql.exec('ALTER TABLE accounts ADD COLUMN apple_token TEXT');
    // the account's Paddle customer id (ctm_...), from its purchases: Paddle Retain needs it at checkout (pwCustomer)
    if (!this.rows('PRAGMA table_info(accounts)').some((c) => c.name === 'paddle_customer')) this.sql.exec('ALTER TABLE accounts ADD COLUMN paddle_customer TEXT');
    // the address a used free day counts against (trialEmail: plus and Gmail dot variants are one), #227
    if (!this.rows('PRAGMA table_info(accounts)').some((c) => c.name === 'trial_key')) {
      this.sql.exec('ALTER TABLE accounts ADD COLUMN trial_key TEXT');
      // free days used before this column existed count too
      for (const r of this.rows('SELECT id, email FROM accounts WHERE trial_used = 1')) this.sql.exec('UPDATE accounts SET trial_key = ? WHERE id = ?', trialEmail(r.email), r.id);
    }
    // when Paddle says the event behind a purchase row happened (#208): an older event never overwrites a newer one
    if (!this.rows('PRAGMA table_info(purchases)').some((c) => c.name === 'at')) this.sql.exec('ALTER TABLE purchases ADD COLUMN at INTEGER');
    // 1 when the person has switched off renewing (Paddle: cancel at the end of the period), so no renewal reminder
    if (!this.rows('PRAGMA table_info(purchases)').some((c) => c.name === 'cancelling')) this.sql.exec('ALTER TABLE purchases ADD COLUMN cancelling INTEGER DEFAULT 0');
    for (const col of ['renew_amount INTEGER', 'renew_currency TEXT']) {
      if (!this.rows('PRAGMA table_info(purchases)').some((c) => c.name === col.split(' ')[0])) this.sql.exec(`ALTER TABLE purchases ADD COLUMN ${col}`);
    }
    if (this.rows('PRAGMA table_info(reminders)').length && !this.rows('PRAGMA table_info(reminders)').some((c) => c.name === 'plan')) this.sql.exec('DROP TABLE reminders');
    this.sql.exec('CREATE TABLE IF NOT EXISTS reminders (account TEXT, renews INTEGER, plan TEXT, at INTEGER, PRIMARY KEY (account, renews, plan))');
    // Sign in with Apple and Google (#625): each Apple or Google identity (its stable `sub`) that may sign in to an
    // account, the email it came with, and for Apple the token kept only to tell Apple when the link ends (revoke).
    // Email sign-in is the account's own address while `email_login` is 1. `link_offer` is 1 on an account just made from
    // an Apple "Hide my email" address, until "Link an existing account" is used or dismissed. Nonces: the single-use
    // values a sign-in token must carry (only their hash is kept, for 10 minutes).
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS identities (provider TEXT, sub TEXT, account TEXT, email TEXT, added INTEGER, refresh TEXT, client TEXT, PRIMARY KEY (provider, sub));
      CREATE INDEX IF NOT EXISTS idx_identities_account ON identities(account);
      CREATE TABLE IF NOT EXISTS nonces (hash TEXT PRIMARY KEY, expires INTEGER);
      CREATE TABLE IF NOT EXISTS handoffs (hash TEXT PRIMARY KEY, v TEXT, expires INTEGER);
    `);
    for (const col of ['email_login INTEGER DEFAULT 1', 'link_offer INTEGER DEFAULT 0']) {
      if (!this.rows('PRAGMA table_info(accounts)').some((c) => c.name === col.split(' ')[0])) this.sql.exec(`ALTER TABLE accounts ADD COLUMN ${col}`);
    }
    // the key to add ski days to someone's Strava (#1056, worker/strava.js); nothing about the days themselves
    this.sql.exec('CREATE TABLE IF NOT EXISTS strava (account TEXT PRIMARY KEY, access TEXT, refresh TEXT, expires INTEGER, used INTEGER)');
    // how each device signed in (email, apple, google): the family consent names it (#625)
    powderTables(this.sql);   // powder alerts (#1020, worker/powder.js)
    if (!this.rows('PRAGMA table_info(sessions)').some((c) => c.name === 'way')) this.sql.exec("ALTER TABLE sessions ADD COLUMN way TEXT DEFAULT 'email'");
    if (!this.rows('PRAGMA table_info(family_consents)').some((c) => c.name === 'method')) this.sql.exec('ALTER TABLE family_consents ADD COLUMN method TEXT');
  }

  /** Record that the signed-in person agreed to terms version v (the phone sends it after sign-in and after agreeing). */
  async recordConsent(session, v) {
    const id = await this.accountFor(session);
    if (!id || !/^[0-9-]{10}$/.test(String(v))) return false;
    this.sql.exec('INSERT OR IGNORE INTO consents VALUES (?, ?, ?)', id, String(v), Date.now());
    return true;
  }

  /** The parent agrees to the family notice version v (src/familynotice.js) while signed in: recorded, and the
   *  confirmation email is due confirmDelay later. Agreeing again to the same version changes nothing. */
  async familyConsent(session, v, site) {
    const id = await this.accountFor(session);
    if (!id) return { error: 'signed_out' };
    if (v !== FAMILY_NOTICE_V) return { error: 'old_notice' };
    const had = this.familyOf(id);
    if (had?.v === v) return { ok: true, consent: this.consentView(had) };
    const at = Date.now(), due = at + confirmDelay(this.env);
    const way = this.one('SELECT way FROM sessions WHERE hash = ?', await sha256(session))?.way || 'email';
    this.sql.exec('INSERT OR REPLACE INTO family_consents (account, v, at, mail_due, site, method) VALUES (?, ?, ?, ?, ?, ?)', id, v, at, due, /^https:\/\/[a-z0-9.-]+$/.test(site) ? site : null, way);
    await this.familyAlarm();
    return { ok: true, consent: this.consentView(this.familyOf(id)) };
  }

  /** The account's consent in force (not withdrawn), newest first, or null. */
  familyOf(id) { return this.one('SELECT * FROM family_consents WHERE account = ? AND withdrawn IS NULL ORDER BY at DESC', id); }
  consentView(r) { return r && { v: r.v, at: r.at, mailDue: r.mail_due, mailed: r.mailed || null }; }

  /** May this account start a family group now: a consent to the current notice, not withdrawn. */
  async familyOk(session) {
    const id = await this.accountFor(session);
    return !!id && this.familyOf(id)?.v === FAMILY_NOTICE_V;
  }

  /** Group codes created by this signed-in account (used when deleting the account to end active family rooms). */
  async accountGroups(session) {
    const id = await this.accountFor(session);
    if (!id) return [];
    return this.rows('SELECT code FROM made_groups WHERE account = ?', id).map((r) => r.code);
  }

  /** Record group codes whose endFamily() RPC failed so Accounts.alarm() retries them. */
  async queueFamilyEnd(codes) {
    const now = Date.now();
    for (const code of codes || []) {
      if (typeof code === 'string' && code) this.sql.exec('INSERT OR IGNORE INTO pending_family_ends (code, tries, next_at) VALUES (?, 0, ?)', code, now + 60e3);
    }
    await this.familyAlarm();
  }

  /** Withdraw: by the signed-in parent, or by the email's link. Returns the codes of the account's groups (the Worker
   *  ends the family ones), or null when there was nothing to withdraw. The record keeps when it was withdrawn. */
  async familyWithdraw({ session, link }) {
    let id = null;
    if (session) id = await this.accountFor(session);
    else if (/^[0-9a-f]{64}$/.test(link || '')) id = this.one('SELECT account FROM family_consents WHERE link = ? AND withdrawn IS NULL', await sha256(link))?.account || null;
    if (!id || !this.familyOf(id)) return null;
    this.sql.exec('UPDATE family_consents SET withdrawn = ?, link = NULL, mail_due = NULL WHERE account = ? AND withdrawn IS NULL', Date.now(), id);
    return this.rows('SELECT code FROM made_groups WHERE account = ?', id).map((r) => r.code);
  }

  /** Is the email's withdraw link still good (the page asks for a tap before withdrawing)? */
  async familyLinkValid(link) {
    return /^[0-9a-f]{64}$/.test(link || '') && !!this.one('SELECT 1 AS x FROM family_consents WHERE link = ? AND withdrawn IS NULL', await sha256(link));
  }

  /** Set the alarm for the next confirmation email or pending family-room shutdown that is due. */
  async familyAlarm() {
    const nextMail = this.one('SELECT MIN(mail_due) AS t FROM family_consents WHERE mailed IS NULL AND withdrawn IS NULL AND mail_due IS NOT NULL')?.t;
    const nextEnd = this.one('SELECT MIN(next_at) AS t FROM pending_family_ends')?.t;
    const next = nextMail && nextEnd ? Math.min(nextMail, nextEnd) : (nextMail || nextEnd);
    const st = this.ctx?.storage;
    if (!next || !st?.setAlarm) return;
    const cur = await st.getAlarm?.();
    if (!cur || cur > next) await st.setAlarm(next);
  }

  /** Send the confirmation emails that are due (the Durable Object's alarm), capped and paced per alarm run. */
  async sendFamilyConfirmations(now = Date.now()) {
    const mail = confirmMail(this.env);
    const due = this.rows('SELECT c.*, a.email FROM family_consents c JOIN accounts a ON a.id = c.account WHERE c.mailed IS NULL AND c.withdrawn IS NULL AND c.mail_due <= ? ORDER BY c.mail_due LIMIT 20', now);
    const pause = this.env?.FAMILY_CONFIRM_PAUSE_MS == null ? 300 : Number(this.env.FAMILY_CONFIRM_PAUSE_MS);
    for (let i = 0; i < due.length; i++) {
      const r = due[i];
      if (i > 0 && mail && pause > 0) await new Promise((ok) => setTimeout(ok, pause));
      const link = randomToken(), site = r.site || 'https://skiwithme.builtbyroger.app';
      const allowed = mail && (!mail.only || mail.only.includes(normEmail(r.email)));
      const ok = allowed && await sendMail({ ...this.env, RESEND_API_KEY: mail.key, MAIL_FROM: mail.from }, r.email,
        confirmEmail(r.at, r.v, `${site}/api/family/withdraw?t=${link}`), this.ctx).catch(() => false);
      if (ok) this.sql.exec('UPDATE family_consents SET mailed = ?, link = ?, mail_due = NULL WHERE account = ? AND at = ?', now, await sha256(link), r.account, r.at);
      // no mail settings (a test site without testers): nothing can go out, so the record says so and stops trying
      else if (!allowed || r.tries + 1 >= CONFIRM_TRIES) this.sql.exec('UPDATE family_consents SET mail_due = NULL, tries = tries + 1 WHERE account = ? AND at = ?', r.account, r.at);
      else this.sql.exec('UPDATE family_consents SET mail_due = ?, tries = tries + 1 WHERE account = ? AND at = ?', now + CONFIRM_RETRY_MS, r.account, r.at);
    }
  }

  /** Retry any family-group shutdowns whose endFamily() RPC failed transiently. */
  async retryFamilyEnds(now = Date.now()) {
    if (!this.env?.GROUPS) return;
    for (const r of this.rows('SELECT code, tries FROM pending_family_ends WHERE next_at <= ? ORDER BY next_at LIMIT 20', now)) {
      try {
        await this.env.GROUPS.get(this.env.GROUPS.idFromName(r.code)).endFamily();
        this.sql.exec('DELETE FROM pending_family_ends WHERE code = ?', r.code);
      } catch {
        if (r.tries + 1 >= CONFIRM_TRIES) this.sql.exec('DELETE FROM pending_family_ends WHERE code = ?', r.code);
        else this.sql.exec('UPDATE pending_family_ends SET tries = tries + 1, next_at = ? WHERE code = ?', now + 5 * 60e3, r.code);
      }
    }
  }

  async alarm() {
    await this.sendFamilyConfirmations();
    await this.retryFamilyEnds();
    await this.familyAlarm();
  }

  /** The settings that follow the account (#488, src/settingsync.js): {settings: {at, v} or null}, or null when
   *  signed out. */
  async getSettings(session) {
    const id = await this.accountFor(session);
    if (!id) return null;
    const row = this.one('SELECT at, v FROM settings WHERE account = ?', id);
    let v = {};
    try { v = JSON.parse(row?.v || '{}'); } catch { /* never stored that way */ }
    return { settings: row ? { at: row.at, v } : null };
  }

  // ---- powder alerts (#1020, worker/powder.js): one record per signed-in device that asked for the evening notification
  /** Keep this device's choices: {ok}, {error: 'pass_required'} (what was kept goes) or 'too_many', or null when signed out. */
  async powderSet(session, follow, paywall) {
    const id = await this.accountFor(session);
    if (!id) return null;
    const device = await sha256(session);
    if (paywall && !this.passActive(id)) { powderDelete(this.sql, device); return { error: 'pass_required' }; }
    if (powderSame(this.sql, device, id, follow)) return { ok: true };   // every start of the app sends it again
    if (!this.allow('powder:' + id, POWDER_SAVES_PER_HOUR, 3600e3)) return { error: 'too_many' };
    powderSave(this.sql, device, id, follow);
    return { ok: true };
  }

  async powderOff(session) { if (session) powderDelete(this.sql, await sha256(session)); }
  passActive(id) { const acc = this.one('SELECT * FROM accounts WHERE id = ?', id); return !!acc && this.passOf(acc).active; }
  powderPass(id) { return this.env?.PAYWALL !== 'on' || this.passActive(id); }
  powderDaily(now) { return powderDaily(this.sql, (id) => this.powderPass(id), now); }
  powderFollowed() { return this.rows('SELECT resort, done, tried, tz FROM powder_resorts').map((r) => ({ ...r })); }
  powderTried(ids, now) { for (const id of ids) this.sql.exec('UPDATE powder_resorts SET tried = ? WHERE resort = ?', now, id); }
  powderClaim(resort, morning, snow) { return powderClaim(this.sql, resort, morning, snow, (id) => this.powderPass(id)); }
  powderApns(now) { return powderApns(this.sql, this.env, now); }
  powderSent(resort, r) { powderSent(this.sql, resort, r); }

  /** Keep the phone's record when it is newer than the account's (newest wins). Only known keys with valid values are
   *  kept (`cleanRecord`), and at most SETTINGS_MAX_BYTES. {ok}, {newer: record} when the account's is newer,
   *  {error} for a record that is not valid, or null when signed out. */
  async putSettings(session, rec) {
    const id = await this.accountFor(session);
    if (!id) return null;
    const clean = cleanRecord(rec);
    if (!clean) return { error: 'invalid' };
    const row = this.one('SELECT at, v FROM settings WHERE account = ?', id);
    if (row && row.at > clean.at) {
      let v = {};
      try { v = JSON.parse(row.v); } catch { /* never stored that way */ }
      return { newer: { at: row.at, v } };
    }
    this.sql.exec('INSERT INTO settings VALUES (?, ?, ?) ON CONFLICT (account) DO UPDATE SET at = excluded.at, v = excluded.v', id, clean.at, JSON.stringify(clean.v));
    return { ok: true, at: clean.at };
  }

  /** The Worker's own daily counts for the usage alerts (worker/usage.js) and the marketing links' taps per source
   *  (`get:<source>`, worker/links.js): add a batch, kept for 60 days. At most MAX_LINK_SOURCES different sources a
   *  day are stored; taps for more go to `get:other`, so made-up link names cannot fill the store. */
  addUsage(day, batch) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
    let linkCount = null, otherDelta = 0;
    for (const [k, n] of Object.entries(batch || {}).slice(0, 100)) {
      const isLink = k.startsWith('get:');
      const ok = isLink ? SOURCE_RE.test(k.slice(4)) : /^[a-z:-]{3,30}$/.test(k);
      if (!ok || !Number.isFinite(n) || n <= 0) continue;
      const delta = Math.round(n);
      if (isLink && k === 'get:other') { otherDelta += delta; continue; }
      if (isLink && !this.one('SELECT 1 FROM usage WHERE day = ? AND k = ?', day, k)) {
        if (linkCount === null) linkCount = this.one("SELECT COUNT(*) AS c FROM usage WHERE day = ? AND k >= 'get:' AND k < 'get;' AND k != 'get:other'", day).c;
        if (linkCount >= MAX_LINK_SOURCES) { otherDelta += delta; continue; }
        linkCount++;
      }
      this.sql.exec('INSERT INTO usage VALUES (?, ?, ?) ON CONFLICT (day, k) DO UPDATE SET n = n + excluded.n', day, k, delta);
    }
    if (otherDelta > 0) this.sql.exec("INSERT INTO usage VALUES (?, 'get:other', ?) ON CONFLICT (day, k) DO UPDATE SET n = n + excluded.n", day, otherDelta);
    this.sql.exec('DELETE FROM usage WHERE day < ?', new Date(Date.now() - 60 * 86400e3).toISOString().slice(0, 10));
  }

  /** {day: {counter: n}} from `since` (a date) on. */
  usage(since) {
    const out = {};
    for (const r of this.rows('SELECT day, k, n FROM usage WHERE day >= ? ORDER BY day', since)) (out[r.day] ||= {})[r.k] = r.n;
    return out;
  }

  rows(q, ...a) { return [...this.sql.exec(q, ...a)]; }
  one(q, ...a) { return this.rows(q, ...a)[0] || null; }

  /** Simple counters: at most n actions per key per window. */
  allow(key, n, windowMs) {
    const now = Date.now();
    this.sql.exec('DELETE FROM limits WHERE until < ?', now);
    const r = this.one('SELECT n, until FROM limits WHERE k = ?', key);
    if (!r || r.until < now) { this.sql.exec('INSERT OR REPLACE INTO limits VALUES (?, 1, ?)', key, now + windowMs); return true; }
    if (r.n >= n) return false;
    this.sql.exec('UPDATE limits SET n = n + 1 WHERE k = ?', key);
    return true;
  }

  /** Make a one-time sign-in link token and a 6-digit code for this email. Returns {token, code}, or null when asked
   *  too often. The code is for the installed app: on iPhone a link in an email opens Safari, which does not share
   *  sign-ins with an app added to the home screen. */
  async startLogin(email, ipKey, fill) {
    email = normEmail(email);
    if (!this.allow('mail:' + email, SIGN_IN_MAILS.hour, 3600e3) || !this.allow(`mailday:${email}:${ipKey}`, SIGN_IN_MAILS.day, 864e5)
      || !this.allow('mailday:' + email, SIGN_IN_MAILS.dayAll * (this.isComp(email) ? 3 : 1), 864e5) ||!this.allow('ip:' + ipKey, 20, 3600e3)) return null;
    // App Store and Google Play reviewers cannot read our emails: the one account named in the secret REVIEW_EMAIL
    // signs in with the fixed 6-digit code in the secret REVIEW_CODE (both set by the owner in Cloudflare, given to the
    // stores in the review notes). It is an ordinary free account; wrong tries are capped like any other (#265).
    const review = this.reviewCode(email);
    // an account whose owner removed email as a way to sign in (#625): no code, the email says how to sign in instead
    const off = this.one('SELECT email_login FROM accounts WHERE email = ?', email);
    if (off && off.email_login === 0 && !review) return { closed: true };
    const token = randomToken(), code = review || String(randomBelow(1e6, fill)).padStart(6, '0');
    this.sql.exec('DELETE FROM logins WHERE expires < ?', Date.now());
    this.sql.exec('INSERT INTO logins VALUES (?, ?, ?, ?, 0)', await sha256(token), email, Date.now() + LOGIN_TTL_MS, await sha256(email + ':' + code));
    return { token, code, review: !!review };
  }

  /** The store reviewers' fixed sign-in code when `email` is their account (REVIEW_EMAIL + a 6-digit REVIEW_CODE), else null. */
  reviewCode(email) {
    return this.isReview(email) ? String(this.env.REVIEW_CODE) : null;
  }

  /** Whether `email` is the store reviewers' account: both review secrets set (a 6-digit code), never an owner account. */
  isReview(email) {
    const who = normEmail(this.env?.REVIEW_EMAIL || ''), code = String(this.env?.REVIEW_CODE || '');
    return !!who && normEmail(email || '') === who && /^\d{6}$/.test(code) && !this.isComp(email);
  }

  /** Sign in with the code from the email: five wrong tries end that email's code. Returns {limited: true} once the
   *  network (netKey: a hash of it, never the address) has tried 30 codes in an hour. */
  async finishCode(email, code, device, netKey) {
    email = normEmail(email);
    const ok = await this.checkCode(email, code, netKey);
    if (ok !== true) return ok;
    return this.openSession(email, device);
  }

  /** Is this the right code for the email's newest sign-in email? Uses the code up when it is. Returns true, null
   *  (wrong or expired) or {limited: true}. Shared by sign-in and by "Link an existing account" (#625). */
  async checkCode(email, code, netKey) {
    const given = await sha256(email + ':' + String(code));
    if (netKey && !this.allow('codenet:' + netKey, 30, 3600e3)) return { limited: true };
    const row = this.one('SELECT hash, code, tries, expires FROM logins WHERE email = ? ORDER BY expires DESC, rowid DESC LIMIT 1', email);
    if (!row || row.expires < Date.now()) return null;
    // wrong codes are also capped per email per day (10), so guessing never pays
    const fails = this.one('SELECT n, until FROM limits WHERE k = ?', 'codefail:' + email);
    if (fails && fails.until > Date.now() && fails.n >= 10) return null;
    if (row.code !== given) {
      this.allow('codefail:' + email, 10, 864e5);
      if (row.tries + 1 >= 5) this.sql.exec('DELETE FROM logins WHERE email = ?', email);
      else this.sql.exec('UPDATE logins SET tries = tries + 1 WHERE hash = ?', row.hash);
      return null;
    }
    this.sql.exec('DELETE FROM logins WHERE email = ?', email);
    return true;
  }

  /** Use a sign-in link (once). Returns {session, account} or null. */
  /** The email a sign-in link is for, while it is still valid (the link's confirm page shows it), or null. */
  async loginEmail(token) {
    const row = this.one('SELECT email, expires FROM logins WHERE hash = ?', await sha256(token));
    return row && row.expires >= Date.now() ? row.email : null;
  }

  async finishLogin(token, device) {
    const h = await sha256(token), row = this.one('SELECT email, expires FROM logins WHERE hash = ?', h);
    this.sql.exec('DELETE FROM logins WHERE hash = ?', h);
    if (!row || row.expires < Date.now()) return null;
    this.sql.exec('DELETE FROM logins WHERE email = ?', row.email);
    return this.openSession(row.email, device);
  }

  /** Sign in: make the account if new, open a session, keep only the MAX_SESSIONS devices used most recently.
   *  For an account that already existed, also returns `notice`: {email, token, device} for the new-sign-in email,
   *  whose token signs out every device (revokeAll). */
  async openSession(email, device, way = 'email', known = null) {
    const now = Date.now();
    // `known`: {id, isNew} when the caller already found or made the account (Apple, Google, linking)
    let acc = known ? { id: known.id } : this.one('SELECT id FROM accounts WHERE email = ?', email);
    const isNew = known ? !!known.isNew : !acc;
    if (!acc) {
      acc = { id: randomToken(12) };
      this.sql.exec('INSERT INTO accounts (id, email, created) VALUES (?, ?, ?)', acc.id, email, now);
    }
    const session = randomToken();
    this.sql.exec('INSERT INTO sessions (hash, account, created, seen, device, way) VALUES (?, ?, ?, ?, ?, ?)', await sha256(session), acc.id, now, now, String(device || '').slice(0, 80), way);
    // the new session counts as the most recently used, whatever the clock says about the others
    const all = this.rows('SELECT hash FROM sessions WHERE account = ? ORDER BY created = ? DESC, seen DESC, rowid DESC', acc.id, now);
    for (const s of all.slice(MAX_SESSIONS)) this.sql.exec('DELETE FROM sessions WHERE hash = ?', s.hash);
    powderTidy(this.sql, acc.id);
    if (isNew) return { session, account: acc.id, notice: null };
    const token = randomToken();
    this.sql.exec('DELETE FROM revokes WHERE expires < ?', now);
    this.sql.exec('INSERT INTO revokes VALUES (?, ?, ?)', await sha256(token), acc.id, now + REVOKE_TTL_MS);
    return { session, account: acc.id, notice: { email, token, device: deviceName(device) } };
  }

  // ---------- Sign in with Apple and Google (#625)

  /** A single-use value for one Apple or Google sign-in (the token must carry it): 10 minutes, at most 30 per network
   *  an hour. Only its hash is kept. Returns null when asked too often. */
  async newNonce(netKey) {
    if (netKey && !this.allow('nonce:' + netKey, 30, 3600e3)) return null;
    const now = Date.now(), nonce = randomToken(16);
    this.sql.exec('DELETE FROM nonces WHERE expires < ?', now);
    this.sql.exec('INSERT INTO nonces VALUES (?, ?)', await sha256(nonce), now + NONCE_TTL_MS);
    return nonce;
  }

  /** Keep a checked Apple or Google identity for a few minutes under a single-use code (the website and Android flows:
   *  the provider posts to our server, which then sends the browser or app back with this code). Only its hash is kept. */
  async putHandoff(data, ttl = HANDOFF_TTL_MS) {
    const now = Date.now(), code = randomToken();
    this.sql.exec('DELETE FROM handoffs WHERE expires < ?', now);
    this.sql.exec('INSERT INTO handoffs VALUES (?, ?, ?)', await sha256(code), JSON.stringify(data), now + ttl);
    return code;
  }

  /** Use a handoff code (once): the identity it holds, or null. */
  async takeHandoff(code) {
    if (!/^[0-9a-f]{64}$/.test(String(code || ''))) return null;
    const h = await sha256(code), r = this.one('SELECT v, expires FROM handoffs WHERE hash = ?', h);
    this.sql.exec('DELETE FROM handoffs WHERE hash = ?', h);
    if (!r || r.expires < Date.now()) return null;
    try { return JSON.parse(r.v); } catch { return null; }
  }

  /** Use up a nonce: true only once, and only while it is valid. */
  async useNonce(nonce) {
    if (!nonce || String(nonce).length > 200) return false;
    const h = await sha256(String(nonce)), r = this.one('SELECT expires FROM nonces WHERE hash = ?', h);
    this.sql.exec('DELETE FROM nonces WHERE hash = ?', h);
    return !!r && r.expires >= Date.now();
  }

  /** Sign in with a checked Apple or Google identity {provider, sub, email, relay} (worker/signin.js). The account is the
   *  one this identity already belongs to; else the one with the same (provider-verified) email, which the identity
   *  joins; else a new account with that email. A new account made from an Apple relay address offers "Link an existing
   *  account" once. `refresh`/`client`: Apple's token, kept only to revoke it later. Returns openSession's answer plus
   *  {linkOffer}, or {error}. */
  async providerSignIn(id, device, { refresh = null, client = null } = {}) {
    const now = Date.now();
    const known = this.one('SELECT i.account, a.email FROM identities i JOIN accounts a ON a.id = i.account WHERE i.provider = ? AND i.sub = ?', id.provider, id.sub);
    let acc, isNew = false;
    if (known) {
      acc = { id: known.account, email: known.email };
      if (refresh) this.sql.exec('UPDATE identities SET refresh = ?, client = ? WHERE provider = ? AND sub = ?', refresh, client, id.provider, id.sub);
    } else {
      const email = normEmail(id.email);
      if (!email) return { error: 'no_email' };
      this.sql.exec('DELETE FROM identities WHERE provider = ? AND sub = ?', id.provider, id.sub); // left by a deleted account
      const byEmail = this.one('SELECT id, email FROM accounts WHERE email = ?', email);
      if (byEmail) acc = byEmail;
      else {
        acc = { id: randomToken(12), email };
        isNew = true;
        this.sql.exec('INSERT INTO accounts (id, email, created, link_offer) VALUES (?, ?, ?, ?)', acc.id, email, now, id.relay ? 1 : 0);
      }
      this.sql.exec('INSERT INTO identities (provider, sub, account, email, added, refresh, client) VALUES (?, ?, ?, ?, ?, ?, ?)', id.provider, id.sub, acc.id, email, now, refresh, client);
    }
    const out = await this.openSession(acc.email, device, id.provider, { id: acc.id, isNew });
    return { ...out, linkOffer: !!this.one('SELECT link_offer FROM accounts WHERE id = ?', acc.id)?.link_offer };
  }

  /** The ways that can sign in to an account: [{way: 'email'|'apple'|'google', email}]. */
  waysOf(id) {
    const acc = this.one('SELECT email, email_login FROM accounts WHERE id = ?', id);
    if (!acc) return [];
    const out = acc.email_login === 0 ? [] : [{ way: 'email', email: acc.email }];
    for (const r of this.rows('SELECT provider, email FROM identities WHERE account = ? ORDER BY added', id)) out.push({ way: r.provider, email: r.email });
    return out;
  }

  /** Add an Apple or Google identity to the signed-in account (Account → Ways to sign in). One of each per account; an
   *  identity that already signs in to another account is refused. */
  async addIdentity(session, id, { refresh = null, client = null } = {}) {
    const acc = await this.accountFor(session);
    if (!acc) return { error: 'signed_out' };
    const other = this.one('SELECT account FROM identities WHERE provider = ? AND sub = ?', id.provider, id.sub);
    if (other?.account === acc) return { ok: true, ways: this.waysOf(acc) };
    if (other && this.one('SELECT id FROM accounts WHERE id = ?', other.account)) return { error: 'in_use' };
    if (this.one('SELECT sub FROM identities WHERE account = ? AND provider = ?', acc, id.provider)) return { error: 'have_one' };
    this.sql.exec('DELETE FROM identities WHERE provider = ? AND sub = ?', id.provider, id.sub);
    this.sql.exec('INSERT INTO identities (provider, sub, account, email, added, refresh, client) VALUES (?, ?, ?, ?, ?, ?, ?)', id.provider, id.sub, acc, normEmail(id.email) || null, Date.now(), refresh, client);
    return { ok: true, ways: this.waysOf(acc) };
  }

  /** Turn email sign-in (a code to the account's address) back on for the signed-in account. */
  async addEmailWay(session) {
    const acc = await this.accountFor(session);
    if (!acc) return { error: 'signed_out' };
    this.sql.exec('UPDATE accounts SET email_login = 1 WHERE id = ?', acc);
    return { ok: true, ways: this.waysOf(acc) };
  }

  /** Remove one way to sign in, never the last one. Devices already signed in stay signed in. For Apple, returns the
   *  token to revoke ({revoke: {refresh, client}}). */
  async removeWay(session, way) {
    const acc = await this.accountFor(session);
    if (!acc) return { error: 'signed_out' };
    const ways = this.waysOf(acc);
    if (!ways.some((w) => w.way === way)) return { ok: true, ways };
    if (ways.length <= 1) return { error: 'last' };
    let revoke = null;
    if (way === 'email') this.sql.exec('UPDATE accounts SET email_login = 0 WHERE id = ?', acc);
    else {
      const r = this.one('SELECT refresh, client FROM identities WHERE account = ? AND provider = ?', acc, way);
      if (r?.refresh) revoke = { refresh: r.refresh, client: r.client };
      this.sql.exec('DELETE FROM identities WHERE account = ? AND provider = ?', acc, way);
    }
    return { ok: true, ways: this.waysOf(acc), revoke };
  }

  /** "Link an existing account" after signing in with an Apple relay address that matched no account: the code emailed
   *  to the existing account's address proves it. The relay account (new, with nothing bought) is folded into it: its
   *  Apple identity moves over, the relay account is deleted, and this device is signed in to the existing account.
   *  Returns openSession's answer, or {error}: 'no_offer', 'code' (wrong or expired), 'limited', 'no_account', 'has_data'. */
  async linkExisting(session, email, code, device, netKey) {
    const from = await this.accountFor(session);
    if (!from) return { error: 'signed_out' };
    const me = this.one('SELECT id, email, link_offer FROM accounts WHERE id = ?', from);
    if (!me?.link_offer) return { error: 'no_offer' };
    email = normEmail(email);
    const ok = await this.checkCode(email, code, netKey);
    if (ok?.limited) return { error: 'limited' };
    if (ok !== true) return { error: 'code' };
    const to = this.one('SELECT id, email FROM accounts WHERE email = ?', email);
    if (!to) return { error: 'no_account' };
    if (to.id === from) return { error: 'no_offer' };
    const busy = ['SELECT 1 FROM purchases WHERE account = ?', 'SELECT 1 FROM crew WHERE owner = ?', 'SELECT 1 FROM made_groups WHERE account = ?', 'SELECT 1 FROM family_consents WHERE account = ?']
      .some((q) => this.one(q, from));
    if (busy) return { error: 'has_data' };
    for (const r of this.rows('SELECT provider, sub FROM identities WHERE account = ?', from)) {
      if (this.one('SELECT 1 FROM identities WHERE account = ? AND provider = ?', to.id, r.provider)) this.sql.exec('DELETE FROM identities WHERE provider = ? AND sub = ?', r.provider, r.sub);
      else this.sql.exec('UPDATE identities SET account = ? WHERE provider = ? AND sub = ?', to.id, r.provider, r.sub);
    }
    for (const q of ['DELETE FROM sessions WHERE account = ?', 'DELETE FROM revokes WHERE account = ?', 'DELETE FROM consents WHERE account = ?', 'DELETE FROM settings WHERE account = ?', 'DELETE FROM reminders WHERE account = ?', 'DELETE FROM accounts WHERE id = ?']) this.sql.exec(q, from);
    powderTidy(this.sql, from);
    return this.openSession(to.email, device, 'apple', { id: to.id, isNew: false });
  }

  /** "Not now" on the link offer: it is not shown again. */
  async dismissLink(session) {
    const acc = await this.accountFor(session);
    if (!acc) return false;
    this.sql.exec('UPDATE accounts SET link_offer = 0 WHERE id = ?', acc);
    return true;
  }

  /** Apple tokens of the signed-in account, to revoke when it is deleted: [{refresh, client}]. */
  async appleTokens(session) {
    const acc = await this.accountFor(session);
    if (!acc) return [];
    return this.rows("SELECT refresh, client FROM identities WHERE account = ? AND provider = 'apple' AND refresh IS NOT NULL", acc);
  }

  // ---- Strava (#1056, worker/strava.js)
  /** A single-use value that ties Strava's answer to this account, or null when signed out, or 'limited'. */
  async stravaStart(session) {
    const id = await this.accountFor(session);
    if (!id) return null;
    if (!this.allow('strava-start:' + id, 10, 3600e3)) return 'limited';
    return this.putHandoff({ strava: id }, NONCE_TTL_MS);
  }
  /** Uses that value up: was it given to the account signed in here? */
  async stravaMine(session, state) {
    const id = await this.accountFor(session), data = await this.takeHandoff(state);
    return !!id && data?.strava === id;
  }
  async stravaSave(session, k) {
    const id = await this.accountFor(session);
    if (!id) return false;
    this.sql.exec('INSERT OR REPLACE INTO strava VALUES (?, ?, ?, ?, ?)', id, k.access, k.refresh, k.expires, Date.now());
    return true;
  }
  /** The account's key {access, refresh, expires}, or null. */
  async stravaKeys(session) {
    const id = await this.accountFor(session);
    if (!id) return null;
    this.stravaTidy();
    this.sql.exec('UPDATE strava SET used = ? WHERE account = ?', Date.now(), id);
    return this.one('SELECT access, refresh, expires FROM strava WHERE account = ?', id);
  }
  stravaRenew(old, k) { this.sql.exec('UPDATE strava SET access = ?, refresh = ?, expires = ? WHERE refresh = ?', k.access, k.refresh, k.expires, old); }
  stravaForget(refresh) { this.sql.exec('DELETE FROM strava WHERE refresh = ?', refresh); }
  /** Once a day: the abuse limits' counters whose time is over (a new count clears them too, in allow). */
  limitsTidy(now = Date.now()) { this.sql.exec('DELETE FROM limits WHERE until < ?', now); }
  stravaTidy(now = Date.now()) { this.sql.exec('DELETE FROM strava WHERE used < ?', now - STRAVA_UNUSED_MS); }
  /** Deletes the key at once: {refresh} to end it at Strava too (null when there was none), or null when signed out. */
  async stravaRemove(session) {
    const id = await this.accountFor(session);
    if (!id) return null;
    const refresh = this.one('SELECT refresh FROM strava WHERE account = ?', id)?.refresh || null;
    this.sql.exec('DELETE FROM strava WHERE account = ?', id);
    return { refresh };
  }
  /** One send of a day at a time: 'ok', 'twice' (it was sent in the last two minutes) or 'busy' (30 days this hour). */
  async stravaClaim(session, day) {
    const id = await this.accountFor(session);
    if (!id || !this.allow(`strava-day:${id}:${day}`, 1, 120e3)) return 'twice';
    return this.allow('strava-days:' + id, 30, 3600e3) ? 'ok' : 'busy';
  }
  async stravaRelease(session, day) { this.sql.exec('DELETE FROM limits WHERE k = ?', `strava-day:${await this.accountFor(session)}:${day}`); }

  /** Is this "sign out everywhere" link still good? (Looking does not use it up.) */
  async revokeValid(token) {
    const r = this.one('SELECT expires FROM revokes WHERE hash = ?', await sha256(token));
    return !!r && r.expires > Date.now();
  }

  /** Use a "sign out everywhere" link: every device of that account is signed out. Works once. */
  async revokeAll(token) {
    const h = await sha256(token), r = this.one('SELECT account, expires FROM revokes WHERE hash = ?', h);
    if (!r || r.expires <= Date.now()) return false;
    this.sql.exec('DELETE FROM sessions WHERE account = ?', r.account);
    this.sql.exec('DELETE FROM revokes WHERE account = ?', r.account);
    powderTidy(this.sql, r.account);
    return true;
  }

  /** "Sign out of all devices" from a signed-in device (this one included). */
  async signOutAll(session) {
    const id = await this.accountFor(session);
    if (!id) return false;
    this.sql.exec('DELETE FROM sessions WHERE account = ?', id);
    powderTidy(this.sql, id);
    return true;
  }

  async accountFor(session) {
    if (!session) return null;
    const h = await sha256(session), s = this.one('SELECT account, seen FROM sessions WHERE hash = ?', h);
    if (!s) return null;
    if (Date.now() - s.seen > SESSION_TTL_MS) { this.sql.exec('DELETE FROM sessions WHERE hash = ?', h); powderDelete(this.sql, h); return null; }
    if (Date.now() - s.seen > 3600e3) this.sql.exec('UPDATE sessions SET seen = ? WHERE hash = ?', Date.now(), h);
    return s.account;
  }

  /** Owner accounts with every paid feature and no end date: the Cloudflare secret COMP_EMAILS, a comma-separated
   *  list of emails (kept out of the code so no address is published). */
  isComp(email) {
    const list = String(this.env?.COMP_EMAILS || '').split(',').map((e) => normEmail(e)).filter(Boolean);
    return !!email && list.includes(normEmail(email));
  }

  /** The email of the signed-in account when it is an owner account (COMP_EMAILS), else null: the Map Studio's door. */
  async ownerEmail(session) {
    const id = await this.accountFor(session);
    if (!id) return null;
    const acc = this.one('SELECT email FROM accounts WHERE id = ?', id);
    return acc && this.isComp(acc.email) ? acc.email : null;
  }

  /** {email, pass: entitlement, crew members, purchases} for the signed-in account, or null. */
  async me(session) {
    const id = await this.accountFor(session);
    if (!id) return null;
    const mine = await sha256(session);
    const acc = this.one('SELECT * FROM accounts WHERE id = ?', id);
    const own = this.rows('SELECT * FROM purchases WHERE account = ?', id);
    let appleToken = acc.apple_token;
    if (!appleToken) {
      appleToken = crypto.randomUUID();
      this.sql.exec('UPDATE accounts SET apple_token = ? WHERE id = ?', appleToken, id);
    }
    return {
      account: id, email: acc.email, trialUsed: !!acc.trial_used, appleToken, paddleCustomer: acc.paddle_customer || null,
      pass: this.passOf(acc, own),
      purchases: own.map((p) => ({ plan: p.plan, status: p.status, starts: p.starts, ends: p.ends, renews: PLANS[p.plan]?.renews,
        store: /^apple:/.test(p.id) ? 'apple' : /^google:/.test(p.id) ? 'google' : 'paddle' })),
      crew: this.rows('SELECT email FROM crew WHERE owner = ?', id).map((r) => r.email),
      devices: this.rows('SELECT hash, created, seen, device FROM sessions WHERE account = ? ORDER BY seen DESC', id)
        .map((d) => ({ created: d.created, seen: d.seen, name: deviceName(d.device), current: d.hash === mine })),
      terms: this.rows('SELECT v, at FROM consents WHERE account = ? ORDER BY at', id),
      ways: this.waysOf(id), linkOffer: !!acc.link_offer, strava: !!this.one('SELECT 1 FROM strava WHERE account = ?', id),
    };
  }

  passOf(acc, own = this.rows('SELECT * FROM purchases WHERE account = ?', acc.id)) {
    if (this.isComp(acc.email)) return { active: true, plan: 'comp', until: 4102444800000, comp: true, trial: false };
    if (this.rows('SELECT a.email FROM crew c JOIN accounts a ON a.id = c.owner WHERE c.email = ?', acc.email).some((r) => this.isComp(r.email))) {
      return { active: true, plan: 'crew', until: 4102444800000, member: true, trial: false };
    }
    // the store reviewers must reach every paid feature (Google's App access, Apple's review), while the plans
    // stay on sale so they can still try buying; ends when the owner deletes the review secrets
    if (this.isReview(acc.email)) return { active: true, plan: 'review', until: 4102444800000, review: true, trial: false };
    const crewOf = this.rows(`SELECT p.* FROM crew c JOIN purchases p ON p.account = c.owner WHERE c.email = ? AND p.plan = 'crew'`, acc.email);
    return entitlement(own, crewOf, acc.trial_until);
  }

  async signedIn(session) { return !!(await this.accountFor(session)); }

  async hasPass(session) {
    const me = await this.me(session);
    return !!me?.pass.active;
  }

  /** Take one of the GROUPS_PER_ACCOUNT places for a new group, counted per address like the free day (trialEmail): {at, until: its pass's end, 0 without one};
   *  {taken} when the code is in use, {open: its groups, oldest first} when all places are, {limited} after GROUPS_PER_DAY.
   *  Signed out (only possible with the paywall off) nothing is recorded. */
  async groupStart(session, code) {
    const id = await this.accountFor(session), at = Date.now();
    if (!id) return { at, until: 0 };
    const key = trialEmail(this.one('SELECT email FROM accounts WHERE id = ?', id).email);
    const limit = 'groups:' + await hmacHex(this.env?.IP_SALT || 'no-salt', 'groups:' + key);
    if (this.one('SELECT code FROM made_groups WHERE code = ?', code)) return { taken: true };
    // ponytail: reads every open group, index an address column if there are ever many thousands
    const open = this.rows('SELECT g.code, g.at, a.email FROM made_groups g JOIN accounts a ON a.id = g.account ORDER BY g.at')
      .filter((g) => trialEmail(g.email) === key).map((g) => ({ code: g.code, at: g.at }));
    if (open.length >= GROUPS_PER_ACCOUNT) return { open };
    if (!this.allow(limit, GROUPS_PER_DAY, 864e5)) return { limited: true };
    this.sql.exec('INSERT INTO made_groups VALUES (?, ?, ?)', code, id, at);
    return { at, until: this.groupPass(code) };
  }

  /** The end of the pass of the account that made this group, 0 without one. */
  groupPass(code) {
    const acc = this.one('SELECT a.* FROM made_groups g JOIN accounts a ON a.id = g.account WHERE g.code = ?', code);
    return acc ? this.passOf(acc).until : 0;
  }

  groupEnded(code, at) { this.sql.exec('DELETE FROM made_groups WHERE code = ? AND at = ?', code, at); }

  /** Start the free day: once per account and once per address however it is written (trialEmail), also after the
   *  account is deleted (trial_gone, #599). No limit per network (owner, 2026-12-18): people sharing a Wi-Fi each get theirs. */
  async startTrial(session) {
    const id = await this.accountFor(session);
    if (!id) return { error: 'signed_out' };
    const acc = this.one('SELECT trial_used, email FROM accounts WHERE id = ?', id);
    if (acc.trial_used) return { error: 'used' };
    const key = trialEmail(acc.email);
    if (this.one('SELECT id FROM accounts WHERE trial_key = ? AND trial_used = 1', key)) return { error: 'used' };
    this.sql.exec('DELETE FROM trial_gone WHERE at < ?', Date.now() - TRIAL_GONE_DAYS * 864e5);
    if (this.one('SELECT code FROM trial_gone WHERE code = ?', await this.trialCode(key))) return { error: 'used' };
    this.sql.exec('UPDATE accounts SET trial_used = 1, trial_until = ?, trial_key = ? WHERE id = ?', Date.now() + TRIAL_HOURS * 3600e3, key, id);
    return { ok: true };
  }

  /** The one-way code kept for a deleted account's free day (#599): HMAC-SHA256 of its trialEmail with the Worker
   *  secret IP_SALT, so the stored code cannot be turned back into the address without the secret. */
  trialCode(key) { return hmacHex(this.env?.IP_SALT || 'no-salt', 'free-day:' + key); }

  /** A verified payment event (each applied once). A purchase belongs to the account it was first recorded for:
   *  a later event naming another account for the same purchase is ignored, so one purchase never unlocks two.
   *  Paddle's messages can arrive out of order (and are sent again after a failure): a subscription event older than
   *  the one already recorded is ignored, so a late "active" never brings back a cancelled pass (#208). */
  applyPurchase(eventId, p) {
    if (this.one('SELECT id FROM events WHERE id = ?', eventId)) return false;
    this.sql.exec('INSERT INTO events VALUES (?, ?)', eventId, Date.now());
    const before = p && this.one('SELECT account, at FROM purchases WHERE id = ?', p.id);
    const oneOff = p && ONE_OFF.includes(p.plan);
    if (oneOff && before) return true; // a Day or Week Pass is recorded once; a repeat message must not restart it
    if (!oneOff && before?.at && p.at && p.at < before.at) return true; // an older message than the one recorded
    if (oneOff && this.one('SELECT id FROM events WHERE id = ?', 'refund:' + p.id)) {
      // the refund arrived before the purchase itself: record it as refunded, so it never opens a pass
      p = { ...p, status: 'refunded', ends: p.starts };
    } else if (oneOff) {
      // a Day or Week Pass bought while another is running starts when that one ends (owner, 2026-11-24)
      const prev = this.one(`SELECT MAX(ends) AS e FROM purchases WHERE account = ? AND plan IN (${ONE_OFF.map(() => '?').join(', ')}) AND ends > ?`,
        p.account, ...ONE_OFF, p.starts);
      if (prev?.e) p = { ...p, starts: prev.e, ends: prev.e + (p.ends - p.starts) };
    }
    // a message for an account that no longer exists (deleted, #209) is ignored: no purchase row without an account
    if (p && !this.one('SELECT id FROM accounts WHERE id = ?', p.account)) return true;
    if (p && (!before || before.account === p.account)) {
      this.sql.exec('INSERT OR REPLACE INTO purchases (id, account, plan, status, starts, ends, sub, updated, at, cancelling, renew_amount, renew_currency) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        p.id, p.account, p.plan, p.status, p.starts, p.ends, p.sub, Date.now(), p.at || null, p.cancelling || 0, p.amount || null, p.currency || null);
      if (/^ctm_[a-z0-9]+$/i.test(p.customer || '')) this.sql.exec('UPDATE accounts SET paddle_customer = ? WHERE id = ?', p.customer, p.account);
    }
    return true;
  }

  /**
   * A verified Paddle refund or chargeback of a Day or Week Pass (accounts.js refundFromEvent; each event applied
   * once): the pass ends when the refund happened (or never starts, if it had not yet), and passes queued behind it
   * move up by the time taken away, so a later Week Pass is not left waiting. A refund that arrives before its purchase
   * is remembered, and the purchase is then recorded as refunded.
   */
  applyRefund(eventId, r) {
    if (this.one('SELECT id FROM events WHERE id = ?', eventId)) return false;
    this.sql.exec('INSERT INTO events VALUES (?, ?)', eventId, Date.now());
    if (!r) return true;
    this.sql.exec('INSERT OR IGNORE INTO events VALUES (?, ?)', 'refund:' + r.transaction, Date.now());
    const marks = ONE_OFF.map(() => '?').join(', ');
    const row = this.one(`SELECT * FROM purchases WHERE id = ? AND plan IN (${marks})`, r.transaction, ...ONE_OFF);
    if (!row || row.status === 'refunded') return true;
    const ends = Math.max(row.starts, Math.min(row.ends, r.at)), cut = row.ends - ends;
    this.sql.exec(`UPDATE purchases SET status = 'refunded', ends = ?, updated = ? WHERE id = ?`, ends, Date.now(), row.id);
    if (cut > 0) {
      this.sql.exec(`UPDATE purchases SET starts = starts - ?, ends = ends - ?, updated = ? WHERE account = ? AND id != ? AND plan IN (${marks}) AND status = 'active' AND starts >= ?`,
        cut, cut, Date.now(), row.account, row.id, ...ONE_OFF, row.ends);
    }
    return true;
  }

  /**
   * A verified App Store pass record (worker/apple.js appleRecord) for an account: {ok} or {error}. Day and Week
   * passes add up as on the website; a Season or Crew subscription is one record whose end only moves forward
   * (messages can arrive out of order), except when Apple refunds or revokes it. A purchase stays with the account
   * that first recorded it.
   */
  applyApple(eventId, account, p) {
    if (!p || !account) return { error: 'no_pass' };
    const before = this.one('SELECT * FROM purchases WHERE id = ?', p.id);
    if (before && before.account !== account) return { error: 'other_account' };
    if (this.one('SELECT id FROM events WHERE id = ?', eventId)) return { ok: true };
    this.sql.exec('INSERT INTO events VALUES (?, ?)', eventId, Date.now());
    const put = (r) => this.sql.exec('INSERT OR REPLACE INTO purchases (id, account, plan, status, starts, ends, sub, updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      r.id, account, r.plan, r.status, r.starts, r.ends, r.sub, Date.now());
    if (p.revoked) {
      put(before ? { ...before, status: 'revoked', ends: Math.min(before.ends, p.ends) } : p);
      return { ok: true };
    }
    if (ONE_OFF.includes(p.plan)) {
      if (before) return { ok: true };
      const prev = this.one(`SELECT MAX(ends) AS e FROM purchases WHERE account = ? AND plan IN (${ONE_OFF.map(() => '?').join(', ')}) AND ends > ?`,
        account, ...ONE_OFF, p.starts);
      put(prev?.e ? { ...p, starts: prev.e, ends: prev.e + (p.ends - p.starts) } : p);
      return { ok: true };
    }
    put(before && before.status !== 'revoked' ? { ...p, starts: before.starts, ends: Math.max(before.ends, p.ends) } : p);
    return { ok: true };
  }

  /** The iPhone app sends a purchase it just made (or restored) for the signed-in account. token: the purchase's
   *  appAccountToken. A purchase made for another account is refused; one with no token (or an unknown one) joins
   *  the signed-in account, unless another account already has it. */
  async appleFromApp(session, eventId, token, p) {
    const id = await this.accountFor(session);
    if (!id) return { error: 'signed_out' };
    const owner = token ? this.one('SELECT id FROM accounts WHERE apple_token = ?', token)?.id : null;
    if (owner && owner !== id) return { error: 'other_account' };
    return this.applyApple(eventId, id, p);
  }

  /** A verified App Store Server Notification: the account comes from the token, or from the purchase already
   *  recorded. Unknown purchases are ignored (the app sends them itself after buying). */
  appleFromApple(eventId, token, p) {
    if (!p) return { ok: true };
    const account = (token && this.one('SELECT id FROM accounts WHERE apple_token = ?', token)?.id)
      || this.one('SELECT account FROM purchases WHERE id = ?', p.id)?.account;
    return account ? this.applyApple(eventId, account, p) : { ok: true, unknown: true };
  }

  /** Google Play (the Android app) uses the same records and rules as Apple: worker/google.js makes the record from
   *  Google's own answer. `replaces`: the subscription this one took over (an upgrade to Crew) ends now. */
  async googleFromApp(session, eventId, p) {
    const r = await this.appleFromApp(session, eventId, p?.account || null, p);
    if (r.ok) this.googleReplaced(p);
    return r;
  }

  /** The daily check of a Play subscription: the account is the one that already holds it. */
  googleFromCheck(eventId, p) {
    const account = p && this.one('SELECT account FROM purchases WHERE id = ?', p.id)?.account;
    if (!account) return { ok: true, unknown: true };
    const r = this.applyApple(eventId, account, p);
    if (r.ok) this.googleReplaced(p);
    return r;
  }

  googleReplaced(p) {
    if (!p?.replaces || p.revoked) return;
    const mine = this.one('SELECT account FROM purchases WHERE id = ?', p.id)?.account;
    const old = this.one('SELECT account, ends FROM purchases WHERE id = ?', p.replaces);
    if (old && old.account === mine && old.ends > Date.now()) this.sql.exec(`UPDATE purchases SET status = 'expired', ends = ?, updated = ? WHERE id = ?`, Date.now(), Date.now(), p.replaces);
  }

  /** Play subscriptions to ask Google about again: still on (or ended in the last 30 days, for a late renewal) and
   *  ending within two days. Returns [{plan, token}]. */
  googleDue(now = Date.now()) {
    return this.rows(`SELECT plan, sub FROM purchases WHERE sub LIKE 'gplay:%' AND status != 'revoked' AND ends < ? AND ends > ?`, now + 2 * 864e5, now - 30 * 864e5)
      .map((r) => ({ plan: r.plan, token: r.sub.slice(6) }));
  }

  googleUnconfirmed(token, plan, until) {
    this.sql.exec('INSERT OR REPLACE INTO google_unconfirmed VALUES (?, ?, ?)', token, plan, until);
  }

  googleConfirmDue(now = Date.now()) {
    const expired = this.one('SELECT COUNT(*) AS n FROM google_unconfirmed WHERE until <= ?', now).n;
    this.sql.exec('DELETE FROM google_unconfirmed WHERE until <= ?', now);
    // 20 a day: each costs two outside requests (look-up, confirm), and the Workers Free plan allows about 50 per
    // scheduled run, shared with the map-report digest and the other daily jobs
    return { due: this.rows('SELECT token, plan FROM google_unconfirmed ORDER BY until LIMIT 20'), expired };
  }

  googleConfirmed(token) {
    this.sql.exec('DELETE FROM google_unconfirmed WHERE token = ?', token);
  }

  /** Website (Paddle) yearly passes that renew within REMINDER_DAYS and have no reminder yet (at most `limit`, soonest first):
   *  marks each as reminded and returns [{account, email, plan, renews, amount, currency}]. Apple and Google passes are not
   *  Paddle subscriptions ('sub_...'), so the stores' own notices cover them; passes set not to renew, owner accounts
   *  (COMP_EMAILS) and the reviewers' account are skipped. Marking first means two runs never send the same reminder;
   *  releaseReminder undoes it when sending failed. Marks for renewals more than 30 days ago are dropped. */
  claimReminders(now = Date.now(), limit = Infinity) {
    this.sql.exec('DELETE FROM reminders WHERE renews < ?', now - 30 * 864e5);
    const due = this.rows(`SELECT p.account, p.plan, p.ends - ? AS renews, p.renew_amount AS amount, p.renew_currency AS currency, a.email
      FROM purchases p JOIN accounts a ON a.id = p.account
      WHERE p.sub LIKE 'sub\\_%' ESCAPE '\\' AND p.status IN ('active', 'trialing') AND p.cancelling = 0
        AND p.ends - ? > ? AND p.ends - ? <= ?
        AND NOT EXISTS (SELECT 1 FROM reminders r WHERE r.account = p.account AND r.renews = p.ends - ? AND r.plan = p.plan)
      ORDER BY p.ends`,
    GRACE_MS, GRACE_MS, now, GRACE_MS, now + REMINDER_DAYS * 864e5, GRACE_MS)
      .filter((r) => PLANS[r.plan]?.renews && !this.isComp(r.email) && !this.isReview(r.email));
    if (due.length > limit) console.warn('renewal reminders over the cap', { due: due.length, limit });
    due.length = Math.min(due.length, limit);
    for (const r of due) this.sql.exec('INSERT OR IGNORE INTO reminders VALUES (?, ?, ?, ?)', r.account, r.renews, r.plan, now);
    return due;
  }

  releaseReminder(account, renews, plan) {
    this.sql.exec('DELETE FROM reminders WHERE account = ? AND renews = ? AND plan = ?', account, renews, plan);
  }

  /** The website Season Pass subscription this account can upgrade to Crew: {sub} or {error}. */
  async seasonToUpgrade(session) {
    const id = await this.accountFor(session);
    if (!id) return { error: 'signed_out' };
    const now = Date.now();
    if (this.one(`SELECT id FROM purchases WHERE account = ? AND plan = 'crew' AND starts <= ? AND ends > ?`, id, now, now)) return { error: 'has_crew' };
    const s = this.one(`SELECT sub FROM purchases WHERE account = ? AND plan = 'season' AND starts <= ? AND ends > ? AND sub LIKE 'sub\\_%' ESCAPE '\\' ORDER BY ends DESC LIMIT 1`, id, now, now);
    return s ? { sub: s.sub } : { error: 'no_season' };
  }

  /** Save the crew list. all: the phone showed every seat. An app from before the crew had 6 seats shows and sends only
   *  the first OLD_CREW_FIELDS friends, so the ones it could not show stay. */
  async setCrew(session, emails, all = false) {
    const id = await this.accountFor(session);
    if (!id) return { error: 'signed_out' };
    const own = this.rows(`SELECT * FROM purchases WHERE account = ? AND plan = 'crew'`, id);
    const acc = this.one('SELECT email FROM accounts WHERE id = ?', id);
    if (!entitlement(own).active && !this.isComp(acc?.email)) return { error: 'no_crew_pass' };
    const unseen = all ? [] : this.rows('SELECT email FROM crew WHERE owner = ?', id).slice(OLD_CREW_FIELDS).map((r) => r.email);
    const list = [...new Set([...emails, ...unseen].map(normEmail).filter((e) => e.includes('@')))].slice(0, PLANS.crew.seats - 1);
    this.sql.exec('DELETE FROM crew WHERE owner = ?', id);
    for (const e of list) this.sql.exec('INSERT INTO crew VALUES (?, ?)', id, e);
    return { ok: true, crew: list };
  }

  async signOut(session) {
    if (!session) return;
    const h = await sha256(session);
    this.sql.exec('DELETE FROM sessions WHERE hash = ?', h);
    powderDelete(this.sql, h);
  }

  /** The website (Paddle) subscriptions of the signed-in account that may still charge: [sub_...], or null when signed
   *  out. Deleting the account cancels these first (#209). App Store subscriptions are not listed: only the person can
   *  cancel those, in the iPhone's settings. */
  async paddleSubs(session) {
    const id = await this.accountFor(session);
    if (!id) return null;
    return this.rows(`SELECT DISTINCT sub FROM purchases WHERE account = ? AND sub LIKE 'sub\\_%' ESCAPE '\\' AND status IN ('active', 'trialing', 'past_due', 'paused')`, id)
      .map((r) => r.sub);
  }

  /** Delete the account and everything stored about it (purchase records are kept by Paddle, the seller), except, when
   *  its free day was used, a one-way code of the address and the day (trial_gone, #599). Its website
   *  subscriptions are cancelled first (worker/index.js); later Paddle messages for it are ignored (applyPurchase). */
  async deleteAccount(session) {
    const id = await this.accountFor(session);
    if (!id) return false;
    const acc = this.one('SELECT email, trial_used, trial_key FROM accounts WHERE id = ?', id);
    // only a used free day leaves a trace: a one-way code of the address and the day, deleted after TRIAL_GONE_DAYS
    if (acc.trial_used) {
      const day = Date.parse(new Date().toISOString().slice(0, 10));
      this.sql.exec('INSERT OR REPLACE INTO trial_gone VALUES (?, ?)', await this.trialCode(acc.trial_key || trialEmail(acc.email)), day);
    }
    for (const q of ['DELETE FROM sessions WHERE account = ?', 'DELETE FROM revokes WHERE account = ?', 'DELETE FROM purchases WHERE account = ?', 'DELETE FROM crew WHERE owner = ?', 'DELETE FROM consents WHERE account = ?', 'DELETE FROM reminders WHERE account = ?', 'DELETE FROM made_groups WHERE account = ?', 'DELETE FROM family_consents WHERE account = ?', 'DELETE FROM settings WHERE account = ?', 'DELETE FROM identities WHERE account = ?', 'DELETE FROM strava WHERE account = ?', 'DELETE FROM accounts WHERE id = ?']) this.sql.exec(q, id);
    this.sql.exec('DELETE FROM crew WHERE email = ?', acc.email);
    this.sql.exec('DELETE FROM logins WHERE email = ?', acc.email);
    powderTidy(this.sql, id);
    return true;
  }
}

/** One per resort: the running totals of opt-in ski-day summaries, and public map-mistake reports. */
export class ResortLog extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS buckets (k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS seen (key TEXT PRIMARY KEY, at INTEGER);
      CREATE TABLE IF NOT EXISTS pending (id INTEGER PRIMARY KEY AUTOINCREMENT, v TEXT);
      CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, kind TEXT, x INTEGER, y INTEGER, ref TEXT, name TEXT, text TEXT, status TEXT DEFAULT 'open');
      CREATE TABLE IF NOT EXISTS limits (k TEXT PRIMARY KEY, n INTEGER, until INTEGER);
      CREATE TABLE IF NOT EXISTS feedback (day TEXT PRIMARY KEY, ratings TEXT, tags TEXT);
      CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS digest_due (resort TEXT PRIMARY KEY, at INTEGER);
      CREATE TABLE IF NOT EXISTS live (at INTEGER, k TEXT, min INTEGER, key TEXT);
    `);
    // columns added for #112 (older objects have the first version of the table)
    const cols = new Set([...this.sql.exec('PRAGMA table_info(reports)')].map((r) => r.name));
    for (const [c, type] of [['dev', 'TEXT'], ['near', 'INTEGER'], ['run', 'INTEGER'], ['lat', 'REAL'], ['lon', 'REAL'], ['should', 'INTEGER'], ['scale', 'TEXT'], ['about', 'TEXT'], ['build', 'TEXT']]) {
      if (!cols.has(c)) this.sql.exec(`ALTER TABLE reports ADD COLUMN ${c} ${type}`);
    }
    if (![...this.sql.exec('PRAGMA table_info(live)')].some((r) => r.name === 'net')) this.sql.exec('ALTER TABLE live ADD COLUMN net TEXT');
    this.sweep();
  }

  // ---- short-lived rows: live waits, the one-time keys of ski days and the codes of the abuse limits
  /** Delete the ones whose time is over. */
  sweep(now = Date.now()) {
    this.sql.exec('DELETE FROM live WHERE at <= ?', now - LIVE_KEEP_S * 1000);
    this.sql.exec('DELETE FROM seen WHERE at <= ?', now - SEEN_KEEP_MS);
    this.sql.exec('DELETE FROM limits WHERE until < ?', now);
  }

  /** When the next one is over, or null. Limit codes are cleared at most once an hour, so a busy store is not woken for each. */
  sweepDue(now = Date.now()) {
    const min = (q) => [...this.sql.exec(q)][0]?.t ?? Infinity;
    const due = Math.min(Math.max(now + 60e3, min('SELECT MIN(at) AS t FROM live') + LIVE_KEEP_S * 1000),
      Math.max(now + 60e3, min('SELECT MIN(at) AS t FROM seen') + SEEN_KEEP_MS), Math.max(now + 3600e3, min('SELECT MIN(until) AS t FROM limits') + 1));
    return Number.isFinite(due) ? due : null;
  }

  /** Have the store's one alarm go off by `at`; an earlier one stays. One at a time, so that two callers cannot both find
   *  no alarm and the later time win. An alarm, never a timer: the store can sleep until then. */
  wake(at) {
    const p = (this.waking || Promise.resolve()).catch(() => {}).then(async () => {
      const cur = await this.ctx.storage.getAlarm();
      if (!cur || cur > at) await this.ctx.storage.setAlarm(at);
    });
    this.waking = p;
    return p;
  }

  // ---- group-code guessing (#223), on the object named GROUP_GATE only: misses per network key and hour
  /** May this network look up another group code? (Only lookups that found no group are counted.) */
  groupTry(ipKey, max, now = Date.now()) {
    const used = (k) => { const r = [...this.sql.exec('SELECT n, until FROM limits WHERE k = ?', k)][0]; return r && r.until >= now ? r.n : 0; };
    const mine = used('gm:' + ipKey);
    return mine < max && !(mine >= GROUP_MISSES_BEFORE_ALL && used('gm:all') >= GROUP_MISSES_ALL_PER_HOUR);
  }

  /** Count one lookup that found no group. */
  groupMiss(ipKey) {
    this.allow('gm:' + ipKey, Number.MAX_SAFE_INTEGER, 3600e3);
    this.allow('gm:all', Number.MAX_SAFE_INTEGER, 3600e3);
  }

  netAllow(what, ipKey) { return this.allow(`${what}:${ipKey}`, NET_PER_HOUR[what], 3600e3); }

  kvGet(k) { return [...this.sql.exec('SELECT v FROM kv WHERE k = ?', k)][0]?.v ?? null; }
  kvSet(k, v) { this.sql.exec('INSERT OR REPLACE INTO kv VALUES (?, ?)', k, String(v)); }

  // ---- app error notes (#317), on the object named CLIENT_ERRORS only (worker/clienterrors.js)
  clientError(note, hash, ipKey, now = Date.now()) {
    if (!this.allow('ce:' + ipKey, NOTES_PER_NETWORK_PER_DAY, 86400e3)) return { error: 'too_many' };
    return addClientError(this.sql, note, hash, now, () => this.allow('cen:' + ipKey, NEW_KINDS_PER_NETWORK_PER_DAY, 86400e3));
  }

  clientErrors(dayText) { return clientErrorsOn(this.sql, dayText); }

  // ---- security policy reports (#323), on the same object (worker/cspreports.js)
  cspReport(reports, ipKey, now = Date.now()) {
    for (const r of reports) {
      if (!this.allow('csp:' + ipKey, REPORTS_PER_NETWORK_PER_DAY, 86400e3)) return { error: 'too_many' };
      addCspReport(this.sql, r, now);
    }
    return { ok: true };
  }

  cspReports(dayText) { return cspReportsOn(this.sql, dayText); }

  /** "How was it?" answers as counts per local date. No identity is stored; the network key only feeds the rate limit. */
  addFeedback(f, ipKey) {
    if (!this.allow('fb:' + ipKey, FEEDBACK_PER_NETWORK_PER_DAY, 86400e3)) return { error: 'too_many' };
    const row = [...this.sql.exec('SELECT ratings, tags FROM feedback WHERE day = ?', f.day)][0];
    const next = addFeedbackCounts(row && { ratings: JSON.parse(row.ratings), tags: JSON.parse(row.tags) }, f);
    this.sql.exec('INSERT OR REPLACE INTO feedback VALUES (?, ?, ?)', f.day, JSON.stringify(next.ratings), JSON.stringify(next.tags));
    return { ok: true };
  }

  feedback(sinceDay) {
    return [...this.sql.exec('SELECT day, ratings, tags FROM feedback WHERE day >= ? ORDER BY day', sinceDay)]
      .map((r) => ({ day: r.day, ratings: JSON.parse(r.ratings), tags: JSON.parse(r.tags) }));
  }

  allow(key, n, windowMs) {
    const now = Date.now();
    this.sql.exec('DELETE FROM limits WHERE until < ?', now);
    const r = [...this.sql.exec('SELECT n, until FROM limits WHERE k = ?', key)][0];
    if (!r || r.until < now) {
      this.sql.exec('INSERT OR REPLACE INTO limits VALUES (?, 1, ?)', key, now + windowMs);
      this.wake(now + Math.max(windowMs + 1, 3600e3)).catch((e) => console.error('clean-up alarm not set', e?.message || e));
      return true;
    }
    if (r.n >= n) return false;
    this.sql.exec('UPDATE limits SET n = n + 1 WHERE k = ?', key);
    return true;
  }

  // Each upload is stored as one row in "pending"; every few minutes they are added into the totals, which are
  // kept in 1 km bands. Few storage writes, and nothing is lost if the object is unloaded in between.
  load() {
    const t = { runs: {}, cells: {}, days: 0, old: 0, builds: {}, daily: {}, waits: {} };
    for (const r of this.sql.exec('SELECT k, v FROM buckets')) {
      const v = JSON.parse(r.v);
      if (r.k === 'meta') { t.runs = v.runs; t.days = v.days; t.old = v.old ?? v.days; t.builds = v.builds || {}; } else if (r.k === 'daily') t.daily = v; else if (r.k === 'waits') t.waits = v; else Object.assign(t.cells, v);
    }
    return t;
  }

  pendingRows() {
    return [...this.sql.exec('SELECT id, v FROM pending ORDER BY id')].map((r) => {
      const v = JSON.parse(r.v);
      return { id: r.id, s: { build: v.build || '', runs: new Set(v.runs), cells: new Set(v.cells), day: v.day, on: v.on ?? null, waits: v.waits || [] } };
    });
  }

  async addDay(s, ipKey) {
    if (!this.allow('ip:' + ipKey, MAP_HELP_PER_NETWORK_PER_DAY, 86400e3)) return { error: 'too_many' };
    // squares one network may add per day (#224): beyond the budget the upload keeps its runs and day, not its squares
    if (s.cells.size) {
      const used = Number([...this.sql.exec('SELECT n FROM limits WHERE k = ? AND until >= ?', 'cells:' + ipKey, Date.now())][0]?.n || 0);
      const room = Math.max(0, MAX_NET_CELLS_PER_DAY - used);
      if (s.cells.size > room) s = { ...s, cells: new Set([...s.cells].slice(0, room)) };
      if (s.cells.size) {
        if (used) this.sql.exec('UPDATE limits SET n = n + ? WHERE k = ?', s.cells.size, 'cells:' + ipKey);
        else this.sql.exec('INSERT OR REPLACE INTO limits VALUES (?, ?, ?)', 'cells:' + ipKey, s.cells.size, Date.now() + 86400e3);
      }
    }
    this.sql.exec('DELETE FROM seen WHERE at <= ?', Date.now() - SEEN_KEEP_MS);
    if ([...this.sql.exec('SELECT key FROM seen WHERE key = ?', s.key)].length) return { ok: true, duplicate: true };
    this.sql.exec('INSERT INTO seen VALUES (?, ?)', s.key, Date.now());
    await this.liveBuild(s.resort);
    this.sql.exec('INSERT INTO pending (v) VALUES (?)', JSON.stringify({ build: s.build || undefined, runs: [...s.runs], cells: [...s.cells], day: s.day, on: s.on ?? null, waits: s.waits?.length ? s.waits : undefined }));
    await this.wake(Date.now() + 5 * 60e3);
    return { ok: true };
  }

  /** The live map's build stamp ('' for a map without one), from R2 or, for a map not in R2, the served file. Asked at
   *  most once an hour (every LIVE_BUILD_RETRY_MS after a failed read, keeping the last stamp); an R2 file is read again
   *  only when its etag has changed. */
  async liveBuild(id, now = Date.now()) {
    const c = JSON.parse(this.kvGet('liveBuild') || '{}');
    if (now - (c.at || 0) < (c.failed ? LIVE_BUILD_RETRY_MS : LIVE_BUILD_TTL_MS)) return c.build || '';
    const r2 = inR2(id) && this.env?.MAPS;
    let etag = '', build = null, why = 'map not read';
    try {
      const head = r2 ? await this.env.MAPS.head(`data/${id}/resort.json`) : null;
      etag = head?.etag || '';
      if (r2 && !head) build = '';
      else if (etag && etag === c.etag) build = c.build || '';
      else {
        const map = await loadMap(this.env, id);
        if (map) build = buildOf(map);
      }
    } catch (e) {
      why = e?.message || e;
    }
    if (build == null) {
      console.error('live map build not read', id, why);
      this.kvSet('liveBuild', JSON.stringify({ ...c, at: now, failed: true }));
      return c.build || '';
    }
    this.kvSet('liveBuild', JSON.stringify({ at: now, etag, build }));
    return build;
  }

  cachedBuild() { return JSON.parse(this.kvGet('liveBuild') || '{}').build || ''; }

  async alarm() {
    this.addPending();
    this.sweep();
    const due = this.sweepDue();
    if (due) await this.wake(due);
  }

  /** Add the waiting uploads into the totals. */
  addPending() {
    const rows = this.pendingRows();
    if (!rows.length) return;
    const t = this.load(), bands = new Set(), live = this.cachedBuild();
    const band = cellBand;
    for (const { s } of rows) { addSummary(t, s, live); for (const c of s.cells) bands.add(band(c)); }
    this.sql.exec('INSERT OR REPLACE INTO buckets VALUES (?, ?)', 'meta', JSON.stringify({ runs: t.runs, days: t.days, old: t.old, builds: t.builds }));
    // per-day totals for the on-map share (#112): small (one row of three numbers per day), rewritten whole
    this.sql.exec('INSERT OR REPLACE INTO buckets VALUES (?, ?)', 'daily', JSON.stringify(t.daily));
    // usual lift waits: counts per lift and hour (src/waits.js), small, rewritten whole
    if (rows.some(({ s }) => s.waits.length)) this.sql.exec('INSERT OR REPLACE INTO buckets VALUES (?, ?)', 'waits', JSON.stringify(t.waits));
    for (const b of bands) {
      const part = {};
      for (const [c, n] of Object.entries(t.cells)) if (band(c) === b) part[c] = n;
      this.sql.exec('INSERT OR REPLACE INTO buckets VALUES (?, ?)', 'b' + b, JSON.stringify(part));
    }
    this.sql.exec('DELETE FROM pending WHERE id <= ?', rows[rows.length - 1].id);
  }

  heat(live = this.cachedBuild()) {
    const t = this.load();
    for (const { s } of this.pendingRows()) addSummary(t, s, live);
    return publicTotals(t);
  }

  /** Usual lift waits (lifts and hours at least K_ANON ski days reached) and `now`: live waits from the last half hour. */
  liftWaits(now = Date.now()) {
    const t = this.load();
    for (const { s } of this.pendingRows()) addSummary(t, s);
    const rows = [...this.sql.exec('SELECT at, k, min, key, net FROM live WHERE at >= ?', now - LIVE_WINDOW_S * 1000)];
    return { ...publicLiftWaits(t), now: liveNow(rows, now) };
  }

  /** One live wait, sent as a skier boards. Kept LIVE_KEEP_S; a phone's repeat for the same lift within 4 minutes is dropped. */
  async addLive(row, ipKey, now = Date.now()) {
    if (!this.allow('live:' + ipKey, 120, 86400e3)) return { error: 'too_many' };
    this.sql.exec('DELETE FROM live WHERE at <= ?', now - LIVE_KEEP_S * 1000);
    if ([...this.sql.exec('SELECT at FROM live WHERE key = ? AND k = ? AND at >= ?', row.key, row.k, now - 240e3)].length) return { ok: true, duplicate: true };
    this.sql.exec('INSERT INTO live (at, k, min, key, net) VALUES (?, ?, ?, ?, ?)', now, row.k, row.min, row.key, ipKey);
    await this.wake(now + LIVE_KEEP_S * 1000);
    return { ok: true };
  }

  /** `r.dev` must already be the per-mountain hash of the phone's install id (see worker/index.js), or ''. */
  addReport(r, ipKey) {
    if (!this.allow('rep:' + ipKey, 10, 86400e3)) return { error: 'too_many' };
    this.sql.exec('INSERT INTO reports (at, kind, x, y, ref, name, text, dev, near, run, lat, lon, should, scale, about, build) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      r.at, r.kind, r.x, r.y, r.ref, r.name, r.text, r.dev || null, r.near ?? null, r.run ?? null, r.lat ?? null, r.lon ?? null, r.should ?? null, r.scale ?? null, r.about ?? null, r.build || null);
    return { ok: true };
  }

  /** The public list: never the install-id hash or the reporter's distance from the spot; place to about 20 m and
   *  time to the day (publicReport). */
  reports() {
    return [...this.sql.exec('SELECT id, at, kind, x, y, ref, name, text, status, lat, lon, should, scale, about FROM reports ORDER BY id DESC LIMIT 500')].map(publicReport);
  }

  /** Reports young enough to count towards a confidence score, with the fields scoring needs (kept inside the server).
   *  The newest 5,000 when there are more (scoring sorts them by time itself). */
  scoringReports(now) {
    return [...this.sql.exec('SELECT id, at, kind, x, y, ref, name, text, status, dev, near, run, lat, lon, should, scale, about, build FROM reports WHERE at >= ? ORDER BY id DESC LIMIT 5000',
      now - CONFIDENCE.fadeDays * 86400e3)];
  }

  /** The scored problem list (worker/confidence.js). Public: counts and reasons only, nothing that identifies a phone. */
  async problems(id, now = Date.now(), exact = false) {
    const live = await this.liveBuild(id, now);
    const heat = this.heat(live);
    const problems = scoreProblems(this.scoringReports(now), heat, now, live);
    // public: place to about 20 m and the newest report's time to the day; the daily email asks for the exact values
    return { days: heat.days, k: heat.k, confidence: CONFIDENCE, problems: exact ? problems : problems.map(publicProblem) };
  }

  // ---- daily digest (worker/digest.js). On a mountain's object: the reports not yet emailed.
  async digestPart(now = Date.now(), id = '') {
    const sent = Number(this.kvGet('digestSent') || 0);
    // the first digest for a mountain sends only the last two days, not every report made before the email existed
    const since = this.kvGet('digestSent') == null ? now - 2 * 86400e3 : 0;
    const reports = [...this.sql.exec('SELECT id, at, kind, x, y, ref, name, text, near, run, lat, lon, should, scale, about FROM reports WHERE id > ? AND at >= ? ORDER BY id', sent, since)];
    const p = await this.problems(id, now, true);
    const heat = this.heat();
    // heat: the public map-help counts (only what K_ANON or more ski days reached), for the email's map-help part
    return { reports, problems: p.problems, days: p.days, heat, maxId: reports.length ? reports[reports.length - 1].id : sent };
  }

  digestSent(maxId) {
    if (maxId > Number(this.kvGet('digestSent') || 0)) this.kvSet('digestSent', maxId);
  }

  // ---- on the DIGEST_INDEX object only: which mountains have reports waiting, and the day of the last digest
  digestNote(resort, at) {
    this.sql.exec('INSERT OR REPLACE INTO digest_due VALUES (?, ?)', resort, at);
  }

  digestDue(today, now = Date.now()) {
    if (this.kvGet('lastDigestDay') === today) return { sentToday: true, resorts: [] };
    // a claim younger than 10 minutes means another run is sending right now
    const claim = Number(this.kvGet('digestClaim') || 0);
    if (claim && now - claim < 600000) return { sentToday: false, busy: true, resorts: [] };
    this.kvSet('digestClaim', now);
    return { sentToday: false, resorts: [...this.sql.exec('SELECT resort FROM digest_due ORDER BY at')].map((r) => r.resort) };
  }

  digestRelease() { this.kvSet('digestClaim', 0); }

  /** Clears the mountains just handled (only reports noted before `before`), and records the day when one was sent. */
  digestDone(resorts, sentDay, before) {
    for (const r of resorts) this.sql.exec('DELETE FROM digest_due WHERE resort = ? AND at <= ?', r, before);
    // only the run's final call frees the day's claim (clearing leftovers mid-run must not let a second run in)
    if (sentDay) { this.kvSet('lastDigestDay', sentDay); this.kvSet('digestClaim', 0); }
  }
}
