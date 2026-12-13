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
// a key not used for a week goes when the app starts or comes back to the front, also when no group is opened
keys();
globalThis.document?.addEventListener('visibilitychange', keys);

export class GroupClient {
  /** handlers: {state(s), status('connecting'|'online'|'offline'), error(msg, code), ended(reason)} */
  constructor(code, profile, handlers, resort = null) {
    this.code = code.toUpperCase();
    this.resort = resort; // the mountain this phone is on, recorded by the server if the group has none yet
    this.profile = profile;
    this.h = handlers;
    this.ws = null;
    this.stopped = false;
    this.retry = 0;
    this.sharing = false;
    this.lastPos = null;
    this.me = keys()[this.code] || null;
    this.connect();
    this._vis = () => { if (document.visibilityState === 'visible' && !this.stopped && (!this.ws || this.ws.readyState > 1)) this.connect(); };
    document.addEventListener('visibilitychange', this._vis);
    window.addEventListener('online', this._vis);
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
      this.kept = false;
      this.send({ ...this.hello(), resort: this.resort });
      // Restore our sharing choice after a reconnect, and re-send the latest fix.
      if (this.sharing) {
        this.send({ t: 'share', on: true });
        if (this.lastPos) this.send({ t: 'pos', ...this.lastPos });
      }
      this.h.status?.('online');
      clearInterval(this.ping);
      this.ping = setInterval(() => this.send({ t: 'ping' }), 25000);
    };
    ws.onmessage = (ev) => {
      let m;
      try { m = JSON.parse(ev.data); } catch { return; }
      if (m.t === 'state') {
        if (this.me && !this.kept) { this.kept = true; keepKey(this.code, this.me); }
        this.skew = Date.now() - m.now; // compare server timestamps against this phone's clock
        this.h.state?.(m);
      } else if (m.t === 'closed') this.end('closed');
      else if (m.t === 'reported') this.h.reported?.(m.id);
      else if (m.t === 'joined') { this.me = { id: m.id, key: m.key }; keepKey(this.code, this.me); }
      else if (m.t === 'error') {
        if (['not_found', 'full', 'bad_name', 'bad_id', 'removed'].includes(m.code)) this.end(m.code, m.message);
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

  setSharing(on, clear = false) {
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
  leave() { this.send({ t: 'leave' }); this.stop(); }
  close() { this.send({ t: 'close' }); }
  /** Creator only: take a member out of the group; they cannot rejoin it. */
  remove(id) { this.send({ t: 'remove', id }); }
  /** Any member: from now on neither of the two sees the other in this group. */
  block(id) { this.send({ t: 'block', id }); }
  /** Any member: report another to us (emailed by the server). why: name | tracking | harassment | other. */
  report(id, why, note) { return this.send({ t: 'report', id, why, note }); }

  end(reason, message) {
    if (!['full', 'bad_name'].includes(reason)) keepKey(this.code, null); // after those two the member can still come back
    this.stop();
    this.h.ended?.(reason, message);
  }

  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    clearInterval(this.ping);
    document.removeEventListener('visibilitychange', this._vis);
    window.removeEventListener('online', this._vis);
    const ws = this.ws;
    this.ws = null;
    setTimeout(() => { try { ws?.close(); } catch { /* ignore */ } }, 150);
  }
}
