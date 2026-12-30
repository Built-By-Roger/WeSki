// Settings that follow the account (#488, owner 2026-12-15). Only light preferences: the rider look and display name,
// language, units and the other on-screen settings, the data-sharing choices, and the start screen's filters (#544). Saved ski days, tracks, positions,
// favourites, the breadcrumb switch (it starts location) and everything else stay on the phone. The server
// (worker/stores.js `Accounts`) keeps one small record per account, cleaned with `cleanSettings` below, so it never holds a key or a value this list does not allow.
// Newest wins: each record carries the time of its last change (`at`), on the phone (`prefs settingsAt`) and on the server.

import { cleanStartFilters } from './filters.js';

export const LANGS = ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'ja', 'ko', 'zh'];
/** The stored record never exceeds this many bytes of JSON (the request body is limited a little above it). */
export const SETTINGS_MAX_BYTES = 1500;
/** The most of the start screen's region choices that follow the account, in bytes of JSON. */
export const START_REGION_BYTES = 500;

const bool = (v) => (typeof v === 'boolean' ? v : undefined);
const oneOf = (list) => (v) => (list.includes(v) ? v : undefined);
// a switch-on time (ms since 1970, between 2017 and 2103) or "off"; an opt-in is on only when the skier switched it on
const stamp = (off) => (v) => (v === off ? off : Number.isInteger(v) && v > 1.5e12 && v < 4.2e12 ? v : undefined);
const AVATAR = /^(boy|girl)-(ski|board)(~([a-z][0-9a-z]){0,24})?$/;
const COLOR = /^#[0-9a-f]{6}$/i;
// display names: what the name field allows (20 characters), without control characters
const cleanName = (v) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim().slice(0, 20) : undefined);

/** The keys that follow the account, each with the check its value must pass. They are the `prefs` keys of the same
 *  name (src/store.js). `profile` keeps only the look, the colour and the name, never the member number (`id`). */
export const SETTINGS = {
  profile: (v) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
    const out = {};
    if (typeof v.avatar === 'string' && AVATAR.test(v.avatar)) out.avatar = v.avatar;
    if (typeof v.color === 'string' && COLOR.test(v.color)) out.color = v.color.toLowerCase();
    const name = cleanName(v.name);
    if (name !== undefined) out.name = name;
    return Object.keys(out).length ? out : undefined;
  },
  lang: oneOf(LANGS),
  units: oneOf(['imperial', 'metric']),
  theme: oneOf(['dark', 'light']),
  maxDiff: (v) => (Number.isInteger(v) && v >= 0 && v <= 3 ? v : undefined),
  uphill: oneOf(['low', 'normal', 'high']),
  voice: bool,
  unofficial: bool,
  fitGroup: bool,
  trackNoteOff: bool,
  showFps: bool,
  fps120: bool,
  landscape: bool,
  smoothEdges: (v) => (v === null ? null : bool(v)),
  // data-sharing choices: map help, lift waits, and whether the map-help question was answered
  contrib: stamp(null),
  contribW: stamp(false),
  contribAsked: stamp(null),
  // the "Find your mountain" filters and order (src/filters.js); a long list of regions stays on the phone, so the
  // record keeps within its size
  startFilters: (v) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
    const f = cleanStartFilters(v);
    if (JSON.stringify(f.region).length > START_REGION_BYTES) f.region = [];
    return f;
  },
};
export const SETTING_KEYS = Object.keys(SETTINGS);
/** The opt-ins: a phone that has not passed the age check takes only "off" for these from the account. */
export const OPT_INS = ['contrib', 'contribW'];

/** Known keys with valid values only; anything else is dropped. Returns {} for anything that is not an object. */
export function cleanSettings(v) {
  const out = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const k of SETTING_KEYS) {
    if (!(k in v)) continue;
    const c = SETTINGS[k](v[k]);
    if (c !== undefined) out[k] = c;
  }
  return out;
}

/** The record the server stores: {at, v}, or null when it is not valid or too big. `now` caps a time from a phone
 *  whose clock runs ahead, so it cannot win every later conflict. */
export function cleanRecord(rec, now = Date.now()) {
  if (!rec || typeof rec !== 'object') return null;
  const at = Number(rec.at);
  if (!Number.isFinite(at) || at <= 0) return null;
  const v = cleanSettings(rec.v);
  if (JSON.stringify(v).length > SETTINGS_MAX_BYTES) return null;
  return { at: Math.min(Math.round(at), now), v };
}

/** What a phone does after asking the server: 'pull' (the account's record is newer: take it), 'push' (the phone's
 *  is newer, or the account has none yet) or 'same'. */
export function decide(localAt, server) {
  if (!server || !server.at) return 'push';
  if (!localAt) return 'pull';
  return server.at > localAt ? 'pull' : localAt > server.at ? 'push' : 'same';
}

/** The phone's side. `prefs` is src/store.js's; `api` = {get(), put(record)} talks to /api/settings; `signedIn()` says
 *  whether to talk to it; `apply(keys)` updates the screen after values arrived; `ageOk()` says whether opt-ins may be
 *  switched on here. Signed out, nothing is sent: only the time of the last change is noted on the phone. */
export function createSettingSync({ prefs, api, signedIn, apply = () => {}, ageOk = () => true, delay = 1500, now = () => Date.now() }) {
  let timer = 0, applying = false, sending = null;
  const localRecord = () => {
    const v = {};
    for (const k of SETTING_KEYS) {
      const x = prefs.get(k, undefined);
      if (x !== undefined) v[k] = x;
    }
    return { at: prefs.get('settingsAt', 0) || now(), v: cleanSettings(v) };
  };
  async function push() {
    clearTimeout(timer); timer = 0;
    if (!signedIn()) return false;
    const rec = localRecord();
    if (!prefs.get('settingsAt', 0)) prefs.set('settingsAt', rec.at);
    sending = api.put(rec).catch(() => null);
    const r = await sending; sending = null;
    // the account had a newer record (another phone changed something meanwhile): take it
    if (r?.newer) take(r.newer);
    return !!r?.ok;
  }
  function take(server) {
    const v = cleanSettings(server.v), keys = [];
    const may = ageOk();
    applying = true;
    try {
      for (const k of SETTING_KEYS) {
        if (!(k in v)) continue;
        let x = v[k];
        if (OPT_INS.includes(k) && x && !may) continue;   // never switch an opt-in on where the age check has not passed
        if (k === 'profile') x = { ...prefs.get('profile', {}), ...x };   // the member number stays this phone's
        if (JSON.stringify(prefs.get(k, undefined)) === JSON.stringify(x)) continue;
        prefs.set(k, x); keys.push(k);
      }
      prefs.set('settingsAt', server.at);
    } finally { applying = false; }
    if (keys.length) apply(keys);
    return keys;
  }
  return {
    /** Call after every prefs.set: a change to a key that follows the account is noted and, signed in, sent soon. */
    changed(key) {
      if (applying || !SETTINGS[key]) return;
      prefs.set('settingsAt', now());
      if (!signedIn()) return;
      clearTimeout(timer);
      timer = setTimeout(() => { push().catch(() => {}); }, delay);
    },
    /** On sign-in and at start-up while signed in: newest wins. Returns 'pull', 'push', 'same' or 'off'. */
    async sync() {
      if (!signedIn()) return 'off';
      let server;
      try { server = await api.get(); } catch { return 'off'; }
      if (server === undefined) return 'off';
      const what = decide(prefs.get('settingsAt', 0), server);
      if (what === 'pull') take(server);
      else if (what === 'push') await push();
      return what;
    },
    /** Send a change waiting for its timer now (the app is being hidden). */
    flush() { if (timer) push().catch(() => {}); },
    pending: () => !!timer || !!sending,
  };
}
