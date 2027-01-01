// Badges, totals for comparing in a group, and the picture of a day (#1015).
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it, expect, vi } from 'vitest';
import { BADGES, TIERS, badgeState, badgesFrom, countryOf, localTime, seasonStart, sessionSummary, totalsOf } from '../src/badges.js';
import { compareRows, createCompare, SEND_EVERY_MS } from '../src/compare.js';
import { createDayPicture, creditLines, layTrack, sharePicture, trackParts, wrap } from '../src/daypic.js';
import { createBadges } from '../src/badgesui.js';
import { applyMessage, newRoom, publicState, TOTALS_MAX } from '../worker/room.js';

const ALPS = { region: 'Tyrol, Austria', tz: 'Europe/Vienna', lat: 47 }, JAY = { region: 'Vermont, USA', tz: 'America/New_York', lat: 45 };
const at = (iso) => Date.parse(iso);
/** A saved session: `runs` runs of 200 m, the first lift at `iso`, the last run ending `hours` later. */
const day = (iso, { runs = 5, hours = 2, sim = false, resort = 'a', place = ALPS, vert = runs * 200 } = {}) => {
  const t0 = at(iso), end = t0 + hours * 36e5;
  return sessionSummary({ id: iso + resort, start: t0, resort, sim, stats: { vert, runCount: runs, skiDist: runs * 1000, topSpeed: 40,
    lifts: [{ t0, t1: t0 + 6e5 }], runs: runs ? [{ t0: end - 6e5, t1: end }] : [] } }, place);
};
const won = (days) => badgeState(days).list.filter((b) => b.at !== null).map((b) => b.id);

describe('badges', () => {
  it('has 20 to 30, each with its own id, and none for speed, hard runs, one big day or the dark', () => {
    expect(BADGES.length).toBeGreaterThanOrEqual(20);
    expect(BADGES.length).toBeLessThanOrEqual(30);
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    expect([...new Set(BADGES.map((b) => b.metric))].sort()).toEqual(['countries', 'days', 'dist', 'early', 'full', 'mountains', 'row', 'runs', 'seasons', 'vert']);
  });
  it('gives every badge a tier, and a harder badge of the same kind a higher one', () => {
    expect(new Set(BADGES.map((b) => b.tier))).toEqual(new Set(TIERS));
    for (const b of BADGES) for (const c of BADGES) if (b.metric === c.metric && b.need < c.need) expect(TIERS.indexOf(b.tier), `${b.id}, ${c.id}`).toBeLessThan(TIERS.indexOf(c.tier));
  });
  it('gives nothing for no days, simulated days, days without a run and damaged days', () => {
    expect(badgeState([])).toMatchObject({ earned: 0 });
    const days = [day('2026-12-01T07:30:00Z', { sim: true }), day('2026-12-02T07:30:00Z', { runs: 0 }), sessionSummary({ id: 'x' }), sessionSummary({ id: 'y', start: at('2026-12-03T09:00:00Z'), stats: { vert: NaN, runCount: 'many', runs: 'no', lifts: null } })];
    expect(won(days)).toEqual([]);
  });
  it('dates a badge on the day the total was reached, whatever the order, and shows progress to the next', () => {
    const days = [1, 2, 3, 5, 8].map((d) => day(`2026-12-0${d}T10:00:00Z`)), s = badgeState([...days].reverse());
    const of = (id) => s.list.find((b) => b.id === id);
    expect(of('days1').at).toBe(days[0].start);
    expect(of('runs1').at).toBe(days[1].start);
    expect(of('vert1').at).toBe(days[0].start);
    expect(of('vert2')).toMatchObject({ at: days[4].start, have: 4806 });
    expect(of('row1').at).toBe(days[2].start);
    expect(of('row2')).toMatchObject({ at: null, have: 3 });
    expect(of('days10')).toMatchObject({ at: null, have: 5 });
    expect(s.earned).toBe(won(days).length);
    expect(s.next.at).toBe(null);
    expect(badgesFrom(days, days[2].id).map((b) => b.id)).toEqual(['row1']);
  });
  it('says the date at the mountain, whatever the phone\'s time zone', async () => {
    const start = at('2027-01-10T23:30:00Z'), seen = [], niseko = { region: 'Hokkaido, Japan', tz: 'Asia/Tokyo', lat: 42.8 };   // 8:30 on the 11th there
    const b = createBadges({ sessions: { list: async () => [{ id: 'n', start, stats: { vert: 200, runCount: 1, skiDist: 900 } }] }, place: () => niseko, resortOf: () => 'niseko',
      fmtVert: String, fmtDist: String, fmtDay: (d) => { seen.push(d); return d; }, toast() {}, quiet: () => false, changed() {} });
    b.days();
    await vi.waitFor(() => expect(b.days()).toHaveLength(1));
    expect(b.sheet()[1]).toContain('2027-01-11');
    expect(new Set(seen)).toEqual(new Set(['2027-01-11']));
  });
  it('counts two sessions on one date as one day, and different mountains and countries once each', () => {
    const days = [day('2026-12-01T08:00:00Z'), day('2026-12-01T12:00:00Z', { resort: 'b' }), day('2026-12-02T15:00:00Z', { resort: 'c', place: JAY })], s = badgeState(days);
    const have = Object.fromEntries(s.list.map((b) => [b.id, b.have]));
    expect(have).toMatchObject({ days5: 2, mtn2: 3, ctry2: 2 });
  });
  it('an early lift counts from 7:00 to 9:00 at the mountain, and a full day only between 7:00 and 17:00', () => {
    const early = (iso, o) => day(iso, o).early;
    expect(early('2026-12-01T07:30:00Z')).toBe(true);        // 8:30 in Vienna
    expect(early('2026-12-01T08:00:00Z')).toBe(false);       // 9:00
    expect(early('2026-12-01T05:30:00Z')).toBe(false);       // 6:30: too early to reward
    expect(early('2026-12-01T13:30:00Z', { place: JAY })).toBe(true);
    expect(won([day('2026-12-01T08:30:00Z', { hours: 5 })])).toContain('full1');
    expect(won([day('2026-12-01T08:30:00Z', { hours: 4.5 })])).not.toContain('full1');
    expect(won([day('2026-12-01T13:00:00Z', { hours: 7 })])).not.toContain('full1');   // 14:00 to 21:00
    expect(won([day('2026-12-01T08:00:00Z', { hours: 2 }), day('2026-12-01T12:00:00Z', { hours: 2 })])).toContain('full1');
  });
  it('winters: December and January are one season, southern days follow the calendar year', () => {
    const have = (days) => badgeState(days).list.find((b) => b.id === 'season2').have;
    expect(have([day('2026-12-20T10:00:00Z'), day('2027-01-05T10:00:00Z')])).toBe(1);
    expect(have([day('2026-04-20T10:00:00Z'), day('2026-12-05T10:00:00Z')])).toBe(2);
    const nz = { region: 'Otago Region, New Zealand', tz: 'Pacific/Auckland', lat: -45 };
    expect(have([day('2026-07-20T00:00:00Z', { place: nz }), day('2026-08-20T00:00:00Z', { place: nz })])).toBe(1);
    expect([seasonStart('2026-12-29'), seasonStart('2027-03-01'), seasonStart('2026-07-10', true)]).toEqual(['2026-08-01', '2026-08-01', '2026-01-01']);
  });
  it('imported days count like any other; one from a mountain without a map here counts for no mountain or country', () => {
    const s = { stats: { vert: 600, runCount: 3, skiDist: 3000 }, imported: true };
    const known = sessionSummary({ ...s, id: 'a', start: at('2026-12-01T10:00:00Z'), resort: 'a' }, ALPS), nameless = ['02', '03'].map((d) => sessionSummary({ ...s, id: d, start: at(`2026-12-${d}T10:00:00Z`), resort: 'elsewhere', origin: { lat: -45, lon: 169 } }, JAY));
    const have = Object.fromEntries(badgeState([known, ...nameless]).list.map((b) => [b.id, b.have]));
    expect(have).toMatchObject({ days5: 3, runs1: 9, vert1: 1000, vert2: 1800, dist1: 9000, mtn3: 1, ctry2: 1 });
    expect(nameless[0].south).toBe(true);
    expect(badgeState(nameless).list.find((b) => b.id === 'mtn3').have).toBe(0);
  });
  it('days in a row go over the end of a month and the clock change', () => {
    expect(won(['2027-03-27', '2027-03-28', '2027-03-29', '2027-03-30', '2027-03-31', '2027-04-01'].map((d) => day(`${d}T10:00:00Z`)))).toContain('row2');
  });
  it('reads the country and the local time, also for unknown mountains and time zones', () => {
    expect([countryOf(ALPS), countryOf({ region: 'Andorra' }), countryOf(null)]).toEqual(['Austria', 'Andorra', null]);
    expect(localTime(at('2026-12-31T23:30:00Z'), 'Europe/Vienna')).toEqual({ day: '2027-01-01', min: 30 });
    expect(localTime(at('2026-12-31T12:00:00Z'), 'Not/AZone').day).toBe('2026-12-31');
  });
});

describe('totals for a group', () => {
  it('adds up today and this season only, with nothing about speed, place or time', () => {
    const days = [day('2026-04-01T10:00:00Z'), day('2026-12-28T10:00:00Z', { runs: 3 }), day('2026-12-29T08:00:00Z', { runs: 2 }), day('2026-12-29T12:00:00Z', { runs: 1 }), day('2026-12-29T13:00:00Z', { sim: true })];
    expect(totalsOf(days, '2026-12-29')).toEqual({ today: { v: 600, r: 3 }, season: { v: 1200, r: 6, d: 2 } });
  });
  it('leaves imported days out, while badges count them', () => {
    const s = { start: at('2026-12-29T10:00:00Z'), stats: { vert: 900, runCount: 4, skiDist: 4000 } }, own = sessionSummary({ ...s, id: 'own' }, ALPS), brought = sessionSummary({ ...s, id: 'in', imported: true }, ALPS);
    expect(totalsOf([own, brought], '2026-12-29')).toEqual({ today: { v: 900, r: 4 }, season: { v: 900, r: 4, d: 1 } });
    expect(won([brought])).toContain('days1');
  });
  it('sorts by vertical, and leaves "today" empty for totals sent yesterday', () => {
    const now = at('2026-12-29T09:00:00Z'), T = (v, when) => ({ today: { v, r: 1 }, season: { v: v * 2, r: 2, d: 1 }, at: at(when) });
    const m = [{ id: 'a', name: 'A', totals: T(100, '2026-12-29T08:00:00Z') }, { id: 'b', name: 'B', totals: T(900, '2026-12-28T15:00:00Z') }, { id: 'c', name: 'C' }];
    expect(compareRows(m, 'today', now, 'Europe/Vienna').map((r) => [r.id, r.v])).toEqual([['a', 100], ['b', null]]);
    expect(compareRows(m, 'season', now, 'Europe/Vienna').map((r) => [r.id, r.v, r.d])).toEqual([['b', 1800, 1], ['a', 200, 1]]);
  });

  const setUp = () => {
    const store = new Map(), out = [], g = { code: 'ABCDEF', status: 'online', skew: 0, state: { members: [{ id: 'me', name: 'Ann' }] }, client: { send: (m) => { out.push(m); return true; } } };
    const box = { g, out, live: null, c: null, store, age: false };
    box.c = createCompare({ age: () => box.age, prefs: { get: (k, d) => store.get(k) ?? d, set: (k, v) => store.set(k, v) }, group: () => box.g, myId: () => 'me', place: () => ALPS, days: () => [], live: () => box.live, fmtVert: (m) => `${m} m` });
    return box;
  };
  it('sends nothing until switched on, then at most once a minute, and takes it back when switched off', () => {
    vi.useFakeTimers({ now: at('2026-12-29T10:00:00Z') });
    const b = setUp(), mine = () => b.g.state.members[0];
    b.c.sync();
    expect(b.out).toEqual([]);
    expect(b.c.card()).not.toMatch(/ checked/);
    b.c.set(true);
    expect(b.out).toEqual([{ t: 'totals', on: true, today: { v: 0, r: 0 }, season: { v: 0, r: 0, d: 0 } }]);
    mine().totals = { ...b.out[0], at: Date.now() };
    b.live = day('2026-12-29T09:00:00Z');
    vi.advanceTimersByTime(5000); b.c.sync();
    expect(b.out).toHaveLength(1);
    vi.advanceTimersByTime(SEND_EVERY_MS); b.c.sync(); b.c.sync();
    expect(b.out).toHaveLength(2);
    expect(b.out[1].today).toEqual({ v: 1000, r: 5 });
    vi.advanceTimersByTime(SEND_EVERY_MS); b.c.sync();
    expect(b.out).toHaveLength(2);                                // nothing new to say
    b.g.status = 'offline'; b.c.set(false);
    expect(b.out).toHaveLength(2);
    expect(b.c.card()).not.toMatch(/<table/);
    b.g.status = 'online'; b.c.sync();                           // still shown by the group: taken back now
    expect(b.out.at(-1)).toEqual({ t: 'totals', on: false });
    vi.useRealTimers();
  });
  it('sends only for a known adult: with the age unknown, totals are taken back and the card stays, switched off', () => {
    for (const [age, shown] of [[null, true], [true, false]]) {
      const b = setUp();
      b.c.set(true);
      b.g.state.members[0].totals = { ...b.out[0], at: Date.now() };
      b.age = age;
      b.c.sync();
      expect(b.out.slice(1), `age ${age}`).toEqual([{ t: 'totals', on: false }]);
      delete b.g.state.members[0].totals;
      b.c.sync(Date.now() + 2 * SEND_EVERY_MS);
      expect(b.out).toHaveLength(2);
      expect(b.c.card().includes('id="f-compare"')).toBe(shown);
      expect(b.c.card()).not.toMatch(/ checked/);
    }
  });
  it('looks at the days at most once a minute, also while nothing changes', () => {
    const b = setUp(), days = vi.fn(() => []);
    b.c = createCompare({ age: () => false, prefs: { get: () => 'ABCDEF', set() {} }, group: () => b.g, myId: () => 'me', place: () => ALPS, days: () => [], live: () => { days(); return null; }, fmtVert: String });
    b.c.sync(0 + SEND_EVERY_MS);
    b.g.state.members[0].totals = { ...b.out[0], at: 0 };
    for (let s = 1; s <= 600; s++) b.c.sync(SEND_EVERY_MS + s * 1000);
    expect(b.out).toHaveLength(1);
    expect(days.mock.calls.length).toBeLessThanOrEqual(11);
  });
  it('is off in the next group, after leaving, and for a child or someone waiting', () => {
    const b = setUp();
    b.c.set(true);
    b.g = { ...b.g, code: 'GHJKMN' };
    expect(b.c.on()).toBe(false);
    b.g = { ...b.g, code: 'ABCDEF' };
    expect(b.c.on()).toBe(true);
    b.c.forget('ABCDEF');
    expect(b.c.on()).toBe(false);
    for (const who of [{ kid: true }, { waiting: true }]) {
      const c = setUp(); Object.assign(c.g.state, who);
      c.c.set(true);
      expect([c.out, c.c.card()]).toEqual([[], '']);
    }
  });
  it('writes members\' names and numbers safely', () => {
    const b = setUp();
    b.c.set(true);
    b.g.state.members = [{ id: 'x1', name: '<img src=x onerror=1>', color: '"><q>', totals: { today: { v: '<u>', r: 2 }, season: {}, at: Date.now() } }];
    expect(b.c.card()).toContain('&lt;img');
    expect(b.c.card()).not.toMatch(/<img|<q>|<u>/);
  });
});

describe('totals on the server', () => {
  const now = 1_800_000_000_000, good = { t: 'totals', on: true, today: { v: 1200.4, r: 6 }, season: { v: 30000, r: 140, d: 12 } };
  const room3 = () => {
    const room = newRoom('ABCDEF', now);
    for (const id of ['member-a', 'member-b', 'member-c']) applyMessage(room, null, { t: 'hello', id, name: id }, now);
    return room;
  };
  const seen = (room, viewer) => publicState(room, new Set(), now, viewer).members.filter((m) => m.totals).map((m) => m.id);
  it('only members who show theirs see the others who do', () => {
    const room = room3();
    expect(applyMessage(room, 'member-a', good, now)).toEqual({ changed: true });
    expect([seen(room, 'member-a'), seen(room, 'member-b'), seen(room, null)]).toEqual([['member-a'], [], []]);
    applyMessage(room, 'member-b', good, now);
    expect([seen(room, 'member-a'), seen(room, 'member-b'), seen(room, 'member-c')]).toEqual([['member-a', 'member-b'], ['member-a', 'member-b'], []]);
    applyMessage(room, 'member-a', { t: 'block', id: 'member-b' }, now);
    expect(seen(room, 'member-b')).toEqual(['member-b']);
  });
  it('keeps the numbers only: rounded, capped, nothing else from the message', () => {
    const room = room3();
    applyMessage(room, 'member-a', { ...good, top: 40, today: { v: 1200.4, r: 6, topSpeed: 33 }, season: { v: 1e12, r: 1e9, d: 5000 } }, now);
    expect(room.members['member-a'].totals).toEqual({ today: { v: 1200, r: 6 }, season: TOTALS_MAX.season, at: now });
  });
  it('refuses bad numbers and keeps what was there', () => {
    const room = room3();
    applyMessage(room, 'member-a', good, now);
    const kept = room.members['member-a'].totals;
    for (const bad of [{}, { today: null }, { today: { v: -1, r: 2 } }, { today: { v: '5', r: 2 } }, { today: { v: NaN, r: 2 } }, { season: { v: 1, r: 1 } }, { season: [1, 2, 3] }]) {
      const msg = { t: 'totals', on: true, ...(Object.keys(bad).length && { ...good, ...bad }) };
      expect(applyMessage(room, 'member-a', msg, now)).toMatchObject({ error: 'bad_totals' });
    }
    expect(room.members['member-a'].totals).toBe(kept);
    expect(applyMessage(room, null, good, now)).toMatchObject({ error: 'not_joined' });
  });
  it('are gone when switched off, on leaving, on being removed and for a new stay', () => {
    const room = room3();
    for (const id of ['member-a', 'member-b', 'member-c']) applyMessage(room, id, good, now);
    expect(applyMessage(room, 'member-b', { t: 'totals', on: false }, now)).toEqual({ changed: true });
    expect(applyMessage(room, 'member-b', { t: 'totals' }, now)).toEqual({ changed: false });
    expect(seen(room, 'member-a')).toEqual(['member-a', 'member-c']);
    applyMessage(room, 'member-a', { t: 'remove', id: 'member-c' }, now);
    const { key } = room.members['member-a'];
    applyMessage(room, 'member-a', { t: 'hello', id: 'member-a', key }, now);          // a reconnect keeps them
    expect(seen(room, 'member-a')).toEqual(['member-a']);
    applyMessage(room, 'member-a', { t: 'hello', id: 'member-a', key, back: true }, now);  // back after leaving: starts without
    expect(seen(room, 'member-a')).toEqual([]);
    applyMessage(room, 'member-a', good, now);
    applyMessage(room, 'member-a', { t: 'leave' }, now);
    expect(JSON.stringify(room)).not.toContain('season');
  });
  it('a phone with an older version works on: it sends none, sees none, and its other messages are as before', () => {
    const room = room3();
    applyMessage(room, 'member-a', good, now);
    applyMessage(room, 'member-b', { t: 'share', on: true }, now);
    expect(applyMessage(room, 'member-b', { t: 'pos', lat: 45, lon: -72 }, now)).toEqual({ changed: true, pos: true });
    const view = publicState(room, new Set(), now, 'member-b');
    expect(view.members.map((m) => Object.keys(m).join())).toEqual(Array(3).fill('id,name,avatar,color,sharing,online,pos'));
  });
  it('a child\'s phone cannot send them, and is not shown the others\'', () => {
    const room = room3();
    for (const id of ['member-a', 'member-c']) applyMessage(room, id, good, now);
    room.members['member-b'].kid = true;
    expect(applyMessage(room, 'member-b', good, now)).toMatchObject({ error: 'not_allowed' });
    expect(seen(room, 'member-b')).toEqual([]);
    expect(seen(room, 'member-a')).toEqual(['member-a', 'member-c']);
  });
});

describe('the picture of a day', () => {
  const resort = { trails: [{ pts: [0, 0, 0, 1000] }], lifts: [{ pts: [50, 0, 50, 1000] }] };
  // 2 km of road from the village, then up the lift and down the run
  const road = Array.from({ length: 100 }, (_, i) => [i * 1000, 2000 - i * 20, 0, 0, 1, 0]);
  const up = Array.from({ length: 51 }, (_, i) => [1e5 + i * 1000, 50, i * 20, i * 5, 2, 0]), down = Array.from({ length: 51 }, (_, i) => [2e5 + i * 1000, 0, 1000 - i * 20, 250 - i * 5, 1, 0]);
  const points = [...road, ...up, ...down], stats = { lifts: [{ i0: 100, i1: 150 }], runs: [{ i0: 0, i1: 99 }, { i0: 151, i1: 201 }] };
  it('draws only what is close to the mountain\'s runs and lifts, never the way there', () => {
    const parts = trackParts(points, stats, resort), xs = parts.flatMap((p) => p.pts.map((q) => q[0]));
    expect(parts.map((p) => p.lift)).toEqual([true, false, false]);
    expect(Math.max(...xs)).toBeLessThanOrEqual(110);
    expect(trackParts(points, stats, { trails: [], lifts: [] })).toEqual([]);
    expect(trackParts([], { runs: [{ i0: 0, i1: 9 }] }, resort)).toEqual([]);
  });
  it('fits the track in its box with uphill at the top', () => {
    const box = { x: 100, y: 200, w: 300, h: 400 }, laid = layTrack(trackParts(points, stats, resort), box);
    for (const [x, y] of laid.flatMap((p) => p.pts)) { expect(x).toBeGreaterThanOrEqual(99.9); expect(x).toBeLessThanOrEqual(400.1); expect(y).toBeGreaterThanOrEqual(199.9); expect(y).toBeLessThanOrEqual(600.1); }
    const lift = laid[0].pts;
    expect(lift.at(-1)[1]).toBeLessThan(lift[0][1]);
    expect(layTrack([], box)).toEqual([]);
  });
  it('breaks long names over two lines and cuts what still does not fit', () => {
    const w = (s) => s.length;
    expect(wrap('Jay Peak', 20, w)).toEqual(['Jay Peak']);
    expect(wrap('Les Portes du Soleil Avoriaz', 16, w)).toEqual(['Les Portes du', 'Soleil Avoriaz']);
    expect(wrap('Les Portes du Soleil Avoriaz Morzine', 16, w)[1]).toBe('Soleil Avoriaz…');
    expect(wrap('白樺湖ロイヤルヒル', 5, w)).toEqual(['白樺湖ロイ', 'ヤルヒル']);
  });
  it('shows the whole credit of every mountain\'s ground, without the shares of each model', () => {
    const wide = (s) => s.length * 12.1;   // wider than any of the picture's fonts writes these at 22 px
    const credits = new Set(readdirSync('tools/resorts').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`tools/resorts/${f}`, 'utf8')).terrain_source).filter(Boolean));
    expect(credits.size).toBeGreaterThan(50);
    for (const c of credits) {
      const lines = creditLines(c, wide), text = lines.join(' ');
      expect(lines.length).toBeLessThanOrEqual(2);
      expect(text).not.toMatch(/…|%/);
      expect(c.startsWith(text)).toBe(true);
      if (c.includes('COPERNICUS')) expect(text).toMatch(/provided under COPERNICUS by the European Union and ESA\)$/);
    }
    expect(creditLines('USGS 3DEP elevation (public domain) (1 m lidar 100%)', wide)).toEqual(['USGS 3DEP elevation (public domain)']);
  });
  it('gives only advice that works where it is shown when sharing fails', async () => {
    const said = async (native) => {
      const blob = new Blob(['x'], { type: 'image/jpeg' }), out = [];
      vi.stubGlobal('Image', class { decode() { return Promise.resolve(); } });
      const c = new Proxy({}, { get: (o, k) => o[k] ?? (k === 'measureText' ? () => ({ width: 10 }) : () => ({ addColorStop() {} })), set: (o, k, v) => { o[k] = v; return true; } });
      vi.stubGlobal('document', { createElement: () => ({ getContext: () => c, toBlob: (f) => f(blob) }) });
      vi.stubGlobal('navigator', {});
      vi.stubGlobal('SkiWithMeShare', native);
      const ready = Promise.withResolvers();
      const p = createDayPicture({ data: () => ({ mountain: 'Jay Peak', date: 'today', track: [], facts: [] }), redraw: ready.resolve, toast: (m) => out.push(m), inApp: true });
      p.open('d'); await ready.promise; await p.share();
      vi.unstubAllGlobals();
      return out;
    };
    expect(await said({ picture: async () => { throw new Error(); } })).toEqual(['Sharing did not work. Try again.']);
    expect(await said(undefined)).toEqual(['Sharing did not work. Press and hold the picture to save it.']);
  });
  it('uses the share sheet for files where there is one, and says so when it is closed or does not work', async () => {
    const blob = new Blob(['x'], { type: 'image/jpeg' }), sent = [], nav = { canShare: () => true, share: async (d) => { sent.push(d.files[0].name); } };
    expect(await sharePicture(blob, 'd.jpg', { nav, native: null })).toBe('shared');
    expect(sent).toEqual(['d.jpg']);
    nav.share = async () => { throw Object.assign(new Error(), { name: 'AbortError' }); };
    expect(await sharePicture(blob, 'd.jpg', { nav, native: null })).toBe('cancelled');
    expect(await sharePicture(blob, 'd.jpg', { nav: {}, native: null, inApp: true })).toBe('failed');
  });
  it('never carries a speed or a name', () => {
    const main = readFileSync('src/main.js', 'utf8'), data = main.slice(main.indexOf('function dayPictureData'), main.indexOf('const skiDayOf'));
    expect(data).toContain('trackParts');
    expect(data).toContain('if (!s || s.origin) return null;');   // a day of a mountain without a map here has no picture
    expect(main).toMatch(/!s\.origin \? `<button class="btn outline" data-act="daypic"/);
    expect(data).not.toMatch(/peed|profile|group/i);
  });
});
