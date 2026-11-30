// Screen-reader and keyboard helpers for the app's panels (issue #217).

/** Speak a sentence through a live region. Emptied first, so the same sentence twice is read twice. */
export function say(el, msg) {
  if (!el) return;
  el.textContent = '';
  clearTimeout(el._sayTimer);
  if (msg) el._sayTimer = setTimeout(() => { el.textContent = msg; }, 50);
}

/** Parts of the app that stay usable behind a Forecast panel: the panel itself, the tab bar (the way out), pop-ups
 *  that can open over the panel, and the toast. */
export const KEEP_LIVE = ['sheet', 'tabs', 'modal', 'toast'];

/** Mark everything behind the panel inert (unreachable by Tab, taps and screen readers), or undo it. */
export function setBehindInert(app, on) {
  if (!app) return;
  for (const el of app.children) {
    if (KEEP_LIVE.includes(el.id)) continue;
    if (on) { if (!el.inert) { el.inert = true; el.dataset.a11yInert = '1'; } }
    else if (el.dataset.a11yInert) { el.inert = false; delete el.dataset.a11yInert; }
  }
}

/** What Escape does while a panel shows: 'none' (leave it alone), 'clear' (empty the search field first), 'back'
 *  (the panel's own back control) or 'close'. */
export function escapeAction({ sheetOpen, overlay, backControl, searchHasText }) {
  if (!sheetOpen || overlay) return 'none';
  if (searchHasText) return 'clear';
  return backControl ? 'back' : 'close';
}

/** Short state of a top-bar pill for announcing a change, without the parts that change on every GPS fix. */
export function pillState(text) {
  return String(text || '').replace(/●/g, '').replace(/±\s*\d+\s*m/, '').replace(/\s+/g, ' ').trim();
}
