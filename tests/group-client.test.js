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

  it('forgets the key when the phone leaves the group', () => {
    const a = new GroupClient('ABCDEF', profile, {});
    FakeSocket.all[0].onopen();
    FakeSocket.all[0].hear({ t: 'joined', id: 'phone-0001', key: 'k1' });
    a.leave();
    const b = new GroupClient('ABCDEF', profile, {});
    expect(b.me).toBe(null);
    expect(b.id).toBe('phone-0001');
  });

  it('refreshes the key each time the group answers, and drops keys not used for two days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    store.set('weski:groupkeys', JSON.stringify({ ABCDEF: { id: 'phone-0001', key: 'k1', at: 1_000_000 }, OLDONE: { id: 'x', key: 'k0', at: 1_000_000 - 2 * 3600 * 1000 } }));
    vi.setSystemTime(1_000_000 + 47 * 3600 * 1000);
    const a = new GroupClient('ABCDEF', profile, {});
    expect(Object.keys(JSON.parse(store.get('weski:groupkeys')))).toEqual(['ABCDEF']);
    FakeSocket.all[0].onopen();
    FakeSocket.all[0].hear({ t: 'state', now: Date.now(), members: [] });
    expect(JSON.parse(store.get('weski:groupkeys')).ABCDEF.at).toBe(Date.now());
    a.stop();
    vi.setSystemTime(Date.now() + 47 * 3600 * 1000);
    expect(new GroupClient('ABCDEF', profile, {}).me).toMatchObject({ key: 'k1' });
    vi.useRealTimers();
  });
});
