// Powder alerts on the phone (issue #1020, docs/POWDER_ALERTS.md). The choices stay on this phone (prefs "powder"). With the
// evening notification off, the phone checks the picked mountains when the app is opened (check); with it on, the server
// gets this browser's notification address, the mountains and the amount (worker/powder.js) and does the checking.
import { getLang, t } from './i18n.js';
import { localTime } from './badges.js';
import { amountFor, decide, nextMorning, snowByMorning, MAX_MOUNTAINS } from './powder.js';

export const WORDS_CACHE = 'weski-push', WORDS_KEY = '/__sw/powder';   // the same names as in public/sw.js
const CHECK_EVERY_MS = 3 * 3600e3;
const SEND_WAIT_MS = 1200;
const HOUR = 3600e3;

/** Hours since this forecast was fetched from the weather service: on the phone, plus its age when the server's copy was old. */
export const ageOf = (w, now) => (now - w.at) / HOUR + (Number.isFinite(w.ageHours) ? w.ageHours : 0);
const keyBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const sameKey = (buf, bytes) => !!buf && buf.byteLength === bytes.length && new Uint8Array(buf).every((b, i) => b === bytes[i]);

/**
 * ctx: {prefs, units(), pass(), signedIn(), known(): has the server answered about the account, pushKey(): the server's
 * public key or null (in a phone app: true when it has that app's key), supported(): can this browser or app get notifications here,
 * native: the phone app's own notifications (window.SkiWithMePush in ios-beta/native.js), none in a browser, post(url, body), list(): the Forecast's mountains
 * that can be followed, load(resort): {weather, history}, free(): is the start screen clear for a line, show(alerts), changed()}.
 */
export function createPowder(ctx) {
  const { prefs, native } = ctx;
  let checkedAt = 0, checking = false, timer = 0, busy = false, sends = 0;
  const raw = () => ({ on: false, ids: [], cms: {}, last: {}, push: false, ...prefs.get('powder', {}) });
  // srv in there: the server may hold a record of this phone. It stays true until the server has answered that it is gone.
  const save = (patch) => prefs.set('powder', { ...raw(), ...patch });

  /** {on, push, cm, cms, ids}: only mountains still on the Forecast list count. cms: {id: amount} where it is not `cm`. */
  function state() {
    const s = raw(), listed = new Set(ctx.list().map((r) => r.id));
    const cm = amountFor(s.cm, ctx.units()), ids = s.ids.filter((id) => listed.has(id)).slice(0, MAX_MOUNTAINS);
    const cms = Object.fromEntries(ids.filter((id) => Number.isFinite(s.cms[id])).map((id) => [id, amountFor(s.cms[id], ctx.units())]).filter(([, v]) => v !== cm));
    return { on: !!s.on, push: !!s.push, cm, cms, ids };
  }

  /** Is the evening notification possible here? Without the server's key, or in an app built without it, its switch is not shown. */
  const offered = () => !!ctx.pushKey() && ctx.supported();

  const ask = () => (native ? native.ask() : Notification.requestPermission());
  const permission = async () => (native ? native.permission() : Notification.permission);

  const mine = (s) => ctx.list().filter((r) => s.ids.includes(r.id));
  const namesOf = (s) => Object.fromEntries(mine(s).map((r) => [r.id, r.name]));

  /** What the server needs to reach this phone app. The phone shows the message without starting the app, so the server
   *  writes it, from this text in the app's language; it adds the snow and the day. */
  async function appAddress(s) {
    const token = await native.token(t('Powder alerts'));
    return token && { app: { platform: native.platform, token, words: { title: t('Powder alert'), line: t('{0}: about {1} of new snow by 9 am on {2}', '{0}', '{1}', '{2}'), lang: getLang(), units: ctx.units(), names: namesOf(s) } } };
  }

  async function subscription(make) {
    const reg = await navigator.serviceWorker.ready;
    const key = keyBytes(ctx.pushKey());
    let sub = await reg.pushManager.getSubscription();
    if (sub && !sameKey(sub.options?.applicationServerKey, key)) { await sub.unsubscribe(); sub = null; }
    return sub || (make ? reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }) : null);
  }

  /** The text a notification is put together from, kept where the service worker can read it: in the app's language. */
  async function keepWords() {
    const s = state();
    const words = { title: t('Powder alert'), line: t('{0}: about {1} of new snow by tomorrow morning', '{0}', '{1}'), today: t('{0}: about {1} of new snow by this morning', '{0}', '{1}'), other: t('A mountain you follow'), units: ctx.units(),
      names: namesOf(s), zones: Object.fromEntries(mine(s).map((r) => [r.id, r.tz])) };
    await (await caches.open(WORDS_CACHE)).put(WORDS_KEY, new Response(JSON.stringify(words), { headers: { 'content-type': 'application/json' } }));
  }

  /** Have the server delete what it holds; without signal it is still owed, and sync() asks again. */
  async function takeBack() {
    const n = sends, r = await ctx.post('/api/powder/off').catch(() => null);
    if (r?.ok && n === sends) save({ srv: false });
    return r;
  }

  /** Give the server this phone's choices, or take them back when nothing is to be sent. Resolves to its answer. */
  async function send(make = false) {
    const s = state();
    if (!s.on || !s.ids.length) return takeBack();
    let to;
    if (native) to = await appAddress(s);
    else { const sub = await subscription(make); to = sub && { sub: sub.toJSON() }; }
    if (!to) return { ok: false, error: 'no_subscription' };
    if (!native) await keepWords();
    sends++;
    save({ srv: true });
    return ctx.post('/api/powder', { ...to, ids: s.ids, cm: s.cm, ...(Object.keys(s.cms).length ? { cms: s.cms } : {}) });
  }
  function sendSoon() {
    if (!raw().push) return;
    clearTimeout(timer);
    timer = setTimeout(() => { send().catch(() => { /* no signal: sent again at the next start (sync) */ }); }, SEND_WAIT_MS);
  }

  /** Stop the notifications on this phone and on the server. */
  async function stopPush() {
    clearTimeout(timer);
    save({ push: false });
    await Promise.allSettled(native ? [takeBack(), native.stop()] : [
      takeBack(),
      (async () => { const reg = await navigator.serviceWorker?.getRegistration?.(); await (await reg?.pushManager?.getSubscription())?.unsubscribe(); })(),
      (async () => { await caches.delete(WORDS_CACHE); })(),
    ]);
  }

  /** The second switch: '' when done, else 'sign_in', 'no_mountain', 'denied' or 'failed'. Asks for the permission only here. */
  async function setPush(want) {
    if (!want) { await stopPush(); return ''; }
    if (busy || !offered()) return 'failed';
    if (!ctx.signedIn()) return 'sign_in';
    if (!state().ids.length) return 'no_mountain';
    busy = true;
    try {
      if ((await ask()) !== 'granted') return 'denied';
      const r = await send(true);
      if (!r.ok) return r.error === 'signed_out' ? 'sign_in' : 'failed';
      save({ push: true });
      return '';
    } catch { return 'failed'; } finally { busy = false; }
  }

  /** At the start of the app, once the server has answered: register again (addresses change, passes come back), or
   *  switch the notification off here when it can no longer arrive. Without a pass, or with it switched off without
   *  signal, the server's record goes; the choice stays on the phone for the next pass. */
  async function sync() {
    if (!ctx.known()) return;
    const s = raw();
    if (s.push && (!ctx.signedIn() || !offered() || (await permission()) !== 'granted')) { await stopPush(); ctx.changed(); return; }
    if (!s.push || !ctx.pass()) { if (s.srv ?? s.push) await takeBack(); return; }
    const r = await send(true).catch(() => null);
    if (r?.error === 'signed_out') { await stopPush(); ctx.changed(); }
  }

  /** Look at the picked mountains now and show what is news. At most every three hours, and only on a clear start screen. */
  async function check(now = Date.now()) {
    const s = state();
    if (!s.on || s.push || !s.ids.length || !ctx.pass() || checking || now - checkedAt < CHECK_EVERY_MS || !ctx.free()) return;
    checking = true;
    try {
      const found = await Promise.all(ctx.list().filter((r) => s.ids.includes(r.id)).map(async (r) => {
        const got = await ctx.load(r).catch(() => null);
        if (!got) return null;
        const at = localTime(now, r.tz), morning = nextMorning({ date: at.day, hour: Math.floor(at.min / 60) });
        const snow = snowByMorning(got, morning, ageOf(got.weather, now));
        return { r, snow, morning, today: morning === at.day };
      }));
      const cur = raw();
      if (!ctx.free() || !cur.on || cur.push) return;   // the skier went on, or changed it, while the forecasts loaded: next time
      if (found.some((f) => f?.snow)) checkedAt = now;   // no forecast at all (no signal): look again next time
      const last = { ...cur.last }, alerts = [];
      for (const f of found.filter(Boolean)) {
        const d = decide(f.snow, s.cms[f.r.id] ?? s.cm, f.morning, last[f.r.id] ?? null);
        if (d.last) last[f.r.id] = d.last; else delete last[f.r.id];
        if (d.alert) alerts.push({ id: f.r.id, name: f.r.name, cm: f.snow.cm, today: f.today });
      }
      save({ last });
      if (alerts.length) ctx.show(alerts);
    } finally { checking = false; }
  }

  const api = {
    /** 'ios' or 'android' inside a phone app that can be sent notifications. */
    app: native?.platform,
    state, offered, setPush, sync, check,
    setOn(on) {
      checkedAt = 0;
      if (on) { save({ on: true, cm: state().cm }); sendSoon(); return; }
      save({ on: false, last: {} });
      if (raw().push) stopPush();
    },
    /** The amount for every mountain, or for the one with this id. */
    setAmount(cm, id = null) {
      const v = amountFor(cm, ctx.units());
      save(id ? { cms: { ...raw().cms, [id]: v } } : { cm: v, cms: {} });
      checkedAt = 0;
      sendSoon();
    },
    amountOf(id) { const s = state(); return s.cms[id] ?? s.cm; },
    follows(id) { const s = state(); return s.on && s.ids.includes(id); },
    /** The bell at one mountain. With the alerts off, it switches them on for this mountain alone. False: too many. */
    bell(id, want) {
      if (want && !state().on) { save({ on: true, cm: state().cm, ids: [] }); }
      return api.follow(id, want);
    },
    /** Tick or untick a mountain; false when there are already MAX_MOUNTAINS. */
    follow(id, want) {
      const ids = state().ids.filter((x) => x !== id), last = { ...raw().last };
      if (want && ids.length >= MAX_MOUNTAINS) return false;
      if (want) ids.push(id); else delete last[id];
      save({ ids, last });
      checkedAt = 0;
      sendSoon();
      return true;
    },
    /** The Forecast list, the language or the units changed. */
    refresh: sendSoon,
  };
  return api;
}
