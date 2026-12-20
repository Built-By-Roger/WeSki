// The social posting job (tools/marketing/post.mjs, tools/marketing/instagram.mjs, issue #616): no network.
import { describe, it, expect } from 'vitest';
import { planOf, captionOf, creditsOf, weatherSources, BRAND, issueBody, marker, postRecord } from '../tools/marketing/post.mjs';
import { load, loadIndex } from '../tools/marketing/schedule.mjs';

const s = { ...load(), posts: [], start: '2026-12-21' }, index = loadIndex();
const made = { caption: 'Stowe tomorrow: 20°F.\n#skiing\n\nWeather: US National Weather Service · Map © OpenStreetMap contributors · terrain USGS 3DEP' };

describe('which posts a run is for', () => {
  it('midday: the 12:30 posts, at 12:30 Eastern', () => {
    const p = planOf(s, 'midday', '2026-12-22', index);
    expect(p.posts.map((x) => x.type).sort()).toEqual(['flyover', 'guess-reveal']);
    expect(p.at).toBe('2026-12-22T17:30:00.000Z');
    expect(p.week).toBe('2026-12-21');
  });
  it('evening: the weather post only, at 7:30 pm Eastern', () => {
    const p = planOf(s, 'evening', '2026-12-22', index);
    expect(p.posts.map((x) => x.type)).toEqual(['weather']);
    expect(p.at).toBe('2026-12-23T00:30:00.000Z');
  });
  it('weekly (Sunday): Monday to Friday, no weather', () => {
    const p = planOf(s, 'weekly', '2026-12-20', index);
    expect(p.week).toBe('2026-12-21');
    expect(p.posts.length).toBe(7);
    expect(p.posts.every((x) => x.type !== 'weather' && x.date >= '2026-12-21' && x.date <= '2026-12-25')).toBe(true);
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
