// Panels and announcements for screen readers and keyboards (issue #217).
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { say, setBehindInert, escapeAction, pillState, KEEP_LIVE } from '../src/a11y.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const tag = (id) => html.match(new RegExp(`<[a-z0-9]+ id="${id}"[^>]*>`))?.[0] ?? '';

describe('index.html', () => {
  it('the panel is a dialog named by its title, without aria-live or aria-modal', () => {
    const s = tag('sheet');
    expect(s).toContain('role="dialog"');
    expect(s).toContain('aria-labelledby="sheet-title"');
    expect(s).not.toContain('aria-live');
    expect(s).not.toContain('aria-modal');
    expect(tag('sheet-title')).toContain('tabindex="-1"');
  });
  it('the Forecast has a polite and an assertive region inside the panel', () => {
    const sheet = html.slice(html.indexOf('id="sheet"'), html.indexOf('</section>', html.indexOf('id="sheet"')));
    expect(sheet).toMatch(/id="fc-status"[^>]*role="status"/);
    expect(sheet).toMatch(/id="fc-alert"[^>]*role="alert"/);
    expect(html).not.toContain('id="fc-live"');
  });
  it('toast, directions and pocket mode are reachable', () => {
    expect(tag('toast')).toContain('role="status"');
    expect(tag('sr-status')).toContain('role="status"');
    expect(tag('sr-alert')).toContain('role="alert"');
    expect(tag('pocket')).toContain('tabindex="0"');
  });
});

describe('say', () => {
  it('empties the region first, then writes the sentence', () => {
    vi.useFakeTimers();
    const el = { textContent: 'old' };
    say(el, 'Forecasts updated');
    expect(el.textContent).toBe('');
    vi.advanceTimersByTime(60);
    expect(el.textContent).toBe('Forecasts updated');
    say(el, 'A'); say(el, 'B');          // only the last of two quick sentences lands
    vi.advanceTimersByTime(60);
    expect(el.textContent).toBe('B');
    vi.useRealTimers();
  });
});

describe('setBehindInert', () => {
  const kid = (id) => ({ id, inert: false, dataset: {} });
  it('marks everything but the panel, tab bar, pop-up and toast, and undoes only its own marks', () => {
    const own = { ...kid('player'), inert: true };    // inert for another reason: left as it is
    const app = { children: [kid('map'), kid('sheet'), kid('tabs'), kid('modal'), kid('toast'), kid('topbar'), own] };
    setBehindInert(app, true);
    expect(app.children.filter((c) => c.inert).map((c) => c.id)).toEqual(['map', 'topbar', 'player']);
    setBehindInert(app, false);
    expect(app.children.filter((c) => c.inert).map((c) => c.id)).toEqual(['player']);
    expect(KEEP_LIVE).toContain('tabs');
  });
});

describe('escapeAction', () => {
  it('closes, goes back, clears the search, or leaves pop-ups alone', () => {
    expect(escapeAction({ sheetOpen: false })).toBe('none');
    expect(escapeAction({ sheetOpen: true, overlay: true, backControl: {} })).toBe('none');
    expect(escapeAction({ sheetOpen: true })).toBe('close');
    expect(escapeAction({ sheetOpen: true, backControl: {} })).toBe('back');
    expect(escapeAction({ sheetOpen: true, backControl: {}, searchHasText: true })).toBe('clear');
  });
});

describe('pillState', () => {
  it('ignores the GPS accuracy figure and the dot', () => {
    expect(pillState('GPS ±12 m')).toBe(pillState('GPS ±5 m'));
    expect(pillState('● Skiing')).toBe('Skiing');
    expect(pillState('')).toBe('');
  });
});
