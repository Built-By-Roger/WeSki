// The buttons that send a saved day to Strava or Apple Health (src/sendday.js, #1056).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { canSend, createSendDay, healthDay, stravaGpx } from '../src/sendday.js';

const geo = { toLatLon: (x, y) => [44 + y / 1e5, -72 + x / 1e5] };
const DAY = { id: 's1700000000000', resort: 'jay-peak', stats: { skiDist: 1234.6 }, points: [[1700000000000, 0, 0, 900, 1], [1700000060000, 10, 20, 850, 1]] };
const tick = () => new Promise((ok) => { setTimeout(ok, 0); });

function setup({ config = { strava: true }, account = { strava: true }, health = null, answer = { ok: true, state: 'done', activity: '42' }, day = {}, native = null } = {}) {
  const days = new Map([[DAY.id, { ...structuredClone(DAY), ...day }]]), log = { posts: [], toasts: [], modals: [] };
  const ctx = {
    sessions: { get: async (id) => structuredClone(days.get(id)), put: async (s) => { days.set(s.id, s); } },
    place: async () => ({ geo, name: 'Jay <Peak>' }), saved: async () => {}, redraw() {}, toast: (m) => log.toasts.push(m),
    modal: (h) => log.modals.push(h), closeModal() {}, signIn() {}, rides: () => 'board', native: () => native, health: () => health,
    acct: { config: () => config, account: () => account, signedIn: () => !!account, refreshMe: async () => {}, postJson: async (path, body) => { log.posts.push([path, body]); return typeof answer === 'function' ? answer(path) : answer; } },
  };
  return { send: createSendDay(ctx), days, log };
}
afterEach(() => vi.unstubAllGlobals());

describe('what is offered', () => {
  it('nothing without the secrets and outside the iPhone app', () => {
    expect(setup({ config: {}, account: null }).send.buttons(DAY)).toBe('');
    expect(setup({ config: { strava: false } }).send.buttons(DAY)).toBe('');
    expect(setup({ health: {} }).send.buttons(DAY)).toMatch(/Send to Strava[\s\S]*Save to Apple Health/);
  });
  it('only days this phone tracked itself', () => {
    expect(canSend(DAY)).toBe(true);
    for (const x of [{ sim: true }, { imported: true }, { origin: 'x' }, { active: true }, { points: [] }]) expect(setup({ health: {} }).send.buttons({ ...DAY, ...x })).toBe('');
  });
  it('a tap on the button only explains; without an account or a connection it says what comes first', async () => {
    for (const [account, act] of [[null, 'send-signin'], [{ strava: false }, 'send-strava-link'], [{ strava: true }, 'send-strava-go']]) {
      const { send, log } = setup({ account });
      expect(send.act('send-strava', { id: DAY.id })).toBe(true);
      await tick();
      expect(log.modals[0]).toContain(`data-act="${act}"`);
      expect(log.posts).toEqual([]);
    }
    expect(setup().send.act('something-else', {})).toBe(false);
    expect(setup().send.act('constructor', {})).toBe(false);
  });
});

describe('sending', () => {
  it('two taps send once, and a sent day cannot be sent again', async () => {
    const { send, days, log } = setup();
    send.act('send-strava-go', { id: DAY.id, v: 'board' }); send.act('send-strava-go', { id: DAY.id, v: 'board' });
    await tick(); await tick();
    expect(log.posts).toHaveLength(1);
    expect(log.posts[0][1]).toMatchObject({ day: DAY.id, sport: 'board', name: 'Jay <Peak>' });
    expect(days.get(DAY.id).strava).toBeGreaterThan(0);
    expect(send.buttons(days.get(DAY.id))).toMatch(/disabled>Sent to Strava/);
    expect(send.buttons(days.get(DAY.id))).toContain('https://www.strava.com/activities/42');
    send.act('send-strava-go', { id: DAY.id, v: 'ski' });
    await tick();
    expect(log.posts).toHaveLength(1);
  });
  it('a failure leaves the day unsent and says why', async () => {
    const { send, days, log } = setup({ answer: { ok: false, error: 'busy' } });
    send.act('send-strava-go', { id: DAY.id, v: 'ski' });
    await tick();
    expect(days.get(DAY.id).strava).toBeUndefined();
    expect(log.toasts[0]).toMatch(/cannot take it right now/);
    expect(send.buttons(DAY)).not.toContain('disabled');
  });
  it('the file holds the track and none of our marks', () => {
    const gpx = stravaGpx(DAY, geo, 'Jay <Peak>');
    expect(gpx).toContain('<trkpt lat="44.0002000" lon="-71.9999000"><ele>850.00</ele><time>2023-11-14T22:14:20.000Z</time></trkpt>');
    expect(gpx).toContain('Jay &lt;Peak&gt;');
    expect(gpx).not.toContain('swm');
  });
});

describe('Apple Health', () => {
  it('gets start, end, downhill distance and route, and no calories', async () => {
    const save = vi.fn(async () => ({})), { send, days } = setup({ health: { save } });
    send.act('send-health-go', { id: DAY.id, v: 'ski' });
    await tick(); await tick();
    expect(save).toHaveBeenCalledWith(healthDay(DAY, geo, 'ski'));
    expect(save.mock.calls[0][0]).toEqual({ id: DAY.id, sport: 'ski', start: 1700000000000, end: 1700000060000, distance: 1235, route: [[1700000000000, 44, -72, 900], [1700000060000, 44.0002, -71.9999, 850]] });
    expect(days.get(DAY.id).health).toBeGreaterThan(0);
  });
  it('a refusal is explained and the day can be tried again', async () => {
    const { send, days, log } = setup({ health: { save: async () => { throw Object.assign(new Error('x'), { code: 'DENIED' }); } } });
    send.act('send-health-go', { id: DAY.id, v: 'ski' });
    await tick(); await tick();
    expect(log.toasts[0]).toMatch(/did not allow it/);
    expect(days.get(DAY.id).health).toBeUndefined();
  });
});

describe('connecting in the apps', () => {
  it('goes through the phone\'s browser sheet and on to the day', async () => {
    const native = { open: vi.fn(async () => new URLSearchParams('strava=c1&st=abc')) };
    const { send, log } = setup({ native, answer: (p) => (p.endsWith('connect') ? { ok: true, url: 'https://www.strava.com/oauth' } : { ok: true }) });
    send.act('send-strava-link', { id: DAY.id });
    await tick(); await tick();
    expect(log.posts).toEqual([['/api/strava/connect', { app: true }], ['/api/strava/finish', { code: 'c1', state: 'abc' }]]);
    expect(log.modals.at(-1)).toContain('send-strava-go');
  });
  it('closing the sheet connects nothing', async () => {
    const { send, log } = setup({ native: { open: async () => null }, answer: { ok: true, url: 'x' } });
    send.act('send-strava-link', { id: DAY.id });
    await tick(); await tick();
    expect(log.posts).toHaveLength(1);
    expect(log.modals.at(-1)).toContain('Strava was not connected.');
  });
});
