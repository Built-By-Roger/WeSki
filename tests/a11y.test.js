// Panels and announcements for screen readers and keyboards (issue #217).
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { say, setBehindInert, escapeAction, pillState, KEEP_LIVE, openDialog } from '../src/a11y.js';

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
  it('the mountain list bar is a named button', () => {
    expect(tag('start-grab')).toMatch(/^<button[^>]*aria-expanded="false"[^>]*aria-label="Make the mountain list bigger"/);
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

function fakeDom() {
  const listeners = [];
  const doc = {
    activeElement: null,
    addEventListener: (type, fn) => listeners.push(fn),
    removeEventListener: (type, fn) => listeners.splice(listeners.indexOf(fn), 1),
    getElementById: (id) => (id && all().find((e) => e.id === id)) || null,
    key(key, shiftKey = false) {
      const e = { key, shiftKey, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      for (const fn of [...listeners]) fn(e);
      return e;
    },
    listeners,
  };
  const el = (tagName, id, kids = []) => {
    const e = {
      tagName, id, inert: false, children: kids, parentElement: null, ownerDocument: doc, attrs: {}, isConnected: true,
      getAttribute: (k) => e.attrs[k] ?? null, setAttribute: (k, v) => { e.attrs[k] = String(v); },
      hasAttribute: (k) => k in e.attrs || (k === 'tabindex' && e.tabIndex !== undefined), removeAttribute: (k) => { delete e.attrs[k]; },
      contains: (o) => o === e || e.children.some((c) => c.contains(o)),
      descendants: () => e.children.flatMap((c) => [c, ...c.descendants()]),
      querySelector: (s) => e.descendants().find((c) => s.split(', ').includes(c.tagName.toLowerCase())) || null,
      querySelectorAll: () => e.descendants().filter((c) => c.tagName === 'BUTTON'),
      getClientRects: () => [1],
      focus: () => { doc.activeElement = e; },
    };
    for (const k of kids) k.parentElement = e;
    return e;
  };
  const opener = el('BUTTON', 'opener');
  const h = el('H2', ''), b1 = el('BUTTON', 'b1'), b2 = el('BUTTON', 'b2');
  const modal = el('DIV', 'modal', [h, b1, b2]);
  const app = el('DIV', 'app', [el('DIV', 'map'), opener, modal, el('DIV', 'toast'), el('DIV', 'mlock')]);
  const doc2 = el('DIV', 'docview', [el('BUTTON', 'back')]);
  doc.body = el('BODY', '', [app, doc2, el('SCRIPT', '')]);
  const all = () => doc.body.descendants();
  const byId = (id) => doc.getElementById(id);
  return { doc, byId, opener, modal, h, b1, b2, app, docview: doc2 };
}

describe('openDialog', () => {
  it('names the dialog by its heading, moves the focus in, makes the rest inert and gives it all back on close', () => {
    const { doc, byId, opener, modal, h } = fakeDom();
    opener.focus();
    const d = openDialog(modal, { keep: ['mlock'] });
    expect(modal.getAttribute('role')).toBe('dialog');
    expect(modal.getAttribute('aria-modal')).toBe('true');
    expect(modal.getAttribute('aria-labelledby')).toBe('modal-h');
    expect(h.id).toBe('modal-h');
    expect(doc.activeElement).toBe(h);
    expect(['map', 'opener', 'docview'].map((id) => byId(id).inert)).toEqual([true, true, true]);
    expect(['toast', 'mlock', 'app', 'modal'].map((id) => byId(id).inert)).toEqual([false, false, false, false]);
    d.close();
    expect(['map', 'opener', 'docview'].map((id) => byId(id).inert)).toEqual([false, false, false]);
    expect(doc.activeElement).toBe(opener);
    expect(doc.listeners).toHaveLength(0);
  });
  it('Escape runs the cancel action only when one is given; Tab and Shift+Tab wrap inside', () => {
    const { doc, modal, b1, b2 } = fakeDom();
    const escape = vi.fn();
    const d = openDialog(modal, { escape });
    expect(doc.key('Escape').defaultPrevented).toBe(true);
    expect(escape).toHaveBeenCalledTimes(1);
    b2.focus();
    expect(doc.key('Tab').defaultPrevented).toBe(true);
    expect(doc.activeElement).toBe(b1);
    expect(doc.key('Tab', true).defaultPrevented).toBe(true);
    expect(doc.activeElement).toBe(b2);
    d.close();
    const locked = openDialog(modal);
    expect(doc.key('Escape').defaultPrevented).toBe(false);
    locked.close();
  });
  it('a dialog over another makes the lower one inert until it closes, and leaves the Forecast marks alone', () => {
    const { byId, app, modal, docview } = fakeDom();
    setBehindInert(app, true);
    const low = openDialog(modal);
    const top = openDialog(docview, { focus: byId('back') });
    expect(app.inert).toBe(true);
    top.close();
    expect(app.inert).toBe(false);
    expect(modal.inert).toBe(false);
    low.close();
    expect(byId('map').inert).toBe(true);
    setBehindInert(app, false);
    expect(byId('map').inert).toBe(false);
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
