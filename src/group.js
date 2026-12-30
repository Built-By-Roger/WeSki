// Client for a private group room (WebSocket to the Cloudflare Durable Object).
import { PHONE, site } from './platform.js';

export async function createGroup() {
  return (await startGroup(false)).code;
}
/** A family group (#534): only after the parent agreed to the notice. {code, pk}: pk makes this phone the parent. */
export const createFamilyGroup = () => startGroup(true);
async function startGroup(family) {
  const res = await fetch('/api/groups', { method: 'POST', ...(family && { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ family: true }) }) });
  if (res.status === 401) { const e = new Error('Creating a group is free, but it needs an account. Sign in here first.'); e.signIn = true; throw e; }
  if (res.status === 403) { const e = new Error('Agree to the notice first, signed in with your own email.'); e.consent = true; throw e; }
  if (res.status === 409 || res.status === 429) throw new Error('You have made several groups already. Close one, or try again later.');
  if (!res.ok) throw new Error('Could not create a group. Check your connection.');
  return res.json();
}

/** A child code as typed or scanned: the group code and the one-time code from the parent's phone ("ABCDEF-GHJKMN"),
 *  or null. */
export function childCode(s) {
  const m = /^([A-HJ-NP-Z2-9]{6})-?([A-HJ-NP-Z2-9]{6})$/.exec(String(s || '').toUpperCase().replace(/[^A-Z0-9-]/g, ''));
  return m ? { code: m[1], invite: m[2] } : null;
}

const KEYS = 'weski:groupkeys';
const KEEP_MS = 7 * 24 * 60 * 60 * 1000; // a week's trip with days off: the creator stays the creator
function saveKeys(all) { try { localStorage.setItem(KEYS, JSON.stringify(all)); } catch { /* private mode */ } }
function keys() {
  let all;
  try { all = JSON.parse(localStorage.getItem(KEYS)) || {}; } catch { return {}; }
  const now = Date.now(), old = Object.keys(all).filter((c) => !(now - all[c]?.at < KEEP_MS));
  const late = Object.values(all).filter((k) => k?.gone && !(now - k.gone < TELL_MS));
  for (const c of old) delete all[c];
  for (const k of late) delete k.gone;
  if (old.length || late.length) saveKeys(all);
  return all;
}
/** me: {id, key} of the member, `since` (the stay the group last told of) and `gone` (when they left, until the group
 *  has confirmed it); what is not given stays as it was. `gone` belongs to its own stay: the newest one counts, and a
 *  newer one starts without it. null forgets the member. */
function keepKey(code, me) {
  const all = keys(), old = me && all[code]?.id === me.id ? all[code] : {};
  if (me?.since > old.since) delete old.gone;
  const later = me?.since < old.since && { since: old.since, gone: old.gone };
  if (me) all[code] = { ...old, ...me, ...later, at: Date.now() }; else delete all[code];
  saveKeys(all);
}
/** The group knows that they left, or they are back in it: nothing to tell any more. */
function told(code) {
  const k = keys()[code];
  if (k?.gone) keepKey(code, { ...k, gone: undefined });
}

function connectTo(code) {
  const server = PHONE ? site().replace(/^http/, 'ws') : `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`;
  return new WebSocket(`${server}/api/groups/${code}/ws`);
}

export const TELL_MS = 3 * 60 * 60 * 1000; // as AWAY_MS in worker/room.js: after that the group no longer shows them anyway
const AGAIN_MS = 15000;
const telling = new Set();
let tellTimer;
/** Tell groups left without a connection that this person left, without joining them again. */
function tellLeft() {
  clearTimeout(tellTimer);
  const left = Object.entries(keys()).filter(([, k]) => k.gone).map(([code]) => code);
  if (left.length) tellTimer = setTimeout(tellLeft, AGAIN_MS);
  for (const code of left) {
    if (telling.has(code)) continue;
    telling.add(code);
    const ws = connectTo(code), giveUp = setTimeout(() => ws.close(), AGAIN_MS - 1000);
    ws.onopen = () => {
      const k = keys()[code];                     // back in the group meanwhile, here or in another window?
      if (k?.gone) ws.send(JSON.stringify({ t: 'gone', id: k.id, key: k.key, since: k.since })); else ws.close();
    };
    ws.onmessage = (ev) => {
      if (JSON.parse(ev.data).code === 'not_found') keepKey(code, null); else told(code);
      ws.close();
    };
    ws.onclose = () => { clearTimeout(giveUp); telling.delete(code); };
    ws.onerror = () => {};
  }
}
// when the app starts or comes back to the front, also when no group is opened; a key not used for a week goes then too
tellLeft();
globalThis.document?.addEventListener('visibilitychange', tellLeft);
globalThis.window?.addEventListener?.('online', tellLeft);

export class GroupClient {
  /** handlers: {state(s), sharing(on), saved(), status('connecting'|'online'|'offline'), error(msg, code), ended(reason)}
   *  sharing(on): another window of the app changed it; saved(): the choice last saved on this device by any window,
   *  'left' when the person left the group in another one, null when nothing can be saved here */
  /** join: {pk} for the parent starting a family group, {invite} for a child joining with the parent's code. */
  constructor(code, profile, handlers, resort = null, join = {}) {
    this.join = join;
    this.code = code.toUpperCase();
    this.resort = resort; // the mountain this phone is on, recorded by the server if the group has none yet
    this.profile = profile;
    this.h = handlers;
    this.ws = null;
    this.stopped = false;
    this.retry = 0;
    this.sharing = false;
    this.agreed = false; // the group has shown our own choice back to us: a different one after that was made in another window
    this.lastPos = null;
    const freshJoin = !!(join.pk || join.invite);
    const { id, key, gone } = freshJoin ? {} : (keys()[this.code] || {});
    this.me = id ? { id, key } : null;
    this.back = !!gone;                           // coming back: a "leave" still on its way means the stay before this one
    told(this.code);
    this.connect();
    this._vis = () => { if (document.visibilityState === 'visible' && !this.stopped && (!this.ws || this.ws.readyState > 1)) this.connect(); };
    document.addEventListener('visibilitychange', this._vis);
    window.addEventListener('online', this._vis);
    this._saved = (e) => {                        // only other windows' changes arrive here
      if (e.key !== 'weski:group') return;
      // left there, or closed by the creator: then the group says so itself in a moment
      if (this.h.saved?.() === 'left') this.lookAgain(); else this.heed();
    };
    window.addEventListener('storage', this._saved);
  }

  get id() { return this.me?.id || this.profile.id; }

  hello() {
    // the parent key and the child code count only for joining the first time: after that the member key does
    const first = !this.me && { ...(this.join.pk && { pk: this.join.pk }), ...(this.join.invite && { invite: this.join.invite }) };
    return { t: 'hello', ...this.profile, id: this.id, key: this.me?.key || '', ...(this.back && { back: true }), ...first };
  }

  connect() {
    clearTimeout(this.timer);
    if (this.stopped) return;
    this.h.status?.('connecting');
    const ws = this.ws = connectTo(this.code);
    ws.onopen = () => {
      this.retry = 0;
      this.kept = this.agreed = false;
      this.since = undefined;
      const last = this.h.saved?.();
      if (last === 'left') { this.end('left'); return; }
      if (typeof last === 'boolean') this.follow(last);   // changed in another window while we were away
      this.send({ ...this.hello(), resort: this.resort });
      // The room keeps a member's last choice: say ours each time, then re-send the latest fix.
      this.send({ t: 'share', on: this.sharing });
      if (this.sharing && this.lastPos) this.send({ t: 'pos', ...this.lastPos });
      this.h.status?.('online');
      clearInterval(this.ping);
      this.ping = setInterval(() => this.send({ t: 'ping' }), 25000);
    };
    ws.onmessage = (ev) => {
      if (this.ws !== ws) return;                  // stopped
      let m;
      try { m = JSON.parse(ev.data); } catch { return; }
      if (m.t === 'state') {
        if (this.me && !this.kept) { this.kept = true; keepKey(this.code, { ...this.me, since: m.since }); }
        if (m.since) { this.since = m.since; this.back = false; } // not in the group just now: the last stay we know of
        this.skew = Date.now() - m.now; // compare server timestamps against this phone's clock
        const mine = m.members?.find((x) => x.id === this.id);
        if (mine?.sharing && this.h.saved?.() === false) {
          // an older "on" that got there last, or another window's new one that is not saved yet: look again shortly
          this.lookAgain();
        }
        else if (mine && !!mine.sharing === this.sharing) this.agreed = true;
        else if (mine && this.agreed) this.follow(!!mine.sharing);
        this.h.state?.(m);
      } else if (m.t === 'closed') this.end('closed');
      else if (m.t === 'reported') this.h.reported?.(m.id);
      else if (m.t === 'joined') { this.me = { id: m.id, key: m.key }; this.join = {}; keepKey(this.code, this.me); }
      else if (m.t === 'invite') this.h.invite?.(m);

      else if (m.t === 'error') {
        if (['not_found', 'full', 'bad_name', 'bad_id', 'removed', 'bad_invite', 'not_open'].includes(m.code)) this.end(m.code, m.message);
        else this.h.error?.(m.message, m.code);
      }
    };
    ws.onclose = (ev) => {
      if (ev?.reason === 'left') told(this.code);
      clearInterval(this.ping);
      if (this.stopped || this.ws !== ws) return;
      this.h.status?.('offline');
      this.timer = setTimeout(() => this.connect(), Math.min(15000, 1000 * 2 ** this.retry++));
    };
    ws.onerror = () => {};
  }

  send(msg) {
    if (this.ws?.readyState === 1) { this.ws.send(JSON.stringify(msg)); return true; }
    return false;
  }

  /** Take over a choice made in another window, saying nothing to the group. */
  follow(on) { if (on !== this.sharing) { this.sharing = on; this.h.sharing?.(on); } }

  /** The choice saved last on this device wins, and is said to the group again: an older one of ours may have reached it
   *  after the other window's. */
  heed() {
    const last = this.h.saved?.();
    // in case this window went back in before it knew; `since` is the stay it means, so a late one ends no newer stay
    if (last === 'left') { this.sayLeft(this.since); this.end('left'); }
    if (typeof last !== 'boolean') return;
    this.follow(last);
    this.setSharing(last);
  }

  lookAgain() { clearTimeout(this.again); this.again = setTimeout(() => this.heed(), 1000); }

  setSharing(on, clear = false) {
    if (on !== this.sharing) this.agreed = false;   // the group does not answer a choice it already has
    this.sharing = on;
    this.send({ t: 'share', on, clear });
  }

  sendPos(pos) {
    this.lastPos = pos;
    if (this.sharing) this.send({ t: 'pos', ...pos });
  }

  updateProfile(profile) {
    this.profile = profile;
    this.since = undefined;                       // after leaving in another window, this hello starts a new stay
    this.send(this.hello());
  }

  setMeet(point) { this.send({ t: 'meet', point }); }
  /** build: the stamp of the map the numbers in the list belong to (resort.json `build`). */
  setClosures(list, build) { this.send({ t: 'closures', list, build }); }

  /** The newest stay in the group this phone knows of: another window may have heard of a newer one. */
  stay() {
    const k = keys()[this.code];
    return Math.max(this.since || 0, (k && k.id === this.id && k.since) || 0) || undefined;
  }

  /** Say "leave", and keep it until the group confirms it: an open connection may have lost its signal already.
   *  stay: the one that is kept as left. */
  sayLeft(since, stay = since) {
    if (this.me && stay) keepKey(this.code, { ...this.me, since: stay, gone: Date.now() });
    clearTimeout(tellTimer);                      // also for what another window, closed by now, has kept
    tellTimer = setTimeout(tellLeft, AGAIN_MS);
    this.send({ t: 'leave', since });
  }

  /** The phone keeps its key, so it can come back to the group as the same member. */
  leave() { this.sayLeft(this.since && this.stay(), this.stay()); this.stop(); }
  close() { this.send({ t: 'close' }); }
  /** Creator only: take a member out of the group; they cannot rejoin it. */
  remove(id) { this.send({ t: 'remove', id }); }
  /** Family groups, the parent only: ask for a child code (it arrives as handlers.invite), let someone waiting in. */
  invite() { return this.send({ t: 'invite' }); }
  approve(id) { this.send({ t: 'approve', id }); }
  /** Any member: from now on neither of the two sees the other in this group. */
  block(id) { this.send({ t: 'block', id }); }
  /** Any member: report another to us (emailed by the server). why: name | tracking | harassment | other. */
  report(id, why, note) { return this.send({ t: 'report', id, why, note }); }

  end(reason, message) {
    if (!['full', 'bad_name', 'left'].includes(reason)) keepKey(this.code, null); // after those the member can still come back
    this.stop();
    this.h.ended?.(reason, message);
  }

  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    clearTimeout(this.again);
    clearInterval(this.ping);
    document.removeEventListener('visibilitychange', this._vis);
    window.removeEventListener('online', this._vis);
    window.removeEventListener('storage', this._saved);
    const ws = this.ws;
    this.ws = null;
    setTimeout(() => { try { ws?.close(); } catch { /* ignore */ } }, 150);
  }
}
