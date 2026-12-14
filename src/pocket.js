// Pocket mode is on the website only; the store apps keep tracking with the phone locked (owner, 2026-11-26).
export const pocketOffered = (g = globalThis) => !g.Capacitor?.isNativePlatform?.();

/** Take the pocket screen and its map button off the page. */
export function removePocket(doc) {
  doc.getElementById('pocket')?.remove();
  doc.querySelector('#fabs [data-act="pocket"]')?.remove();
}
