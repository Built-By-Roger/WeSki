// The social posting job (tools/marketing/post.mjs, tools/marketing/instagram.mjs, issue #616): no network.
import { describe, it, expect } from 'vitest';
import { planOf, captionOf, timing, LATE_MINUTES, held, issueBody, marker } from '../tools/marketing/post.mjs';
import { seal, open, pickToken, seedOf, refresh } from '../tools/marketing/instagram.mjs';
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
  it('uses the made caption, credits last', () => expect(captionOf({ id: 'x' }, made)).toBe(made.caption));
  it('an own caption keeps the credits line', () => {
    const c = captionOf({ id: 'x', caption: 'Powder day!  ' }, made);
    expect(c).toBe(`Powder day!\n\n${made.caption.split('\n\n').at(-1)}`);
  });
  it('never gives away the answer of a guess', () => {
    const g = { caption: 'Guess the mountain: is it Stowe or Okemo?\n#skiing\n\nANSWER (for the story): Stowe\n\nMap © OpenStreetMap contributors' };
    const c = captionOf({ id: 'x', type: 'guess' }, g);
    expect(c).not.toMatch(/ANSWER/);
    expect(c).toBe('Guess the mountain: is it Stowe or Okemo?\n#skiing\n\nMap © OpenStreetMap contributors');
  });
  it('refuses a caption without the credits, or too long', () => {
    expect(() => captionOf({ id: 'x' }, { caption: 'no credits' })).toThrow(/credits/);
    expect(() => captionOf({ id: 'x', caption: 'a'.repeat(2200) }, made)).toThrow(/2,200/);
  });
});

describe('post time', () => {
  const at = '2026-12-22T17:30:00.000Z', t = Date.parse(at);
  it('waits when approved early', () => expect(timing(at, t - 3600e3)).toEqual({ act: 'wait', ms: 3600e3 }));
  it('posts when approved just in time', () => expect(timing(at, t + 60e3).act).toBe('post'));
  it('skips when approved too late, never posts', () => expect(timing(at, t + (LATE_MINUTES + 1) * 60e3).act).toBe('late'));
});

describe('the stored token', () => {
  const pass = 'a long passphrase only the owner knows';
  it('round-trips, and does not open with another key', () => {
    const box = seal({ token: 'IGAA-secret' }, pass);
    expect(box).not.toContain('IGAA');
    expect(open(box, pass)).toEqual({ token: 'IGAA-secret' });
    expect(open(box, 'wrong')).toBe(null);
    expect(open('garbage', pass)).toBe(null);
  });
  it('is used only while it belongs to the current secret and has not run out', () => {
    const now = Date.parse('2027-01-10T00:00:00Z');
    const stored = { token: 'new', seed: seedOf('old'), refreshedAt: '2027-01-01T00:00:00Z', expiresAt: '2027-03-01T00:00:00Z' };
    expect(pickToken('old', stored, now).token).toBe('new');
    expect(pickToken('replaced', stored, now).token).toBe('replaced');
    expect(pickToken('old', { ...stored, expiresAt: '2027-01-05T00:00:00Z' }, now).token).toBe('old');
    expect(pickToken('old', null, now).token).toBe('old');
  });
  it('is not refreshed again within a week', async () => {
    const now = Date.parse('2027-01-03T00:00:00Z');
    expect(await refresh('old', 'new', { refreshedAt: '2027-01-01T00:00:00Z' }, now)).toBe(null);
  });
});

describe('the post\'s issue: posts go out unless held', () => {
  it('goes out only while the issue is open and has no hold label', () => {
    expect(held({ state: 'open', labels: [{ name: 'social-post' }] })).toBe(false);
    expect(held({ state: 'open', labels: [{ name: 'social-post' }, { name: 'hold' }] })).toBe(true);
    expect(held({ state: 'closed', labels: [] })).toBe(true);
    expect(held(null)).toBe(true);                   // no issue: Connor was never told, so it does not go out
  });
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
