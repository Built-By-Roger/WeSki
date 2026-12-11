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

const holds = new Map();
const dialogs = [];
function refreshAll() {
  const top = dialogs[dialogs.length - 1];
  for (const [el, s] of holds) el.inert = s.size > 0 && !(top && el.contains(top.el));
}
function hold(el, owner) {
  let s = holds.get(el);
  if (!s) { if (el.inert) return; s = new Set(); holds.set(el, s); }
  s.add(owner);
}
function release(owner) {
  for (const [el, s] of holds) {
    if (!s.delete(owner) || s.size) continue;
    holds.delete(el);
    el.inert = false;
  }
}

/** Mark everything behind the panel inert (unreachable by Tab, taps and screen readers), or undo it. */
export function setBehindInert(app, on) {
  if (!app) return;
  if (!on) release('forecast');
  else for (const el of app.children) if (!KEEP_LIVE.includes(el.id)) hold(el, 'forecast');
  refreshAll();
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';
const shown = (el) => el.getClientRects().length > 0;
export const DIALOG_KEEP_LIVE = ['toast', 'sr-status', 'sr-alert', 'rotate'];

export function openDialog(el, { focus, escape, keep = [], opener } = {}) {
  const doc = el.ownerDocument;
  if (!el.getAttribute('role')) el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  const h = el.querySelector('h1, h2');
  const named = doc.getElementById(el.getAttribute('aria-labelledby') || '');
  if (h && !el.hasAttribute('aria-label') && !(named && el.contains(named))) {
    h.id ||= `${el.id || 'dialog'}-h`;
    el.setAttribute('aria-labelledby', h.id);
  }
  const a = doc.activeElement;
  const d = { el, escape, opener: opener !== undefined ? opener : a && a !== doc.body && !el.contains(a) ? a : null };
  dialogs.push(d);
  const live = new Set([...DIALOG_KEEP_LIVE, ...keep]);
  for (let n = el; n && n !== doc.body; n = n.parentElement) {
    for (const sib of n.parentElement?.children || []) if (sib !== n && !live.has(sib.id) && sib.tagName !== 'SCRIPT') hold(sib, d);
  }
  refreshAll();
  const target = focus || h;
  if (target === h && h && !h.hasAttribute('tabindex')) h.tabIndex = -1;
  target?.focus({ preventScroll: true });
  d.close = (restore = true) => {
    const i = dialogs.indexOf(d);
    if (i < 0) return;
    dialogs.splice(i, 1);
    release(d);
    refreshAll();
    if (!dialogs.length) doc.removeEventListener('keydown', onDialogKey, true);
    el.removeAttribute('aria-modal');
    const now = doc.activeElement;
    if (restore && d.opener?.isConnected && (!now || now === doc.body || el.contains(now))) d.opener.focus({ preventScroll: true });
  };
  if (dialogs.length === 1) doc.addEventListener('keydown', onDialogKey, true);
  return d;
}

function onDialogKey(e) {
  const d = dialogs[dialogs.length - 1];
  const doc = d.el.ownerDocument, now = doc.activeElement;
  if (e.key === 'Escape' && d.escape && !e.defaultPrevented) { e.preventDefault(); d.escape(); return; }
  if (e.key !== 'Tab' || (now && now !== doc.body && !d.el.contains(now))) return;
  const list = [...d.el.querySelectorAll(FOCUSABLE)].filter(shown);
  if (!list.length) { e.preventDefault(); return; }
  const first = list[0], last = list[list.length - 1];
  if (e.shiftKey ? now === first || !list.includes(now) : now === last || !list.includes(now)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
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
