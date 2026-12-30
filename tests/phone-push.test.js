// Powder alerts as notifications in the phone apps (#1057): the bridge in ios-beta/native.js with a stand-in for the push plugin, what
// src/powderalerts.js does with it. The build switch: tests/phone-build.test.js. Not a real phone.
import { describe, it, expect, vi } from 'vitest';
import { createPowder } from '../src/powderalerts.js';

vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => 'ios', isPluginAvailable: () => false }, CapacitorHttp: {}, registerPlugin: () => ({}) }));
vi.mock('@capgo/native-purchases', () => ({ NativePurchases: { addListener: async () => {} } }));
vi.mock('@capawesome/capacitor-age-signals', () => ({ AgeSignals: {} }));
vi.mock('@capawesome/capacitor-app-review', () => ({ AppReview: { requestReview: async () => {} } }));
vi.stubGlobal('window', { fetch: async () => new Response('{"ids":[]}') });
const { phonePush } = await import('../ios-beta/native.js');

function plugin(answer = ['registration', { value: 'TOKEN' }], receive = 'granted') {
  const on = new Map();
  return {
    on,
    addListener: vi.fn(async (name, cb) => { on.set(name, cb); return { remove: async () => { on.delete(name); } }; }),
    register: vi.fn(async () => { on.get(answer[0])(answer[1]); }), unregister: vi.fn(async () => {}), createChannel: vi.fn(async () => {}),
    checkPermissions: vi.fn(async () => ({ receive })), requestPermissions: vi.fn(async () => ({ receive })),
  };
}
const JAY = { id: 'jay-peak', name: 'Jay Peak', tz: 'America/New_York' };
function phone(native, over = {}) {
  const kept = new Map();
  const ctx = { prefs: { get: (k, d) => kept.get(k) ?? d, set: (k, v) => kept.set(k, v) }, units: () => 'metric', pass: () => true, signedIn: () => true, known: () => true, native,
    pushKey: () => true, supported: () => !!native, post: vi.fn(async () => ({ ok: true })), list: () => [JAY], load: vi.fn(), free: () => true, show: vi.fn(), changed: vi.fn(), ...over };
  const p = createPowder(ctx);
  p.setOn(true); p.follow('jay-peak', true);
  return { p, ctx };
}

describe('the bridge to the phone', () => {
  it('gives the address and leaves no listener behind, also when the phone says no', async () => {
    const ok = plugin(), no = plugin(['registrationError', { error: 'no entitlement' }]);
    expect(await phonePush(ok, 'ios').token('Powder alerts')).toBe('TOKEN');
    await expect(phonePush(no, 'ios').token('Powder alerts')).rejects.toThrow('no entitlement');
    await vi.waitFor(() => expect([ok.on.size, no.on.size]).toEqual([0, 0]));
    expect(ok.requestPermissions).not.toHaveBeenCalled();
    expect(ok.createChannel).not.toHaveBeenCalled();
  });
  it('Android gets its channel, named in the app’s language', async () => {
    const x = plugin();
    await phonePush(x, 'android').token('Pulverschnee');
    expect(x.createChannel).toHaveBeenCalledWith({ id: 'powder', name: 'Pulverschnee', importance: 3 });
  });
  it('a tap says which mountain and day', () => {
    const x = plugin(), tap = vi.fn();
    phonePush(x, 'ios').onTap(tap);
    x.on.get('pushNotificationActionPerformed')({ notification: { data: { resort: 'jay-peak', day: '2027-01-11' } } });
    x.on.get('pushNotificationActionPerformed')({});
    expect(tap.mock.calls).toEqual([[{ id: 'jay-peak', day: '2027-01-11' }], [{ id: '', day: '' }]]);
  });
});

describe('the switch in a phone app', () => {
  it('is hidden without the server’s key or in an app built without notifications', () => {
    const native = phonePush(plugin(), 'ios');
    expect(phone(native).p.offered()).toBe(true);
    expect(phone(native, { pushKey: () => false }).p.offered()).toBe(false);
    expect(phone(undefined).p.offered()).toBe(false);
  });
  it('asks for the permission only when switched on, then gives the server the address and the words', async () => {
    const x = plugin(), { p, ctx } = phone(phonePush(x, 'ios'));
    await p.sync();
    expect([x.requestPermissions, x.register].map((f) => f.mock.calls.length)).toEqual([0, 0]);
    expect(await p.setPush(true)).toBe('');
    expect(x.requestPermissions).toHaveBeenCalledTimes(1);
    expect(ctx.post).toHaveBeenLastCalledWith('/api/powder', { ids: ['jay-peak'], cm: 15,
      app: { platform: 'ios', token: 'TOKEN', words: { title: 'Powder alert', line: '{0}: about {1} of new snow by 9 am on {2}', lang: 'en', units: 'metric', names: { 'jay-peak': 'Jay Peak' } } } });
    await p.sync();   // the next start: registered again, not asked again
    expect(x.requestPermissions).toHaveBeenCalledTimes(1);
    expect(ctx.post).toHaveBeenCalledTimes(2);
    await p.check();
    expect(ctx.load).not.toHaveBeenCalled();   // not told twice
  });
  it('refused: stays off and sends nothing', async () => {
    const { p, ctx } = phone(phonePush(plugin(undefined, 'denied'), 'ios'));
    expect(await p.setPush(true)).toBe('denied');
    expect(p.state().push).toBe(false);
    expect(ctx.post).not.toHaveBeenCalled();
  });
  it('switched off, signed out or blocked in the phone’s settings: taken back on the server and the phone', async () => {
    for (const end of [(x) => x.p.setPush(false), (x) => { x.ctx.signedIn = () => false; return x.p.sync(); }, (x) => { x.plug.checkPermissions = async () => ({ receive: 'denied' }); return x.p.sync(); }]) {
      const plug = plugin(), x = { plug, ...phone(phonePush(plug, 'android')) };
      await x.p.setPush(true);
      await end(x);
      expect(x.p.state().push, String(end)).toBe(false);
      expect(x.ctx.post).toHaveBeenLastCalledWith('/api/powder/off');
      expect(plug.unregister).toHaveBeenCalled();
    }
  });
});
