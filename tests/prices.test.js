// Prices live in one place: PLANS in worker/accounts.js. This test names every page and document that shows a
// different number, so changing a price is one edit there plus whatever this test lists (and Paddle).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { PLANS } from '../worker/accounts.js';
import { FREE_FORECAST_DAYS } from '../src/passrules.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const money = (n) => `$${n.toFixed(2)}`;

describe('prices match PLANS everywhere they are written', () => {
  it('has the four plans the owner set on 2026-12-29', () => {
    expect(Object.fromEntries(Object.entries(PLANS).map(([k, p]) => [k, p.price]))).toEqual({ day: 1.99, week: 3.99, season: 15.99, crew: 29.99 });
    expect(PLANS.crew.seats).toBe(6);
  });
  it('the About page (the website Paddle reviews)', () => {
    const html = read('public/about.html');
    for (const [k, p] of Object.entries(PLANS)) {
      const cell = new RegExp(`data-plan="${k}">([^<]*)<`).exec(html);
      expect(cell, `about.html has no data-plan="${k}" cell`).toBeTruthy();
      expect(cell[1].startsWith(money(p.price)), `about.html ${k}: ${cell[1]}`).toBe(true);
    }
  });
  it('the plans table in docs/PAID_TIER.md', () => {
    const md = read('docs/PAID_TIER.md');
    for (const p of Object.values(PLANS)) {
      const row = md.split('\n').find((l) => l.startsWith(`| ${p.name} |`));
      expect(row, `PAID_TIER.md has no row for ${p.name}`).toBeTruthy();
      expect(row.includes(money(p.price)), `PAID_TIER.md ${p.name}: ${row}`).toBe(true);
    }
  });
  it('the setup lists for Paddle, Apple and Google', () => {
    const pay = read('docs/PAYMENTS_SETUP.md');
    for (const p of Object.values(PLANS)) {
      const rows = pay.split('\n').filter((l) => l.trim().startsWith(`| ${p.name} |`) && /\d\.\d\d/.test(l));
      expect(rows.length, p.name).toBeGreaterThan(2);
      for (const row of rows) expect(row).toContain(p.price.toFixed(2));
    }
    const store = read('docs/STORE_RELEASE.md');
    expect(store).toContain(`prices ${money(PLANS.day.price)} and ${money(PLANS.week.price)}`);
    expect(store).toContain(`price ${money(PLANS.season.price)} and ${money(PLANS.crew.price)}`);
  });
  it('how many forecast days are free', () => {
    expect(read('public/about.html')).toContain(`Ski forecast for ${FREE_FORECAST_DAYS} days`);
    expect(read('docs/PAID_TIER.md')).toContain(`Ski forecast: ${FREE_FORECAST_DAYS} days`);
  });
  it('how many people a Crew Pass covers', () => {
    const friends = PLANS.crew.seats - 1;
    expect(read('public/about.html')).toContain(`for you and up to ${friends} friends`);
    expect(read('docs/PAID_TIER.md')).toContain(`buyer plus ${friends} friends' emails`);
    expect(read('docs/PAYMENTS_SETUP.md')).toContain(`a year, ${PLANS.crew.seats} people |`);
  });
  it('the crew and the free forecast days in the terms (section 5)', () => {
    const terms = read('public/legal/terms.html').replace(/\s+/g, ' '), friends = PLANS.crew.seats - 1;
    expect(terms).toContain(`for you and up to ${friends} people you add by email`);
    expect(terms).toContain(`the buyer adds up to ${friends} email addresses`);
    expect(terms).toContain(`the ski forecast for ${FREE_FORECAST_DAYS} days starting today`);
  });
  it('no legal page names a price (the app shows them before payment)', () => {
    for (const f of ['terms', 'refunds', 'privacy']) expect(read(`public/legal/${f}.html`), f).not.toMatch(/\$\d+\.\d\d/);
  });
});
