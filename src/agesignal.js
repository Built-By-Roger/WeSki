// Age signals from the App Store and Google Play (Texas SB 2420 and laws like it; docs/APP_STORE_COMPLIANCE.md).
// Where the law makes the store share a person's age range, the app uses it ahead of its own year-of-birth question.
// Pure so it can be tested; ios-beta/native.js asks the stores and src/main.js acts on the answer.

export const AGE_MIN = 13;
/** The age gates asked of Apple: Texas's categories are under 13, 13-15, 16-17 and 18+. */
export const AGE_GATES = [13, 16, 18];

/** 'under' (below 13), 'ok' (13 or over) or null (no answer: the year-of-birth question decides), from the plugin's
 *  requestAgeRange result {status, ageRange: {lowerBound, upperBound}}. Apple leaves lowerBound out below the lowest
 *  gate; Google gives 0-12. */
export function ageFromRange(r) {
  if (!r || r.status !== 'SHARED' || !r.ageRange) return null;
  const lo = r.ageRange.lowerBound, hi = r.ageRange.upperBound;
  if (Number.isFinite(hi) && hi < AGE_MIN) return 'under';
  if (Number.isFinite(lo) && lo >= AGE_MIN) return 'ok';
  return null;
}

/** From the same result: true when the store says under 18, false for 18 and over, null when it does not say. */
export function minorFromRange(r) {
  if (!r || r.status !== 'SHARED' || !r.ageRange) return null;
  const lo = r.ageRange.lowerBound, hi = r.ageRange.upperBound;
  if (Number.isFinite(hi) && hi < 18) return true;
  if (Number.isFinite(lo) && lo >= 18) return false;
  return null;
}
const YEAR_MS = 365 * 86400e3;
/** The answer kept from a year of birth. A year alone cannot tell the birthday, so the year someone turns 18 still counts
 *  as under 18. Only { minor, at } is kept, never the year. */
export const minorFromYear = (born, now = Date.now()) => ({ minor: new Date(now).getFullYear() - born <= 18, at: now });
/** Is this person under 18? true, false, or null when nobody asked yet, or a year has gone by since "under 18". */
export function isMinor(kept, now = Date.now()) {
  if (kept?.minor === false) return false;
  return kept?.minor === true && now - kept.at < YEAR_MS ? true : null;
}

/** The age check's stored answer after a store answer: a store's "under 13" always wins; its "13 or over" fills in an
 *  unanswered check but never reopens one answered "under" on this phone (the stricter answer stays). */
export function mergeAge(stored, store) {
  if (store === 'under') return 'under';
  if (store === 'ok' && stored == null) return 'ok';
  return stored ?? null;
}
