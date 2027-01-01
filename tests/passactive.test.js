// The pass counts only for a signed-in account that paid, and only until it ends (owner, 2026-11-26).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { passActive } from '../src/account.js';

const now = Date.parse('2026-12-01T12:00:00Z');
const paid = (until, extra = {}) => ({ signedIn: true, email: 'a@example.com', pass: { active: true, plan: 'day', until }, ...extra });

describe('who gets the paid tier', () => {
  it('a signed-in account with a pass that has not ended', () => {
    expect(passActive(paid(now + 3600e3), now)).toBe(true);
  });
  it('nobody signed in', () => {
    expect(passActive(null, now)).toBe(false);
    expect(passActive({ signedIn: false, paywall: true }, now)).toBe(false);
  });
  it('signed out, even if an old pass is still in memory', () => {
    expect(passActive(paid(now + 3600e3, { signedIn: false }), now)).toBe(false);
  });
  it('signed in to an account without a pass', () => {
    expect(passActive({ signedIn: true, pass: { active: false, plan: null, until: 0 } }, now)).toBe(false);
    expect(passActive({ signedIn: true }, now)).toBe(false);
  });
  it('a pass that has ended, even while the app stayed open', () => {
    expect(passActive(paid(now - 1), now)).toBe(false);
  });
});

describe('testing switches stay off the live app', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.resetModules(); });
  // a phone with both switches saved as on, in a build with these settings
  const build = async (dev, tools) => {
    vi.resetModules();
    vi.stubEnv('DEV', dev); vi.stubEnv('VITE_TEST_TOOLS', tools);
    vi.stubGlobal('sessionStorage', { getItem: (k) => (k === 'weski:simFree' ? '1' : null) });
    const m = await import('../src/testtools.js');
    return [m.TEST_TOOLS, m.savedTestMode({ get: (k, d) => (k === 'testMode' ? true : d) }), m.savedSimFree(), m.savedFullLandscape({ get: (k, d) => (k === 'fullLandscape' ? true : d) })];
  };
  it('only the preview build and local development turn them on, whatever the phone has saved', async () => {
    expect(await build(false, undefined)).toEqual([false, false, false, false]);
    expect(await build(false, '0')).toEqual([false, false, false, false]);
    expect(await build(false, '1')).toEqual([true, true, true, true]);
    expect(await build(true, undefined)).toEqual([true, true, true, true]);
  });
  it('are off when nothing is saved or the phone refuses storage', async () => {
    await build(false, '1');
    const m = await import('../src/testtools.js');
    expect(m.savedTestMode({ get: (k, d) => d })).toBe(false);
    vi.stubGlobal('sessionStorage', { getItem: () => { throw new Error('private mode'); } });
    expect(m.savedSimFree()).toBe(false);
  });
  it('the switches are drawn only with the test tools, and only the preview build asks for them', () => {
    const main = readFileSync('src/main.js', 'utf8');
    expect(main).toMatch(/\$\{TEST_TOOLS \? `<div class="card"><div class="rowf"><div class="grow"><h4>Simulated location<\/h4>/);
    expect(readFileSync('tools/preview/deploy.mjs', 'utf8')).toMatch(/VITE_TEST_TOOLS: '1'/);
  });
});
