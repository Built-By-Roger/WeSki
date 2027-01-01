// What the Forecast screens show for one day (src/forecast/ui.js): official alerts and a Low confidence stay in view.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const store = new Map();
vi.stubGlobal('localStorage', { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) });
vi.stubGlobal('window', { addEventListener: () => {} });
vi.stubGlobal('document', { activeElement: null, body: {}, querySelector: () => null, querySelectorAll: () => [] });
vi.stubGlobal('fetch', () => Promise.reject(new Error('offline in this test')));

const hill = { id: 'alpha', name: 'Alpha', region: 'Vermont', country: 'United States', tz: 'America/New_York', lat: 44.5, lon: -72.8, baseLat: 44.5, baseLon: -72.8, top: 1100, base: 500 };
store.set('weski:fcList', JSON.stringify([hill]));

const NOW = Date.parse('2026-11-22T15:00:00Z');
const weather = JSON.parse(readFileSync(new URL('./fixtures/forecast/real-stowe-2026-11-22.json', import.meta.url), 'utf8'));
const { scoreResort } = await import('../src/forecast/data.js');
const scored = scoreResort(hill, weather, { now: NOW });
const plain = scored.days.find((d) => d.status === 'ok');
const make = (daysAhead, level, code = 'CR_FAR_AHEAD') => ({ ...plain, date: `2026-11-${22 + daysAhead}`, daysAhead, confidence: { level, reason: { code, params: [daysAhead] } },
  notes: [{ code: 'NT_VERY_COLD', params: [-25] }, { code: 'NT_WEATHER_ALERT', params: ['Winter Storm Warning'] }] });
const days = [make(0, 'High'), make(1, 'Low', 'CR_ONE_ESTIMATE'), make(5, 'Medium'), make(6, 'Low')];

vi.doMock('../src/forecast/data.js', async (original) => ({ ...(await original()), rescored: (f) => f,
  loadForecast: async () => ({ resort: hill, at: Date.now(), source: 'nws', weather, status: null, history: {}, scored: { ...scored, days, far: [] } }) }));
vi.resetModules();
const { init, sheetCalendar, sheetDay, loadAll } = await import('../src/forecast/ui.js');
const powder = { follows: () => true, state: () => ({}), offered: () => false };
init({ sheet: () => 'forecast', open: () => {}, render: () => {}, announce: () => {}, toast: () => {}, units: () => 'metric', powder });
await loadAll();

const view = (daysAhead) => sheetDay({ id: 'alpha', date: `2026-11-${22 + daysAhead}` })[1];
const cell = (daysAhead) => sheetCalendar()[1].split('<td>').find((c) => c.includes(`data-d="2026-11-${22 + daysAhead}"`) && c.includes('fc-cell'));

describe('the day view', () => {
  it('shows an official weather alert once, directly under the score, and other notes at the end', () => {
    const html = view(0), at = (s) => html.indexOf(s);
    expect(html.split('Winter Storm Warning')).toHaveLength(2);
    expect(html).toMatch(/<div class="fc-hero.*<\/div><\/div>\s*<p class="fc-notice">[^<]*Winter Storm Warning/);
    expect(at('Winter Storm Warning')).toBeLessThan(at('Best time'));
    expect(html.lastIndexOf('fc-notice')).toBeGreaterThan(at('Best time'));
  });
  it('says when confidence is Low, and why', () => {
    expect(view(6)).toContain('Confidence: Low');
    expect(view(6)).toContain('This day is 6 days away');
    expect(view(1)).toContain('Confidence: Low');
    for (const d of [0, 5]) expect(view(d)).not.toContain('Confidence:');
  });
  it('names the powder bell by the words on it', () => {
    const bell = view(0).match(/<button class="fc-bell.*?<\/button>/)[0];
    expect(bell).toContain('<span>Powder alerts on</span>');
    expect(bell).not.toContain('aria-label');
  });
});

describe('the calendar', () => {
  it('marks a Low day further ahead with ~, also in its spoken label, and no nearer or surer day', () => {
    expect(cell(6)).toContain('<i class="est">~</i>');
    expect(cell(6)).toMatch(/aria-label="[^"]*Estimated score[^"]*Confidence: Low/);
    for (const d of [0, 1, 5]) expect(cell(d)).not.toContain('class="est"');
  });
});
