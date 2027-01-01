import { LAPSE, cachedJson, codeFrom, inUS, windChill } from '../weather-util.js';

function isoDurH(s) {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(s) || [];
  return Math.max(1, (+m[1] || 0) * 24 + (+m[2] || 0) + Math.round((+m[3] || 0) / 60));
}
function nwsSeries(prop, grid, spread = false, intervals = null, covered = null) {
  const out = new Array(grid.length).fill(null);
  for (const v of prop?.values || []) {
    const [start, dur] = v.validTime.split('/');
    const t0 = Date.parse(start), h = isoDurH(dur);
    for (let k = 0; k < h; k++) {
      const i = Math.round((t0 + k * 3600e3 - grid[0]) / 3600e3);
      if (i >= 0 && i < grid.length) {
        out[i] = v.value == null ? null : spread ? v.value / h : v.value;
        if (intervals) intervals[i] = h;
        if (covered && v.value != null) covered[i] = true;
      }
    }
  }
  // Gaps before and between the service's values are filled (amounts with 0, the rest with the value before); hours after
  // its last value stay null (unknown). Amounts end after about 72 hours, so filling them with 0 made days 4 to 7 look dry
  // and an outdated grid showed as a flat forecast (issue #205); forecast() takes those hours from MET Norway instead.
  let end = -1;
  for (let i = out.length - 1; i >= 0; i--) if (out[i] != null) { end = i; break; }
  const first = out.find((x) => x != null) ?? null;
  for (let i = 0, last = first; i <= end; i++) { if (out[i] == null) out[i] = spread ? 0 : last; else last = out[i]; }
  return out;
}
function nwsWeatherFlags(prop, grid) {
  const out = grid.map(() => ({}));
  for (const v of prop?.values || []) {
    const [start, dur] = v.validTime.split('/');
    const t0 = Date.parse(start), h = isoDurH(dur);
    const types = (v.value || []).filter((w) => w.weather && w.coverage !== 'slight_chance' && w.coverage !== 'chance').map((w) => w.weather);
    for (let k = 0; k < h; k++) {
      const i = Math.round((t0 + k * 3600e3 - grid[0]) / 3600e3);
      if (i >= 0 && i < grid.length) out[i] = { thunder: types.includes('thunderstorms'), fog: types.some((x) => /fog/.test(x)), freezing: types.some((x) => /freezing/.test(x)), sleet: types.includes('sleet') };
    }
  }
  return out;
}

const SNOW_AT_C = 0; // at or below this corrected temperature the site gets snow
const RAIN_AT_C = 2; // above this, rain; in between the cell's own type is kept

/**
 * Rain or snow at the site's real height (issue #551, docs/FORECAST_SCORING.md "Weather inputs"). The grid's amounts are
 * for the cell's smoothed height; the hour's liquid amount (QPF) is split again with the office's snow level when it gives
 * one, else with the temperature already corrected to the site. Rain becoming snow counts 10:1 (1 mm is 1 cm).
 */
export function phaseAtSite(cell, liquid, t, alt, snowLevel, flags = {}) {
  if (!(liquid > 0) || flags.freezing || flags.sleet) return cell;
  const cellSnow = cell.snow > 0.05;
  const siteSnow = Number.isFinite(snowLevel) ? alt >= snowLevel : t == null ? cellSnow : t <= SNOW_AT_C ? true : t > RAIN_AT_C ? false : cellSnow;
  if (siteSnow === cellSnow) return cell;
  return siteSnow ? { snow: liquid, rain: 0 } : { snow: 0, rain: liquid };
}

async function fetchPoint(lat, lon, alt, tz, grid) {
  // outside the USA (the US box covers southern Canada) the service answers 404: that is kept for a day (issue #551)
  const pt = await cachedJson(`https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`, 86400, {}, { notFoundTtl: 86400 });
  const g = (await cachedJson(pt.properties.forecastGridData, 3600)).properties;
  const dT = ((g.elevation?.value ?? alt) - alt) * LAPSE; // the grid cell's height is smoothed; correct to the real height
  const tempCovered = new Array(grid.length).fill(false);
  const temp = nwsSeries(g.temperature, grid, false, null, tempCovered).map((x) => (x == null ? null : x + dT));
  const feels = nwsSeries(g.apparentTemperature, grid).map((x) => (x == null ? null : x + dT));
  const wind = nwsSeries(g.windSpeed, grid).map((x) => (x == null ? null : x / 3.6));
  const gust = nwsSeries(g.windGust, grid).map((x, i) => (wind[i] == null ? null : Math.max((x ?? 0) / 3.6, wind[i])));
  const dir = nwsSeries(g.windDirection, grid);
  const cloud = nwsSeries(g.skyCover, grid);
  const pop = nwsSeries(g.probabilityOfPrecipitation, grid);
  const qpf = nwsSeries(g.quantitativePrecipitation, grid, true);
  const snowIntervals = new Array(grid.length).fill(null);
  const snow = nwsSeries(g.snowfallAmount, grid, true, snowIntervals).map((mm) => (mm == null ? null : mm / 10));
  const vis = nwsSeries(g.visibility, grid);
  // % at the grid cell's height, not corrected to the site (issue #587, the snowmaking note); null past its horizon
  const rh = nwsSeries(g.relativeHumidity, grid);
  const snowLevel = nwsSeries(g.snowLevel, grid);
  const flags = nwsWeatherFlags(g.weather, grid);
  // Past the service's horizon a field is null (unknown), never 0: `snow`, `rain` and `code` when the amounts have ended,
  // `cloud` past the sky cover, `t`, `wind` and `gust` past the temperature and wind (issue #205).
  const hours = grid.map((_, i) => {
    const known = snow[i] != null; // the snowfall and precipitation amounts end together
    const cell = { snow: !known ? null : snow[i], rain: !known ? null : snow[i] > 0.05 ? 0 : (qpf[i] ?? 0) };
    const { snow: s, rain } = known ? phaseAtSite(cell, qpf[i], temp[i], alt, snowLevel[i], flags[i]) : cell;
    return {
      t: temp[i], feels: feels[i] ?? (temp[i] == null || wind[i] == null ? null : windChill(temp[i], wind[i])), wind: wind[i], gust: gust[i], dir: dir[i] ?? 0, cloud: cloud[i],
      pop: pop[i], snow: s, rain, vis: vis[i], frz: snowLevel[i], rh: rh[i] ?? null, acc: snowIntervals[i] ?? 1, filled: !tempCovered[i] || snowIntervals[i] == null,
      code: known ? codeFrom({ snowCm: s, rainMm: rain, cloud: cloud[i] ?? 0, ...flags[i] }) : null,
    };
  });
  // the age is from when forecasters last changed the grid; generatedAt is renewed about hourly (issue #551)
  const issued = Date.parse(g.updateTime || '');
  return { hours, issued: Number.isFinite(issued) ? issued : Date.parse(g.generatedAt || ''), gridElevation: g.elevation?.value ?? null };
}

/** The service's own grid cell at a place: its office and the cell's column and row. */
export async function gridCellOf(lat, lon) {
  const { gridId, gridX, gridY } = (await cachedJson(`https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`, 86400, {}, { notFoundTtl: 86400 })).properties;
  if (!gridId || !Number.isInteger(gridX) || !Number.isInteger(gridY)) throw new Error('weather source gave no grid cell');
  return { office: gridId, x: gridX, y: gridY };
}

/**
 * What falls in one grid cell, hour by hour (worker/snowmap.js): `cold` cm of snow where it is snow, `wet` mm of water where
 * it is rain. Both are the cell's own amounts, as fetchPoint and phaseAtSite read them: where the cell itself has no snow, its
 * water counts 10:1. null past the last amount, and for a cell the service has no amounts for.
 */
export async function cellAmounts(office, x, y, grid, timeoutMs) {
  const d = await cachedJson(`https://api.weather.gov/gridpoints/${office}/${x},${y}`, 3600, {}, { timeoutMs, share: false });
  const g = d.properties, ring = d.geometry?.coordinates?.[0]?.slice(0, 4);
  const qpf = nwsSeries(g.quantitativePrecipitation, grid, true), snow = nwsSeries(g.snowfallAmount, grid, true).map((mm) => (mm == null ? null : mm / 10));
  const mid = (k) => (ring?.length === 4 ? ring.reduce((s, c) => s + c[k], 0) / 4 : null);
  return {
    lat: mid(1), lon: mid(0),
    cold: snow.map((s, i) => (s == null ? null : s > 0.05 ? s : Math.max(s, qpf[i] ?? 0))),
    wet: snow.map((s, i) => (s == null ? null : qpf[i] > 0 ? qpf[i] : s > 0.05 ? s : 0)),
  };
}

export const nws = {
  id: 'nws',
  model: 'nws_ndfd',
  family: () => 'ncep_blend',
  covers: (lat, lon) => inUS(lat, lon),
  variables: ['temperature', 'feels', 'wind', 'gust', 'snow', 'rain', 'precipitation_probability', 'visibility', 'freezing_level', 'relative_humidity', 'weather_code'],
  horizonHours: 168,
  nominalKm: () => 2.5,
  fetchPoint,
};
