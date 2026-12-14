import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

class FakeSocket {
  static all = [];
  constructor(url) { this.url = url; this.readyState = 1; this.sent = []; FakeSocket.all.push(this); }
  send(m) { this.sent.push(JSON.parse(m)); }
  close() { this.readyState = 3; }
  hear(m) { this.onmessage({ data: JSON.stringify(m) }); }
}

const store = new Map();
beforeEach(() => {
  FakeSocket.all = [];
  store.clear();
  vi.stubGlobal('WebSocket', FakeSocket);
  vi.stubGlobal('location', { protocol: 'https:', host: 'app.test' });
  vi.stubGlobal('document', { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} });
  vi.stubGlobal('window', { addEventListener() {}, removeEventListener() {} });
  vi.stubGlobal('localStorage', { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) });
});
afterEach(() => { vi.unstubAllGlobals(); });

const { GroupClient } = await import('../src/group.js');
const profile = { id: 'phone-0001', name: 'Ann', avatar: 'girl-ski', color: '#00aaff' };

describe('group client member key', () => {
  it('keeps the key the server gives and sends it back with the id it was given on the next connection', () => {
    const a = new GroupClient('abcdef', profile, {});
    FakeSocket.all[0].onopen();
    expect(FakeSocket.all[0].sent[0]).toMatchObject({ t: 'hello', id: 'phone-0001', key: '' });
    FakeSocket.all[0].hear({ t: 'joined', id: 'server-id-01', key: 'k1' });
    expect(a.id).toBe('server-id-01');
    a.stop();
    const b = new GroupClient('ABCDEF', profile, {});
    FakeSocket.all[1].onopen();
    expect(FakeSocket.all[1].sent[0]).toMatchObject({ t: 'hello', id: 'server-id-01', key: 'k1', name: 'Ann' });
    b.updateProfile({ ...profile, name: 'Sam' });
    expect(FakeSocket.all[1].sent.at(-1)).toMatchObject({ t: 'hello', id: 'server-id-01', name: 'Sam' });
  });

  it('keeps the key when the phone leaves the group, and forgets it when the group ends or the creator removes it', () => {
    const join = () => { const c = new GroupClient('ABCDEF', profile, {}), ws = FakeSocket.all.at(-1); ws.onopen(); return [c, ws]; };
    const [a, first] = join();
    first.hear({ t: 'joined', id: 'server-id-01', key: 'k1' });
    a.leave();
    for (const bye of [{ t: 'closed' }, { t: 'error', code: 'removed' }]) {
      const [b, ws] = join();
      expect(ws.sent[0]).toMatchObject({ id: 'server-id-01', key: 'k1' });
      ws.hear(bye);
      expect(b.stopped).toBe(true);
      const [c, next] = join();
      expect(next.sent[0]).toMatchObject({ id: 'phone-0001', key: '' });
      next.hear({ t: 'joined', id: 'server-id-01', key: 'k1' });
      c.leave();
    }
  });

  it('refreshes the key each time the group answers, and drops keys not used for a week', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    store.set('weski:groupkeys', JSON.stringify({ ABCDEF: { id: 'phone-0001', key: 'k1', at: 1_000_000 }, OLDONE: { id: 'x', key: 'k0', at: 1_000_000 - 2 * 3600 * 1000 } }));
    vi.setSystemTime(1_000_000 + 167 * 3600 * 1000);
    const a = new GroupClient('ABCDEF', profile, {});
    expect(Object.keys(JSON.parse(store.get('weski:groupkeys')))).toEqual(['ABCDEF']);
    FakeSocket.all[0].onopen();
    FakeSocket.all[0].hear({ t: 'state', now: Date.now(), members: [] });
    expect(JSON.parse(store.get('weski:groupkeys')).ABCDEF.at).toBe(Date.now());
    a.stop();
    vi.setSystemTime(Date.now() + 167 * 3600 * 1000);
    expect(new GroupClient('ABCDEF', profile, {}).me).toMatchObject({ key: 'k1' });
    vi.useRealTimers();
  });

  it('drops keys not used for a week when the app starts and when it comes back to the front, with no group opened', async () => {
    const week = 7 * 24 * 3600 * 1000, on = {};
    const save = () => store.set('weski:groupkeys', JSON.stringify({ OLDONE: { id: 'x', key: 'k0', at: Date.now() - week }, ABCDEF: { id: 'y', key: 'k1', at: Date.now() - week + 60000 } }));
    const kept = () => Object.keys(JSON.parse(store.get('weski:groupkeys')));
    vi.stubGlobal('document', { visibilityState: 'visible', addEventListener: (type, f) => { on[type] = f; } });
    vi.resetModules();
    save();
    await import('../src/group.js');
    expect(kept()).toEqual(['ABCDEF']);
    save();
    on.visibilitychange();
    expect(kept()).toEqual(['ABCDEF']);
    expect(FakeSocket.all).toEqual([]);
  });

  for (const [code, kept] of [['full', true], ['bad_name', true], ['closed', false], ['removed', false], ['not_found', false], ['bad_id', false]]) {
    it(`${kept ? 'keeps' : 'forgets'} the key when the group answers ${code}`, () => {
      store.set('weski:groupkeys', JSON.stringify({ ABCDEF: { id: 'server-id-01', key: 'k1', at: Date.now() } }));
      const ended = vi.fn();
      new GroupClient('ABCDEF', profile, { ended });
      FakeSocket.all[0].onopen();
      FakeSocket.all[0].hear(code === 'closed' ? { t: 'closed' } : { t: 'error', code });
      expect(ended).toHaveBeenCalledWith(code, undefined);
      expect('ABCDEF' in JSON.parse(store.get('weski:groupkeys'))).toBe(kept);
    });
  }
});
