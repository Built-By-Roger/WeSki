// The social posting schedule (tools/marketing/schedule.mjs, issue #616).
import { describe, it, expect } from 'vitest';
import { extend, postsOn, taskOfCron, toUtc, zoned, offsetMinutes, addDays, weekday, check, load, loadIndex, postId } from '../tools/marketing/schedule.mjs';

const index = loadIndex();
const file = load();
const base = { ...file, posts: [], start: '2026-12-21' };     // a Monday
const year = extend(base, '2027-12-31', index);

describe('the filled-in schedule', () => {
  it('the file is valid', () => expect(check(file, index)).toEqual([]));

  it('posts a weather video every evening at 7:30 pm', () => {
    for (let d = '2026-12-21'; d <= '2027-03-31'; d = addDays(d, 1)) {
      const w = year.filter((p) => p.date === d && p.type === 'weather');
      expect(w.length, d).toBe(1);
      expect(w[0].time).toBe('19:30');
    }
  });

  it('follows the weekday plan at 12:30 pm', () => {
    const want = { 1: ['guess'], 2: ['guess-reveal', 'flyover'], 3: ['flyover'], 4: ['guess'], 5: ['guess-reveal', 'flyover'], 6: [], 0: [] };
    for (let d = '2026-12-21'; d <= '2027-03-31'; d = addDays(d, 1)) {
      const mid = year.filter((p) => p.date === d && p.type !== 'weather');
      expect(mid.map((p) => p.type).sort(), d).toEqual([...want[weekday(d)]].sort());
      for (const p of mid) expect(p.time).toBe('12:30');
    }
  });

  it('a reveal answers the day before\'s guess', () => {
    for (const r of year.filter((p) => p.type === 'guess-reveal')) {
      const g = year.find((p) => p.type === 'guess' && p.date === addDays(r.date, -1));
      expect(r.mountains[0]).toBe(g.mountains[0]);
    }
  });

  it('a guess has two different answers from the rotation', () => {
    for (const g of year.filter((p) => p.type === 'guess')) {
      expect(g.mountains).toHaveLength(2);
      expect(g.mountains[0]).not.toBe(g.mountains[1]);
      for (const m of g.mountains) expect(file.rotation).toContain(m);
    }
  });

  it('no mountain is flown over twice within 3 weeks', () => {
    const fly = year.filter((p) => p.type === 'flyover');
    for (const [i, p] of fly.entries()) {
      for (const q of fly.slice(i + 1)) if (q.mountains[0] === p.mountains[0]) expect(q.date >= addDays(p.date, 21), `${p.mountains[0]} ${p.date} ${q.date}`).toBe(true);
    }
  });

  it('Friday\'s flyover is a big weekend mountain, and every rotation mountain gets flown over', () => {
    const fly = year.filter((p) => p.type === 'flyover');
    for (const p of fly.filter((x) => weekday(x.date) === 5)) expect(file.weekendFlyover).toContain(p.mountains[0]);
    expect(new Set(fly.map((p) => p.mountains[0]))).toEqual(new Set(file.rotation));
  });

  it('the weather rotation goes through every mountain before repeating', () => {
    const w = year.filter((p) => p.type === 'weather').map((p) => p.mountains[0]);
    for (let i = 0; i + file.rotation.length <= w.length; i += file.rotation.length) expect(new Set(w.slice(i, i + file.rotation.length)).size).toBe(file.rotation.length);
  });

  it('keeps the file\'s posts and fills in only after them, the same way every time', () => {
    const own = { ...base, posts: [{ date: '2026-12-21', time: '12:30', type: 'flyover', mountains: ['stowe'], caption: 'Hello' }] };
    const a = extend(own, '2027-01-31', index), b = extend(own, '2027-01-31', index);
    expect(a).toEqual(b);
    expect(a.filter((p) => p.date === '2026-12-21')).toEqual(own.posts);
    expect(a.filter((p) => p.date === '2026-12-22').length).toBeGreaterThan(0);
  });

  it('a skipped post is left out', () => {
    const own = { ...base, posts: [{ date: '2026-12-21', time: '12:30', type: 'guess', mountains: ['stowe', 'okemo'], skip: true }] };
    expect(postsOn(own, '2026-12-21', index, '12:30')).toEqual([]);
    expect(postsOn(own, '2026-12-22', index, '12:30').map((p) => p.type)).toEqual(['flyover']);   // no reveal of a skipped guess
  });

  it('spots mistakes in the file', () => {
    const bad = check({ ...base, posts: [{ date: '21/12/2026', time: '12:30', type: 'reel', mountains: ['nowhere'] }] }, index);
    expect(bad.join('\n')).toMatch(/YYYY-MM-DD[\s\S]*type is one of[\s\S]*nowhere/);
  });

  it('names posts for files', () => expect(postId({ date: '2026-12-21', time: '12:30', type: 'guess', mountains: ['stowe', 'okemo'] })).toBe('2026-12-21-1230-guess-stowe'));
});

describe('US Eastern time', () => {
  const tz = 'America/New_York';
  it('converts both ways, winter and summer', () => {
    expect(toUtc('2026-12-21', '19:30', tz).toISOString()).toBe('2026-12-22T00:30:00.000Z');
    expect(toUtc('2027-07-01', '12:30', tz).toISOString()).toBe('2027-07-01T16:30:00.000Z');
    expect(zoned(new Date('2026-12-22T00:30:00Z'), tz)).toEqual({ date: '2026-12-21', time: '19:30', weekday: 1 });
    expect(offsetMinutes(new Date('2026-12-21T12:00:00Z'), tz)).toBe(-300);
    expect(offsetMinutes(new Date('2027-07-01T12:00:00Z'), tz)).toBe(-240);
  });

  it('runs only the cron of the pair that matches the season, however late it starts', () => {
    const winter = new Date('2026-12-21T13:40:00Z'), summer = new Date('2027-04-05T12:40:00Z');
    expect(taskOfCron('7 13 * * 1-5', winter, file)).toBe('midday');
    expect(taskOfCron('7 12 * * 1-5', winter, file)).toBe(null);
    expect(taskOfCron('7 12 * * 1-5', summer, file)).toBe('midday');
    expect(taskOfCron('7 13 * * 1-5', summer, file)).toBe(null);
    expect(taskOfCron('33 19 * * *', winter, file)).toBe('evening');
    expect(taskOfCron('33 18 * * *', summer, file)).toBe('evening');
    expect(taskOfCron('17 19 * * 0', winter, file)).toBe('weekly');
    expect(taskOfCron('17 18 * * 0', summer, file)).toBe('weekly');
  });
});
