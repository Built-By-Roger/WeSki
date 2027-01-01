// The card on the lock screen (src/livecard.js, #1083): what it says, whom it never shows, and how often it is sent.
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CARD, LiveCard, cardContent, rideTimes } from '../src/livecard.js';

const NOW = 1800000000000, MIN = 60000;
const fmt = { vert: (m) => [String(Math.round(m)), 'm'], dist: (m) => [(m / 1000).toFixed(1), 'km'], distText: (m) => `${Math.round(m)} m`, age: (s) => `${Math.round(s / 60)}m ago` };
const friend = (name, x, o = {}) => ({ id: name, name, color: '#ff2d92', avatar: 'girl-board~k0', x, y: 0, has: true, inBounds: true, stale: false, age: 5, pos: { st: 'ski' }, ...o });
const day = (o = {}) => ({ now: NOW, start: NOW - 90 * MIN, mountain: 'Jay Peak', stats: { runCount: 11, vert: 4343, skiDist: 27000, state: 1 }, here: { run: { name: 'Vermonter', d: 1 } }, ride: null,
  resort: { scheme: 'us' }, me: { x: 0, y: 0 }, kidPhone: false, showFriends: true, friends: [], meet: null, toMeet: false, ...o });
const card = (o) => cardContent(day(o), fmt);
const LIFT = { lift: { name: 'Jet Triple Chair', dur: 480 } };

describe('what the lock screen card says', () => {
  it('nothing without a recorded day', () => { expect(card({ start: null })).toBe(null); expect(card({ stats: null })).toBe(null); });
  it('on a run: its name, sign and colour, and the day so far', () => {
    const c = card();
    expect(c).toMatchObject({ kind: 'solo', mountain: 'Jay Peak', label: 'Skiing now', place: { name: 'Vermonter', sym: '■', color: '#2b7de9' }, lift: null, pill: null, left: '11 runs', right: '4343 m' });
    expect(c.stats.map((s) => `${s.v}${s.u} ${s.l}`)).toEqual(['11 Runs', '4343m Vertical', '27.0km Distance']);
    expect(c.start).toBe((NOW - 90 * MIN) / 1000);
    expect(card({ stats: { ...day().stats, state: 0 } }).label).toBe('You are on');
    expect(card({ stats: { ...day().stats, runCount: 1 } }).left).toBe('1 run');
    expect(card({ here: { run: { name: '', d: 0 } } }).place.name).toBe('a connecting run');
    expect(card({ here: null })).toMatchObject({ label: 'Recording your day', place: null });
  });
  it('on a lift: the time left, from the lift’s own ride time, also riding down', () => {
    expect(card({ here: LIFT, ride: { frac: 0.5, down: false } })).toMatchObject({ lift: { name: 'Jet Triple Chair', left: 'about 4 min left', from: NOW / 1000 - 240, to: NOW / 1000 + 240 }, left: '↑ Lift', right: '4 min' });
    expect(card({ here: LIFT, ride: { frac: 0.75, down: true } }).lift.left).toBe('about 6 min left');
    expect(card({ here: LIFT, ride: { frac: 1, down: false } }).lift.left).toBe('about 1 min left');
    expect(card({ here: { lift: { name: 'T-bar' } }, ride: { frac: 0.5 } }).lift).toMatchObject({ left: '', from: null, to: null });
    expect(rideTimes({ dur: 100 }, null, NOW)).toBe(null);
  });
  it('in a group: the closest friends first, old positions last and marked, the rest as a number', () => {
    const friends = [friend('Old', 10, { stale: true, age: 720 }), friend('Far', 900), friend('Near', 300, { pos: { st: 'lift' } }), friend('NoPos', 0, { has: false }), friend('Mid', 500, { pos: { st: 'idle' } })];
    const c = card({ friends });
    expect(c.friends.map((f) => [f.name, f.line1, f.line2, f.old])).toEqual([['Near', 'On a lift', '300 m', false], ['Mid', 'Standing', '500 m', false], ['Far', 'Skiing', '900 m', false]]);
    expect(c).toMatchObject({ kind: 'group', pill: '6 in group', more: { n: '+2' }, left: '6', right: 'Near 300 m' });
    expect(c.friends[0]).toMatchObject({ pic: 'girl-board', color: '#ff2d92' });
    expect(card({ friends: friends.slice(0, 2) }).friends[1]).toMatchObject({ name: 'Old', line1: 'Seen 12m ago', line2: '', old: true });
    expect(card({ friends: friends.slice(0, 3), me: null }).friends[0].line2).toBe('');
  });
  it('four friends all show rather than "+1"', () => {
    const c = card({ friends: [1, 2, 3, 4].map((i) => friend('F' + i, i * 100)) });
    expect([c.friends.length, c.more]).toEqual([4, null]);
  });
  it('never a child, not even in the number, and no friends on a child’s own phone', () => {
    const c = card({ friends: [friend('Mia', 100), friend('Kiddo', 50, { kid: true }), friend('Waits', 20, { wait: true })] });
    expect(c.pill).toBe('2 in group');
    expect(JSON.stringify(c)).not.toMatch(/Kiddo|Waits/);
    expect(card({ friends: [friend('Kiddo', 50, { kid: true })] })).toMatchObject({ kind: 'solo', pill: null });
    expect(card({ kidPhone: true, friends: [friend('Parent', 50)] })).toMatchObject({ kind: 'solo', pill: null });
  });
  it('friends switched off: nobody’s name anywhere', () => {
    const meet = { name: 'Tram Haus Lodge', by: 'Mia', at: NOW - MIN, x: 960, y: 0 };
    for (const m of [null, meet]) expect(JSON.stringify(card({ showFriends: false, friends: [friend('Mia', 100)], meet: m }))).not.toContain('Mia');
    expect(card({ showFriends: false, friends: [friend('Mia', 100)] })).toMatchObject({ kind: 'solo', pill: '2 in group' });
  });
  it('a meeting point: for half an hour, or while directions lead to it, with who is there', () => {
    const friends = [friend('Mia', 960), friend('Leo', 1000), friend('Sam', 960, { stale: true }), friend('Ana', 100)];
    const meet = { name: 'Tram Haus Lodge', by: 'Mia', at: NOW - MIN, x: 960, y: 0 };
    expect(card({ friends, meet })).toMatchObject({ kind: 'meet', meet: { by: 'Mia set a meeting point', name: 'Tram Haus Lodge', away: '960 m from you', there: '2 of 5 are there' } });
    expect(card({ friends, meet, me: { x: 950, y: 0 } }).meet.there).toBe('3 of 5 are there');
    expect(card({ friends, meet: { ...meet, mine: true } }).meet.by).toBe('Meeting point');
    const old = { ...meet, at: NOW - CARD.MEET_MS - 1 };
    expect(card({ friends, meet: old }).kind).toBe('group');
    expect(card({ friends, meet: old, toMeet: true }).kind).toBe('meet');
  });
  it('has everything the iPhone’s card reads: a missing piece there would refuse the whole card', () => {
    const swift = readFileSync('ios-beta/livecard/LiveCardAttributes.swift', 'utf8');
    const friends = [1, 2, 3, 4, 5].map((i) => friend('F' + i, i * 100));
    const c = { ...card({ friends }), place: card().place, lift: card({ here: LIFT, ride: { frac: 0.5 } }).lift, meet: card({ friends, meet: { name: 'Hut', by: 'F1', at: NOW, x: 1, y: 1 } }).meet };
    const part = { Place: c.place, Lift: c.lift, Stat: c.stats[0], Friend: c.friends[0], More: c.more, Meet: c.meet };
    for (const [, name, fields] of swift.matchAll(/struct (\w+): Codable, Hashable \{ (.*) \}/g)) for (const [, f] of fields.matchAll(/var (\w+):/g)) expect(part[name], `${name}.${f}`).toHaveProperty(f);
    const own = [...swift.matchAll(/^ {8}var (\w+): /gm)].map((m) => m[1]);
    expect(own.length).toBeGreaterThan(12);
    for (const f of own) expect(c).toHaveProperty(f);
  });
  it('no speed on it, and small enough for Apple’s 4 KB', () => {
    const c = card({ here: LIFT, ride: { frac: 0.1 }, stats: { ...day().stats, speed: 12.34 }, friends: [1, 2, 3, 4].map((i) => friend('Ж'.repeat(24) + i, i * 100)), meet: { name: '山'.repeat(60), by: 'Ж'.repeat(24), at: NOW, x: 1, y: 1 } });
    expect(JSON.stringify(c)).not.toContain('12.34');
    expect(new TextEncoder().encode(JSON.stringify(c)).length).toBeLessThan(3000);
  });
});

describe('how often the card is sent', () => {
  let native, live;
  beforeEach(() => { vi.useFakeTimers({ now: NOW }); native = { update: vi.fn(), end: vi.fn() }; live = new LiveCard(native); });
  afterEach(() => vi.useRealTimers());
  const at = (ms, o) => { vi.setSystemTime(NOW + ms); live.show(card({ now: NOW + ms, start: NOW, ...o })); };
  it('something new at once, a small change at most every 8 seconds, the last one always', () => {
    at(0); at(1000);
    expect(native.update).toHaveBeenCalledTimes(1);
    at(2000, { stats: { ...day().stats, vert: 4350 } });
    at(3000, { stats: { ...day().stats, vert: 4360 } });
    expect(native.update).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(6000);
    expect(native.update).toHaveBeenCalledTimes(2);
    expect(native.update.mock.lastCall[0].stats[1].v).toBe('4360');
    at(9100, { here: { run: { name: 'Goat Run', d: 0 } } });
    expect(native.update).toHaveBeenCalledTimes(3);
  });
  it('a ride going to plan is not sent again, a stopped lift is', () => {
    const ride = (s, frac) => at(s * 1000, { here: LIFT, ride: { frac, down: false } });
    ride(0, 0); ride(10, 10 / 480); ride(20, 25 / 480);
    expect(native.update).toHaveBeenCalledTimes(1);
    ride(100, 40 / 480);
    expect(native.update).toHaveBeenCalledTimes(2);
  });
  it('a phone that could not show it yet is asked again, after a while', async () => {
    native.update.mockResolvedValue(false);
    at(0); await Promise.resolve(); await Promise.resolve();
    at(1000); expect(native.update).toHaveBeenCalledTimes(1);
    at(9000); expect(native.update).toHaveBeenCalledTimes(2);
  });
  it('unchanged, it is sent again after five minutes', () => {
    at(0); at(4 * MIN); expect(native.update).toHaveBeenCalledTimes(1);
    at(CARD.BEAT_MS); expect(native.update).toHaveBeenCalledTimes(2);
  });
  it('the end of the day takes it away once, also with a change still waiting', () => {
    live.show(null); expect(native.end).not.toHaveBeenCalled();
    at(0); at(1000, { stats: { ...day().stats, vert: 9999 } });
    live.show(null); live.show(null);
    vi.advanceTimersByTime(20000);
    expect(native.end).toHaveBeenCalledTimes(1);
    expect(native.update).toHaveBeenCalledTimes(1);
  });
});
