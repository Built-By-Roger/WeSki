import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { iso1A2Code } from '@rapideditor/country-coder';
import DATA from '../src/emergency.json';
import { GONE } from '../src/resorts.js';
import { emergencyFor, mainNumber, telHref, fmtCoords, nearestLift, nearestRun, sourceHost } from '../src/emergency.js';

const INDEX = JSON.parse(readFileSync(new URL('../public/data/index.json', import.meta.url), 'utf8'));
// A tel value: E.164 (+ then 8 to 15 digits) with an optional ",extension", or a short emergency code.
const TEL = /^(\+[1-9]\d{7,14}(,\d{1,6})?|\d{3,5})$/; // 3-5 digit short codes (South Africa: 10111 police, 10177 ambulance)
const DIGITS = (s) => s.replace(/ext\..*$/, '').replace(/\D/g, '');

// Mountains on a border whose summit or base the (simplified) borders below put in the country next door. Each was looked
// up by hand on 2026-12-25; what is written is what the borders say for summit/base. A new one goes here only after a
// look at where the lifts and the rescue service are.
const ON_A_BORDER = {
  'center-brezovica': 'MK/XK', 'hochficht-bohmerwald': 'CZ/AT', 'hochlitten-riefensberg': 'DE/DE', 'kaunertaler-gletscher': 'IT/AT',
  'kompleks-pilsko-jontek': 'SK/PL', 'nassfeld-mokrine': 'IT/AT', 'obergurgl-hochgurgl': 'IT/AT', riksgransen: 'NO/NO',
  skalanka: 'SK/PL', soszow: 'CZ/PL', 'steinplatte-winklmoosalm': 'AT/DE', valdelen: 'CL/CL', zermatt: 'IT/IT',
  'zinkenlifte-durrnberg-hallein': 'DE/AT',
};
const COUNTRY_NAME = new Intl.DisplayNames(['en'], { type: 'region' });

describe('emergency numbers data', () => {
  it('has each mountain in the country it lies in, so the numbers are the right ones', () => {
    for (const r of [...INDEX, ...GONE]) {
      const { country } = DATA.resorts[r.id];
      const at = [[r.lon, r.lat], [r.baseLon, r.baseLat]].map((p) => iso1A2Code(p, { level: 'territory' })).join('/');
      expect(at, `${r.id}: summit/base`).toBe(ON_A_BORDER[r.id] ?? `${country}/${country}`);
      if (r.id === 'zermatt') continue; // its region names both countries
      expect([country, COUNTRY_NAME.of(country), country === 'US' && 'USA'], r.id).toContain(r.region.split(', ').at(-1));
    }
  });
  it('has an entry for every built mountain and every closed one a saved day can open, and none for others', () => {
    expect(Object.keys(DATA.resorts).sort()).toEqual([...INDEX, ...GONE].map((r) => r.id).sort());
  });
  it('gives every country in use its general numbers, each dialable', () => {
    for (const r of Object.values(DATA.resorts)) expect(DATA.general[r.country], r.country).toBeTruthy();
    for (const [cc, nums] of Object.entries(DATA.general)) {
      expect(nums.length, cc).toBeGreaterThan(0);
      for (const n of nums) { expect(n.tel, cc).toMatch(TEL); expect(n.label).toBeTruthy(); expect(n.phone).toBe(n.tel); }
    }
    expect(DATA.general.US[0].tel).toBe('911');
    expect(DATA.general.JP[0].tel).toBe('119');
    expect(DATA.general.AT.map((n) => n.tel)).toEqual(expect.arrayContaining(['140', '112']));
  });
  it('only lists a patrol number with its label, source and check date, and the dial string matches the printed number', () => {
    for (const [id, r] of Object.entries(DATA.resorts)) {
      expect(r.checked, id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (!r.phone) { expect(r.tel, id).toBeUndefined(); expect(r.source, id).toBeUndefined(); continue; }
      expect(r.tel, id).toMatch(TEL);
      expect(r.label, id).toBeTruthy();
      expect(r.source, id).toMatch(/^https:\/\/[^/]+\.[a-z]+/);
      expect(r.tel.replace(/,.*/, '').endsWith(DIGITS(r.phone)), `${id}: ${r.tel} vs ${r.phone}`).toBe(true);
      if (r.country === 'US' && r.tel.length > 4) expect(r.tel, id).toMatch(/^\+1\d{10}(,\d+)?$/);
      if (r.country === 'FR') expect(r.tel, id).toMatch(/^\+33\d{9}$/);
      for (const m of r.more || []) { expect(m.tel, id).toMatch(TEL); expect(m.label).toBeTruthy(); }
    }
  });
  it('keeps web addresses, file names and how a number was found out of the note skiers read', () => {
    for (const [id, r] of Object.entries(DATA.resorts)) {
      if (r.note) expect(r.note, id).not.toMatch(/https?:|www\.|\w\.(com|net|org|ch|fr|at|az|ca|pdf|webp|png|jpg)\b|web search|container|checked|linked|\d{4}-\d{2}-\d{2}/i);
    }
  });
});

describe('emergency helpers', () => {
  it('turns a stored number into a tel: link', () => {
    expect(telHref('+18022533620')).toBe('tel:+18022533620');
    expect(telHref('+12078645671,214')).toBe('tel:+12078645671,214');
    expect(telHref('911')).toBe('tel:911');
    expect(telHref('+1 (802) 253-3620')).toBe('tel:+18022533620');
  });
  it('picks the number to call when unsure', () => {
    expect(mainNumber(emergencyFor('stowe').general).tel).toBe('911');
    expect(mainNumber(emergencyFor('zermatt').general).tel).toBe('112');
    expect(mainNumber(emergencyFor('saalbach').general).tel).toBe('112');
    expect(mainNumber(emergencyFor('geto-kogen').general).tel).toBe('119');
  });
  it('gives the patrol line when there is one, and none when no source was found', () => {
    expect(emergencyFor('jay-peak').patrol.tel).toBe('+18023272187');
    expect(emergencyFor('geto-kogen').patrol).toBe(null);
    expect(emergencyFor('no-such-mountain').general[0].tel).toBe('911');
  });
  it('formats coordinates for reading out', () => {
    expect(fmtCoords(44.93681, -72.50489)).toEqual({ human: '44.93681° N, 72.50489° W', plain: '44.93681, -72.50489' });
    expect(fmtCoords(-36.1, 146.4).human).toBe('36.10000° S, 146.40000° E');
  });
  it('finds the nearest named lift and run, leaving out hidden ones', () => {
    const resort = {
      lifts: [{ name: 'Far', pts: [0, 1000, 100, 1000] }, { name: 'Near', pts: [0, 50, 100, 50] }, { name: 'Hidden', hide: 'x', pts: [0, 1, 100, 1] }],
      trails: [{ name: 'Run A', pts: [0, 30, 100, 30] }, { name: '', pts: [0, 2, 100, 2] }],
    };
    expect(nearestLift(resort, 50, 0).name).toBe('Near');
    expect(nearestRun(resort, 50, 0).name).toBe('Run A');
    expect(nearestLift(resort, 5000, 5000)).toBe(null);
  });
  it('shows a source by its host', () => {
    expect(sourceHost('https://www.stowe.com/x')).toBe('stowe.com');
    expect(sourceHost('nonsense')).toBe('');
  });
});
