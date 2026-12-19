// The two testing switches (simulated location, simulate free tier) exist only on the preview and in local
// development, never on the live site or in the iPhone app (owner, 2026-11-26). The preview build sets VITE_TEST_TOOLS.
// Written out in full, not passed around: the build replaces both values and drops the switches from the live app.
export const TEST_TOOLS = import.meta.env.DEV || import.meta.env.VITE_TEST_TOOLS === '1';

/** Was "Simulated location" left on? Always off where the switches do not exist, whatever the phone has saved. */
export const savedTestMode = (prefs) => TEST_TOOLS && prefs.get('testMode', false);

/** Was "Simulate free tier" left on? Kept for this visit only (a reload keeps it, closing the app ends it). */
export function savedSimFree() {
  if (!TEST_TOOLS) return false;
  try { return sessionStorage.getItem('weski:simFree') === '1'; } catch { return false; }
}
