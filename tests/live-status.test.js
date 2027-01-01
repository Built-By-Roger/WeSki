// Live lift and run status (#656): the server's reading of the resort feed, and matching it to the map.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { itemState, liftStatusResponse, normaliseLive, normaliseLiftRadar } from '../worker/resort-status.js';
import { counts, liveLocalTime, loadLiveStatus, matchLive, shutIds, STATE_LABEL, STATES } from '../src/livestatus.js';
import LIFTRADAR_IDS from '../worker/liftradar-ids.json';
import en from '../src/i18n/en.js';

const sugarbush = () => JSON.parse(readFileSync(new URL('./fixtures/forecast/status-mtnpowder-sugarbush-live.json', import.meta.url), 'utf8'));
const NOW = Date.parse('2026-12-23T17:05:00Z');   // an hour after the recorded feed
const feed = (lifts, trails = [], last = '2026-12-23T11:00:00-0500') => ({ Name: 'Test', LastUpdate: last, MountainAreas: [{ Name: 'Main', Lifts: lifts, Trails: trails }] });
const lift = (Name, StatusEnglish, UpdateDate = '2026-12-23T08:00:00-0500') => ({ Name, StatusEnglish, UpdateDate });
const trail = (Name, StatusEnglish, Grooming = 'No', UpdateDate = '2026-12-23T06:00:00-0500') => ({ Name, StatusEnglish, Grooming, UpdateDate });

describe('the feed read by the server', () => {
  it('a recorded feed: every lift and run, with its area, state and time', () => {
    const s = normaliseLive('sugarbush', sugarbush(), NOW);
    expect(s).toMatchObject({ id: 'sugarbush', source: 'mtnpowder', assumed: false, local: '2026-12-23T11:59' });
    expect(s.lifts).toHaveLength(16);
    expect(s.trails).toHaveLength(142);
    expect(s.lifts[0]).toEqual({ name: "Heaven's Gate Quad", area: 'Lincoln Peak', state: 'open', raw: 'open', at: '2026-12-07T13:30' });
    expect(s.trails.find((t) => t.raw === 'upper_open').state).toBe('partial');
    expect(s.trails.find((t) => t.raw === 'closed_opens_tomorrow').state).toBe('closed');
  });

  it('the feed’s words in the app’s few states; anything new falls back by its first word', () => {
    expect(['open', 'groomers_choice'].map(itemState)).toEqual(['open', 'open']);
    expect(['open_to_mid_station_only', 'upper_open', 'lower_open'].map(itemState)).toEqual(['partial', 'partial', 'partial']);
    expect(['open_ski_ride_school_only', 'open_ski_school_only'].map(itemState)).toEqual(['school', 'school']);
    expect(['delayed', 'wind_closure', 'mechanical_hold', 'pending_mitigation'].map(itemState)).toEqual(['hold', 'hold', 'hold', 'hold']);
    expect(['expected', 'scheduled'].map(itemState)).toEqual(['expected', 'expected']);
    expect(['closed', 'closed_race_in_progress', 'closed_for_season', 'work_in_progress'].map(itemState)).toEqual(['closed', 'closed', 'season', 'closed']);
    expect(['closed_for_avalanche_work', 'open_lower_half', 'whatever', undefined].map(itemState)).toEqual(['closed', 'partial', 'unknown', 'unknown']);
  });

  it('groomed: only a groomed run changed within the last 24 hours, never one closed for the season', () => {
    const s = normaliseLive('x', feed([lift('A', 'open')], [
      trail('Fresh', 'open', 'Yes'), trail('Shift', 'open', 'Second Shift'), trail('Old', 'open', 'Yes', '2026-12-20T06:00:00-0500'),
      trail('Not', 'open', 'No'), trail('Season', 'closed_for_season', 'Yes'),
    ]), NOW);
    expect(Object.fromEntries(s.trails.map((t) => [t.name, t.groomed]))).toEqual({ Fresh: true, Shift: true, Old: false, Not: false, Season: false });
  });

  it('a stale feed (no lift changed for 36 hours in season) or a broken one: no live status, nothing marked', () => {
    const stale = normaliseLive('x', feed([lift('A', 'open', '2026-12-20T08:00:00-0500')], [trail('R', 'open', 'No', '2026-12-21T06:00:00-0500')]), NOW);
    expect(stale).toMatchObject({ assumed: true, lifts: [], trails: [] });
    // a lift left open for days is not stale while the runs are kept up to date
    expect(normaliseLive('x', feed([lift('A', 'open', '2026-12-19T08:00:00-0500')], [trail('R', 'open')]), NOW).assumed).toBe(false);
    expect(normaliseLive('x', { MountainAreas: 'no' }, NOW).assumed).toBe(true);
    expect(normaliseLive('x', null, NOW).assumed).toBe(true);
    // a summer feed, everything closed for the season, is still the resort's word
    expect(normaliseLive('x', feed([lift('A', 'closed_for_season', '2026-04-20T08:00:00-0400')]), NOW).lifts[0].state).toBe('season');
  });

  it('GET /api/lift-status: a mountain without a feed says so; a failed feed is a 502 that is never cached', async () => {
    const none = await liftStatusResponse('jay-peak', { fetchFeed: () => { throw new Error('not asked'); } });
    expect(await none.json()).toMatchObject({ id: 'jay-peak', assumed: true, lifts: [], trails: [] });
    const failed = await liftStatusResponse('stratton', { fetchFeed: async () => { throw new Error('down'); } });
    expect(failed.status).toBe(502);
    expect(failed.headers.get('cache-control')).toBe('no-store');
    const ok = await liftStatusResponse('sugarbush', { fetchFeed: async (feedId) => { expect(feedId).toBe(70); return sugarbush(); }, now: NOW });
    expect(ok.headers.get('cache-control')).toBe('public, max-age=300');
    expect((await ok.json()).lifts).toHaveLength(16);
  });
});

describe('the status matched to the map', () => {
  const resort = {
    id: 'test',
    lifts: [{ id: 0, name: 'Heaven’s Gate' }, { id: 1, name: 'Powderhorn 2' }, { id: 2, name: 'KT22 Express' }, { id: 3, name: 'Summit Gondola' }, { id: 4, name: 'Old Chair', hide: 'gone' }],
    trails: [
      { id: 0, name: 'Homeward Bound' }, { id: 1, name: 'Homeward Bound' }, { id: 2, name: 'Lower Dry Creek' }, { id: 3, name: 'Upper Dry Creek' },
      { id: 4, name: 'North Star' }, { id: 5, name: 'Alarm Clock' }, { id: 6, name: 'Alarm CLock' }, { id: 7, name: 'Upper Ferk’s Run' },
      { id: 8, name: null }, { id: 9, name: 'Twin' }, { id: 10, name: 'Twins' },
    ],
  };
  const status = {
    id: 'test', assumed: false,
    lifts: [{ name: "Heaven's Gate Quad", state: 'open' }, { name: 'Powderhorn II', state: 'hold' }, { name: 'KT-22 Express', state: 'closed' }, { name: 'Gondola', state: 'season' }, { name: 'Old Chair', state: 'open' }],
    trails: [
      { name: 'Homeward Bound (Lower)', state: 'open' }, { name: 'Homeward Bound (Upper)', state: 'closed' },
      { name: 'Dry Creek (Lower)', state: 'closed' }, { name: 'North Star', state: 'open' }, { name: 'Lower North Star', state: 'closed' },
      { name: 'Alarm Clock', state: 'open' }, { name: "Upper Ferk's", state: 'closed' }, { name: 'Gate 1', state: 'open' }, { name: 'Twin', state: 'open' },
    ],
  };
  const m = matchLive(resort, status, { test: { Gondola: 'Summit Gondola' } });

  it('lift names: the lift’s kind, Roman numerals, hyphens and apostrophes do not matter; a hidden lift gets nothing', () => {
    expect([0, 1, 2, 3].map((i) => m.lift.get(i)?.state)).toEqual(['open', 'hold', 'closed', 'season']);
    expect(m.lift.has(4)).toBe(false);
  });

  it('a run the feed reports in parts: partly open when the parts differ, on every segment of that name', () => {
    expect(m.trail.get(0).state).toBe('partial');
    expect(m.trail.get(1).state).toBe('partial');
    expect(m.trail.get(0).name).toBe('Homeward Bound (Lower), Homeward Bound (Upper)');
  });

  it('word order and spelling: "Dry Creek (Lower)" is Lower Dry Creek only; "Upper Ferk’s" is Upper Ferk’s Run', () => {
    expect(m.trail.get(2).state).toBe('closed');
    expect(m.trail.has(3)).toBe(false);
    expect(m.trail.get(7).state).toBe('closed');
  });

  it('a looser match never joins a run that has its own exact entry, and two spellings of one name both get it', () => {
    expect(m.trail.get(4).state).toBe('open');            // North Star, not mixed with Lower North Star
    expect(m.trail.get(5).state).toBe('open');
    expect(m.trail.get(6).state).toBe('open');
  });

  it('a name that could be two different runs is matched by its exact spelling only, and names not on the map are listed', () => {
    expect(m.trail.get(9).state).toBe('open');
    expect(m.trail.has(10)).toBe(false);
    expect(m.unmatched).toEqual(expect.arrayContaining(['Gate 1']));
  });

  it('closed and closed for the season are drawn as the resort’s closures; a hold is not', () => {
    expect([...shutIds(m)].sort()).toEqual(['l2', 'l3', 't2', 't7']);
  });

  it('counts: open, partly open and ski school only count as open', () => {
    expect(counts(status)).toEqual({ lifts: { open: 2, all: 5 }, trails: { open: 5, all: 9 } });
  });

  it('no live status: nothing is matched', () => {
    const none = matchLive(resort, { id: 'test', assumed: true, lifts: [], trails: [] });
    expect(none.lift.size + none.trail.size).toBe(0);
  });
});

describe('loading it in the app', () => {
  const answer = (body, status = 200) => async () => ({ ok: status === 200, status, json: async () => body });
  it('a failed request, a wrong answer or no feed: no live status, and a failure is marked as one', async () => {
    expect(await loadLiveStatus('stratton', answer({}, 502))).toMatchObject({ assumed: true, failed: true });
    expect(await loadLiveStatus('stratton', async () => { throw new Error('offline'); })).toMatchObject({ assumed: true, failed: true });
    expect(await loadLiveStatus('stratton', answer({ id: 'other', lifts: [], trails: [] }))).toMatchObject({ assumed: true, failed: true });
    const none = await loadLiveStatus('jay-peak', answer({ id: 'jay-peak', assumed: true, lifts: [], trails: [] }));
    expect(none.assumed).toBe(true);
    expect(none.failed).toBeUndefined();
  });
  it('entries with an unknown state are dropped', async () => {
    const s = await loadLiveStatus('stratton', answer({ id: 'stratton', assumed: false, lifts: [{ name: 'A', state: 'open' }, { name: 'B', state: 'exploded' }], trails: [] }));
    expect(s.lifts.map((x) => x.name)).toEqual(['A']);
  });
  it('every state has its words in the app’s phrase list', () => {
    const phrases = new Set(Object.values(en));
    for (const k of STATES) expect(phrases.has(STATE_LABEL[k]), STATE_LABEL[k]).toBe(true);
  });
});

// LiftRadar (liftradar.eu, CC BY 4.0): a recorded list for Hintertux, shortened to 8 lifts and 10 runs
const hintertux = () => JSON.parse(readFileSync(new URL('./fixtures/forecast/liftradar-hintertux-details.json', import.meta.url), 'utf8'));
const LR_NOW = Date.parse('2026-12-23T14:00:00Z');

describe('LiftRadar, for European mountains', () => {
  it('every lift and run, in the app’s states, with LiftRadar and its own source credited', () => {
    const s = normaliseLiftRadar('hintertuxer-gletscher', [{ key: 'at/hintertux', data: hintertux() }], LR_NOW);
    expect(s).toMatchObject({ id: 'hintertuxer-gletscher', source: 'liftradar', assumed: false, local: null, updatedAt: '2026-12-23T07:06:07.000Z' });
    expect(s.lifts).toHaveLength(8);
    expect(s.trails).toHaveLength(10);
    expect(s.lifts[1]).toEqual({ name: 'Gletscherbus 1', area: 'Hintertux', state: 'open', raw: 'open', at: '2026-12-23T08:06', type: 'gondola' });
    expect(s.lifts[0].state).toBe('closed');
    expect(s.credit).toEqual([{ name: 'LiftRadar', url: 'https://liftradar.eu/' }, { name: 'intermaps.com', url: 'https://www.intermaps.com/' }]);
  });

  it('“preparation” is not running, so closed; an unknown word is “not clear”, never open', () => {
    const d = hintertux();
    d.lifts[1].status = 'preparation';
    d.lifts[2].status = 'something_new';
    const s = normaliseLiftRadar('x', [{ key: 'at/hintertux', data: d }], LR_NOW);
    expect(s.lifts[1].state).toBe('closed');
    expect(s.lifts[2].state).toBe('unknown');
  });

  it('a linked area: each file’s lifts carry its resort as the area; a failed file is left out', () => {
    const s = normaliseLiftRadar('x', [{ key: 'at/hintertux', data: hintertux() }, { key: 'at/mayrhofen-zillertal', data: null }, { key: 'at/tux-finkenberg', data: hintertux() }], LR_NOW);
    expect(s.lifts).toHaveLength(16);
    expect(s.lifts[0].area).toBe('Hintertux');
    expect(s.lifts[8].area).toBe('Tux Finkenberg');
  });

  it('a list with no report in it, only names (LiftRadar fills them in from OpenStreetMap): no live status, not “0 of 8 open”', () => {
    const d = hintertux();
    for (const x of [...d.lifts, ...d.slopes]) x.status = 'unknown';
    expect(normaliseLiftRadar('x', [{ key: 'at/hintertux', data: d }], LR_NOW).assumed).toBe(true);
    d.slopes[0].status = 'closed';   // one report is enough; the rest stays “not clear”
    const s = normaliseLiftRadar('x', [{ key: 'at/hintertux', data: d }], LR_NOW);
    expect(s.assumed).toBe(false);
    expect(s.lifts.every((l) => l.state === 'unknown')).toBe(true);
  });

  it('stale (no report for 36 hours), empty or broken: no live status', () => {
    expect(normaliseLiftRadar('x', [{ key: 'at/hintertux', data: hintertux() }], LR_NOW + 40 * 3600e3).assumed).toBe(true);
    expect(normaliseLiftRadar('x', [{ key: 'at/hintertux', data: { lifts: [] } }], LR_NOW).assumed).toBe(true);
    expect(normaliseLiftRadar('x', [{ key: 'at/hintertux', data: null }], LR_NOW).assumed).toBe(true);
  });

  it('only an https source is credited as a link', () => {
    const d = hintertux();
    d.source = 'javascript:alert(1)';
    expect(normaliseLiftRadar('x', [{ key: 'at/hintertux', data: d }], LR_NOW).credit).toEqual([{ name: 'LiftRadar', url: 'https://liftradar.eu/' }]);
  });

  it('the endpoint: a mapped mountain reads its LiftRadar files; switched off, or all failing, it does not', async () => {
    const lrIds = { 'hintertuxer-gletscher': ['at/hintertux'] };
    const ok = await liftStatusResponse('hintertuxer-gletscher', { lrIds, fetchLR: async () => hintertux(), now: LR_NOW });
    expect((await ok.json()).source).toBe('liftradar');
    const off = await liftStatusResponse('hintertuxer-gletscher', { lrIds, live: ['mtnpowder'], fetchLR: async () => hintertux(), now: LR_NOW });
    expect((await off.json()).assumed).toBe(true);
    const down = await liftStatusResponse('hintertuxer-gletscher', { lrIds, fetchLR: async () => { throw new Error('down'); }, now: LR_NOW });
    expect(down.status).toBe(502);
    expect(down.headers.get('cache-control')).toBe('no-store');
  });

  it('the mapping file: our ids to LiftRadar files, never a mountain that has the resort’s own feed', async () => {
    const { MTNPOWDER_IDS } = await import('../worker/resort-status-feeds.js');
    const places = new Set(JSON.parse(readFileSync(new URL('../public/data/index.json', import.meta.url), 'utf8')).map((p) => p.id));
    for (const [id, keys] of Object.entries(LIFTRADAR_IDS)) {
      expect(places.has(id), id).toBe(true);
      expect(Object.hasOwn(MTNPOWDER_IDS, id), id).toBe(false);
      for (const k of keys) expect(k).toMatch(/^[a-z]{2}\/[a-z0-9-]{1,60}$/);
      // sources that close their data to automated readers, or whose rules could not be read (tools/liftradar_ids.mjs)
      for (const k of ['fr/courchevel', 'it/chamois', 'fr/chabanon', 'it/bardonecchia', 'se/bjornrike', 'se/klovsjo', 'se/vemdalsskalet']) expect(keys, id).not.toContain(k);
    }
  });

  it('the update time is shown in the mountain’s own time zone', () => {
    expect(liveLocalTime({ updatedAt: '2026-12-23T07:06:07.000Z' }, 'Europe/Vienna')).toBe('2026-12-23T08:06');
    expect(liveLocalTime({ updatedAt: '2026-12-23T07:06:07.000Z' }, 'Europe/Helsinki')).toBe('2026-12-23T09:06');
    expect(liveLocalTime({ local: '2026-12-23T11:59', updatedAt: 'x' }, 'Europe/Vienna')).toBe('2026-12-23T11:59');
  });

  it('the app keeps only https credits with short names', async () => {
    const body = { id: 'x1', source: 'liftradar', assumed: false, lifts: [], trails: [], credit: [{ name: 'ok', url: 'https://a.example/' }, { name: 'bad', url: 'javascript:x' }, { name: 3, url: 'https://b.example/' }] };
    const s = await loadLiveStatus('x1', async () => ({ ok: true, json: async () => body }));
    expect(s.credit).toEqual([{ name: 'ok', url: 'https://a.example/' }]);
  });
});


describe('European list names', () => {
  it('a leading number, seat count or lift kind is dropped before matching; a different lift stays apart', () => {
    const R = { id: 'eu', lifts: ['Grand Frémoux', 'Essert', 'Priedröflift', 'Sommerberg', 'Les Luys - Pas de Maimbré', 'Marienbergbahn I', 'Marienbergbahn II'].map((name, id) => ({ id, name })), trails: [{ id: 0, name: 'Talabfahrt' }] };
    const st = { id: 'eu', assumed: false, lifts: ['TK GRAND FREMOUX', "TC DE L'ESSERT", '14 Priedröflift', '8er Sommerberg', '2 • Les Luys - Pas de Maimbré', 'B1 Marienbergbahn I', 'B2 Marienbergbahn II', 'TK a corde du BRION'].map((name) => ({ name, state: 'open' })), trails: [{ name: '1a Talabfahrt', state: 'closed' }] };
    const m = matchLive(R, st);
    expect([...m.lift.keys()].sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(m.lift.get(5).name).toBe('B1 Marienbergbahn I');
    expect(m.lift.get(6).name).toBe('B2 Marienbergbahn II');
    expect(m.trail.get(0).state).toBe('closed');
    expect(m.unmatched).toEqual(['TK a corde du BRION']);
  });
});

// #1028: more European lists matched. Each rule with a near miss that must stay unmatched.
describe('European list names, more mountains (#1028)', () => {
  const match = (ours, listed, id = 'eu') => {
    const lifts = ours.map((x, i) => ({ id: i, ...(typeof x === 'string' ? { name: x } : { name: x[0], kind: x[1] }) }));
    const m = matchLive({ id, lifts, trails: [] }, { id, assumed: false, trails: [], lifts: listed.map((x) => (typeof x === 'string' ? { name: x, state: 'open' } : { name: x[0], type: x[1], state: x[2] || 'open' })) });
    return { got: Object.fromEntries([...m.lift].map(([i, x]) => [lifts[i].name, x.name])), states: [...m.lift].map(([i, x]) => [i, x.state]).sort((a, b) => a[0] - b[0]), unmatched: m.unmatched };
  };

  it('a list lettered like the trail map: the letter is dropped in front or in brackets', () => {
    expect(match(['Pralet', 'La Cagne', 'Corbetta'], ['A • Pralet', 'D • La Cagne', 'J • Corbetta', 'B • Pikachu'])).toMatchObject({
      got: { Pralet: 'A • Pralet', 'La Cagne': 'D • La Cagne', Corbetta: 'J • Corbetta' }, unmatched: ['B • Pikachu'],
    });
    expect(match(['Syterliften', 'Björnliften 1', 'Tiurheisen', 'Vinkelheisen'], ['A Syterliften', 'H1. Björnliften 1', 'C-Tiurheisen', 'Vinkelheisen (B)']).unmatched).toEqual([]);
    // the map can be the lettered one
    expect(match(['A - Hovdeliften', 'B - Toppliften', '(D) Paradliften'], ['Hovdeliften', 'Toppliften', 'Paradliften']).unmatched).toEqual([]);
  });

  it('near misses: one letter on its own is part of the name, and lifts with another number stay apart', () => {
    expect(match(['B Lift', 'Summit', 'Ridge'], ['C Lift', 'Summit', 'Ridge']).unmatched).toEqual(['C Lift']);
    expect(match(['Bar', 'Summit', 'Ridge'], ['T-Bar', 'Summit', 'Ridge']).unmatched).toEqual(['T-Bar']);
    expect(match(['Hafjellheis 1', 'Knerten', 'Gondolen'], ['E. Hafjellheis 2', 'A. Knerten', 'L. Gondolen']).unmatched).toEqual(['E. Hafjellheis 2']);
  });

  it('type words in Spanish, Catalan, Czech, Slovenian and the French codes with seats', () => {
    expect(match(
      ['Telesilla Cogulla', 'Telecadira Bosc', 'Dámská', 'Vlek Hájovna', 'Njivice 1', 'TSF4 - Combettes', 'Drouvet 1', 'Harschbichl II'],
      ['Cogulla', 'TSD Bosc', 'LD Dámská', 'Hájovna', 'Dvosedežnica Njivice 1', 'TS COMBETTES', 'TMX DROUVET 1', '6 EUB Harschbichl II'],
    ).unmatched).toEqual([]);
    expect(match(['Telesilla Cogulla', 'Njivice 1', 'TSF4 - Combettes'], ['Telesilla Cogulla Alta', 'Dvosedežnica Njivice 2', 'TS COMBE']).unmatched)
      .toEqual(['Telesilla Cogulla Alta', 'Dvosedežnica Njivice 2', 'TS COMBE']);
  });

  it('a leading French article is dropped; a different first word is not', () => {
    expect(match(['Bachassons', 'Prairie', 'Le Villarais'], ['LES BACHASSONS', 'La Prairie', 'Villarais']).unmatched).toEqual([]);
    expect(match(['Grand Pré', 'Prairie'], ['Le Petit Pré', 'Le Pré', 'Les Prairies Hautes']).unmatched).toEqual(['Le Petit Pré', 'Le Pré', 'Les Prairies Hautes']);
  });

  it('a gondola or chairlift never takes the report of the carpet or drag lift with its name, or the other way round', () => {
    // Font-Romeu: the chairlift is closed and the carpet runs; before, both were shown as partly open
    expect(match([['Airelles', 'chair'], ['Airelles', 'carpet']], [['Tapis Airelles', 'carpet', 'open'], ['TSD Airelles', 'chairlift', 'closed']]).states).toEqual([[0, 'closed'], [1, 'open']]);
    expect(match([['Tracouet', 'gondola']], [['Tapis de Tracouet', 'carpet']]).unmatched).toEqual(['Tapis de Tracouet']);
    expect(match([['Skilift Oberdorf', 'surface']], [['Zauberteppich Oberdorf', 'carpet']]).unmatched).toEqual(['Zauberteppich Oberdorf']);
    // the word in the name wins over the list's own type
    expect(match([['Telecadira Puig Falcó', 'chair']], [['Telesquí Puig Falcó', 'other']]).unmatched).toEqual(['Telesquí Puig Falcó']);
    expect(match([['Plateau', 'surface']], [['Téléski du Plateau', 'chairlift']]).unmatched).toEqual([]);
    // a type nobody gives is not held against the match
    expect(match([['Loffeliften', 'surface']], [['Loffeliften', 'other']]).unmatched).toEqual([]);
  });

  it('Oppdal’s “L. Barneheisen” is the lift at Stølen, not the one with the same name at Vangslia', () => {
    const { got } = match([['Barneheisen', 'surface'], ['Barneheis', 'surface'], ['Langheisen', 'surface'], ['Kortheisen', 'surface']], [['L. Barneheisen', 'drag_lift'], ['B. Langheisen', 'drag_lift'], ['C. Kortheisen', 'drag_lift']], 'oppdal-skisenter');
    expect(got.Barneheis).toBe('L. Barneheisen');
    expect(got.Barneheisen).toBeUndefined();
  });

  it('an exact name wins before letters and articles are dropped', () => {
    // three lifts called Ost: without their letters nothing tells them apart
    expect(match(['F1 Ost', 'F2 Ost', 'F3 Ost', 'Mitte'], ['F1 Ost', 'F2 Ost', 'F3 Ost', 'A1 Mitte'])).toMatchObject({
      got: { 'F1 Ost': 'F1 Ost', 'F2 Ost': 'F2 Ost', 'F3 Ost': 'F3 Ost', Mitte: 'A1 Mitte' }, unmatched: [],
    });
    expect(match(['La Croix'], [['Les Croix', null, 'open'], ['La Croix', null, 'closed']])).toMatchObject({ got: { 'La Croix': 'La Croix' }, states: [[0, 'closed']] });
    expect(match(['La Croix', 'Les Croix'], [['Les Croix', null, 'open'], ['La Croix', null, 'closed']]).states).toEqual([[0, 'closed'], [1, 'open']]);
  });

  it('two different numbers never match, before the type word or in front of the name; seats and ropes are not such a number', () => {
    expect(match(['Njivice 2'], ['Njivice 1 lift']).unmatched).toEqual(['Njivice 1 lift']);
    expect(match(['2 Sonnenbahn'], ['1 Sonnenbahn']).unmatched).toEqual(['1 Sonnenbahn']);
    expect(match(['Njivice 1', 'Sonnenbahn', '3S Bahn', '8 EUB Gsoll'], ['Njivice 1 lift', '1 Sonnenbahn', 'D9 3S-Bahn', '4 SB Gsoll']).unmatched).toEqual([]);
  });

  describe('several entries of a LiftRadar list on one name', () => {
    const run = (name, listed, source = 'liftradar') => matchLive({ id: 'eu', lifts: [], trails: [{ id: 0, name }] },
      { id: 'eu', source, assumed: false, lifts: [], trails: listed.map(([n, state]) => ({ name: n, state, groomed: false })) }).trail.get(0);

    it('two different runs with one name that disagree: not clear, never “partly open”', () => {
      // Pal Arinsal: our La Tossa (1928 to 2183 m) is closed, the other one, higher up, is open
      const e = run('la Tossa', [['La Tossa', 'closed'], ['La Tossa', 'open']]);
      expect(e).toMatchObject({ state: 'unknown', name: 'La Tossa' });
      expect(shutIds({ trail: new Map([[0, e]]), lift: new Map() }).size).toBe(0);
      expect(run('Skivei', [['70. Skivei', 'closed'], ['71. Skivei', 'open']]).state).toBe('unknown');
      expect(run('la Tossa', [['La Tossa', 'closed'], ['La Tossa', 'closed']]).state).toBe('closed');
    });

    it('named sections, and the resort’s own feed, stay “partly open”', () => {
      expect(run('Skyline', [['Upper Skyline', 'open'], ['Lower Skyline', 'closed']]).state).toBe('partial');
      expect(run('la Tossa', [['La Tossa', 'closed'], ['La Tossa', 'open']], 'mtnpowder').state).toBe('partial');
    });
  });

  describe('the time and the counts of a LiftRadar list', () => {
    const at = Date.parse('2026-12-29T18:00:00Z'), hours = (n) => new Date(at - n * 3600e3).toISOString();
    const list = (key, updated, lifts, slopes = []) => ({ key, data: { updated_at: updated, fetched_at: hours(1), lifts, slopes } });
    const open = [{ name: 'A', status: 'open' }];

    it('no report time: the time LiftRadar read it, marked as such', () => {
      expect(normaliseLiftRadar('x', [list('ch/a', null, open)], at)).toMatchObject({ readOnly: true, updatedAt: hours(1), assumed: false, lifts: [{ at: null }] });
      const timed = normaliseLiftRadar('x', [list('ch/a', hours(5), open)], at);
      expect(timed.updatedAt).toBe(hours(5));
      expect(timed.readOnly).toBeUndefined();
    });

    it('a list older than 36 hours is left out, also beside a fresh one', () => {
      const s = normaliseLiftRadar('x', [list('ch/arosa', hours(14 * 24), [{ name: 'Old', status: 'open' }]), list('ch/lenzerheide', hours(2), open)], at);
      expect(s.lifts.map((l) => l.name)).toEqual(['A']);
      expect(s.credit).toHaveLength(1);
      expect(normaliseLiftRadar('x', [list('ch/arosa', hours(37), open)], at).assumed).toBe(true);
    });

    it('lifts with no report are not counted as closed', () => {
      const s = normaliseLiftRadar('x', [list('ro/x', hours(1), [{ name: 'A', status: 'unknown' }, { name: 'B' }], [{ name: 'R', status: 'open' }, { name: 'S', status: 'closed' }, { name: 'T' }])], at);
      expect(counts(s)).toEqual({ lifts: { open: 0, all: 0 }, trails: { open: 1, all: 2 } });
    });
  });
});
