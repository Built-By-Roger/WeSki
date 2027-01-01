import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { speedColour, runSpeeds, speedScale, STOPS } from '../src/speedcolour.js';

describe('replay speed colours', () => {
  it('goes green, yellow, orange, red at the round numbers of each unit', () => {
    for (const [unit, f] of [['mph', 0.44704], ['kmh', 1 / 3.6]]) {
      const [g, y, o, r] = STOPS[unit].map((v) => speedColour(v * f, unit).map(Math.round));
      expect([g, y, o, r]).toEqual([[34, 197, 94], [250, 204, 21], [251, 140, 40], [239, 50, 50]]);
      expect(speedColour(0, unit)).toEqual(g);
      expect(speedColour(60, unit)).toEqual(r);
    }
  });
  it('has no jump anywhere', () => {
    for (let v = 0; v < 30; v += 0.05) { const a = speedColour(v), b = speedColour(v + 0.05); expect(Math.max(...a.map((c, i) => Math.abs(c - b[i])))).toBeLessThan(4); }
  });
  it('colours skiing only, evenly, and never across a gap', () => {
    const p = [], add = (n, step, state) => { for (let i = 0; i < n; i++) { const l = p.at(-1); p.push([l ? l[0] + 1000 : 0, l ? l[1] + step : 0, 0, 0, state, 0]); } };
    add(5, 2, 2); add(20, 10, 1); add(20, 4, 1);
    const s = runSpeeds(p);
    expect(s.slice(0, 5)).toEqual([null, null, null, null, null]);
    expect(s[15]).toBeCloseTo(10); expect(s.at(-1)).toBeCloseTo(4);
    for (let i = 11; i < p.length; i++) expect(Math.abs(s[i] - s[i - 1])).toBeLessThan(1.6);   // from 10 to 4 m/s over seconds, not at once
    p[30][5] = 1;
    expect(runSpeeds(p)[30]).toBe(null);
    expect(runSpeeds(p)[31]).toBeCloseTo(4);
  });
  it('gives a scale with the numbers in order', () => {
    const s = speedScale('kmh');
    expect(s.marks.map((m) => m.text)).toEqual(['15', '30', '45', '60+']);
    expect(s.marks.at(-1).left).toBeLessThan(90);
  });
  it('changes the line and the scale of a running replay with the units (src/main.js)', () => {
    const main = readFileSync('src/main.js', 'utf8'), code = main.slice(main.indexOf('/** What the line\'s colours mean'), main.indexOf('function playFrame('));
    const tap = main.match(/case 'units': (.*) break;/)[1], arrived = main.match(/if \(has\('units'\)\) .*/)[0];
    const run = (line, player) => {
      const log = [], bar = {}, S = { units: 'imperial', player, map: { setUnits: (u) => log.push(u), setTrack: (...a) => log.push(a) } };
      new Function('S', 'd', 'prefs', 'powder', 'renderSheet', 'renderChrome', 'imp', 'speedUnit', 'speedScale', 'esc', '$', 'has', `${code}\n${line}`)(
        S, { v: 'metric' }, { set() {} }, { refresh() {} }, () => {}, () => {}, () => S.units === 'imperial', () => 'km/h', speedScale, String, () => bar, () => { S.units = 'metric'; return true; });
      return { log, bar: bar.outerHTML };
    };
    for (const line of [tap, arrived]) {
      const { log, bar } = run(line, { pts: ['track'] });
      expect(log).toEqual(['metric', [['track'], 'kmh']]);
      expect(bar).toMatch(/^<div class="pl-scale" aria-hidden="true">.*60\+.*<span>km\/h<\/span><\/div>$/);   // the unit is hidden with its scale
      expect(run(line, null)).toEqual({ log: ['metric'], bar: undefined });
    }
  });
});
