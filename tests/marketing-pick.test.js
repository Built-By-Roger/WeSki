// unit tests for tools/marketing/pick.mjs: the weather story, the calendar's count and the picking rules
import { describe, it, expect } from 'vitest';
import { storyOf, postsOn, choose, seeded } from '../tools/marketing/pick.mjs';

const card = (o = {}) => ({
  dayName: 'Wednesday, Dec 23', sky: 'Snow', summit: { hiF: '20' }, wind: { mph: '15' },
  past: { in: '0' }, next: { in: '0' }, ...o,
});
const mtn = (id, region, tier, c = card()) => ({ id, name: id, region, tier, card: c });

describe('marketing pick', () => {
  it('scores the weather story and says why', () => {
    const s = storyOf(card({ next: { in: '8' }, past: { in: '2.5' } }));
    expect(s.snow).toBeCloseTo(19.75);
    expect(s.why).toEqual(['8" of snow on the way', '2.5" in the last 3 days']);
    const sun = storyOf(card({ sky: 'Clear', past: { in: '10' }, summit: { hiF: '−4' }, wind: { mph: '50' } }));
    expect(sun.why).toEqual(['10" in the last 3 days', 'sun after the storm', 'deep cold (−4°F up top)', 'strong wind (50 mph)']);
    expect(storyOf(card({ sky: 'Rain', past: { in: '—' }, next: { in: '—' } })).why).toEqual(['rain']);
  });

  it('posts 3 on Thursday to Saturday and over the holidays, otherwise 2', () => {
    expect(postsOn('2027-01-07')).toBe(3);   // Thursday
    expect(postsOn('2027-01-09')).toBe(3);   // Saturday
    expect(postsOn('2027-01-10')).toBe(2);   // Sunday
    expect(postsOn('2027-01-11')).toBe(2);   // Monday
    expect(postsOn('2026-12-28')).toBe(3);   // a Monday in the holidays
    expect(postsOn('2027-01-02')).toBe(3);
    expect(postsOn('2027-01-03')).toBe(2);
  });

  it('picks a Northeast favourite, the best snow anywhere and a random well-known mountain, one per state', () => {
    const cands = [
      mtn('stowe', 'Vermont, USA', 1, card({ next: { in: '3' } })),
      mtn('killington', 'Vermont, USA', 1, card({ next: { in: '4' } })),
      mtn('sunday-river', 'Maine, USA', 1),
      mtn('alta-snowbird', 'Utah, USA', 1, card({ next: { in: '20' } })),
      mtn('park-city', 'Utah, USA', 1, card({ next: { in: '18' } })),
      mtn('vail', 'Colorado, USA', 1),
      mtn('small-hill', 'Michigan, USA', null, card({ next: { in: '1' } })),
    ];
    const picks = choose(cands, { date: '2027-01-07', rand: () => 0 });
    expect(picks.map((p) => [p.id, p.slot])).toEqual([
      ['killington', 'Northeast favourite'], ['alta-snowbird', 'best snow anywhere'], ['sunday-river', 'random well-known mountain'],
    ]);
    expect(new Set(picks.map((p) => p.state)).size).toBe(3);
    expect(choose(cands, { date: '2027-01-11' })).toHaveLength(2);
  });

  it('skips a mountain posted in the last 7 days unless it has the biggest snow story, and never a blocked one', () => {
    const cands = [
      mtn('killington', 'Vermont, USA', 1, card({ next: { in: '4' } })),
      mtn('stowe', 'Vermont, USA', 1, card({ next: { in: '2' } })),
      mtn('alta-snowbird', 'Utah, USA', 1, card({ next: { in: '20' } })),
      mtn('vail', 'Colorado, USA', 1, card({ next: { in: '6' } })),
    ];
    const posted = [{ date: '2027-01-05', kind: 'weather', id: 'killington', slot: '19:30' }, { date: '2027-01-04', kind: 'weather', id: 'alta-snowbird', slot: '20:15' }];
    const picks = choose(cands, { date: '2027-01-10', posted, n: 2 });
    expect(picks.map((p) => p.id)).toEqual(['stowe', 'alta-snowbird']);
    expect(picks[1].why).toContain('posted in the last 7 days, but the biggest snow story');
    // a week later Killington may come back; a blocked mountain never does
    expect(choose(cands, { date: '2027-01-13', posted, n: 1 })[0].id).toBe('killington');
    expect(choose(cands, { date: '2027-01-13', posted, n: 2, blocked: [{ id: 'alta-snowbird' }] }).map((p) => p.id)).toEqual(['killington', 'vail']);
  });

  it('counts requests for 14 days and is the same twice for the same evening', () => {
    const cands = [mtn('stowe', 'Vermont, USA', 1), mtn('killington', 'Vermont, USA', 1)];
    const requests = [{ date: '2027-01-01', id: 'stowe', note: 'comment on the Killington post' }];
    expect(choose(cands, { date: '2027-01-10', requests, n: 1 })[0].id).toBe('stowe');
    expect(choose(cands, { date: '2027-01-20', requests, n: 1 })[0].id).toBe('killington');
    const a = seeded('2027-01-10'), b = seeded('2027-01-10');
    expect([a(), a()]).toEqual([b(), b()]);
  });
});
