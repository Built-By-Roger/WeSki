// The colours of the replay line: green when slow, over yellow and orange to red when fast, without steps in between
// (owner, 2026-12-30). Pure: src/map.js draws the line, src/main.js the scale below it.
import { smoothSpeed, ST } from './tracker.js';

const TONES = [[34, 197, 94], [250, 204, 21], [251, 140, 40], [239, 50, 50]];   // green, yellow, orange, red
/** Where each tone is reached, in the skier's own unit: green up to the first, red from the last on. Round numbers for the
 *  scale; an ordinary skier spends the day between green and orange. */
export const STOPS = { mph: [10, 20, 30, 40], kmh: [15, 30, 45, 60] };
const MS = { mph: 0.44704, kmh: 1 / 3.6 };
const SPREAD_MS = 4000;   // each point's colour is the mean over the 4 s on either side, so one uneven GPS point makes no stripe

/** [r, g, b] (0-255) for a speed in m/s. */
export function speedColour(ms, unit = 'mph') {
  const at = STOPS[unit], v = ms / MS[unit];
  if (!(v > at[0])) return TONES[0];
  for (let i = 1; i < at.length; i++) if (v < at[i]) {
    const k = (v - at[i - 1]) / (at[i] - at[i - 1]);
    return TONES[i].map((c, j) => TONES[i - 1][j] + (c - TONES[i - 1][j]) * k);
  }
  return TONES.at(-1);
}

/** The speed to colour each point with, in m/s; null where the skier was not skiing. points: [[t, x, y, z, state, gap], ...] */
export function runSpeeds(points) {
  const raw = points.map((p, i) => (i && p[4] === ST.SKI && !p[5] ? smoothSpeed(points, i) : null));
  let from = 0;
  return raw.map((v, i) => {
    if (v == null) return null;
    const t = points[i][0];
    while (points[from][0] < t - SPREAD_MS) from++;
    let sum = 0, n = 0;
    for (let k = i; k >= from && raw[k] != null; k--) { sum += raw[k]; n++; }
    for (let k = i + 1; k < points.length && raw[k] != null && points[k][0] <= t + SPREAD_MS; k++) { sum += raw[k]; n++; }
    return sum / n;
  });
}

/** The scale: a CSS gradient from standing still to a little past red, and where its numbers stand (percent). */
export function speedScale(unit) {
  const at = STOPS[unit], end = at.at(-1) + at[0];
  return {
    css: `linear-gradient(90deg, ${at.map((v, i) => `rgb(${TONES[i].join(',')}) ${((v / end) * 100).toFixed(1)}%`).join(', ')})`,
    marks: at.map((v, i) => ({ text: `${v}${i === at.length - 1 ? '+' : ''}`, left: (v / end) * 100 })),
  };
}
