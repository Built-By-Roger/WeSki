// The social posting schedule (tools/marketing/schedule.mjs, issue #616).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { extend, postsOn, taskOfCron, toUtc, zoned, offsetMinutes, addDays, weekday, check, load, loadIndex, postId, DAYS } from '../tools/marketing/schedule.mjs';

const index = loadIndex();
const file = load();
const base = { ...file, posts: [], start: '2026-12-21' };     // a Monday
const year = extend(base, '2027-12-31', index);

describe('the filled-in schedule', () => {
  it('the file is valid', () => expect(check(file, index)).toEqual([]));

  it('leaves the evening weather to the day\'s picks: three evening times, no weather filled in', () => {
    expect(file.times.evening).toEqual(['19:30', '20:15', '21:00']);
    expect(year.filter((p) => p.type === 'weather')).toEqual([]);
  });

  it('follows the weekday plan at 12:30 pm and about 5 pm, never two of a kind, and answers each guess on the story at the same time', () => {
    const want = { 1: ['guess', 'feature'], 2: ['flyover', 'guess'], 3: ['feature', 'flyover'], 4: ['guess', 'flyover'], 5: ['flyover', 'feature'], 6: ['flyover', 'guess'], 0: ['feature', 'guess'] };
    expect(Object.fromEntries(Object.entries(DAYS).map(([k, v]) => [k, v.map((x) => (x === 'weekend' ? 'flyover' : x))]))).toEqual(want);
    for (let d = '2026-12-22'; d <= '2027-03-31'; d = addDays(d, 1)) {
      const reels = year.filter((p) => p.date === d && p.type !== 'guess-reveal');
      expect(reels.map((p) => `${p.time} ${p.type}`), d).toEqual([`12:30 ${want[weekday(d)][0]}`, `17:00 ${want[weekday(d)][1]}`]);
      const reveal = year.filter((p) => p.date === d && p.type === 'guess-reveal');
      expect(reveal.map((p) => `${p.time} ${p.mountains[0]}`), d).toEqual(reels.filter((p) => p.type === 'guess').map((p) => `${p.time} ${p.mountains[0]}`));
    }
  });

  it('never gives a guess away: its answers are in no other post that day (but its own story answer), nor its answer in a flyover 3 days either side', () => {
    for (const g of year.filter((p) => p.type === 'guess')) {
      for (const p of year.filter((x) => x.date === g.date && x !== g && x.type !== 'feature' && !(x.type === 'guess-reveal' && x.time === g.time))) for (const m of g.mountains) expect(p.mountains, `${g.date} ${m}`).not.toContain(m);
      for (const f of year.filter((x) => x.type === 'flyover' && Math.abs(Date.parse(x.date) - Date.parse(g.date)) <= 3 * 864e5)) expect(f.mountains[0], g.date).not.toBe(g.mountains[0]);
    }
  });

  it('a reveal answers the guess posted at the same time', () => {
    for (const r of year.filter((p) => p.type === 'guess-reveal')) {
      const g = year.find((p) => p.type === 'guess' && p.date === r.date && p.time === r.time);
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

  it('no mountain is flown over twice within a week', () => {
    const fly = year.filter((p) => p.type === 'flyover');
    for (const [i, p] of fly.entries()) {
      for (const q of fly.slice(i + 1)) if (q.mountains[0] === p.mountains[0]) expect(q.date >= addDays(p.date, 7), `${p.mountains[0]} ${p.date} ${q.date}`).toBe(true);
    }
  });

  it('Friday\'s flyover is a big weekend mountain, and every rotation mountain gets flown over', () => {
    const fly = year.filter((p) => p.type === 'flyover');
    for (const p of fly.filter((x) => weekday(x.date) === 5)) expect(file.weekendFlyover).toContain(p.mountains[0]);
    expect(new Set(fly.map((p) => p.mountains[0]))).toEqual(new Set(file.rotation));
  });

  it('the feature videos take turns, each once before any repeats, with the maps it opens', () => {
    const f = year.filter((p) => p.type === 'feature');
    for (let i = 0; i + file.features.length <= f.length; i += file.features.length) expect(new Set(f.slice(i, i + file.features.length).map((p) => p.feature)).size).toBe(file.features.length);
    for (const p of f) expect(p.mountains).toEqual(file.featureMaps[p.feature]);
  });

  it('lists exactly the feature videos the video tool makes', () => {
    const src = readFileSync('tools/marketing/features.mjs', 'utf8'), body = src.slice(src.indexOf('const FEATURES = {'));
    const names = [...body.slice(0, body.indexOf('\n};')).matchAll(/^ {2}([a-z]+): \{/gm)].map((m) => m[1]);
    expect([...file.features].sort()).toEqual(names.sort());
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
    expect(postsOn(own, '2026-12-22', index, '12:30').map((p) => p.type)).toEqual(['flyover']);
    const pair = { ...base, posts: [{ date: '2026-12-21', time: '12:30', type: 'guess', mountains: ['stowe', 'okemo'], skip: true }, { date: '2026-12-21', time: '12:30', type: 'guess-reveal', mountains: ['stowe'] }] };
    expect(postsOn(pair, '2026-12-21', index, '12:30')).toEqual([]);   // no answer to a skipped guess
  });

  it('spots mistakes in the file', () => {
    const bad = check({ ...base, posts: [{ date: '21/12/2026', time: '12:30', type: 'reel', mountains: ['nowhere'] }] }, index);
    expect(bad.join('\n')).toMatch(/YYYY-MM-DD[\s\S]*type is one of[\s\S]*nowhere/);
  });

  it('every post time is on one of the Worker\'s wake-ups', () => {
    const ticks = readFileSync('tools/social-worker/wrangler.jsonc', 'utf8').match(/"crons": \["([\d,]+) \* \* \* \*"\]/)[1].split(',').map(Number);
    const times = [file.times.midday, file.times.afternoon, ...file.times.evening, ...year.map((p) => p.time)];
    for (const t of times) expect(ticks, t).toContain(Number(t.slice(3)));
    for (const p of file.posts) expect(ticks, p.time).toContain(Number(p.time.slice(3)));
  });

  it('names posts for files', () => {
    expect(postId({ date: '2026-12-21', time: '12:30', type: 'guess', mountains: ['stowe', 'okemo'] })).toBe('2026-12-21-1230-guess-stowe');
    expect(postId({ date: '2026-12-21', time: '17:00', type: 'feature', feature: 'friend', mountains: ['killington'] })).toBe('2026-12-21-1700-feature-friend');
  });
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
