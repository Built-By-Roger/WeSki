// GeoSphere Austria's own weather model as a second forecast (issue #555): the deterministic control run of the
// C-LAEF AlpeAdria ensemble (an AROME-based model) on its native 1 km grid, dataset nwp-v2-1h-1km of the GeoSphere
// Austria Data Hub (https://data.hub.geosphere.at/dataset/nwp-v2-1h-1km, CC BY 4.0, credit "Datenquelle: GeoSphere
// Austria - https://data.hub.geosphere.at"). No key. 5 requests a second, 240 an hour per client.
// A new run every 3 hours (00, 03, ... UTC), 60 hours long; the API serves the newest by default and its answer
// starts about 6 hours after the run time. Domain: 43.0-51.5 °N, 5.03-22.57 °E (the extended Alps).
//
// Times: instantaneous values (2t, 10u, 10v, tcc) are valid at their stamp; amounts and maxima of "the last forecast
// interval" (tp, rain, sf, 10fg, pt, sy) cover the hour BEFORE their stamp (GeoSphere's note: "ein Wert mit dem
// Zeitstempel 14 UTC bezieht sich ... auf 13-14 UTC"). A grid hour h (its start) takes the instantaneous values at h
// and the interval values stamped h + 1 h. An hour without both stamps is outside the run: every field null and
// filled: true, never a copy of a neighbour.
//
// Fields:
// - t: `2t` (°C). The API gives no height for the model's grid point (the orography is a separate NetCDF file), so no
//   height correction is made and gridElevation is null.
// - wind, dir: from `10u`, `10v` (m/s, direction the wind comes from). gust: `10fg` (the hour's highest gust).
// - cloud: `tcc` (%).
// - snow, rain: the model's own `sf` (snowfall, kg m-2 = mm water → cm at 10:1) and `rain` (mm). If either is missing
//   but `tp` is there, `tp` is split at the temperature: 0 °C or colder snow, above 2 °C rain, between half and half.
//   No precipitation value at all: both null.
// - code: codeFrom with the amounts and cloud; thunder from the symbol `sy` (26-32), fog from `sy` 6-7, sleet from
//   the precipitation type `pt` 7 (rain and snow), freezing rain from `pt` 3 or 12 (code lists in GeoSphere's
//   "Hilfestellung nwp-v2" PDF).
// - pop, vis, frz: null (not in the dataset).
// Requests: one per fetchPoint, cached 1 h (the URL is the same for every run, rounded to 0.001°).

import { cachedJson, codeFrom, windChill } from '../weather-util.js';

export const NWP_DATASET = 'nwp-v2-1h-1km';
const API = 'https://dataset.api.hub.geosphere.at/v1';
const HOUR = 3600e3;
const PARAMS = '2t,10u,10v,10fg,tcc,tp,rain,sf,pt,sy';

const unknownHour = () => ({
  t: null, feels: null, wind: null, gust: null, dir: null, cloud: null, pop: null, snow: null, rain: null, vis: null, frz: null, acc: 1, filled: true, code: null,
});
const num = (x) => (x == null || !Number.isFinite(x) ? null : x);

/** Snow (cm) and rain (mm) of an hour: the model's own snowfall and rain, else `tp` split at the temperature. */
export function precipOf({ sf, rain, tp, t }) {
  if (sf != null && rain != null) return { snow: Math.max(0, sf), rain: Math.max(0, rain) };
  if (tp == null) return { snow: null, rain: null };
  const mm = Math.max(0, tp);
  if (t == null) return { snow: null, rain: null };
  if (t <= 0) return { snow: mm, rain: 0 };
  if (t > 2) return { snow: 0, rain: mm };
  return { snow: mm / 2, rain: mm / 2 };
}

export const pointUrl = (lat, lon) => `${API}/timeseries/forecast/${NWP_DATASET}?parameters=${PARAMS}&lat_lon=${lat.toFixed(3)},${lon.toFixed(3)}&output_format=geojson`;

async function fetchPoint(lat, lon, alt, tz, grid) {
  const body = await cachedJson(pointUrl(lat, lon), 3600);
  const times = (body?.timestamps ?? []).map((s) => Date.parse(s));
  const p = body?.features?.[0]?.properties?.parameters ?? {};
  const col = (name) => p[name]?.data ?? [];
  const at = new Map(times.map((ms, i) => [ms, i]));
  const [T, U, V, FG, TCC, TP, RAIN, SF, PT, SY] = PARAMS.split(',').map(col);
  const hours = grid.map((h) => {
    const i = at.get(h), j = at.get(h + HOUR);
    if (i == null || j == null) return unknownHour();
    const t = num(T[i]), u = num(U[i]), v = num(V[i]);
    const wind = u == null || v == null ? null : Math.hypot(u, v);
    const dir = u == null || v == null ? null : Math.round((Math.atan2(-u, -v) * 180 / Math.PI + 360) % 360);
    const cloud = num(TCC[i]);
    const { snow, rain } = precipOf({ sf: num(SF[j]), rain: num(RAIN[j]), tp: num(TP[j]), t });
    const sy = num(SY[j]), pt = num(PT[j]);
    return {
      t, feels: t == null ? null : wind == null ? t : windChill(t, wind), wind,
      gust: num(FG[j]), dir, cloud, pop: null, snow, rain, vis: null, frz: null, acc: 1, filled: false,
      code: snow == null && rain == null && cloud == null ? null : codeFrom({
        cloud: cloud ?? 0, snowCm: snow ?? 0, rainMm: rain ?? 0,
        thunder: sy >= 26 && sy <= 32, fog: sy === 6 || sy === 7, sleet: pt === 7 && (snow ?? 0) + (rain ?? 0) > 0, freezing: pt === 3 || pt === 12,
      }),
    };
  });
  return { hours, issued: Date.parse(body?.reference_time || ''), gridElevation: null };
}

export const geosphereNwp = {
  id: 'geosphere',
  model: NWP_DATASET,
  family: () => 'arome_at',
  covers: (lat, lon) => lat > 43.01 && lat < 51.49 && lon > 5.04 && lon < 22.56,
  variables: ['temperature', 'feels', 'wind', 'gust', 'wind_direction', 'cloud', 'snow', 'rain', 'weather_code'],
  horizonHours: 60,
  nominalKm: () => 1,
  fetchPoint,
};
