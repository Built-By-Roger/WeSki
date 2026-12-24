// The social posting job (tools/marketing/post.mjs, tools/marketing/instagram.mjs, issue #616): no network.
import { describe, it, expect, vi } from 'vitest';
import { planOf, postedWeather, captionOf, creditsOf, weatherSources, BRAND, issueBody, marker, postRecord } from '../tools/marketing/post.mjs';
import { load, loadIndex } from '../tools/marketing/schedule.mjs';

const s = { ...load(), posts: [], start: '2026-12-21' }, index = loadIndex();
const made = { caption: 'Stowe tomorrow: 20°F.\n#skiing\n\nWeather: US National Weather Service · Map © OpenStreetMap contributors · terrain USGS 3DEP' };

describe('which posts a run is for', () => {
  it('midday: the 12:30 posts of the day, a guess with its story answer', () => {
    expect(planOf(s, 'midday', '2026-12-21', index).posts.map((x) => `${x.time} ${x.type}`)).toEqual(['12:30 guess', '12:30 guess-reveal']);
    const p = planOf(s, 'midday', '2026-12-22', index);
    expect(p.posts.map((x) => x.type)).toEqual(['flyover']);
    expect(p.posts.every((x) => x.time === '12:30')).toBe(true);
    expect(p.week).toBe('2026-12-21');
  });
  it('afternoon: the 5 pm post of the day', () => {
    expect(planOf(s, 'afternoon', '2026-12-22', index).posts.map((x) => `${x.time} ${x.type}`)).toEqual(['17:00 guess', '17:00 guess-reveal']);
  });
  it('evening: one weather post per picked mountain, at 7:30, 8:15 and 9:00 pm', () => {
    const p = planOf(s, 'evening', '2026-12-22', index, ['stowe', 'killington', 'loon', 'okemo']);
    expect(p.posts.map((x) => `${x.time} ${x.type} ${x.mountains[0]}`)).toEqual(['19:30 weather stowe', '20:15 weather killington', '21:00 weather loon']);
    expect(planOf(s, 'evening', '2026-12-22', index, []).posts).toEqual([]);
  });
  it('evening: weather posts named in the file win over the picks', () => {
    const own = { ...s, posts: [{ date: '2026-12-22', time: '19:30', type: 'weather', mountains: ['jay-peak'] }] };
    expect(planOf(own, 'evening', '2026-12-22', index, ['stowe']).posts.map((x) => x.mountains[0])).toEqual(['jay-peak']);
  });
  it('weekly (Sunday): Monday to Sunday, two a day plus the answers, no weather', () => {
    const p = planOf(s, 'weekly', '2026-12-20', index);
    expect(p.week).toBe('2026-12-21');
    expect(p.posts.filter((x) => x.type !== 'guess-reveal').length).toBe(14);
    expect(p.posts.every((x) => x.type !== 'weather' && x.date >= '2026-12-21' && x.date <= '2026-12-27')).toBe(true);
  });
  it('reads which weather posts went out from the posts\' issues, dry runs left out', async () => {
    const body = (id) => ({ body: `${marker(id)}\nrest` });
    vi.stubGlobal('fetch', async () => ({ ok: true, status: 200, json: async () => [body('2026-12-20-2015-weather-sunday-river'), body('2026-12-20-1930-weather-stowe-dry'), body('2026-12-20-1230-guess-stowe'), { body: null }] }));
    try { expect(await postedWeather('2026-12-14')).toEqual([{ date: '2026-12-20', kind: 'weather', id: 'sunday-river', slot: '20:15' }]); } finally { vi.unstubAllGlobals(); }
  });
});

describe('captions', () => {
  const end = `${BRAND}\nMap data © OpenStreetMap contributors`;
  it('the video tool\'s text, then the brand and only the credits required: none for US weather', () => {
    expect(captionOf({ id: 'x', type: 'weather' }, { ...made, kind: 'weather' }, 'USA')).toBe(`Stowe tomorrow: 20°F.\n#skiing\n\n${end}`);
  });
  it('MET Norway and other attribution sources are credited, by id or read from the caption', () => {
    expect(creditsOf({ id: 'x', type: 'weather' }, { kind: 'weather', sources: { forecast: 'met', measured: ['frost', 'snotel'] } })).toBe(`${end} · Weather: MET Norway`);
    expect(weatherSources({ caption: 'a\n\nWeather: MET Norway (CC BY 4.0) · NWS stations, adjusted to summit and base heights · Map © OpenStreetMap contributors' })).toEqual(['met', 'nws']);
    expect(creditsOf({ id: 'x', type: 'weather' }, { kind: 'weather', sources: { forecast: 'meteoswiss' } })).toBe(`${end} · Weather: MeteoSwiss`);
    expect(() => creditsOf({ id: 'x', type: 'weather' }, { kind: 'weather', sources: { forecast: 'new-source' } })).toThrow(/credit rule/);
  });
  it('refuses a mountain outside the USA until its terrain credit is set', () => {
    expect(() => captionOf({ id: 'x', type: 'flyover' }, { caption: 'a\n\nMap' }, 'France')).toThrow(/terrain/);
  });
  it('an own caption gets the same credits', () => {
    expect(captionOf({ id: 'x', caption: 'Powder day!  ', type: 'weather' }, { ...made, kind: 'weather' })).toBe(`Powder day!\n\n${end}`);
  });
  it('never gives away the answer of a guess', () => {
    const g = { kind: 'guess', caption: 'Guess the mountain: is it Stowe or Okemo?\n#skiing\n\nANSWER (for the story): Stowe\n\nMap © OpenStreetMap contributors' };
    const c = captionOf({ id: 'x', type: 'guess' }, g);
    expect(c).not.toMatch(/ANSWER|terrain/);
    expect(c).toBe(`Guess the mountain: is it Stowe or Okemo?\n#skiing\n\n${end}`);
  });
  it('takes out the tool\'s credits however many paragraphs they are, and uses its source ids', () => {
    const v = { kind: 'weather', caption: 'Stowe tomorrow.\n#skiing\n\nWeather: MET Norway (CC BY 4.0)\n\nMap data © OpenStreetMap contributors', sources: { forecast: 'nws', fill: 'met', measured: ['snotel'] } };
    expect(captionOf({ id: 'x', type: 'weather' }, v, 'USA')).toBe(`Stowe tomorrow.\n#skiing\n\n${end} · Weather: MET Norway`);
  });
  it('refuses an empty or too long caption', () => {
    expect(() => captionOf({ id: 'x' }, { caption: 'Map data © OpenStreetMap contributors' })).toThrow(/no text/);
    expect(() => captionOf({ id: 'x', caption: 'a'.repeat(2200) }, made)).toThrow(/2,200/);
  });
});

describe('the post\'s issue and what the Worker gets', () => {
  it('tells Connor when, how to stop it, the caption and the TikTok steps; no place on a guess', () => {
    const p = { id: '2026-12-21-1230-guess-stowe', type: 'guess', mountains: ['stowe', 'okemo'], story: false, caption: made.caption, location: null, at: '2026-12-21T17:30:00.000Z' };
    const b = issueBody(p, { ...s, index: { stowe: 'Stowe' } }, { video: 'https://v', cover: 'https://c' });
    expect(b.startsWith(marker(p.id))).toBe(true);
    expect(b).toMatch(/Mon, Dec 21, 12:30 PM ET/);
    expect(b).toMatch(/label `hold`, or close this issue/);
    expect(b).toContain(made.caption);
    expect(b).toMatch(/Location: none/);
    expect(b).toMatch(/\[2026-12-21-1230-guess-stowe.mp4\]\(https:\/\/v\)/);
  });
});

describe('the record sent to the Worker', () => {
  it('carries what the Worker needs, and the dry-run mark', () => {
    const p = { id: 'x-dry', type: 'flyover', date: '2026-12-22', time: '12:30', at: '2026-12-22T17:30:00.000Z', story: false, caption: 'c', location: '123', cover: 'posts/x.jpg', file: 'posts/x.mp4', mountains: ['jay-peak'] };
    expect(postRecord(p, 42, true)).toEqual({ id: 'x-dry', type: 'flyover', date: '2026-12-22', time: '12:30', at: p.at, story: false, caption: 'c', location: '123', issue: 42, hasCover: true, dryRun: true });
  });
});
