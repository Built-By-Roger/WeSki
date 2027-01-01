// Invite links that open the installed phone app (#1089): the bridge in ios-beta/native.js with a stand-in for the link plugin.
// What the join box does with the code: tests/smoke/server.mjs. Not a real phone.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { takeJoinLink } from '../src/joinlink.js';

vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => 'ios', isPluginAvailable: () => false }, CapacitorHttp: {}, registerPlugin: () => ({}) }));
vi.mock('@capgo/native-purchases', () => ({ NativePurchases: { addListener: async () => {} } }));
vi.mock('@capawesome/capacitor-age-signals', () => ({ AgeSignals: {} }));
vi.mock('@capawesome/capacitor-app-review', () => ({ AppReview: { requestReview: async () => {} } }));
vi.mock('@capacitor/app', () => ({ App: {} }));
vi.stubGlobal('window', { fetch: async () => new Response('{"ids":[]}') });
const { phoneLinks } = await import('../ios-beta/native.js');

const SITE = 'https://skiwithme.builtbyroger.app';
const storage = () => { const kept = {}; return { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); }, removeItem: (k) => { delete kept[k]; } }; };
/** The app started with `launch` (or from its icon); tap() is a link tapped while it is open. */
function phone(launch, store = storage()) {
  let tap;
  const app = { addListener: vi.fn(async (name, cb) => { if (name === 'appUrlOpen') tap = (url) => cb({ url }); }), getLaunchUrl: vi.fn(async () => (launch ? { url: launch } : undefined)) };
  const got = [];
  const start = async () => { phoneLinks(app, SITE, store).onJoin(() => got.push(takeJoinLink(store)?.code)); await new Promise((r) => { setTimeout(r); }); };
  return { app, got, start, tap: (url) => tap(url) };
}
beforeEach(() => { takeJoinLink(storage()); });

describe('an invite link in the phone app', () => {
  it('is read when it starts the app', async () => {
    const p = phone(`${SITE}/join#K7M2QX`);
    await p.start();
    expect(p.got).toEqual(['K7M2QX']);
  });
  it('is read each time one is tapped while the app is open, and other addresses are left alone', async () => {
    const p = phone();
    await p.start();
    expect(p.got).toEqual([]);
    p.tap(`${SITE}/join#K7M2QX`); p.tap('skiwithme://signin?auth=abc'); p.tap(`${SITE}/join#ABCDEF`);
    expect(p.got).toEqual(['K7M2QX', 'ABCDEF']);
  });
  it('that started the app is not shown again when the page loads again', async () => {
    const p = phone(`${SITE}/join#K7M2QX`);
    await p.start(); await p.start();
    expect(p.got).toEqual(['K7M2QX']);
  });
  it('is never written to a log', async () => {
    const said = ['log', 'info', 'warn', 'error', 'debug'].map((k) => vi.spyOn(console, k).mockImplementation(() => {}));
    const p = phone(`${SITE}/join#K7M2QX`);
    await p.start(); p.tap(`${SITE}/join#ABCDEF`); p.tap('https://example.com/join#ABCDEF');
    for (const s of said) { expect(s).not.toHaveBeenCalled(); s.mockRestore(); }
  });
});

describe('the files Apple and Google read', () => {
  it('stay out of the copy of the app that phones keep, and have a type wherever our own servers send them', () => {
    expect(readFileSync('vite.config.js', 'utf8')).toMatch(/forecast\|studio\|\\\.well-known/);
    for (const f of ['tools/embed.mjs', 'tools/preview/deploy.mjs']) expect(readFileSync(f, 'utf8'), f).toMatch(/'': 'application\/json'/);
  });
});
