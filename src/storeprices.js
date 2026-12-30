// What the App Store or Google Play charges for each plan, for the pass screen in the phone apps (src/main.js). Asked when
// the plans are opened, and again as long as a price is missing: a phone without signal gets no answer (iPhone) or an
// empty one (Android). Drawing never asks, so an empty answer cannot go round in circles.

/** ctx: {store(): the phone's store or null, plans(): the plans' ids, changed(): draw again after an answer}. */
export function createStorePrices(ctx, wait = 15000) {
  const prices = {};
  let asking = null;
  const missing = () => { const ids = ctx.plans(); return !ids.length || ids.some((k) => !prices[k]); };
  /** Ask for the prices still missing. Resolves once the store answered, failed or took too long. */
  function ask() {
    const store = ctx.store();
    if (!store || !missing()) return Promise.resolve();
    if (asking) return asking;
    let timer;
    const late = new Promise((resolve) => { timer = setTimeout(resolve, wait); });
    const answer = Promise.resolve().then(() => store.prices()).then((p) => { Object.assign(prices, p); }).catch(() => {});
    asking = Promise.race([answer, late]).then(() => { clearTimeout(timer); asking = null; ctx.changed(); });
    return asking;
  }
  return {
    ask,
    of: (plan) => prices[plan] || '',
    any: () => Object.keys(prices).length > 0,
    busy: () => !!asking && missing(),
    /** A price is missing and nobody is asking for it: say so and offer to try again. */
    lost: () => !asking && missing(),
  };
}
