import { describe, it, expect } from 'vitest';
import { regionParts, regionChoices, inRegion, groupsOf, toggleRegion, regionSummary, stateOn, dropOf, placeMatches, panelCount, sortPlaces, START_FILTERS, DEFAULT_SORT, cleanStartFilters, liftGroup, isGroomed, itemMatches, orderItems } from '../src/filters.js';

const P = [
  { id: 'stowe', name: 'Stowe', region: 'Vermont, USA', trails: 116, top: 1339, base: 390, available: true, checked: true },
  { id: 'cat', name: 'Catamount', region: 'Massachusetts / New York, USA', trails: 36, top: 610, base: 305, available: true, checked: true },
  { id: 'zer', name: 'Zermatt – Cervinia', region: 'Valais, Switzerland / Aosta Valley, Italy', trails: 180, top: 3883, base: 1524, available: true, checked: true },
  { id: 'auto', name: 'Bogus Basin', region: 'Idaho, USA', trails: 80, top: 2311, base: 1768, available: true },
  { id: 'soon', name: 'Soon Peak', region: 'Vermont, USA' },
];

describe('regions', () => {
  it('reads states and countries, also for a mountain in two', () => {
    expect(regionParts('Vermont, USA')).toEqual([{ state: 'Vermont', country: 'USA' }]);
    expect(regionParts('Massachusetts / New York, USA')).toEqual([{ state: 'Massachusetts', country: 'USA' }, { state: 'New York', country: 'USA' }]);
    expect(regionParts('Valais, Switzerland / Aosta Valley, Italy').map((p) => p.country)).toEqual(['Switzerland', 'Italy']);
  });
  it('lists countries biggest first with their states', () => {
    const c = regionChoices(P);
    expect(c[0].country).toBe('USA');
    expect(c[0].n).toBe(4);
    expect(c[0].states.map((s) => s.name)).toEqual(['Idaho', 'Massachusetts', 'New York', 'Vermont']);
  });
  it('matches a country or one state', () => {
    expect(P.filter((r) => inRegion(r, 'c:USA')).map((r) => r.id)).toEqual(['stowe', 'cat', 'auto', 'soon']);
    expect(P.filter((r) => inRegion(r, 's:New York|USA')).map((r) => r.id)).toEqual(['cat']);
    expect(P.filter((r) => inRegion(r, 'c:Italy')).map((r) => r.id)).toEqual(['zer']);
  });
});

describe('mountain filters', () => {
  const ctx = { favs: new Set(['cat']), downloaded: new Set(['stowe']), imperial: true };
  const ids = (f) => P.filter((r) => placeMatches(r, f, ctx)).map((r) => r.id);
  it('vertical drop', () => {
    expect(dropOf(P[0])).toBe(P[0].top - P[0].base);
    expect(dropOf(P[4])).toBe(null);
  });
  it('each filter narrows the list, and they combine', () => {
    expect(ids({})).toEqual(['stowe', 'cat', 'zer', 'auto', 'soon']);
    expect(ids({ q: 'verm' })).toEqual(['stowe', 'soon']);
    expect(ids({ fav: true })).toEqual(['cat']);
    expect(ids({ downloaded: true })).toEqual(['stowe']);
    expect(ids({ checked: true })).toEqual(['stowe', 'cat', 'zer']);
    expect(ids({ vmin: 900 })).toEqual(['stowe', 'zer']);
    expect(ids({ vmin: 900, region: 'c:USA' })).toEqual(['stowe']);
    expect(ids({ vmin: 0 })).toEqual(ids({}));
    expect(ids({ vmin: P[1].top - P[1].base })).toContain('cat');      // "at least": its own drop passes
  });
  it('a mountain with no map yet never passes a vertical or checked filter', () => {
    expect(ids({ vmin: 50 })).not.toContain('soon');
    expect(ids({ checked: true })).not.toContain('soon');
  });
  it('counts the choices set in the panel', () => {
    expect(panelCount({})).toBe(0);
    expect(panelCount({ region: 'c:USA', sort: 'runs', fav: true })).toBe(2);
    // Downloaded and Checked ratings sit inside the Filters panel, so they count on its badge
    expect(panelCount({ downloaded: true, checked: true })).toBe(2);
  });
  it('sorts', () => {
    const rows = P.map((r, i) => ({ r, i, d: [50, 10, 900, 30, 60][i] }));
    const order = (s, o) => sortPlaces(rows, s, o).map((x) => x.r.id);
    expect(order('', { last: 'auto', favs: new Set(['cat']) })).toEqual(['auto', 'cat', 'stowe', 'zer', 'soon']);
    expect(order('near')).toEqual(['cat', 'auto', 'stowe', 'soon', 'zer']);
    expect(order('name')).toEqual(['auto', 'cat', 'soon', 'stowe', 'zer']);
    expect(order('suggested', { last: 'auto', favs: new Set(['cat']) })).toEqual(['auto', 'cat', 'stowe', 'zer', 'soon']);
    expect(order('runs')).toEqual(['zer', 'stowe', 'auto', 'cat', 'soon']);
    expect(order('vert')[0]).toBe('zer');
    expect(order('vert').at(-1)).toBe('soon');
  });
});

describe('search inside a mountain', () => {
  const I = [
    { k: 'trail', name: 'Easy Street', cls: 0, groom: true, lit: true, pos: [[0, 0]] },
    { k: 'lift', name: 'FourRunner Quad', lg: 'chair', pos: [[900, 0]] },
    { k: 'lift', name: 'Gondola', lg: 'cabin', pos: [[50, 0]] },
    { k: 'poi', name: 'Octagon', pk: 'food', pos: [[500, 0]] },
    { k: 'park', name: 'Park Lane', pos: [[20, 0]] },
    { k: 'trail', name: 'Tres Amigos Glades', cls: 3, glade: true, pos: [[300, 0], [10, 0]] },
    { k: 'poi', name: 'Tree House', pk: 'lodge', pos: [[100, 0]] },
  ];
  const names = (f) => I.filter((i) => itemMatches(i, f)).map((i) => i.name);
  it('groups lifts and reads grooming', () => {
    expect(['chair', 'gondola', 'tram', 'funicular', 'surface', 'carpet'].map(liftGroup)).toEqual(['chair', 'cabin', 'cabin', 'cabin', 'surface', 'surface']);
    expect([isGroomed('classic'), isGroomed('classic+mogul'), isGroomed('mogul'), isGroomed(null)]).toEqual([true, true, false, false]);
  });
  it('chips pick a kind, and the second row narrows runs and lifts', () => {
    expect(names({ kind: 'all' }).length).toBe(7);
    expect(names({})).toHaveLength(7);
    expect(names({ kind: 'trail' })).toEqual(['Easy Street', 'Tres Amigos Glades']);
    expect(names({ kind: 'trail', cls: [0, 1] })).toEqual(['Easy Street']);
    expect(names({ kind: 'trail', cls: [0, 3], glade: true })).toEqual(['Tres Amigos Glades']);
    expect(names({ kind: 'trail', lit: true, groom: true })).toEqual(['Easy Street']);
    expect(names({ kind: 'lift', lg: 'cabin' })).toEqual(['Gondola']);
    expect(names({ kind: 'food' })).toEqual(['Octagon']);
    expect(names({ kind: 'park' })).toEqual(['Park Lane']);
  });
  it('orders A to Z without a position, nearest first with one, typed start of a name first', () => {
    expect(orderItems(I, '', null).map((r) => r.it.name)[0]).toBe('Easy Street');
    expect(orderItems(I, '', { x: 0, y: 0 }).map((r) => r.it.name)).toEqual(['Easy Street', 'Tres Amigos Glades', 'Park Lane', 'Gondola', 'Tree House', 'Octagon', 'FourRunner Quad']);
    expect(orderItems(I.filter((i) => i.name.toLowerCase().includes('tre')), 'tre', { x: 100, y: 0 }).map((r) => r.it.name)).toEqual(['Tree House', 'Tres Amigos Glades', 'Easy Street']);
  });
});

describe('ski pass filter', () => {
  it('keeps only the mountains on the chosen pass', () => {
    const P = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }];
    const ctx = { favs: new Set(), downloaded: new Set(), passes: { epic: new Set(['b']) } };
    expect(P.filter((r) => placeMatches(r, { pass: 'epic' }, ctx)).map((r) => r.id)).toEqual(['b']);
    expect(P.filter((r) => placeMatches(r, { pass: 'ikon' }, ctx))).toEqual([]);
    expect(P.filter((r) => placeMatches(r, {}, ctx))).toHaveLength(2);
    expect(panelCount({ pass: 'epic' })).toBe(1);
  });
  it('the pass lists name only mountains the app has, each pass once per mountain', async () => {
    const { readFileSync } = await import('node:fs');
    const PASSES = JSON.parse(readFileSync(new URL('../src/passes.json', import.meta.url)));
    const index = JSON.parse(readFileSync(new URL('../public/data/index.json', import.meta.url)));
    const known = new Set((index.resorts || index).map((r) => r.id));
    for (const p of PASSES.passes) {
      const ids = PASSES.on[p.key];
      expect(Array.isArray(ids), p.key).toBe(true);
      expect(new Set(ids).size, p.key + ' has a mountain twice').toBe(ids.length);
      for (const id of ids) expect(known.has(id), `${p.key}: ${id} is not a mountain in the app`).toBe(true);
    }
  });
});

describe('region tick boxes', () => {
  const places = ['Vermont', 'Maine', 'New York', 'Colorado', 'Utah'].map((st, i) => ({ id: 'm' + i, name: st, region: st + ', USA' }))
    .concat([{ id: 'q', name: 'Q', region: 'Quebec, Canada' }, { id: 'cat', name: 'Catamount', region: 'Massachusetts / New York, USA' }]);
  const RC = regionChoices(places), usa = RC.find((c) => c.country === 'USA'), ca = RC.find((c) => c.country === 'Canada');
  const ids = (region) => places.filter((r) => inRegion(r, region)).map((r) => r.id);
  it('shows only groups with two or more of the listed states, and never the whole country', () => {
    expect(groupsOf(usa).map((g) => g.name)).toEqual(['New England', 'Rockies']);
    expect(groupsOf(ca)).toEqual([]);
  });
  it('several choices add up', () => {
    expect(ids([])).toHaveLength(7);
    expect(ids(['s:Vermont|USA', 'c:Canada'])).toEqual(['m0', 'q']);
    expect(ids(['s:New York|USA'])).toEqual(['m2', 'cat']);
  });
  it('a group ticks its states, and unticks them when all are on', () => {
    let l = toggleRegion([], 'g:New England|USA', usa);
    expect(l).toEqual(['s:Maine|USA', 's:Massachusetts|USA', 's:Vermont|USA']);
    l = toggleRegion(l, 's:Utah|USA', usa);
    expect(regionSummary(l, RC)).toEqual([{ kind: 'group', name: 'New England' }, { kind: 'state', name: 'Utah' }]);
    l = toggleRegion(l, 's:Maine|USA', usa);
    expect(regionSummary(l, RC).map((x) => x.name)).toEqual(['Massachusetts', 'Utah', 'Vermont']);
    l = toggleRegion(l, 'g:New England|USA', usa);
    expect(toggleRegion(l, 'g:New England|USA', usa)).toEqual(['s:Utah|USA']);
  });
  it('a whole country ticks every state; unticking one state keeps the rest', () => {
    let l = toggleRegion(['s:Utah|USA', 'c:Canada'], 'c:USA', usa);
    expect(l).toEqual(['c:Canada', 'c:USA']);
    expect(stateOn(l, 'Vermont', 'USA')).toBe(true);
    l = toggleRegion(l, 's:Utah|USA', usa);
    expect(l).toContain('c:Canada'); expect(l).not.toContain('c:USA'); expect(l).not.toContain('s:Utah|USA'); expect(l).toHaveLength(6);
    expect(toggleRegion(['c:USA'], 'c:USA', usa)).toEqual([]);
  });
  it('counts as one filter on the button', () => {
    expect(panelCount({ region: [] })).toBe(0);
    expect(panelCount({ region: ['c:USA', 'c:Canada'] })).toBe(1);
  });
});

describe('mountain list order and saved filters (#544)', () => {
  const rows = (names) => names.map((name, i) => ({ r: { id: 'm' + i, name }, i, d: 0 }));
  const names = (list, sort, o) => sortPlaces(rows(list), sort, o).map((x) => x.r.name);
  it('lists A to Z by name with nothing chosen, the first time too', () => {
    expect(DEFAULT_SORT).toBe('name');
    expect(START_FILTERS.sort).toBe('name');
    expect(cleanStartFilters(null).sort).toBe('name');
    expect(names(['Stowe', 'Alta', 'Mad River Glen', 'Big Sky'], START_FILTERS.sort)).toEqual(['Alta', 'Big Sky', 'Mad River Glen', 'Stowe']);
    // the A to Z order is not a choice the Filters badge counts
    expect(panelCount(START_FILTERS)).toBe(0);
    expect(panelCount({ sort: 'suggested' })).toBe(1);
  });
  it('sorts accents and capitals the way people read them', () => {
    expect(names(['Zinal', 'Élan', 'alta', 'Engelberg', 'Avoriaz', 'Ëtte'], 'name', { lang: 'fr' })).toEqual(['alta', 'Avoriaz', 'Élan', 'Engelberg', 'Ëtte', 'Zinal']);
    expect(names(['Les 2 Alpes', 'Les 10 Pics', 'Les Arcs'], 'name')).toEqual(['Les 2 Alpes', 'Les 10 Pics', 'Les Arcs']);
    expect(names(['B', 'A'], 'name', { lang: 'not a language' })).toEqual(['A', 'B']);
  });
  it('puts the last mountain visited first under A to Z, but not under Nearest or another order', () => {
    const list = rows(['Stowe', 'Alta', 'Jay Peak']);
    const ids = (sort) => sortPlaces(list, sort, { last: 'm0' }).map((x) => x.r.name);
    expect(ids('name')).toEqual(['Stowe', 'Alta', 'Jay Peak']);
    expect(ids('near')[0]).toBe('Stowe');   // all at 0 km here: the usual order decides
    expect(sortPlaces(list.map((x, i) => ({ ...x, d: [9, 1, 5][i] })), 'near', { last: 'm0' }).map((x) => x.r.name)).toEqual(['Alta', 'Jay Peak', 'Stowe']);
  });
  it('restores saved filters, and drops what no longer exists or is not valid', () => {
    const known = { passes: ['epic', 'ikon'], regions: regionChoices(P) };
    const saved = { fav: true, downloaded: false, checked: true, region: ['c:USA', 's:Valais|Switzerland'], pass: 'ikon', vmin: 300, sort: 'vert', q: 'stowe' };
    const f = cleanStartFilters(saved, known);
    expect(f).toEqual({ fav: true, downloaded: false, checked: true, region: ['c:USA', 's:Valais|Switzerland'], pass: 'ikon', vmin: 300, sort: 'vert' });
    expect(f).not.toHaveProperty('q');   // search text is never kept
    // a pass that was removed, a region with no mountains left: ignored, so they cannot hide every mountain
    expect(cleanStartFilters({ ...saved, pass: 'gone', region: ['c:Narnia', 's:Vermont|USA', 's:Atlantis|USA'] }, known)).toMatchObject({ pass: '', region: ['s:Vermont|USA'] });
    // wrong kinds back to the defaults
    expect(cleanStartFilters({ fav: 'yes', checked: 1, region: 'c:USA', pass: '<b>', vmin: -5, sort: 'near' })).toEqual({ ...START_FILTERS });
    expect(cleanStartFilters({ vmin: 1e9, sort: 'runs', region: [5, 'c:USA', 'c:USA', 'x'.repeat(99)] })).toMatchObject({ vmin: 0, sort: 'runs', region: ['c:USA'] });
    expect(cleanStartFilters('junk')).toEqual({ ...START_FILTERS });
    expect(cleanStartFilters([1])).toEqual({ ...START_FILTERS });
    // what is restored passes the same filter rules
    const ctx = { favs: new Set(['stowe']), downloaded: new Set(), passes: { ikon: new Set(['stowe', 'zer']) } };
    expect(P.filter((r) => placeMatches(r, { ...f, checked: false }, ctx)).map((r) => r.id)).toEqual(['stowe']);
  });
});
