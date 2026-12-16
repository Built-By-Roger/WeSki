// When the iPhone and Android apps ask for a store rating (#537). Pure, so the timing rules can be tested; src/main.js
// calls these after a ski day is saved, and ios-beta/native.js shows Apple's or Google's own review pop-up. The web app
// has no store, so nothing happens there (window.SkiWithMeReview is set by the phone apps only).

export const RATE_KEY = 'weski:ratePrompt';
export const PER_YEAR = 3;                       // Apple shows its pop-up at most 3 times a year anyway
const YEAR = 365 * 24 * 3600 * 1000;
export const MIN_RUNS = 3;                       // a solo day counts as a real ski day from this many runs
export const MIN_GROUP_RUNS = 1;                 // a day skied with a group counts from its first run
// Screens where a pop-up would get in the way: the pass (checkout, sign-in) and an emergency call.
const BUSY_SHEETS = new Set(['pass', 'sos', 'signin', 'checkout']);

/** The stored record: { launches, versions: [build ids asked], asked: [times] }. Never throws. */
export function readRate(storage = globalThis.localStorage) {
  try {
    const v = JSON.parse(storage?.getItem(RATE_KEY) || 'null');
    if (v && typeof v === 'object') return { launches: +v.launches || 0, versions: Array.isArray(v.versions) ? v.versions : [], asked: Array.isArray(v.asked) ? v.asked.filter(Number.isFinite) : [] };
  } catch { /* storage blocked or damaged */ }
  return { launches: 0, versions: [], asked: [] };
}

export function writeRate(rec, storage = globalThis.localStorage) {
  try { storage?.setItem(RATE_KEY, JSON.stringify(rec)); } catch { /* storage full or blocked: ask nothing rather than repeat */ }
}

/** Count an app start, so the first one never asks. */
export function noteLaunch(storage = globalThis.localStorage) {
  const rec = readRate(storage);
  rec.launches += 1;
  writeRate(rec, storage);
  return rec;
}

/** Whether a saved day is a good one to ask after: finished, real (not simulated) and long enough. */
export function goodDay(day) {
  if (!day || day.active || day.sim) return false;
  const runs = +day.stats?.runCount || 0;
  return runs >= (day.kind === 'group' ? MIN_GROUP_RUNS : MIN_RUNS);
}

/**
 * Whether to ask now. `app`: { recording, navigating, sheet, modal, error } describes what is on screen.
 * Never on the first app start, never twice for one app version, at most PER_YEAR times in 365 days.
 */
export function shouldAsk({ day, rec, version, app = {}, now = Date.now() }) {
  if (!goodDay(day)) return false;
  if (!version || version === 'unknown') return false;
  if (rec.launches < 2) return false;
  if (rec.versions.includes(version)) return false;
  if (rec.asked.filter((t) => now - t < YEAR).length >= PER_YEAR) return false;
  if (app.recording || app.navigating || app.modal || app.error) return false;
  if (app.sheet && BUSY_SHEETS.has(app.sheet)) return false;
  return true;
}

/** Record the ask before the pop-up shows, so a crash or a second call can never repeat it. */
export function markAsked(rec, version, now = Date.now()) {
  return { ...rec, versions: [...rec.versions, version].slice(-20), asked: [...rec.asked.filter((t) => now - t < YEAR), now] };
}
