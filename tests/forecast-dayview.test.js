// The Forecast tab's day view (owner, 2026-12-17): today's Snow depth card sits under the "why" points, above the
// hour-by-hour detail, and that detail ("Base and summit, hour by hour") is open when a day opens, still foldable.
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';

const store = new Map();
vi.stubGlobal('localStorage', { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) });
vi.stubGlobal('window', { addEventListener: () => {} });
vi.stubGlobal('document', { activeElement: null, body: {}, querySelector: () => null, querySelectorAll: () => [] });

const pad = (n) => String(n).padStart(2, '0');
const dateAfter = (n) => new Date(Date.UTC(2026, 0, 10 + n)).toISOString().slice(0, 10);
const times = Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) => `${dateAfter(d)}T${pad(h)}:00`)).flat();
const site = (t) => ({ hourly: { time: times, temperature_2m: times.map(() => t), apparent_temperature: times.map(() => t - 4), snowfall: times.map(() => 0), wind_speed_10m: times.map(() => 4), wind_gusts_10m: times.map(() => 7), visibility: times.map(() => 16000), weather_code: times.map(() => 0), observed: times.map(() => false) } });
const ht = Array.from({ length: 72 }, (_, i) => { const d = new Date(Date.UTC(2026, 0, 10) - (72 - i) * 3600e3).toISOString(); return `${d.slice(0, 10)}T${d.slice(11, 13)}:00`; });
const past = { hourly: { time: ht, temperature_2m: ht.map(() => -6), apparent_temperature: ht.map(() => -10), snowfall: ht.map(() => 0), wind_speed_10m: ht.map(() => 4), wind_gusts_10m: ht.map(() => 7), visibility: ht.map(() => 16000), weather_code: ht.map(() => 0), observed: ht.map(() => true) } };
const DEPTH = { cm: 71, at: Date.UTC(2026, 0, 10, 12), change24h: 0, newSnow24h: null, analysis: false, source: 'snotel', label: 'USDA NRCS SNOTEL', station: 'Thaynes Canyon', km: 2.2, alt: 2822 };

const answer = (body, status = 200) => new Response(JSON.stringify(body), { status });
vi.stubGlobal('fetch', async (url) => {
  const u = String(url);
  if (u.startsWith('/api/weather')) return answer({ source: 'nws', family: 'nws', summit: site(-8), base: site(-4), ageHours: 1, resolutionKm: 2.5 });
  if (u.startsWith('/api/history/')) return answer({ summit: past, base: past, snowDepth: DEPTH });
  return answer({ error: 'none' }, 404);
});

const hill = { id: 'stowe', name: 'Stowe', region: 'Vermont', country: 'United States', tz: 'America/New_York', lat: 44.5376, lon: -72.8142, baseLat: 44.5107, baseLon: -72.7674, top: 1116, base: 399 };
store.set('weski:fcList', JSON.stringify([hill]));

const { init, loadAll, sheetDay, onClick } = await import('../src/forecast/ui.js');
const host = { sheet: () => 'fcday', units: () => 'metric', open: () => {}, render: () => {}, announce: () => {} };
const click = (act, extra = {}) => onClick({ dataset: { act, ...extra } });
const at = (html, s) => html.indexOf(s);

describe('the day view', () => {
  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.UTC(2026, 0, 10, 13));
    init(host);
    await loadAll();
    await new Promise((r) => setTimeout(r, 0)); // the history (and its snow depth) is added after the forecast
  });
  afterAll(() => vi.useRealTimers());

  it("puts today's Snow depth card under the reasons and above the open hour-by-hour detail", () => {
    click('fc-day', { r: 'stowe', d: dateAfter(0) });
    const html = sheetDay({ id: 'stowe', date: dateAfter(0) })[1];
    expect(html).toContain('Thaynes Canyon');
    expect(html.match(/class="card fc-depth"/g)).toHaveLength(1);
    const fold = at(html, 'data-act="fc-fold"');
    expect(at(html, 'fc-depth')).toBeGreaterThan(0);
    expect(at(html, 'fc-depth')).toBeLessThan(fold);
    expect(html).toContain('aria-expanded="true"');
    expect(html).not.toMatch(/id="fc-folded" hidden/);
    expect(at(html, 'Hourly scores')).toBeGreaterThan(fold);
  });

  it('can still fold the detail, and opens it again on the next day opened', () => {
    click('fc-fold');
    let html = sheetDay({ id: 'stowe', date: dateAfter(0) })[1];
    expect(html).toContain('aria-expanded="false"');
    expect(html).toMatch(/id="fc-folded" hidden/);
    click('fc-day', { r: 'stowe', d: dateAfter(1) });
    html = sheetDay({ id: 'stowe', date: dateAfter(1) })[1];
    expect(html).toContain('aria-expanded="true"');
  });

  it('shows no snow depth on a later day: a depth is never forecast', () => {
    click('fc-day', { r: 'stowe', d: dateAfter(1) });
    const html = sheetDay({ id: 'stowe', date: dateAfter(1) })[1];
    expect(html).not.toContain('fc-depth');
    expect(html).not.toContain('Thaynes Canyon');
  });
});
