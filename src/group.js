// Client for a private group room (WebSocket to the Cloudflare Durable Object).
export async function createGroup() {
  const res = await fetch('/api/groups', { method: 'POST' });
  if (res.status === 402) { const e = new Error('Creating a group needs a pass. Joining a friend\'s group is free.'); e.pass = true; throw e; }
  if (res.status === 409 || res.status === 429) throw new Error('You have made several groups already. Close one, or try again later.');
  if (!res.ok) throw new Error('Could not create a group. Check your connection.');
  return (await res.json()).code;
}

const KEYS = 'weski:groupkeys';
const KEEP_MS = 7 * 24 * 60 * 60 * 1000; // a week's trip with days off: the creator stays the creator
function saveKeys(all) { try { localStorage.setItem(KEYS, JSON.stringify(all)); } catch { /* private mode */ } }
function keys() {
  let all;
  try { all = JSON.parse(localStorage.getItem(KEYS)) || {}; } catch { return {}; }
  const now = Date.now(), old = Object.keys(all).filter((c) => !(now - all[c]?.at < KEEP_MS));
  for (const c of old) delete all[c];
  if (old.length) saveKeys(all);
  return all;
}
function keepKey(code, me) {
  const all = keys();
  if (me) all[code] = { ...me, at: Date.now() }; else delete all[code];
  saveKeys(all);
}
/** Does this device still keep what is saved? If not, a pause or "left" in another window may be missing from it. */
function canSave() { try { localStorage.setItem('weski:try', '1'); localStorage.removeItem('weski:try'); return true; } catch { return false; } }
// a key not used for a week goes when the app starts or comes back to the front, also when no group is opened
keys();
globalThis.document?.addEventListener('visibilitychange', keys);

const BACK_MS = 10000; // going back into a group takes less than this, or has failed
const ROUTINE = ['pos', 'ping', 'share']; // sent by the app itself, or said again on going in: nothing the person did is lost

export class GroupClient {
  /** handlers: {state(s), sharing(on), saved(), status('connecting'|'online'|'offline'), error(msg, code), ended(reason)}
   *  sharing(on): another window of the app changed it; saved(): the choice last saved on this device by any window,
   *  'left' when the person left the group in another one, null when nothing can be saved here */
  constructor(code, profile, handlers, resort = null) {
    this.code = code.toUpperCase();
    this.resort = resort; // the mountain this phone is on, recorded by the server if the group has none yet
    this.profile = profile;
    this.h = handlers;
    this.ws = null;
    this.stopped = false;
    this.since = Date.now(); // when the person went in
    this.retry = 0;
    this.sharing = false;
    this.agreed = false; // the group has shown our own choice back to us: a different one after that was made in another window
    this.lastPos = null;
    this.me = keys()[this.code] || null;
    this.connect();
    this._vis = () => { if (document.visibilityState === 'visible' && !this.stopped && (!this.ws || this.ws.readyState > 1)) this.connect(); };
    document.addEventListener('visibilitychange', this._vis);
    window.addEventListener('online', this._vis);
    this._saved = (e) => {                        // only other windows' changes arrive here
      if (e.key !== 'weski:group') return;
      // left there, or closed by the creator: then the group says so itself in a moment
      if (this.h.saved?.() === 'left') { this.away = Date.now(); this.lookAgain(); return; }
      if (this.away) { this.since = this.away; this.away = 0; } // left and then back in, in another window
      this.heed();
    };
    window.addEventListener('storage', this._saved);
  }

  get id() { return this.me?.id || this.profile.id; }

  hello() { return { t: 'hello', ...this.profile, id: this.id, key: this.me?.key || '' }; }

  connect() {
    clearTimeout(this.timer);
    if (this.stopped) return;
    this.h.status?.('connecting');
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${location.host}/api/groups/${this.code}/ws`);
    this.ws = ws;
    ws.onopen = () => {
      this.retry = 0;
      this.kept = this.rejoined = false;
      this.backBy = 0;
      const last = this.h.saved?.();
      if (last === 'left') { this.end('left'); return; }
      this.join(last);
      this.h.status?.('online');
      clearInterval(this.ping);
      this.ping = setInterval(() => this.send({ t: 'ping' }), 25000);
    };
    ws.onmessage = (ev) => {
      if (this.ws !== ws) return;                  // stopped
      let m;
      try { m = JSON.parse(ev.data); } catch { return; }
      if (m.t === 'state') {
        if (this.me && !this.kept) { this.kept = true; keepKey(this.code, this.me); }
        this.skew = Date.now() - m.now; // compare server timestamps against this phone's clock
        const mine = m.members?.find((x) => x.id === this.id);
        if (mine) this.backBy = 0;
        if (mine?.sharing && this.h.saved?.() === false) {
          // an older "on" that got there last, or another window's new one that is not saved yet: look again shortly
          this.lookAgain();
        }
        else if (mine && !!mine.sharing === this.sharing) this.agreed = true;
        else if (mine && this.agreed) this.follow(!!mine.sharing);
        this.h.state?.(m);
      } else if (m.t === 'closed') this.end('closed');
      else if (m.t === 'reported') this.h.reported?.(m.id);
      else if (m.t === 'joined') { this.me = { id: m.id, key: m.key }; keepKey(this.code, this.me); }
      else if (m.t === 'error') {
        if (['not_found', 'full', 'bad_name', 'bad_id', 'removed'].includes(m.code)) this.end(m.code, m.message);
        else if (m.code === 'not_joined') this.notJoined(m);
        else this.h.error?.(m.message, m.code);
      }
    };
    ws.onclose = () => {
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

  /** Go into the group with the choice saved last on this device (changed in another window while we were away), or ours. */
  join(last, act) {
    this.agreed = false;
    if (typeof last === 'boolean') this.follow(last);
    this.send({ ...this.hello(), resort: this.resort });
    if (act) this.send(act);
    // The room keeps a member's last choice: say ours each time, then re-send the latest fix.
    this.send({ t: 'share', on: this.sharing });
    if (this.sharing && this.lastPos) this.send({ t: 'pos', ...this.lastPos });
  }

  /** Another window's "leave" got there after the person had come back: go in again, once per connection, never switching
   *  sharing on, and only if they came back after pressing "leave" (`left`, by this phone's clock; older apps and servers
   *  do not say). The server returns the message it refused: what the person did is sent once more, before any position,
   *  and the rest is passed over until the group shows us in it. */
  notJoined({ message, code, refused, left }) {
    const last = this.h.saved?.(), first = !this.rejoined && left <= this.since && typeof last === 'boolean' && canSave();
    if (first) { this.rejoined = true; this.backBy = Date.now() + BACK_MS; }
    const handled = refused && !refused.again && Date.now() < this.backBy;
    const act = handled && !ROUTINE.includes(refused.t) && { ...refused, again: true };
    if (first) this.join(last && this.sharing, act); else if (act) this.send(act);
    if (!handled) this.h.error?.(message, code);
  }

  /** Take over a choice made in another window, saying nothing to the group. */
  follow(on) { if (on !== this.sharing) { this.sharing = on; this.h.sharing?.(on); } }

  /** The choice saved last on this device wins, and is said to the group again: an older one of ours may have reached it
   *  after the other window's. */
  heed() {
    const last = this.h.saved?.();
    if (last === 'left') { this.send({ t: 'leave', at: Date.now() }); this.end('left'); }   // in case this window went back in before it knew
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
    this.send(this.hello());
  }

  setMeet(point) { this.send({ t: 'meet', point }); }
  /** build: the stamp of the map the numbers in the list belong to (resort.json `build`). */
  setClosures(list, build) { this.send({ t: 'closures', list, build }); }

  /** The phone keeps its key, so it can come back to the group as the same member. */
  leave() { this.send({ t: 'leave', at: Date.now() }); this.stop(); }
  close() { this.send({ t: 'close' }); }
  /** Creator only: take a member out of the group; they cannot rejoin it. */
  remove(id) { this.send({ t: 'remove', id }); }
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
