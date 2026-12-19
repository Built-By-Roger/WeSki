import { describe, it, expect } from 'vitest';
import { scoreForecast, ALL_CODES } from '../src/forecast/score/index.js';
import { SNOWMAKING_MIN_HOURS, SNOWMAKING_WET_BULB_C, snowmakingHour, snowmakingHoursByDate, wetBulb } from '../src/forecast/score/snowmaking.js';
import { CODE_TEXT, codeText } from '../src/forecast/text.js';
import { shape } from '../worker/weather.js';
import EN from '../src/i18n/en.js';

// Issue #587: snowmaking weather overnight is a day note at every mountain, never a score change.
const RESORT = { id: 'test', lat: 45.98, lon: 7.75, baseLat: 46.02, baseLon: 7.75, top: 3883, base: 1620, tz: 'Europe/Zurich' };
const pad = (h) => String(h).padStart(2, '0');
const DAYS = ['2026-12-20', '2026-12-21'];
const calm = { t: 1, feels: 0, snow: 0, wind: 2, gust: 3, vis: 16000, code: 0, rh: null };

function site(at, days = DAYS) {
  const times = days.flatMap((d) => Array.from({ length: 24 }, (_, h) => `${d}T${pad(h)}:00`));
  const rows = times.map((t) => ({ ...calm, ...at(t) }));
  const col = (k) => rows.map((r) => r[k]);
  return { hourly: { time: times, temperature_2m: col('t'), apparent_temperature: col('feels'), snowfall: col('snow'), wind_speed_10m: col('wind'), wind_gusts_10m: col('gust'), visibility: col('vis'), weather_code: col('code'), relative_humidity_2m: col('rh') } };
}
// the night before 2026-12-21: 18:00 on the 20th to 08:00 on the 21st
const night = (t) => (t >= '2026-12-20T18' && t < '2026-12-21T09');
const score = (baseAt, days = DAYS) => scoreForecast(RESORT, { summit: site(() => ({ t: -6, feels: -8 }), days), base: site(baseAt, days) }, { today: days[0] });
const noteOf = (d) => d.notes.find((n) => n.code === 'NT_SNOWMAKING') ?? null;

describe('wet-bulb (Stull)', () => {
  it('is below the air temperature when the air is dry and never above it', () => {
    expect(wetBulb(0, 60)).toBeCloseTo(-2.96, 1);
    expect(wetBulb(2, 30)).toBeLessThan(SNOWMAKING_WET_BULB_C);
    expect(wetBulb(-5, 100)).toBeLessThanOrEqual(-5);
  });
  it('counts an hour at or below -2.5 C air with no humidity, and never guesses a warmer hour without humidity', () => {
    expect(snowmakingHour(-2.5, null)).toBe(true);
    expect(snowmakingHour(-2.4, null)).toBe(false);
    expect(snowmakingHour(0, undefined)).toBe(false);
    expect(snowmakingHour(0, 60)).toBe(true);
    expect(snowmakingHour(0, 90)).toBe(false);
    expect(snowmakingHour(null, 20)).toBe(false);
  });
});

describe('snowmaking day note (issue #587)', () => {
  it('counts the base hours from 18:00 the evening before to 09:00 and gives the note from 4 hours', () => {
    const d = score((t) => (night(t) ? { t: -4 } : { t: 3 })).days[1];
    expect(noteOf(d)).toEqual({ code: 'NT_SNOWMAKING', params: [15] });
    expect(SNOWMAKING_MIN_HOURS).toBe(4);
    const three = score((t) => (t >= '2026-12-21T02' && t < '2026-12-21T05' ? { t: -4 } : { t: 3 })).days[1];
    expect(noteOf(three)).toBeNull();
    const four = score((t) => (t >= '2026-12-21T02' && t < '2026-12-21T06' ? { t: -4 } : { t: 3 })).days[1];
    expect(noteOf(four)).toEqual({ code: 'NT_SNOWMAKING', params: [4] });
  });

  it('ignores cold hours outside the window (the afternoon, and 09:00 on)', () => {
    const d = score((t) => (t >= '2026-12-20T12' && t < '2026-12-20T18') || t >= '2026-12-21T09' ? { t: -6 } : { t: 3 }).days[1];
    expect(noteOf(d)).toBeNull();
  });

  it('uses humidity for marginal hours, and an hour without humidity does not count', () => {
    const dry = score((t) => (night(t) ? { t: 0, rh: 50 } : { t: 3 })).days[1];
    expect(noteOf(dry)?.params).toEqual([15]);
    const humid = score((t) => (night(t) ? { t: 0, rh: 95 } : { t: 3 })).days[1];
    expect(noteOf(humid)).toBeNull();
    const unknown = score((t) => (night(t) ? { t: 0, rh: null } : { t: 3 })).days[1];
    expect(noteOf(unknown)).toBeNull();
  });

  it('for today counts only the hours in the forecast (no evening before)', () => {
    const first = score((t) => (t < '2026-12-20T03' ? { t: -6 } : { t: 3 })).days[0];
    expect(noteOf(first)).toBeNull();
    const four = score((t) => (t < '2026-12-20T04' ? { t: -6 } : { t: 3 })).days[0];
    expect(noteOf(four)?.params).toEqual([4]);
    // an unknown hour (null temperature, as MET Norway before the current hour) never counts
    expect(snowmakingHoursByDate({ base: site((t) => (t < '2026-12-20T06' ? { t: null } : { t: 3 })) }, ['2026-12-20']).get('2026-12-20')).toBe(0);
  });

  it('never changes the score, window, status or confidence: the note is the only difference', () => {
    const a = score((t) => (night(t) ? { t: 0, rh: 40 } : { t: 3, rh: 40 }));
    const b = score((t) => (night(t) ? { t: 0, rh: null } : { t: 3, rh: null }));
    expect(noteOf(a.days[1])).not.toBeNull();
    expect(noteOf(b.days[1])).toBeNull();
    const strip = (o) => o.days.map(({ notes, ...rest }) => ({ ...rest, notes: notes.filter((n) => n.code !== 'NT_SNOWMAKING') }));
    expect(strip(a)).toEqual(strip(b));
  });

  it('is a listed code with English and translated text', () => {
    expect(ALL_CODES).toContain('NT_SNOWMAKING');
    expect(Object.values(EN)).toContain(CODE_TEXT.NT_SNOWMAKING);
    expect(codeText({ code: 'NT_SNOWMAKING', params: [6] })).toContain('6 hours');
  });
});

describe('humidity in /api/weather', () => {
  it('shape() gives relative_humidity_2m, null where the source has none', () => {
    const grid = [Date.UTC(2026, 11, 20, 0), Date.UTC(2026, 11, 20, 1)];
    const h = { t: -1, feels: -3, wind: 1, gust: 2, dir: 0, cloud: 0, pop: 0, snow: 0, rain: 0, vis: 20000, frz: null, acc: 1, filled: false, code: 0 };
    const out = shape([{ ...h, rh: 72 }, { ...h }], grid, 'UTC', 46, 7, grid[0]);
    expect(out.hourly.relative_humidity_2m).toEqual([72, null]);
  });
});
