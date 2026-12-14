import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { nameFor, localizePlaces, allNames } from '../src/mountainnames.js';
import { placeMatches } from '../src/filters.js';

describe('mountain names follow the app language (owner, 2026-12-14)', () => {
  const shirakaba = { name: 'Shirakaba 2 in 1', local: '白樺2in1スキー場', names: { ja: '白樺2in1スキー場' } };
  const zermatt = { name: 'Zermatt', names: { ja: 'ツェルマット' } };
  it('English: the English name, the local one underneath', () => {
    expect(nameFor(shirakaba, 'en')).toEqual({ name: 'Shirakaba 2 in 1', under: '白樺2in1スキー場' });
    expect(nameFor(zermatt, 'en')).toEqual({ name: 'Zermatt', under: '' });
  });
  it('another language: its own name where OpenStreetMap has one, the local name underneath when different', () => {
    expect(nameFor(shirakaba, 'ja')).toEqual({ name: '白樺2in1スキー場', under: '' });
    expect(nameFor(zermatt, 'ja')).toEqual({ name: 'ツェルマット', under: 'Zermatt' });
    expect(nameFor(shirakaba, 'de')).toEqual({ name: 'Shirakaba 2 in 1', under: '白樺2in1スキー場' });
  });
  it('switching back and forth keeps the English name, and search finds every name', () => {
    const list = [{ ...zermatt }];
    localizePlaces(list, 'ja'); localizePlaces(list, 'en');
    expect(list[0]).toMatchObject({ name: 'Zermatt', en: 'Zermatt', under: '' });
    localizePlaces(list, 'ja');
    expect(allNames(list[0])).toEqual(expect.arrayContaining(['ツェルマット', 'Zermatt']));
    expect(placeMatches(list[0], { q: 'zerm' })).toBe(true);
    expect(placeMatches(list[0], { q: 'ツェル' })).toBe(true);
  });
  it('the index: no first name is in a non-Latin script without a local one, and other languages differ from it', () => {
    const latin = (s) => ![...s].some((c) => /\p{L}/u.test(c) && !/\p{Script=Latin}/u.test(c));
    for (const r of JSON.parse(readFileSync('public/data/index.json', 'utf8'))) {
      if (r.local) expect(latin(r.name), r.id).toBe(true);
      for (const v of Object.values(r.names || {})) expect(v, r.id).not.toBe(r.name);
    }
  });
});
