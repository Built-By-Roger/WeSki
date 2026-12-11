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

/** The age check's stored answer after a store answer: a store's "under 13" always wins; its "13 or over" fills in an
 *  unanswered check but never reopens one answered "under" on this phone (the stricter answer stays). */
export function mergeAge(stored, store) {
  if (store === 'under') return 'under';
  if (store === 'ok' && stored == null) return 'ok';
  return stored ?? null;
}
