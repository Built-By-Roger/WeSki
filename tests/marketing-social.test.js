// Marketing videos tool (tools/marketing/social.mjs, docs/MARKETING_VIDEOS.md, issue #603):
// unit tests for weatherCard, terrainCredit, similar, parseArgs, plan, overlay, caption, loudnorm, and daily.json.
import { describe, it, expect } from 'vitest';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { weatherCard, terrainCredit, similar, parseArgs, plan, overlay, caption, parseLoudnormGain, saveCaptions } from '../tools/marketing/social.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const STOWE = { id: 'stowe', name: 'Stowe', region: 'Vermont, USA', tz: 'America/New_York', lat: 44.53, lon: -72.78, top: 1106, base: 390, trails: 116 };
const JAY = { id: 'jay-peak', name: 'Jay Peak', region: 'Vermont, USA', tz: 'America/New_York', lat: 44.93, lon: -72.52, top: 1207, base: 553, trails: 81 };
const VAL = { id: 'val-disere', name: "Val d'Isère", region: 'Savoie, France', tz: 'Europe/Paris', lat: 45.45, lon: 6.98, top: 3456, base: 1850, trails: 150 };
const ASSETS = { icon: 'data:image/png;base64,A', google: 'data:image/png;base64,B', apple: '<svg class="apple"></svg>' };

function makeWx({ now = '2026-12-19T08:00', tmax = [-4, -1], tmin = [-12, -8], wind = [9, 6], gust = [14, 10], code = [73, 2], hourlySnow = Array(96).fill(0.2) } = {}) {
  const hourlyTime = Array.from({ length: 96 }, (_, i) => {
    const d = new Date(Date.parse('2026-12-19T00:00:00Z') + i * 3600e3);
    return d.toISOString().slice(0, 16);
  });
  return {
    source: 'nws', fillSource: 'met',
    summit: {
      current: { time: now },
      daily: { time: ['2026-12-19', '2026-12-20'], temperature_2m_max: tmax, temperature_2m_min: tmin, wind_speed_10m_max: wind, wind_gusts_10m_max: gust, weather_code: code },
      hourly: { time: hourlyTime, snowfall: hourlySnow },
    },
    base: {
      daily: { time: ['2026-12-19', '2026-12-20'], temperature_2m_max: tmax.map((x) => (x == null ? null : x + 4)), temperature_2m_min: tmin.map((x) => (x == null ? null : x + 4)) },
    },
  };
}

function makeHist(nowIso, hoursBack, cmPerHour, sources = ['snotel', 'nws-obs']) {
  const end = Date.parse(`${nowIso}:00Z`);
  const time = [], snowfall = [];
  for (let h = hoursBack - 1; h >= 0; h--) {
    time.push(new Date(end - h * 3600e3).toISOString().slice(0, 16));
    snowfall.push(cmPerHour);
  }
  return { measuredSources: sources, summit: { hourly: { time, snowfall } } };
}

describe('terrain credits', () => {
  it('matches each country to public/legal/credits.html', () => {
    expect(terrainCredit(STOWE)).toBe('Map © OpenStreetMap contributors · terrain USGS 3DEP');
    expect(terrainCredit({ region: 'Valais, Switzerland' })).toContain('swissALTI3D © swisstopo');
    expect(terrainCredit({ region: 'South Tyrol, Italy' })).toContain('TINITALY / INGV (CC BY 4.0)');
    expect(terrainCredit(VAL)).toContain('IGN RGE ALTI (Licence Ouverte)');
    expect(terrainCredit({ region: 'Tyrol, Austria' })).toContain('BEV / Austrian ALS (CC BY 4.0)');
    expect(terrainCredit({ region: 'Hokkaido, Japan' })).toContain('GSI Japan');
    expect(terrainCredit({ region: 'British Columbia, Canada' })).toContain('NRCan HRDEM/MRDEM (OGL-Canada)');
    expect(terrainCredit({ region: 'Buskerud, Norway' })).toContain('Copernicus GLO-30');
  });
});

describe('weatherCard', () => {
  it('formats today before 3 pm and rolls over to tomorrow at 3 pm local time', () => {
    const am = weatherCard(STOWE, makeWx({ now: '2026-12-19T08:00' }), makeHist('2026-12-19T08:00', 24, 0.5));
    expect(am.today).toBe(true);
    expect(am.date).toBe('2026-12-19');
    expect(am.summit.hiF).toBe('25');
    expect(am.past.in).toBe('5');
    expect(am.credit).toContain('USDA NRCS SNOTEL');
    const pm = weatherCard(STOWE, makeWx({ now: '2026-12-19T15:00' }), makeHist('2026-12-19T15:00', 24, 0));
    expect(pm.today).toBe(false);
    expect(pm.date).toBe('2026-12-20');
    expect(pm.past.in).toBe('0');
    // --tomorrow: tomorrow in the morning too
    const early = weatherCard(STOWE, makeWx({ now: '2026-12-19T08:00' }), makeHist('2026-12-19T08:00', 24, 0.5), { day: 1 });
    expect(early.today).toBe(false);
    expect(early.date).toBe('2026-12-20');
    expect(parseArgs(['--weather', 'stowe', '--tomorrow']).tomorrow).toBe(true);
    expect(parseArgs(['--weather', 'stowe']).tomorrow).toBe(false);
  });

  it('ignores history rows older than the 72 h window instead of slicing sparse indices', () => {
    const hist = {
      measuredSources: ['swob'],
      summit: {
        hourly: {
          // 12 very old rows (4 days ago) with huge snow + 14 recent rows with 0.5 cm each = 7 cm (2.8 in)
          time: [
            ...Array.from({ length: 12 }, (_, i) => new Date(Date.parse('2026-12-15T00:00:00Z') + i * 3600e3).toISOString().slice(0, 16)),
            ...Array.from({ length: 14 }, (_, i) => new Date(Date.parse('2026-12-18T19:00:00Z') + i * 3600e3).toISOString().slice(0, 16)),
          ],
          snowfall: [...Array(12).fill(50), ...Array(14).fill(0.5)],
        },
      },
    };
    const card = weatherCard(STOWE, makeWx({ now: '2026-12-19T08:00' }), hist);
    expect(card.past.cm).toBe('7');
    expect(card.past.in).toBe('2.8');
    expect(card.credit).toContain('Data Source: Environment and Climate Change Canada');
  });

  it('shows em-dash instead of bogus 32°F / 0 mph / 0 in when fields or history are missing', () => {
    const wx = makeWx({ now: '2026-12-19T08:00', tmax: [null, null], tmin: [null, null], wind: [null, null], gust: [null, null], code: [null, null], hourlySnow: Array(96).fill(null) });
    const card = weatherCard(STOWE, wx, null);
    expect(card.summit).toEqual({ hiF: '—', loF: '—', hiC: '—', loC: '—' });
    expect(card.wind).toEqual({ mph: '—', kmh: '—', gust: '—' });
    expect(card.sky).toBe('Mountain weather');
    expect(card.past).toEqual({ in: '—', cm: '—' });
    expect(card.next).toEqual({ in: '—', cm: '—' });
    expect(caption({ kind: 'weather', resort: STOWE, card })).not.toContain('—°F');
  });

  it('sums all past forecast hours when history is missing and hi is 12..23', () => {
    const hourlySnow = Array(96).fill(0);
    for (let i = 0; i < 15; i++) hourlySnow[i] = 0.5; // 15 hours * 0.5 cm = 7.5 cm (3 in)
    const card = weatherCard(STOWE, makeWx({ now: '2026-12-19T15:00', hourlySnow }), null);
    expect(card.past.cm).toBe('8');
    expect(card.past.in).toBe('3');
  });
});

describe('CLI parsing, planning, overlays, captions, and loudnorm', () => {
  it('rejects missing flag values and unknown options', () => {
    expect(() => parseArgs(['--weather'])).toThrow(/missing value/);
    expect(() => parseArgs(['--weather', '--stills'])).toThrow(/missing value/);
    expect(() => parseArgs(['--bogus'])).toThrow(/unknown option/);
    expect(parseArgs(['--weather', 'stowe,jay-peak', '--no-music', '--stills'])).toMatchObject({ weather: ['stowe', 'jay-peak'], music: null, stills: true });
  });

  it('plans jobs and rejects self-pairs or duplicates', () => {
    const byId = { stowe: STOWE, 'jay-peak': JAY, 'val-disere': VAL };
    const list = Object.values(byId);
    const jobs = plan({ weather: ['stowe'], guess: ['stowe:jay-peak'] }, { byId, list, hasMap: () => true, rand: () => 0.1 });
    expect(jobs.map((j) => j.name)).toEqual(['weather-stowe', 'guess-stowe', 'guess-stowe-story']);
    expect(similar(STOWE, list)).toEqual(JAY);
    expect(() => plan({ weather: [], guess: ['stowe:stowe'] }, { byId, list, hasMap: () => true })).toThrow(/two different/);
    expect(() => plan({ weather: ['stowe', 'stowe'], guess: [] }, { byId, list, hasMap: () => true })).toThrow(/duplicate/);
  });

  // no sources on screen (owner, 2026-12-19); the end card's small print keeps the licence credits, and on a guess it
  // names the terrain of both options so it never points at the answer
  it('escapes HTML and avoids country terrain leaks on cross-country guess videos', () => {
    const cross = overlay({ kind: 'guess', resort: VAL, options: [VAL, STOWE] }, ASSETS);
    expect(cross).toContain("Val d&#39;Isère");
    expect(cross).not.toContain('class="cred"');
    const fine = cross.match(/<div class="fine">([^<]+)<\/div>/)[1];
    expect(fine).toContain('IGN RGE ALTI');
    expect(fine).toContain('USGS 3DEP');
    const same = overlay({ kind: 'guess', resort: STOWE, options: [STOWE, JAY] }, ASSETS);
    expect(same.match(/<div class="fine">([^<]+)<\/div>/)[1]).toContain('Map data © OpenStreetMap contributors');
    // the story's answer shows the map too, so it carries the same credit
    const story = overlay({ kind: 'reveal', resort: VAL, answer: VAL }, ASSETS).match(/<div class="fine">([^<]+)<\/div>/)[1];
    expect(story).toContain('OpenStreetMap contributors');
    expect(story).toContain('IGN RGE ALTI');
  });

  it('keeps the answer out of guess captions and covers', () => {
    const job = { kind: 'guess', resort: JAY, options: [STOWE, JAY] };
    const html = overlay(job, ASSETS), cov = html.slice(html.indexOf('<div class="cov">'));
    expect(cov).not.toContain('Jay Peak');
    expect(cov).not.toContain('Stowe');
    expect(caption(job)).not.toMatch(/answer \(|answer is/i);
    expect(caption(job)).toContain('Stowe or Jay Peak');
  });

  it('sells the main uses in every caption, with the pass split of docs/PAID_TIER.md', () => {
    const card = weatherCard(STOWE, makeWx(), makeHist('2026-12-19T08:00', 24, 0.5));
    const stats = { name: 'Stowe', region: 'Vermont', total: 116, lifts: 12, vert: '2,360' };
    const all = [
      caption({ kind: 'weather', resort: STOWE, card }),
      caption({ kind: 'flyover', resort: STOWE, stats }),
      caption({ kind: 'guess', resort: JAY, options: [STOWE, JAY] }),
    ];
    for (const c of all) {
      expect(c).toMatch(/track/i);
      expect(c).toMatch(/ski stats/);
      expect(c).toMatch(/friends|crew/);
    }
    expect(all[0]).toMatch(/forecast, directions and creating a group come with a SkiWithMe Pass/);
    expect(all[1]).toMatch(/directions and creating a group come with a SkiWithMe Pass/);
    for (const c of all) expect(c).not.toMatch(/(forecast|directions)[^.;]* (are|is) free/i);
  });

  it('leads weather captions with the day\'s snow, the summit, the next 3 days and the ski score', () => {
    const wx = makeWx({ now: '2026-12-19T16:00' });
    wx.summit.daily.snowfall_sum = [2, 22.86];
    const card = weatherCard(STOWE, wx, makeHist('2026-12-19T16:00', 24, 0.5));
    const days = [{ date: '2026-12-20', score: { n: 91, band: 5, word: 'Epic' } }];
    const text = caption({ kind: 'weather', resort: STOWE, card, days });
    expect(text).toMatch(/^Tomorrow at Stowe: 9" of snow expected, 30°F up top and \d+(\.\d)?" over the next 3 days\. Ski score 91, Epic ❄️ /);
    expect(text.indexOf('over the next 3 days')).toBeLessThan(text.indexOf('last 3 days'));
    wx.summit.daily.snowfall_sum = [2, 0];
    const dry = caption({ kind: 'weather', resort: STOWE, card: weatherCard(STOWE, wx, makeHist('2026-12-19T16:00', 24, 0.5)), days });
    expect(dry).toMatch(/^Tomorrow at Stowe: 30°F up top, dry and /);
  });

  it('ends captions with the licence credits only', () => {
    const us = weatherCard(STOWE, { ...makeWx(), fillSource: null }, makeHist('2026-12-19T08:00', 24, 0.5));
    expect(caption({ kind: 'weather', resort: STOWE, card: us }).split('\n\n').at(-1)).toBe('Map data © OpenStreetMap contributors');
    const eu = weatherCard(VAL, { ...makeWx(), source: 'met', fillSource: null }, makeHist('2026-12-19T08:00', 24, 0.5, ['meteofrance']));
    expect(eu.sources).toEqual({ forecast: 'met', fill: null, measured: ['meteofrance'] });
    expect(caption({ kind: 'weather', resort: VAL, card: eu }).split('\n\n').at(-1))
      .toBe('Map data © OpenStreetMap contributors\nTerrain: IGN RGE ALTI (Licence Ouverte)\nWeather: MET Norway · Météo-France');
  });

  it('normalizes accented mountain names in hashtags', () => {
    const card = weatherCard(VAL, makeWx(), makeHist('2026-12-19T08:00', 24, 0.5));
    expect(caption({ kind: 'weather', resort: VAL, card })).toContain('#valdisere');
  });

  it('keeps every video\'s caption when two tools write to one folder', () => {
    const dir = mkdtempSync(join(tmpdir(), 'captions-'));
    try {
      saveCaptions(dir, [{ file: 'weather-stowe-2026-12-23.mp4', kind: 'weather', id: 'stowe', caption: 'A' }]);
      saveCaptions(dir, [{ file: 'feature-crew.mp4', kind: 'feature', id: 'killington', caption: 'B' }]);
      saveCaptions(dir, [{ file: 'weather-stowe-2026-12-23.mp4', kind: 'weather', id: 'stowe', caption: 'A2' }]);
      const list = JSON.parse(readFileSync(join(dir, 'captions.json'), 'utf8'));
      expect(list.map((e) => [e.file, e.caption])).toEqual([['weather-stowe-2026-12-23.mp4', 'A2'], ['feature-crew.mp4', 'B']]);
      expect(readFileSync(join(dir, 'captions.txt'), 'utf8')).toBe('== weather-stowe-2026-12-23.mp4\nA2\n\n== feature-crew.mp4\nB\n');
      expect(readFileSync(join(dir, 'feature-crew.txt'), 'utf8')).toBe('B\n');
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it('parses loudnorm JSON and handles -inf silent tracks without NaN/Infinity', () => {
    expect(parseLoudnormGain('foo {"input_i":"-20.0","input_tp":"-3.0"} bar')).toBeCloseTo(1.5, 5);
    expect(parseLoudnormGain('foo {"input_i":"-inf","input_tp":"-inf"}')).toBe(0);
    expect(() => parseLoudnormGain('no json here')).toThrow(/missing JSON/);
  });
});

describe('tools/marketing/daily.json', () => {
  it('lists only valid resorts present in index.json (and in r2.json unless jay-peak)', () => {
    const daily = JSON.parse(readFileSync('tools/marketing/daily.json', 'utf8'));
    const index = new Set(JSON.parse(readFileSync('public/data/index.json', 'utf8')).map((r) => r.id));
    const r2 = new Set(JSON.parse(readFileSync('public/data/r2.json', 'utf8')).ids);
    expect(daily.weather.length).toBeGreaterThan(0);
    for (const id of daily.weather) {
      expect(index.has(id), `${id} in index.json`).toBe(true);
      if (id !== 'jay-peak') expect(r2.has(id), `${id} in r2.json`).toBe(true);
    }
  });
});
