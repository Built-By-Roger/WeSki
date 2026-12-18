// The day view's "Snow depth" card (issue #555): shown only on today, only for a real reading, saying where it was taken.
import { describe, it, expect } from 'vitest';
import { snowDepthCard } from '../src/forecast/snowdepth.js';
import { validDepth } from '../src/weather.js';

const STATION = { cm: 71, at: Date.UTC(2026, 11, 17, 3), change24h: -2.5, newSnow24h: null, analysis: false, source: 'snotel', label: 'USDA NRCS SNOTEL', station: 'Thaynes Canyon', km: 2.2, alt: 2822 };
const today = { daysAhead: 0 }, tomorrow = { daysAhead: 1 };

describe('snow depth card', () => {
  it('shows the depth, its change, and the station with its distance and height', () => {
    const html = snowDepthCard(STATION, today);
    expect(html).toContain('Snow depth');
    expect(html).toContain('71 cm');
    expect(html).toContain('−3 cm');
    expect(html).toContain('Measured at Thaynes Canyon (USDA NRCS SNOTEL).');
    expect(html).toContain('2.2 km away, at 2,822 m.');
    expect(html).not.toContain('New snow');
  });

  it('uses the viewer\'s units', () => {
    const html = snowDepthCard(STATION, today, true);
    expect(html).toContain('28 in');
    expect(html).toContain('1.4 mi away, at 9,259 ft.');
  });

  it('says plainly when the depth comes from an analysis rather than a station', () => {
    const html = snowDepthCard({ ...STATION, analysis: true, station: '', km: null, label: 'GeoSphere Austria SNOWGRID' }, today);
    expect(html).toContain('From a snow analysis for this spot (GeoSphere Austria SNOWGRID), not a station reading.');
    expect(html).not.toContain('away');
  });

  it('a daily source (GHCN-Daily) shows only the UTC date it was measured, never an hour', () => {
    const at = Date.UTC(2026, 11, 16); // the end of 15 December, UTC
    const html = snowDepthCard({ ...STATION, at, daily: true }, today);
    const day = new Date(at - 1).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
    expect(html).toContain(day);
    expect(html).toContain('15');
    expect(html).not.toMatch(/\d:\d\d/);
    expect(validDepth({ cm: 50, at, daily: true }).daily).toBe(true);
    expect(validDepth({ cm: 50, at, daily: 'yes' }).daily).toBe(false);
  });

  it('shows nothing without a reading, or on another day', () => {
    expect(snowDepthCard(null, today)).toBe('');
    expect(snowDepthCard(STATION, tomorrow)).toBe('');
  });

  it('escapes what the server sends, and keeps only a real reading', () => {
    expect(snowDepthCard({ ...STATION, station: '<b>x</b>' }, today)).toContain('&lt;b&gt;x&lt;/b&gt;');
    expect(validDepth({ cm: -1, at: 1 })).toBeNull();
    expect(validDepth({ cm: 5 })).toBeNull();
    expect(validDepth({ ...STATION, km: 'far' })).toMatchObject({ cm: 71, km: null });
  });
});
