// The link in an invite (#1027): https://…/join#K7M2QX opens the "Join a group" box with the code filled in. It never
// joins by itself. The code comes after "#" because it gives access to people's live location and a browser never sends
// that part: not to our server (whose logs keep addresses), not to a link preview, not to another site as the referrer.
import { groupCode } from './safetext.js';

const KEPT = 'weski:joinlink';
const JOIN_PATH = /^\/join\/?$/;
let kept = null;                                  // for a browser that stores nothing

const GROUP_MAX = 20;                             // MAX_MEMBERS in worker/room.js
/** The group looked up (GET /api/groups/<code>) has no room: said before the person leaves the group they are in. */
export const groupFull = (info) => info?.members >= GROUP_MAX;

export const joinLink = (site, code) => `${site}/join#${code}`;

/** Keep the link until its box can be shown (after the terms, and across a reload of this tab). code '' = not a whole code. */
export function keepJoinLink(code, store = globalThis.sessionStorage) {
  kept = { code };
  try { store.setItem(KEPT, code); } catch { /* storage off: kept in memory */ }
}

/** Called first thing at start: read the link this page was opened with, and take the code out of the address bar and history. */
export function catchJoinLink(loc = globalThis.location, hist = globalThis.history, store = globalThis.sessionStorage) {
  if (!JOIN_PATH.test(loc.pathname)) return;
  keepJoinLink(groupCode(loc.hash.toUpperCase().replace(/[^A-Z0-9]/g, '')) || '', store);
  hist.replaceState(null, '', '/');
}

/** The address an installed phone app was opened with (ios-beta/native.js): keeps the code of an invite link to `site`. False
 *  for every other address, such as the way back from a sign-in page. */
export function catchPhoneLink(address, site, store = globalThis.sessionStorage) {
  let url;
  try { url = new URL(address); } catch { return false; }
  if (url.origin !== site || !JOIN_PATH.test(url.pathname)) return false;
  catchJoinLink(url, { replaceState() {} }, store);
  return true;
}

/** The link waiting to be shown, once: {code} or null. */
export function takeJoinLink(store = globalThis.sessionStorage) {
  let link = kept;
  kept = null;
  try {
    const code = store.getItem(KEPT);
    if (!link && code !== null) link = { code: groupCode(code) || '' };
    store.removeItem(KEPT);
  } catch { /* storage off */ }
  return link;
}
