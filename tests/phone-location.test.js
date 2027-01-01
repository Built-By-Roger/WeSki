// Location in the phone apps (ios-beta/native.js) with a stand-in for the tracking plugin: who may bring up the question.
import { describe, it, expect, vi, beforeEach } from 'vitest';

const background = vi.hoisted(() => ({ addWatcher: null, removeWatcher: null }));
vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => 'ios', isPluginAvailable: () => false }, CapacitorHttp: {}, registerPlugin: () => background }));
vi.mock('@capgo/native-purchases', () => ({ NativePurchases: { addListener: async () => {} } }));
vi.mock('@capawesome/capacitor-age-signals', () => ({ AgeSignals: {} }));
vi.mock('@capawesome/capacitor-app-review', () => ({ AppReview: { requestReview: async () => {} } }));
vi.mock('@capacitor/app', () => ({ App: {} }));
vi.stubGlobal('window', { fetch: async () => new Response('{"ids":[]}') });
const { PhoneLocator } = await import('../ios-beta/native.js');

describe('location in the phone apps', () => {
  let loc, errors, fixes;
  const asked = () => background.addWatcher.mock.calls.map(([o]) => o.requestPermissions);
  const answer = async (...a) => { await vi.waitFor(() => expect(background.addWatcher).toHaveBeenCalled()); background.addWatcher.mock.lastCall[1](...a); };
  beforeEach(() => {
    background.addWatcher = vi.fn(async () => 'w1'); background.removeWatcher = vi.fn(async () => {});
    errors = []; fixes = [];
    loc = new PhoneLocator(null, (f) => fixes.push(f), (m) => errors.push(m));
  });
  it('an ordinary start asks', async () => {
    loc.start();
    expect(loc.active).toBe(true);
    await answer({ latitude: 1, longitude: 2 });
    expect(asked()).toEqual([true]);
  });
  it('a quiet start never asks, also when background use is switched on, and says nothing if location is not allowed', async () => {
    loc.startIfAllowed();
    loc.setBackground(true);
    await answer(null, { code: 'NOT_AUTHORIZED' });
    expect(asked()).toEqual([false]);
    expect(errors).toEqual([]);
    expect(loc.active).toBe(false);
  });
  it('a tap after a quiet start still asks; once a position came, location counts as on', async () => {
    loc.startIfAllowed();
    await answer(undefined);
    expect(loc.active).toBe(false);
    loc.start();
    await vi.waitFor(() => expect(asked()).toEqual([false, true]));
    loc.stop();
    loc.startIfAllowed();
    await vi.waitFor(() => expect(asked()).toEqual([false, true, false]));
    await answer({ latitude: 1, longitude: 2 });
    expect(fixes).toHaveLength(1);
    expect(loc.active).toBe(true);
  });
});
