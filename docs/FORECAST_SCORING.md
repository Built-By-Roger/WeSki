# Forecast scoring engine (version 2.2.0)

Issue #2, part of #1. Version 1.3.0 is issue #5 (snow history, confidence, detail levels); the server side is in `docs/FORECAST_HISTORY.md`. Version 1.4.0 is issue #9 (the upper-hold cap, see Calibration round 1). Version 1.5.0 is issue #8 (weather alerts as day notes; no ensemble source was feasible, see `docs/FORECAST_SOURCES.md`). Version 1.6.0 is issue #12 (a new explanation code, `EX_RAIN_AT_BASE_DRY`, found in the acceptance test). Version 1.7.0 is issue #51 (a `NT_VERY_COLD` day note; no weight or curve changed). Version 1.8.0 is issue #57 (ranges for days 6 to 8 from MeteoSwiss ensembles for Swiss resorts: new day fields `range` and a real `uncertainty`, see Ranges; no weight or curve changed). Version 1.9.0 is issue #551 (fixes from the accuracy check: hours of today that the source does not cover are taken from the recorded history instead of being invented, and the server-side input fixes in "Weather inputs (1.9.0)"; no weight or curve changed). Version 1.10.0 is issue #555 (second forecast models: independent models that agree on a day can lift its confidence, models that disagree lower it, see Second models; measured history from outside sources; no weight or curve changed). Version 2.0.0 is issue #564 (Score 2.0: the snow surface knows how old the snow is and how thin the base is, from measured or analysed snow on the ground only; it can only lower a day, by at most 15 points, and changes nothing where no such data exists, see Snow on the ground). Version 2.1.0 is issue #582 (comparable everywhere: the snow age for every mountain from one worldwide model, GFS, refined by local data in either direction; the thin base is no longer scored for anyone, only noted, because no fair worldwide estimate exists; see Snow age for every mountain (2.1.0)). Version 2.2.0 is issue #587 (a `NT_SNOWMAKING` day note for snowmaking weather overnight, the same rule at every mountain; no weight, curve, window or confidence changed; see Snowmaking weather (2.2.0)). Rules settled in #15. The engine is a pure ES module in `src/forecast/score/`: no network, no DOM, no clock. It turns the summit and base weather objects from `loadWeather()` into hourly and daily ski scores. This page is the contract for phase 2 (the calendar and day view). Change the shape here first, bump `SCORING_VERSION`, then change the code.

## Files

| File | What it holds |
| --- | --- |
| `version.js` | `SCORING_VERSION` |
| `components.js` | The four component curves, the snow-surface state, surface and precipitation codes, `WEIGHTS` |
| `hour.js` | Per-site and per-hour scoring, base/summit handling |
| `explain.js` | Hour factors, day factors, the day explanation, confidence |
| `day.js` | Ski window, best window, day score, status, `roundHalfUp` |
| `codes.js` | Every code the engine can emit (`CODES`, `ALL_CODES`) |
| `ensemble.js` | Ranges for days 6 to 8 from the MeteoSwiss ensemble (1.8.0) |
| `snowpack.js` | Snow age and thin cover from measured or analysed snow on the ground (2.0.0), and the snow age from the GFS model's past snowfall for every mountain (2.1.0) |
| `index.js` | The entry point `scoreForecast` and the public exports |

## Calling it

```js
import { scoreForecast, roundHalfUp, SCORING_VERSION } from './forecast/score/index.js';

const out = scoreForecast(resort, weather, opts);
```

`resort` is only `{ id, lat, lon, baseLat, baseLon, top, base, tz }`. The engine reads `id`, `top` and `base` (metres). Nothing else about the resort is used, so a catalog entry or a map pin works the same way.

`weather` is what `loadWeather()` returns: `{ summit, base }`, each an Open-Meteo-shaped object. Only `hourly` is read. Fields used, with units: `time` (local `YYYY-MM-DDTHH:00`), `temperature_2m` (°C), `apparent_temperature` (°C), `snowfall` (cm per hour), `wind_speed_10m` and `wind_gusts_10m` (m/s), `visibility` (m, may be null), `weather_code` (WMO). The server gives no hourly rain amount, so rain intensity comes from the weather code.

`opts` (all optional):

| Option | Meaning |
| --- | --- |
| `hours` | `{ from, to }` published operating hours, local, `to` exclusive. Without it the assumed window below is used and flagged |
| `closures` | `{ 'YYYY-MM-DD': closureSource \| true }` confirmed closures. Only the caller can say a day is closed |
| `season` | `{ open, close, state }` from the resort status: `state` is `'open'`, `'closed_for_season'` or `'not_open'`; `open` and `close` are local dates or `null`. A date is out of season when `state` is `closed_for_season` or `not_open`, before `open`, or after `close`. It only adds a note, never a closure |
| `liftHolds` | `[{ lift, status: 'delayed' \| 'partial', date, from?, to? }]` holds the resort has confirmed, for the dates they apply to. They are shown beside the score and never change it |
| `grooming` | `[{ at: 'YYYY-MM-DDTHH:MM' }]` timestamped grooming reports in the forecast's local time. Each one is applied to the snow surface at its hour (see Snow surface). A report from the 24 hours before the first weather hour counts as that first hour; anything older is ignored |
| `today` | `'YYYY-MM-DD'`, the local date that counts as day 0. Default: the first date in the weather |
| `history` | `{ summit, base }`, each `{ hourly }` in the weather's shape (optionally with `observed: boolean[]`): the hours before the forecast starts, as `GET /api/history/<id>` returns them. The engine uses the last 72 valid ones before the first forecast hour and carries the snow surface through them. Hours at or after the first forecast hour are used only to stand in for the hours of today that the source leaves unknown before its first known hour (1.9.0, see History); otherwise they are ignored. Without it the surface starts clean (limited history) |
| `alerts` | `[{ event, level, from, to }]` weather alerts for the resort, `from` and `to` local `YYYY-MM-DDTHH:MM` (as `/api/weather` returns them in `alerts`). Each becomes a `NT_WEATHER_ALERT` note on every date from `from` to `to` inclusive. Never changes a score. Default: `weather.alerts`, else none |
| `ageHours` | Age in hours of the weather model's issue (when the source last updated). A loose signal only: NWS grids go 6 to 12 h between updates. 18 h or more caps confidence at Medium and 30 h or more makes it Low (`CR_STALE`). Default: `weather.ageHours` |
| `fetchAgeHours` | Hours since the caller fetched this forecast (the phone's saved copy getting old). 6 or more is Low (`CR_STALE`). Never mixed with `ageHours`. Default: null |
| `stale` | `true` when the backup was served because no source answered. Default: `weather.stale`. Confidence is Low (`CR_STALE`) |
| `resolutionKm` | Nominal grid spacing of the weather model. Default: `weather.resolutionKm` |
| `elevationMismatchM` | Largest gap in metres between the model grid's ground height and the resort's summit or base. Default: worked out from `weather.gridElevation` and `resort.top`/`resort.base`; null when the source does not say |
| `snowDepth` | (2.0.0) The measured snow depth `{ cm, at, analysis, change24h }` as `/api/history` sends it (`docs/FORECAST_SOURCES.md`, "Measured history and snow depth"). Default: `history.snowDepth` |
| `snowpack` | (2.0.0) The US snow analysis (SNODAS, issue #562): `{ source, date, baseCm, summitCm, series: [{ date, baseCm, summitCm }] }`, up to 14 days oldest first, cm at the resort's base and summit cells. Default: `weather.snowpack` (as `/api/weather` sends it) |
| `modelSnow` | (2.1.0) The GFS model's own snowfall of the last 14 days: `{ source: 'gfs', label, km, run, days: [{ date, summitCm, baseCm }] }`, local dates oldest first, cm of snow fallen on that date at the summit and the base (null where a model run was missing). Default: `weather.modelSnow` (as `/api/weather` sends it). See Snow age for every mountain (2.1.0) |
| `resortSnow` | (2.0.0) The resort's own snow report `{ date, baseCm, summitCm, new24hCm, new48hCm, new72hCm, new7dCm }` (cm or null) from the resort status (`statusToScoreOpts`, mtnpowder resorts only) |

A caller that passes the `/api/weather` response as `weather` only needs to add `history`: the source fields above ride along in that response.

`weather.models` (1.10.0, optional): `[{ id, label, family, run, resolutionKm, independent, summit, base }]` as `/api/weather` sends it (`docs/FORECAST_SOURCES.md`, "Second forecast models"). `summit` and `base` are `{ hourly }` in the weather's shape on the same hour labels; hours a model does not cover are null. They change confidence only, never a score or a number on screen. See Second models.

`weather.ensemble` (1.8.0, optional, Swiss resorts only): `{ source: 'meteoswiss', model, run, time, summit, base }` as `/api/weather` sends it (see `docs/FORECAST_SOURCES.md`). `time` is local hour labels (hour starts) for whole local days from day 6 after the run's date; `summit` and `base` each hold `t`, `t10`, `t90` (°C, corrected to the site's height), `p`, `p10`, `p90` (mm in the hour), `w`, `w10`, `w90` (mean wind, m/s) and `g`, `g10`, `g90` (gust peak, m/s), one value per label, null where missing. See Ranges.

## Output

```
{
  version: '2.0.0',
  ageHours,                   // opts.ageHours or weather.ageHours, or null
  inputs: { ageHours, stale, resolutionKm, elevationMismatchM, historyHours, observedHours, snowpack? },  // snowpack (2.0.0): day 0's { age, ageExact, depthCm, depthSource }, only with snow data
  resortId,
  siteMode: 'both' | 'single',
  siteReason: null | 'summit_missing' | 'base_missing' | 'small_vertical' | 'identical_wind',
  hours: { from: 9, to: 16, assumed: true },
  days: [Day],
  ensemble                    // present only when weather.ensemble covered a day: { source, model, run, dates }
}
```

Day (one per local date in the weather):

| Field | Meaning |
| --- | --- |
| `date` | Local `YYYY-MM-DD` |
| `status` | `'ok'`, `'closed'` or `'insufficient'`. `ok` is the `scored` status in ux-prd section 8 (`range`, `trend`, `failed` and `ended` belong to later phases and to the app, not this engine) |
| `score` | Unrounded 0 to 100, or `null` unless `ok` |
| `mean` | Mean of the ski-hour scores, or `null` |
| `detail` | `'hourly'`, `'windows'`, `'range'`, `'trend'` or `'none'`: the finest detail the screens may show for this day (see Detail levels). Present on every day |
| `window` | `{ start, end, mean }` best 3 consecutive ski hours (local hours, `end` exclusive), or `null` when there are none |
| `broadWindow` | `{ part: 'morning' \| 'midday' \| 'afternoon', start, end, mean }`, the best third of the ski hours, when `detail` is `windows`, else `null`. Present on `ok` days only |
| `peakHour` | `{ time, hour, score }` the single best ski hour, or `null` |
| `skiHours` | `{ from, to, assumed, expected, withData }` (`withData` is absent on a closed day) |
| `hours` | Every hour of the date, see Hour. Empty on a closed day |
| `factors` | Up to 3 `{ component, code, params, points }` that moved the day most, biggest first |
| `explain` | `{ code, params }` one-sentence explanation (slot `explain`), or `null` unless `ok` |
| `confidence` | `{ level: 'High' \| 'Medium' \| 'Low', reason: { code, params } }`, or `null` unless `ok` |
| `windowConfidence` | Same shape, for the timing of the best window |
| `insufficientReason` | `{ code, params }`, present only when `status` is `insufficient` |
| `closureSource` | The `{ code, params }` the caller passed, or `null`, present only when `closed` |
| `flags` | Strings: `snow_history_limited` (when the history before the forecast covers under 48 valid hours), `stale_source`, `assumed_hours`, `single_estimate`, `partial_sites`, `window_under_3h`, `lift_hold_confirmed`, `grooming_reported` |
| `liftHolds` | `[{ lift, status, from, to }]` the confirmed holds for this date (`from` and `to` are `null` when the resort gave no times), always an array |
| `notes` | `[{ code, params }]` facts shown beside the day: `EX_LIFT_HOLD_CONFIRMED` [number of holds], `NT_OUT_OF_SEASON`, `NT_WEATHER_ALERT` [event name], one note per distinct alert event on that date, `NT_VERY_COLD` [coldest °C], `NT_THIN_BASE` [base cm] (2.1.0) and `NT_SNOWMAKING` [hours] (2.2.0). Always an array. Not part of `explain` and never changes `score` or `status` |
| `daysAhead` | Whole days from `today` |
| `range` | `{ low, high }` unrounded day scores (1.8.0): the lowest and highest score of the seven ensemble versions of the day (see Ranges), with `low <= score <= high`. `null` on every day the ensemble does not cover, and on a day that is not `ok` in every version |
| `uncertainty` | Half the range, `(high - low) / 2`, on a day with a `range`; otherwise `null`. A Close call can only be shown where it is a number |
| `snowpack` | (2.0.0) Present only when snow-on-the-ground data or the model's snowfall (2.1.0) was given: `{ age, ageExact, ageSource, depthCm, depthSource, ageShift, thinShift }`, see Snow on the ground. `ageSource` (2.1.0) is `'model'` when the only input was the model's snowfall (no resort report, no measured depth, no analysis), else `'data'`; the screens then mark the snow age as a model estimate. Absent otherwise, so the output is exactly 1.10.0's |

Hour:

| Field | Meaning |
| --- | --- |
| `time`, `date`, `hour` | The local label from the weather, its date, and its hour number |
| `ski` | `true` when the hour is inside the ski window |
| `score` | Unrounded hour score, or `null` when the hour has no data |
| `components` | Combined `{ surface, visibility, wind, comfort }`, each 0 to 100 |
| `sites` | `'both'`, `'base'`, `'upper'` (only one site had data), `'single'` (one estimate), or `null` |
| `base`, `upper` | A site, or `null` when that site was not used |
| `factor` | `{ code, component, params, points }` the main factor of the hour |
| `hold`, `holdLoss` | Largest predicted-hold risk (0 to 1) across the sites used, and the score points it removed (mean over sites) |

Site: `{ score, hold, holdLoss, components, precip: { code, params }, surface: { code, params }, detail }`, plus `pack: { age, ageExact, depthCm, lossAge, lossThin }` (2.0.0) when snow-on-the-ground data was given: the surface points the snow age and the thin cover really took off at that site and hour. `detail` is the inputs and surface state the explanations were drawn from (`fresh`, `crust`, `wet`, `rain`, `snow`, `fog`, `vis`, `feels`, `wind`, `gust`, `t`, `site`). It is for debugging and tests, and screens should not show it.

Values are never rounded in the output. Use `roundHalfUp(x)` for display only. Sorting, comparing and any Close call use the unrounded values.

**Score words (display only, #547, owner 2026-12-16).** The screens put a word on the rounded score: Epic 90 and over, Great 80 to 89, Good 65 to 79, Fair 50 to 64, Poor under 50 (`BANDS` in `src/forecast/data.js`; before #547 they were 85, 70, 55 and 40). Only Epic gets the green outline. The words are not part of the engine: changing them changes no score and needs no new `SCORING_VERSION`.

## The four components

Each is 0 to 100 at a site and hour. Curves go through the listed points and ease smoothly between them (a smoothstep on each segment), so there are no hard cutoffs.

Hour score at a site = 0.45 surface + 0.25 visibility + 0.20 wind + 0.10 comfort.

**Snow surface (45).** A state `{ fresh, crust, wet }` is carried forward hour by hour over the hours the weather contains (local midnight onward). Score = 78 + 22 × (1 − e^(−fresh/6)) − 55 × crust − 60 × wet, limited to 0 to 100. The 78 is a firm groomed surface, so a clear grippy groomer day scores well with no new snow. Since 2.0.0 the snow on the ground can take points off this, see Snow on the ground.

- Start: `fresh` 0, `crust` 0, `wet` 0.2 if the first hour is above 1 °C, else 0.
- Snowfall at or below −0.5 °C adds its centimetres to `fresh`. Warmer snow adds half and wets the surface by 0.2. Snowfall buries crust (crust × max(0, 1 − snow/3)).
- Rain adds 0.3 × intensity (1 to 3 from the weather code) to `wet` and takes 15% off `fresh`.
- Above 0 °C: `wet` grows by up to 0.3 an hour in the day (9:00 to 16:00) and 0.15 at night (daytime softening), scaled by temperature up to 6 °C; `crust` and `fresh` melt away.
- Below −1 °C: 30% of `wet` an hour refreezes into `crust` (rain, then refreeze).
- Every hour: `crust` × 0.985, `fresh` × 0.97 in the day and × 0.995 at night (tracked out), × 0.98 more when wind is above 10 m/s.

The wet and crust penalties are steep on purpose: steady moderate rain on snow lands below about 45 for the day, and a hard refreeze costs the surface up to 55 points. Thunder counts as rain only when it is above 0 °C with no snowfall; thundersnow is snow.

A grooming report (`opts.grooming`) is applied once, at the hour of its timestamp, before that hour's step: `crust` × 0.25 and `wet` × 0.7 (groomers break up a crust and firm a wet surface). The resort feed's report time is the time it updated the trail, so this is a deliberately small effect. A report mapped to the first hour of day 0 meets the starting surface (no crust, wet 0 or 0.2), so it changes little there and mostly sets the `grooming_reported` flag.

**History (1.3.0).** With `opts.history` the state is first stepped through the up to 72 valid hours before the first forecast hour, with the same rules, then continues into the forecast, so rain then refreeze, fresh snow over a firm base and overnight softening carry into the first hour. The state starts from the first history hour as it would from the first forecast hour. A site's history must cover the hours before the forecast starts. **Hours the source does not cover (1.9.0).** MET Norway's answer starts at the current hour, so the hours of today before it are unknown (null) in the weather; they are never invented (until 1.9.0 the server filled them with a copy of the first hour and a sixth of the next six hours' precipitation, which could show 40 cm of "fallen" snow before a storm). For each site, a weather hour that is unknown and comes before that site's first known hour takes the history's row for the same local label (the same occurrence of the label on a daylight-saving day), when the history has a valid one: that row is the forecast as recorded when the hour was still ahead, or a station's measurement, so nothing is invented. An hour with neither stays unknown, and the day rules below decide (a day with too many unknown ski hours is Insufficient). Unknown hours later in the forecast are never filled from history, and a site with no known forecast hour at all takes nothing from it. Other history hours at or after the first forecast hour are ignored. Gaps are not filled: the state steps across the hours that exist. `inputs.historyHours` is the number of valid history hours used (the smaller of summit and base when both are scored) and `inputs.observedHours` is the largest count of those that a station measured, snowfall included (`observed[i]` is true only for such hours). With at least 48 valid hours the `snow_history_limited` flag and the `CR_SNOW_HISTORY_LIMITED` reason are dropped. Without history every day carries the flag and Medium at best.

**Visibility (25).** The lowest of: distance (100 m → 0, 500 → 25, 2,000 → 60, 6,000 → 90, 12,000 and more → 100); snowfall in cm an hour (0 → 100, 0.5 → 92, 1.5 → 65, 3 → 35, 5 → 10); rain intensity (none 100, light 65, moderate 45, heavy 30); fog weather code (20). A null visibility counts as 100 for the distance term only; the other terms still apply. **Limitation:** the weather shape has no cloud cover, so v1 cannot tell fog on the summit from harmless high cloud. Fog comes only from visibility and the fog weather codes.

**Wind (20).** Strength = the larger of the wind speed and 0.65 × the gust, in m/s. Points: 0 → 100, 4 → 98, 8 → 86, 12 → 60, 16 → 30, 20 → 10, 26 and more → 0. This is a predicted wind effect only. A confirmed lift hold from the resort is a different thing: it is reported in `liftHolds` and `notes` with `EX_LIFT_HOLD_CONFIRMED`, it does not move the wind component or the day score, and the wind codes (`F_STRONG_GUSTS`, `EX_SUMMIT_WIND`) are never emitted because of it.

**Predicted hold rule (v1, uncalibrated).** Wind strong enough to stop upper lifts must not leave the Good or Great bands. Per site and hour, risk = the larger of a smooth ramp on sustained wind from 14 m/s (0) to 18 m/s (1) and a smooth ramp on gusts from 20 m/s (0) to 25 m/s (1). The site score is then pulled toward a cap of 35 (the Poor band): `score − risk × max(0, score − 35)`. The component scores are not changed; `holdLoss` records the points removed, and the hour factor and day explanation count them as wind. This is only a prediction from the forecast. It does not say a lift is closed, and it is kept apart from the confirmed lift holds of #10. The values (14/18, 20/25, cap 35) were chosen without calibration and are to be tuned in phase 8. **Upper-lift hold (1.4.0).** When both sites are scored and the upper site has a hold risk, the hour score is also pulled toward a cap of 50 by the upper risk: `score − upperRisk × max(0, score − 50)`. The upper lifts are the way to the upper terrain, so a calm base cannot carry a day when they would stop. A full upper hold lands a day at 50 at best (Fair). The cap of 50 is a first guess, still uncalibrated. The extra loss is added to `holdLoss`. With a single estimate the rule does not apply, because there is only one site and the cap of 35 already covers it. Calibration round 1 below is the evidence.

**Comfort (10).** Feels-like temperature (−35 °C → 0, −25 → 25, −18 → 58, −10 → 92, −4 to +3 → 100, 6 → 85, 9 → 60, 13 → 30), multiplied by a rain factor (1, 0.4, 0.25, 0.15 for none, light, moderate, heavy) and a snowfall factor (0 cm → 1, 1 → 0.92, 3 → 0.78).

## Weather inputs (1.9.0)

The engine only reads the numbers it is given, but these server rules (issue #551) decide what those numbers are, so they are part of the contract. Nothing in the forecast invents an hour or a value: an hour or a field a source did not give is null, and the engine treats it as missing.

- **MET Norway, hours before its first entry** (`worker/sources/met.js`): null in every field, marked `filled`, never recorded. Daily totals in `/api/weather` (`snowfall_sum`, `rain_sum`) leave out only these leading hours, so day 0's total is the source's total from its first hour; any other unknown hour still makes the day's total null.
- **MET Norway rain intensity:** the weather code is decided from the hour's real rain amount (mm), as `codeFrom` does for every source: more than 0.1 mm is rain, 2.5 mm or more moderate (63). A rain symbol with 0.1 mm of rain or less gives no rain code, so a trace is never freezing rain (66). Before 1.9.0 every MET rain hour was light rain (61), and a trace below 0 °C was freezing rain.
- **US (NWS), rain or snow at the real height** (`worker/sources/nws.js`). The grid cell's snowfall and rain are worked out for the cell's smoothed ground height (Stowe: 638 m, summit 1,116 m). The temperature is already corrected to the site's height at 0.65 °C per 100 m (`LAPSE`). The precipitation's type is then decided again at the site, from the hour's liquid amount (QPF):
  - Where the office gives a snow level for the hour: the site gets snow when it is at or above the snow level, rain when it is below it.
  - Otherwise, from the corrected temperature: snow at 0 °C or colder, rain above 2 °C, and between the two the cell's own type is kept (wet snow and rain both happen there).
  - Rain that becomes snow is counted at 10:1 (1 mm of liquid is 1 cm of snow), the rule used for MET Norway and the stations. Snow that becomes rain gives the whole liquid amount as rain.
  - Dry hours, and hours the forecaster typed as freezing rain or sleet, are left as the service gave them.
  - Example (recorded 2026-12-17, `tests/fixtures/forecast/nws-gridpoints-mt-baker-base.json`): Mt. Baker's base is 1,107 m and its grid cell 856 m. The office's snow level was 848 to 1,250 m and the cell got only rain; the base now gets snow in the hours its height is at or above the snow level and rain in the others. Checked on that one storm only, not yet against what fell; the rule changes an hour only when the site's height puts it on the other side of the snow line from the cell.
- **NWS station observations** (`worker/observations.js`): the temperature is corrected from the station's height to the site's at the same 0.65 °C per 100 m, and feels-like is worked out again from it. An hour whose station gave no precipitation total keeps its snowfall unknown (null) in the history instead of 0, so it is not a valid history hour for the engine (it does not count toward the 48 hours of snow history) until a forecast fills that hour's snowfall.
- **Half-hour time zones** (Tehran, Kolkata, St John's): hours start on the UTC hour, so their labels carry the real local minutes (`08:30`); the engine reads the hour part (`08`) as before. Until 1.9.0 they were labelled `08:00`, 30 minutes off.
- **Forecast age** (`ageHours`) for the NWS comes from the grid's `updateTime` (when forecasters last changed it), no longer the newer of that and `generatedAt` (renewed about hourly, so an outdated grid looked fresh).

## Hour, base and summit

- Hour score = the mean of the base and upper site scores when both are valid. Both parts are kept.
- A site is valid for an hour when it has temperature, wind and snowfall. Gust falls back to wind and feels-like to temperature. An hour with no valid site has no score.
- If only one site is valid for an hour, that site is used, `sites` is `'base'` or `'upper'`, and the day gets `partial_sites` and Low confidence.
- If the source cannot tell base and summit apart, the engine gives one estimate from the base data, `siteMode` is `'single'`, the day gets `single_estimate`, and confidence is Low (`CR_ONE_ESTIMATE`). That happens when: the summit has no valid hour (`summit_missing`); the base has no valid hour, in which case the summit is the one estimate (`base_missing`); the resort's `top − base` is under 100 m (`small_vertical`; when `top` or `base` is missing, as for a map pin, this rule is skipped and the two weather points are used as given); or wind and gusts are identical for every hour that both sites have, at least 6 of them (`identical_wind`). The engine never copies a value from one site to invent the other.

## Day

- Ski hours: the hours from `from` up to but not including `to`. Assumed window: 9:00 to 16:00 local (7 hours: 9, 10, 11, 12, 13, 14, 15), always labelled `assumed: true` and flagged `assumed_hours`. Pass `opts.hours` (from the resort status, whole local hours with `to` exclusive) to replace it; without published hours the assumed window stays and stays labelled.
- Day score = 0.60 × mean(ski hours with data) + 0.40 × best window mean. Example: mean 70, best window 85 gives 76.
- Best window = the highest mean of 3 consecutive ski hours that all have data. Isolated hours with gaps between never form one. **Tied windows: the earliest start wins** (means are compared with a tolerance of 1e-9 so float noise does not decide).
- No 3 consecutive hours with data: the window term is dropped, day = mean, `window` is `null`, the flag `window_under_3h` is set, and the day view says "Best window: under 3 hours of data" (#15).
- **Insufficient** when fewer than 3 ski hours have data, or more than half of the ski hours are missing. With the assumed 7 hours a day needs 4 hours with data. A window of under 3 hours (a short operating day) is always Insufficient.
- **Closed** only when the caller passes a confirmed closure for the date. The engine never infers a closure from weather or from the season. A day outside the season, or with the resort not yet open, stays scored and carries the note `NT_OUT_OF_SEASON`.
- Dates are the date part of the weather's local time strings. Nothing is converted through UTC, so a daylight-saving change cannot move an hour to another date. The spring day has 23 hours; the fall day has 25, with the 01:00 label twice (both are kept in `hours`; in the ski-window statistics the first valid hour with a given label is used). Surface state is carried across every hour in order.
- Peak hour: the best single ski hour, the earliest on a tie.

## Confidence

Rated separately for the day and for the timing of its best window. Every threshold is a first guess, uncalibrated, to be tuned in phase 8. Since 1.10.0 a second forecast model can move the day's level one step after the table below (see Second models).

| Condition (first that applies) | Day level | Day reason |
| --- | --- | --- |
| One site estimate | Low | `CR_ONE_ESTIMATE` |
| Some hours had only one site | Low | `CR_PARTIAL_SITES` |
| `stale`, or `fetchAgeHours` of 6 or more, or `ageHours` of 30 or more | Low | `CR_STALE` `[hours]` |
| 6 or more days ahead | Low | `CR_FAR_AHEAD` `[days]` |
| Model ground height 1,000 m or more off the resort | Low | `CR_ELEVATION_MISMATCH` `[metres]` |
| `ageHours` of 18 or more (under 30) | Medium | `CR_STALE` `[hours]` |
| 3 to 5 days ahead | Medium | `CR_FAR_AHEAD` `[days]` |
| Model ground height 500 m or more off the resort | Medium | `CR_ELEVATION_MISMATCH` `[metres]` |
| Coarse grid (`resolutionKm` 8 or more: MET Norway's global model outside the Nordics and the USA) | Medium | `CR_COARSE_GRID` `[km]` |
| Under 48 valid history hours | Medium | `CR_SNOW_HISTORY_LIMITED` |
| Under 24 history hours measured by a station, snowfall included (an hour whose station gave no precipitation total does not count) | Medium | `CR_NO_OBSERVATIONS` |
| Otherwise (0 to 2 days ahead, 48 or more history hours, 24 or more of them measured with snowfall, a fine grid, a model height within 500 m of the resort) | High | `CR_HISTORY_COVERED` |

High needs measured snowfall, not only forecast hours or a station's temperature and wind standing in for history. Since issue #555 the history's measured hours come from outside sources in several countries (`docs/FORECAST_SOURCES.md`, "Measured history"), so High is reachable where a station near the resort measures precipitation or new snow. An unknown model height (MET Norway does not report one) never lowers the level by itself.
A provisional mountain from a map pin (#6) with one point is passed to the engine with the same height for top and base, so it takes the one-estimate row above: Low, `CR_ONE_ESTIMATE`, and no separate summit value is ever shown. With two pins it is scored like any mountain with those two heights.

Window timing: no window → Low, `WR_NO_WINDOW`; 3 or more days ahead → Low, `WR_TOO_FAR_AHEAD`; `stale`, `fetchAgeHours` of 6 or more or `ageHours` of 30 or more → Low, `WR_STALE` `[hours]`; `ageHours` of 18 or more → Medium, `WR_STALE` `[hours]`; assumed hours → Medium, `WR_HOURS_ASSUMED`; otherwise High, `WR_STABLE`, when the day is High and it is today or tomorrow, else Medium, `WR_STABLE`.

## Second models (1.10.0)

Issue #555. `weather.models` holds other forecast models for the same resort and hours (NOAA GFS and ECMWF IFS everywhere, GeoSphere's AROME in Austria, MeteoSwiss' local forecast in Switzerland; which ones and why in `docs/FORECAST_SOURCES.md`). The server leaves out a model of the main source's own family: MET Norway's global forecast is ECMWF IFS, so outside the Nordics ECMWF is not a second opinion and is not sent.

1. **Scoring.** Each model is scored like the main forecast, with the same options (history, ski hours, grooming, closures), but no ensemble and no other models. A model hour the model does not cover is unknown; the 1.9.0 rule lets the history stand in for unknown hours of today before the first known one, as for the main source.
2. **Which days.** A day is compared when the main day is `ok`, it is 0 to 6 days ahead, and at least one model's day is `ok` too. `day.models` lists `{ id, score, independent }` for those models (the unrounded score), and `day.agreement` is `{ n, spread }`: how many were compared and the largest gap in points between the main score and a model's.
3. **Disagreement (spread of 15 points or more).** The level drops one step (High to Medium, Medium to Low; Low stays Low) with the reason `CR_MODELS_DISAGREE` `[spread, n]`. A day already Low keeps its own reason.
4. **Agreement (every model within 8 points, at least one of them `independent`).** Only a day held at Medium by `CR_COARSE_GRID` can rise: the day is rated again as if the grid were fine, and if that gives High the day becomes High with `CR_MODELS_AGREE` `[n]`. Nothing else rises: two models agreeing does not make a far day near, an old forecast fresh or a missing measurement measured.
5. **Between 8 and 15 points** nothing changes.
6. **Independence.** `independent` is false where the main source already blends the model: the NWS grid starts from the National Blend of Models, which draws on GFS and ECMWF among others, so in the USA the models can lower confidence but never raise it. GFS, GeoSphere's AROME and MeteoSwiss' blend are independent of MET Norway's ECMWF.
7. **Window confidence** follows the adjusted day level (High needs a High day, as before).

**Measured history without wind (1.10.0).** The measured history (issue #555, `docs/FORECAST_HISTORY.md`) comes from stations that often measure no wind: SNOTEL, the Swiss and Japanese snow stations, many valley stations. A history hour that is measured (its `observed` flag is set) and has temperature and snowfall but no wind is still replayed through the snow surface, with no wind effect: the wind only ages fresh snow there (above 10 m/s), and an unknown wind is not taken as a strong one. Such an hour counts in `historyHours` and `observedHours` as any other. A forecast hour still needs its wind, and a history hour standing in for an unknown forecast hour (1.9.0) still needs its wind, because wind is scored there.

The thresholds (8 and 15 points) are first guesses, about the width of one score band and of two; they are to be checked against the archive once it holds days with models. A model never changes a score, a window or anything else shown, only the confidence level and its reason.

## Snow on the ground (2.0.0)

Issue #564. Until 1.10.0 the snow surface started every day from 78 ("firm groomed") and knew only the last 72 hours, so after a week without snow or on a thin early-season base a cold, calm, clear day still scored 93 to 97 (East Coast, December 2026, with little terrain open). Score 2.0 adds what the snow on the ground says. It is deliberately conservative:

- **Switched on only by measured or analysed snow on the ground** (2.1.0: the snow age is also switched on by the model's snowfall, for every mountain; see Snow age for every mountain)**:** the resort's own snow report (`resortSnow`), a measured depth (`snowDepth`, a station at or above the base or SNOWGRID) or the SNODAS analysis (`snowpack`). With none of them every output field is exactly 1.10.0's (every 1.10.0 test passes unchanged, and the recorded 2026-12-17 days are compared field by field). The 72 hours of history alone never switch it on: they are mostly forecast hours.
- **Only lowers.** It takes points off the surface component, never adds any. The hour, the predicted-hold cap, the best window and the day score all only fall when the surface falls, so no hour and no day can score higher than in 1.10.0 (tested).
- **Bounded.** The surface loses at most 12 (age) + 16 (thin cover, resort-reported) = 28 points, capped at `SHIFT_MAX` 30, so a day loses at most 0.45 × 30 = 13.5 points (under the 15 asked for). (2.1.0: the thin cover is no longer scored, so at most 12 surface points, 5.4 day points.)
- **Smooth and deterministic.** Both curves are smoothsteps, with no step; the engine still reads no clock.

### Snow age

Days since the last snowfall day, per forecast date (`snowpack.age`; `ageExact` is false when no snowfall day was found and the age is only a lower bound).

1. A **snowfall day** is a local date with 5 cm or more (`SNOWFALL_DAY_CM`) at either site, summed over the history hours before the forecast and the forecast's own hours; or a day the SNODAS depth rose by 3 cm or more (`DEPTH_RISE_CM`) at the base or the summit cell from the day before (3 cm of settled depth is about 5 cm of new snow), only while the analysis holds 10 cm or more at one of its cells on its newest day (`ANALYSIS_AGE_MIN_CM`: below that its day-to-day changes are within its noise and the resort skis on machine-made snow it cannot age; then its series gives no age at all, Stowe 2026-12-16 read 0 cm there while a station measured 15 cm); or the measured depth rising 3 cm in 24 hours (dated today or yesterday); or the resort reporting 5 cm or more in the last 24 hours.
2. Each later date counts one more day; a forecast date with 5 cm or more resets the age to 0 on that date.
3. **No snowfall day found:** the age is at least the days the data covers (the history's first date, or the SNODAS series' first date, up to 14 days), or 7 days plus the report's age when the resort reports under 5 cm in 7 days (a report from today or yesterday only: the history covers the hours since, so a snowfall since would be seen).
4. **The resort's windows cap it:** when the resort reports 5 cm or more in the last 48 hours, 72 hours or 7 days, the age on the report's date is at most 1, 2 or 6 days, whatever the hours say.

**Effect** (`AGE_SHIFT`, surface points taken off): 0 up to 3 dry days, smoothing to 12 at 10 days and staying there (5 days: 2.4; 7 days: 7.3; 8 days: 9.6). So the 78 drifts to 66 for skied-off, firmer old snow. The 12 is a first guess, about the gap between "packed powder" and "hard pack" in the curve's own terms; 10 days is when the East Coast feeds read "Frozen Granular" in December 2026.

**No double count.** At each site and hour the age part fades with what the surface state already scores: × e^(−fresh/6) (fresh snow on top is not old snow; the same scale as the fresh bonus), × (1 − crust/0.5) and × (1 − wet/0.5), floored at 0 (`AGE_FADE_FULL`): an icy refreeze is the crust term's and softened snow the wet term's, so old snow is counted only while the surface is neither.

### Thin cover

The base depth on day 0 (`snowpack.depthCm`, `depthSource`), first that is known and dated no more than 3 days before day 0 (`DEPTH_MAX_AGE_DAYS`):

| Source | `depthSource` | Largest penalty (`THIN_MAX`) | Why |
| --- | --- | --- | --- |
| The resort's own base depth (`resortSnow.baseCm`; 0 counts as not given: Tremblant reported 0 cm with 5 runs open) | `resort` | 16 | Its runs, snowmaking included |
| A measured station at or above the base (#557 prefers one at or above mid-mountain; a station higher than the base can only overstate it) | `station` | 11 | Measured, but natural snow at one point: thin there means little natural terrain, while groomed runs may stand on a machine-made base it cannot see |
| SNODAS base cell, or a depth marked as an analysis (SNOWGRID) | `analysis` | 7 | An analysis does not see snowmaking, so it can under-read groomed runs |

Effect: `THIN_MAX × THIN_SHARE(depth)`, where `THIN_SHARE` is 1 at 15 cm or less and smooths to 0 at 50 cm (25 cm: 0.80; 30 cm: 0.61; 40 cm: 0.20). For later days the depth grows by 0.4 × the forecast snowfall at the base (`SETTLED_SHARE`: new snow settles to about 40% within days); melt is not subtracted, which can only make the penalty smaller. The thin-cover part does not fade with fresh snow: rocks stay under a few cm of new snow.

### Explanations and confidence

- The site's `pack` records the points each part really took off (after the 0 to 100 limit). The hour factor and the day factors treat them as two factors of the surface, `F_OLD_SNOW` [age] and `F_THIN_BASE` [cm], with points −0.45 × the loss; the rest of the surface keeps its 1.10.0 code.
- When one of them is the day's top driver, the explanation is `EX_OLD_SNOW` [age] ("No new snow in the last 8 days, so the snow is firmer and skied off.") or `EX_THIN_BASE` [cm] ("Thin snow cover, about 25 cm at the base: expect limited terrain and thin spots."). "In the last N days" stays true when N is only a lower bound.
- **Confidence is never raised** by any of this, and never lowered either: the table in Confidence is unchanged. A SNODAS-only age or depth therefore cannot make a day look more certain.
- Second models and the Swiss ranges are scored with the same snow data, so they compare like with like.

### Worked examples

| Day | Data Score 2.0 had | 1.10.0 | 2.0.0 | Change |
| --- | --- | --- | --- | --- |
| Utah powder: Solitude, 2026-12-17 (real recorded weather) | measured 99 cm (Snowbird SNOTEL), snowfall 2 days before | 94.1 | 94.1 | none (age under 3 days, base over 50 cm) |
| Utah, new snow: Deer Valley, 2026-12-17 (real) | resort 74 cm, 13 cm in 24 h | 92.4 | 92.4 | none |
| Stowe after a 7-day dry spell, 30 cm base (`scenario-clear-groomer.json`, cold, calm, clear; SNODAS series with its last rise 7 days earlier) | station 30 cm, age 7 | 89.7 Epic | 83.5 Great | −6.2 (age −3.3, thin −3.0); explanation `EX_OLD_SNOW` |
| The same with only the SNODAS analysis (30 cm) | analysis 30 cm, age 7 | 89.7 | 84.6 | −5.1 (the gentle analysis penalty) |
| Thin early season: Stratton, 2026-12-17 (real; resort says "coverage is very thin", closed that day) | resort 25 cm (station 18 cm), snow that day | 90.0 Epic | 84.2 Great | −5.8 (thin only; −4.9 with the station's 18 cm alone) |
| Thin early season: Tremblant, 2026-12-17 (real; 5 of 130 runs open) | station 0 cm at the base | 72.2 | 67.3 | −4.9 (a station's thin cover at its largest) |
| Stowe, 2026-12-17 (real weather, history and SNODAS file of #566) | SNODAS 0 cm at both cells (so no age from it) | 82.8 | 79.7 | −3.1 (the gentle analysis penalty); with the Mount Mansfield station's 15 cm as well: 77.9 (−4.9) |

### Check against the resorts' own reports (2026-12-17)

Every mtnpowder feed asked for (ids 1, 2, 3, 4, 5, 6, 49, 57, 58, 59, 60, 61, 65, 70, 80, 93; User-Agent `weski-build`), with the test site's `/api/weather` and `/api/history` for the same resorts, recorded at 05:00 UTC. Day 0 is 2026-12-17. "Surface" is the mean surface component over the ski hours. The resort's report is from 2026-12-15 or 16, as the feed gave it. Agreement is judged against the report's surface word, base depth, 7-day snow and open runs: "Powder", "Packed Powder" and "New natural snow" mean a good surface (the score should not drop), "Machine Groomed" a firm one, "Variable", "Frozen Granular" and "Obstacles Exist" a poor one.

| Resort (feed id) | Resort reports | Data 2.0 had | Surface 1.10 → 2.0 | Day 1.10 → 2.0 | Better? |
| --- | --- | --- | --- | --- | --- |
| Stratton (1) | Machine Groomed Variable, base 25 cm, 3 cm in 7 days, very thin, closed 12-17 | resort 25 cm, age 0 | 78.6 → 65.8 | 90.0 → 84.2 | Yes |
| Snowshoe (2) | Machine Groomed, base 0, closed | report 2 days old, base 0 (not given), no history | 77.7 → 77.7 | 88.4 → 88.4 | Same (no usable data) |
| Blue Mountain PA (3) | "--", base 0, no runs open | base 0 (not given), report 2 days old | 23.1 → 23.1 | 66.0 → 66.0 | Same |
| Tremblant (4) | Variable, 5 of 130 runs | station 0 cm | 38.4 → 27.4 | 72.2 → 67.3 | Yes |
| Winter Park (5) | Packed Powder, 41 cm in 7 days | resort 56 cm, age 1 | 89.4 → 89.4 | 90.3 → 90.3 | Yes (unchanged, rightly) |
| Steamboat (6) | Powder, 84 cm in 7 days | resort 58 cm, age 0 | 96.2 → 96.2 | 95.0 → 95.0 | Yes (unchanged) |
| Deer Valley (49) | New natural snow, 36 cm in 7 days | resort 74 cm, age 1 | 85.3 → 85.3 | 92.4 → 92.4 | Yes (unchanged) |
| Bear Mountain (57) | Machine Groomed, base 30 cm, none in 7 days, 11 of 28 runs | resort 30 cm, age 8 or more | 17.7 → 8.3 | 60.0 → 55.7 | Yes (a warm day on a thin base) |
| Snow Summit (58) | Machine Groomed, base 30 cm, none in 7 days | resort 30 cm, age 8 or more | 15.1 → 6.1 | 57.4 → 53.4 | Yes |
| June Mountain (59) | Obstacles Exist, base 0 | age 8 or more (base 0 not given); warm and wet, so the age fades | 20.2 → 20.2 | 62.7 → 62.7 | Same |
| Mammoth (60) | Machine Groomed, base 91 cm, none in 7 days, 169 of 192 runs | resort 91 cm, age 8 or more | 39.2 → 37.2 | 70.9 → 69.9 | Slightly (firm old snow, a small drop) |
| Palisades Tahoe (61) | Machine Groomed Variable, base 51 cm, none in 7 days | resort 51 cm, age 5 | 34.2 → 34.1 | 69.7 → 69.7 | Same (softening day, the age fades) |
| Solitude (65) | Packed Powder | station 99 cm, age 2 | 93.0 → 93.0 | 94.1 → 94.1 | Yes (unchanged) |
| Sugarbush (70) | Frozen Granular, base 46 cm, none in 7 days, 5 of 142 runs | resort 46 cm, age 8 or more | 79.3 → 69.6 | 89.8 → 85.5 | Yes, but not enough: still Epic |
| Crystal Mountain (80) | Obstacles Exist, rain, closed | resort 48 cm, snow that day | 37.3 → 37.2 | 57.9 → 57.8 | Same (rain already scores it low) |
| Arapahoe Basin (93) | Variable, 9 of 155 runs, closed | station 46 cm, age 2 | 93.8 → 93.4 | 94.3 → 94.1 | Same; both disagree with the report |

**Verdict.** Score 2.0 agrees better with what the resorts report on 6 of the 16 (Stratton, Tremblant, Bear Mountain, Snow Summit, Sugarbush, and slightly Mammoth), leaves the 4 good-snow resorts (Winter Park, Steamboat, Deer Valley, Solitude) unchanged as it should, changes nothing that matters on the other 6 (no usable data, or rain or softening already scores the day), and is worse on none. It is still too generous where the trouble is limited terrain rather than the snow itself: Sugarbush (5 of 142 runs open on a 46 cm base) stays Epic at 85.5 and Arapahoe Basin (9 of 155 runs) at 94.1, because the base depth there is not thin and the engine does not know how many runs are open. That is left out on purpose (runs open is an operations fact, not a forecast); a later version could use it from the same feeds. This is one day of reports in early season, so it shows the direction, not a calibration.

### What is not checked

- No skier on a mountain has compared these scores with the snow (the owner cannot test at a mountain now); the numbers (12, 16, 11, 7, 3 and 10 days, 15 and 50 cm) are first guesses chosen to be modest, to be checked against the archive and skier feedback (Calibration round 1's tools) once a season of 2.0 days exists.
- The SNODAS input is coded against the shape #566 sends and was tried on its recorded file for Stowe only (above); the tests use made-up series.
- Resort-reported depths are the resort's own numbers and are not checked; a resort that reports generously only gets a milder thin-cover penalty.
- Melt and rain on the base are not subtracted from the depth on later days.

## Snow age for every mountain (2.1.0)

Issue #582.

### Comparable everywhere

**The principle (owner, 2026-12-17).** The score exists to compare mountains, so a mountain must never look better or worse only because it has, or lacks, local data. Therefore:

1. **One curve and one cap for every source.** The source of an input (the resort, a station, an analysis, the model) changes only the *estimate* that goes into the curve, never how hard the curve counts it. How unsure an estimate is belongs in confidence, not in a smaller penalty.
2. **A worldwide estimate is the baseline for every mountain**, and better local data *replaces* that estimate in either direction: local data saying the snow is fresher than the model thought raises the day against the model-only score, local data saying it is older lowers it.
3. **An input with no estimate that is fair everywhere is not scored for anyone.** It may be shown as a note.
4. The total effect stays bounded (at most 12 surface points, 5.4 day points, from the age) and smooth.

What this means in 2.1:

- **Snow age: in the score, for every mountain.** The estimate is the GFS model's own past snowfall (below), the same for every mountain. The resort's report, station and analysis depth rises, and the history's hours refine the date of the last snowfall, in either direction. The curve (`AGE_SHIFT`, 0 up to 3 days, 12 by 10 days) is 2.0's and is the same whatever dated the snow.
- **Thin base: no longer in any score** (`THIN_IN_SCORE` false). The only worldwide estimate, the model's own snow depth, is far from the truth in the mountains and cannot be corrected with the data we have (check below: under half of the reported base at 8 of 12 resorts, 1 to 3 cm at Mammoth and Palisades against 91 and 51 cm, ratios from 0.02 to 1.0 with no stable factor, and it never sees snowmaking). In 2.0 the thin cover lowered only the mountains that had a depth, by up to 7.2 day points, so it was the part that made measured mountains look worse than unmeasured ones. A known base of 30 cm or less (`THIN_NOTE_CM`) from the resort, a station or an analysis is now the day note `NT_THIN_BASE` [cm] ("Thin snow cover, about 25 cm at the base: expect limited terrain. Not counted in the score, so mountains without a depth reading compare fairly."). `depthCm` and `depthSource` stay in the output; `thinShift` is always 0, and `F_THIN_BASE` and `EX_THIN_BASE` are no longer emitted. The 2.0 rules for the depth (Thin cover, above) still choose which depth is shown.
- **Confidence: unchanged.** A model-only age could be a reason for lower confidence, but the check found it right on 12 of 13, so confidence is left as it was.
- **"Only lowers" is no longer the rule** for local data: against the model-only score, a resort's report can raise a day (it saw snow the model missed) as well as lower it. Against 1.10.0 the age still only lowers, because the age penalty is never negative.

### The model's past snowfall

The source is **the GFS model's own past snowfall** (`modelSnow`). NOAA's GFS 0.25° is already cut to the summit and base cell of every catalog resort four times a day by the forecast models job (`docs/FORECAST_SOURCES.md`, "Second forecast models"); the same job now also keeps the first 6 hours of each of the last 56 runs (14 days), which together are the model's own record of what fell. One model everywhere means every mountain is aged the same way. It is public domain, costs nothing, and rides in the shard the Worker already reads, so it adds no download per call. Why not the forecast's own source: the NWS grid and MET Norway keep no past, and Open-Meteo's `past_days` is not allowed for a paid app without its paid plan (`docs/FORECAST_SOURCES.md`).

- Each 6-hour block's precipitation becomes snow at the site's height as the second models do it (temperature corrected from the cell's ground height, snow at 0 °C or colder, rain above 2 °C, the model's own snow part between; 1 cm per mm of water), and is put on the local date of the block's middle hour.
- **A model snowfall day** (`MODEL_SNOW_CM` 5) is a date with 5 cm or more at a site, or with 5 cm or more at a site over that date and the day before, at least 1 cm of it on that date (`MODEL_SNOW_DATE_CM`, so the dry day after a snowfall is not one). The two-day rule is there because a 25 km model spreads mountain snow thin over several days: with a one-day rule Winter Park, Deer Valley and Arapahoe Basin read 8 to 12 days old on 2026-12-17 while their reports said 1 to 2 (check below). Only the dates are used, never the amounts (the model under-reads them).
- The model's dates count in the age as the history's do: its snowfall days are snowfall days, and with none found the age is at least the days it covers (up to 15 dates).
- **The resort's report replaces the estimates inside its windows.** A report saying under 5 cm in its 24 hours, 48 hours, 72 hours or 7 days removes every snowfall day inside that window, whichever estimate found it (the model, the history's hours, an analysis or station rise): the resort saw its own snow. A report of 5 cm or more in a window caps the age as in 2.0.
- **Switches the age on for every mountain** that has the model's snowfall. Without `modelSnow` and without 2.0's data, every output field is still exactly 1.10.0's.
- **Second models are scored with the same snow data** (`snowpack` and `modelSnow`, also when they came on `weather`). Before 2.1 a SNODAS `snowpack` sent on `weather` did not reach them, so a model day could look better than the main day only because it lacked the snow age, and confidence could fall for that alone.
- **`ageSource` is `'model'`** when the model's snowfall was the only input. The day view then adds "weather model estimate" to the old-snow line, so a reader can tell a model's age from a resort's.

### Check against the resorts' reports (2026-12-17)

GFS runs 2026-12-03 00Z to 2026-12-16 18Z from NOAA's archive (`noaa-gfs-bdp-pds`), the 16 resorts of the 2.0 check, day 0 2026-12-17. "Report" is what the 2.0 check had (resort report of 2026-12-15 or 16, a station, or the history); "Model age" is from the model alone, as for a mountain without data. Depths in cm at the base cell, at 00Z on 12-17. An age difference only matters above 3 days, where the penalty starts.

| Resort | Report: age (days), 7-day snow, base | Model age, one-day rule | Model age, 2.1 rule | Model 7-day snow | Model depth vs reported base |
| --- | --- | --- | --- | --- | --- |
| Stratton | 0, 3 cm, 25 | 1 | 1 | 15 cm | 10 vs 25 |
| Snowshoe | no data | 6 | 1 | 14 cm | 6 vs not given |
| Blue Mountain PA | no data | 14 | 14 | 0 | 0 vs not given |
| Tremblant | station only | 3 | 3 | 10 cm | 0 vs 0 (station) |
| Winter Park | 1, 41 cm, 56 | 8 | 1 | 18 cm | 38 vs 56 |
| Steamboat | 0, 84 cm, 58 | 2 | 1 | 32 cm | 31 vs 58 |
| Deer Valley | 1, 36 cm, 74 | 12 | 2 | 13 cm | 12 vs 74 |
| Bear Mountain | 8+, none, 30 (made) | 14 | 14 | 0 | 0 vs 30 |
| Snow Summit | 8+, none, 30 (made) | 14 | 14 | 0 | 0 vs 30 |
| June Mountain | 8+, none, not given | 14 | 14 | 0 | 3 vs not given |
| Mammoth | 8+, none, 91 | 14 | 14 | 0 | 3 vs 91 |
| Palisades Tahoe | 5 (history), none in 7 days, 51 | 14 | 13 | 0 | 1 vs 51 |
| Solitude | 2, station 99 | 2 | 2 | 23 cm | 18 vs 99 |
| Sugarbush | 8+, none in 7 days, 46 | 1 | 1 | 21 cm | 10 vs 46 |
| Crystal Mountain | 0 (rain), 48 | 1 | 1 | 88 cm | 38 vs 48 |
| Arapahoe Basin | 2 (station), 46 | 12 | 1 | 13 cm | 47 vs 46 (station) |

**Verdict.**
- **Snow age: good enough to use for every mountain.** With the two-day rule the model alone agrees with the reports on 12 of the 13 resorts that have one (on the side of 3 days that matters). Palisades agrees with its report ("none in 7 days"). The miss is Sugarbush: the model has 15 cm on 12-16 while the resort's report, a day or two older, said none in 7 days; Stratton's own data also had snow that day, so the report may simply predate it. With the report given, its 7-day window removes that model day. The one-day rule would have been wrong at three resorts (5 day points too low each), which is why it is not used.
- **Snow depth: not good enough, and not correctable.** Of the 12 with a base above 0, the model reads under half of the report at 8, and 1 to 3 cm at Mammoth and Palisades. The ratio of model to report runs from 0.02 (Palisades) to 1.0 (Arapahoe Basin) with no stable factor by region or height, so no calibration from the 16 feeds would make it unbiased; two of the 8 (Bear Mountain, Snow Summit) are snowmaking the model cannot see, the other six are natural snow it misses. So the thin base is dropped from every score (Comparable everywhere).

### Fairness test (2026-12-17)

For each of the 16 resorts: the change in its day score when its local data is removed (the resort's report, station, SNODAS), so that it is scored like a mountain without data. A fair score moves by no more than the estimate's own error and with no systematic sign. The 2.0 column is the Day 1.10 → 2.0 change in the 2.0 check above (2.0 without data is 1.10.0). The 2.1 column is worked out from the ages in the table above: the age part with and without the local data, in day points (0.45 × the surface points); that is an upper bound, since the age part fades on crusty or wet days. The thin base is 0 in 2.1.

| Resort | 2.0: with data minus without | 2.1: with data minus without | Why 2.1 moves |
| --- | --- | --- | --- |
| Stratton | −5.8 | 0 | ages 0 and 1, both under 3 days |
| Snowshoe, Blue Mountain PA | 0 | 0 | no usable data |
| Tremblant | −4.9 | 0 | station depth only (now a note) |
| Winter Park, Steamboat, Deer Valley, Solitude, Crystal, Arapahoe Basin | 0, 0, 0, 0, −0.1, −0.2 | 0 each | ages 0 to 2 either way |
| Bear Mountain, Snow Summit | −4.3, −4.0 | 0 each | 14 days either way; their 30 cm base is now a note |
| June Mountain, Mammoth | 0, −1.0 | 0 each | 14 days either way |
| Palisades Tahoe | 0 | 0 | the report's dry week removes the history's day, so 14 days either way |
| Sugarbush | −4.3 | −5.4 at most | the report removes the model's snowfall of 12-16 (14 days against 1) |
| **Mean over 16** | **−1.54** (7 lower, 0 higher) | **−0.34** (1 lower, 0 higher) | |

**Verdict.** In 2.0, having data could only cost a mountain points (mean −1.5, never a gain): exactly the unfairness the owner pointed out. In 2.1 the mean shift is −0.3 day points, made of a single resort where the model's age was wrong; that equals the model age's own average error over these 13 (one miss of 5.4 points), and there is no sign pattern to it: a resort reporting snow the model missed would move up by the same amount. One early-season day is too little to show that the signs balance over a season; the archive will (What is not checked).

### What is not checked (2.1.0)

- The day scores of the 16 were not recomputed: the 2.0 check's recorded `/api/weather` answers were not kept (only Stratton's and Steamboat's are fixtures). The comparison and the fairness test are of the age and depth inputs, which is where 2.1 differs, and the 2.1 fairness numbers are upper bounds.
- Outside the USA no resort report was compared; the model is the same everywhere, but its snow at 25 km may be worse in the narrow valleys of the Alps or Japan.
- The scheduled job's new part runs only from `main`; it was tried by hand on run 2026-12-17 00Z for the first 300 catalog resorts (all 56 past runs found in the archive), not on the whole catalog. The test site's model copy is older than the 30 hours the Worker accepts, so the test site shows no `modelSnow` until the job runs or the copy is filled by hand.
- Not tried on a real phone.

## Snowmaking weather (2.2.0)

Issue #587, owner's choice (2026-12-17). Machine snow is invisible to every weather source, but the weather that lets a
resort make it is not. The day note `NT_SNOWMAKING` [hours] says so: "Snowmaking weather overnight: cold and dry enough
for snow guns for about 6 hours. If this resort makes snow, groomed runs may have fresh machine snow."

- **Rule** (`src/forecast/score/snowmaking.js`): at the base, the hours from 18:00 the evening before to 09:00 on the
  day (local labels, 15 hours) whose wet-bulb temperature is at or below −2.5 °C (`SNOWMAKING_WET_BULB_C`). Four or more
  such hours (`SNOWMAKING_MIN_HOURS`) give the note, with their number.
- **Wet-bulb:** Stull's formula (2011) from the air temperature and relative humidity, humidity held between 5 and
  100 %, and never above the air temperature. So an hour at or below −2.5 °C air counts with no humidity; a warmer hour
  counts only with a humidity value from the source. An hour with no humidity is never guessed dry.
- **Which hours:** only the main forecast's own base hours (`base.hourly`, or the one site of a one-site mountain).
  Recorded history is not read, so for today only the hours still in the forecast count (MET Norway starts at the current
  hour, so a morning view may not reach four). Ensemble days (Ranges) have no humidity, so they count only the hours at or
  below −2.5 °C air.
- **Comparable everywhere:** shown at every mountain by the same rule; there is no per-mountain snowmaking flag, because
  whether a resort makes snow, and how much, is not known worldwide. The text tells the skier to check.
- **Never a score change:** like the other day notes it changes no component, score, best window, status or confidence.
- **Humidity in the input:** `/api/weather` gives `hourly.relative_humidity_2m` (%) at both sites, from MET Norway
  (`relative_humidity`) and the US NWS grid (`relativeHumidity`, at the grid cell's height, not corrected to the site
  like the temperature). Null where the source has none. The second models (GeoSphere, MeteoSwiss) only move confidence
  and are not read for this note.

## Detail levels

`day.detail` says the finest detail the screens may show, counted in days from `today` (day 0). The engine still computes the hourly rows for every day it is given, so the screens, not the engine, hide what a day's level does not allow. The engine invents no hourly precision, ranges or percentages.

| `daysAhead` | `detail` | What the screen may show |
| --- | --- | --- |
| 0 to 1 | `hourly` | The full hourly view, the best 3-hour window and the peak hour. Day 1 ends at most 48 hours after the first hour of day 0, so hourly stops at 48 hours; day 2 reaches 72 hours and therefore uses `windows` |
| 2 to 5 | `windows` | The day score and `broadWindow` (morning, midday or afternoon), no hours |
| 6 to 9 | `range` | A range only: the score with its `range` where the day has one (Swiss resorts, days 6 to 8), no hours and no window. A day with no `range` is an outlook: its score with Low confidence and no range |
| 10 to 14 | `trend` | A trend only (phase 7 or later); nothing numeric from this engine |
| 15 or more | `none` | Nothing |

The main weather source gives 7 days of hours (days 0 to 6), so day 6 is the only `range` day for most mountains. Where the MeteoSwiss ensemble is available (Swiss resorts), days 7 and 8 are added from it. `trend` and later levels do not occur yet.

## Ranges (1.8.0)

Issue #57. Only for Swiss resorts, whose `/api/weather` answer carries `ensemble` (MeteoSwiss local forecasts, `docs/FORECAST_SOURCES.md`).

1. **Which days.** Days 6, 7 and 8 after `today`, in order, while each one is a whole local day in the ensemble (every hour 00:00 to 23:00 with temperature, precipitation and wind at both sites; a daylight-saving day may have 23 or 25) and the first one follows straight on from a day the main source has. The first day that fails ends the list. On a forecast fetched late in the day, day 8 can be missing.
2. **Central forecast.** For those days the ensemble's central hours replace the main source's hours at both sites. Each hour becomes the engine's weather: temperature as given, feels-like from the wind chill formula, snowfall in cm equal to the precipitation in mm at 0 °C or colder, half of it between 0 and 1.5 °C (weather code 68, sleet), none above (rain, code 61 or 63 from 2.5 mm), wind and gust (gust never below the wind), visibility null (the data has none), and weather code 71, 73 or 75 by the snowfall as elsewhere, or 2 when dry (the data carries no cloud amount, so fog and flat light cannot come from it). The whole forecast is then scored as usual: the snow surface is carried from day 5 into day 6 and through the ensemble days.
3. **Six versions.** The same forecast is scored six more times, each with one quantity at its 10% or 90% value for every ensemble hour: temperature (`t10`, `t90`), precipitation (`p10`, `p90`) and wind with gust together (`w10` with `g10`, `w90` with `g90`). A missing quantile hour uses the central value.
4. **The range.** For each ensemble day that is `ok` in all seven, `range` is the lowest and the highest of the seven day scores, and `uncertainty` is half the range. Otherwise both stay `null` and the day is shown as before.

What it means: how much the day's score moves when the temperature, the snow or the wind turns out at the edge of the ensemble, one at a time. MeteoSwiss publishes quantiles per quantity, not whole ensemble members, so the seven are not coherent weather scenarios and the range is not a 10 to 90 percentile of the score. Mixing quantities (cold and snowy at once) is left out on purpose: the joint 10% outcome of two quantities is much rarer than 10%, so it would overstate the range. Confidence is unchanged (6 or more days ahead is Low, `CR_FAR_AHEAD`). All thresholds here are first guesses, to be checked against what happened once the archive holds ensemble days.

**Close call.** In the calendar sorted by a date, the first two mountains are tagged "Close call" instead of "Top pick" when both are `ok` that day, at least one has an `uncertainty`, and their unrounded scores differ by no more than the larger uncertainty (a missing one counts as 0). Without an uncertainty nothing changes (design AC-13). The trip planner's "Too close to call" rule is unchanged.

## Estimated scores for days 8 to 15 (Connor, 2026-12-30)

The days after the hourly forecast get an **estimate**, marked with "~" on the screen. The engine is unchanged, so
`SCORING_VERSION` is too; the estimate is made in front of it, in `src/forecast/farscore.js`, and kept apart in
`scored.far`, never in `scored.days`. The history, the archive, the calibration and the trip planner do not read it.

1. The long GFS and ECMWF files give one figure a day at the summit and the base: snow, rain, lowest and highest
   temperature, strongest wind (`docs/FORECAST_SOURCES.md`, "Days 8 to 15").
2. Each model's day is spread over 24 hours: the temperature as a cosine with its high at 14:00; the wind 80% of the
   day's strongest, gusts 1.5 times that; snow and rain evenly over as many hours as they need at 0.8 cm and 1.6 mm an
   hour (rain under 1 mm a day is left out); cloudy, visibility unknown.
3. The hours follow the scored ones, so the snow surface remembers the days before, and the normal engine scores them once
   for each model. The estimate is the average of the models' scores; with one model it is that one's.
4. A day a model does not know whole gets no score from it; with neither the box shows "–" and what is known.
   A closed day stays closed. Confidence is always Low, there is no best window and no hourly detail, and the only day
   notes are out of season and very cold. An estimated day can be sorted by, but never carries "Top pick" or "Close call".

**Checked** on 30 December 2026 on 54 mountains and 242 mountain-days that also had a real score (days 3 to 7 of the same
forecast): on average 5.5 points off, 0.6 too low, the same score word on 63% of days and at most one word off on 94%.
That checks the spreading over the day, not the weather models: 8 to 15 days ahead the weather itself is much less
certain, and no season of outcomes has been compared yet.

## Codes

The engine returns `{ code, params }` and never a sentence. A parameter is a raw number (an hour is the local hour 0 to 23, a count is a number); the UI formats it. Codes are opaque strings. English templates for the codes that already exist are in `design/forecast/ux-prd.md` section 8.

**Rule: a new code ships with its English text in `src/i18n/en.js` (new number) and its translation in all nine other language files, in the same pull request.** `tests/forecast-score.test.js` fails if the engine can emit a code that is not in `codes.js` or not listed on this page. Phase 2 adds the templates; no UI text is added in phase 1. Phase 10 (#10) adds `EX_LIFT_HOLD_CONFIRMED` and `NT_OUT_OF_SEASON`.

**Twin codes.** The design lists some meanings twice (an upper-case name and a dotted name). The engine emits the upper-case one wherever there is a twin, and the dotted names only where there is no upper-case equivalent. So these dotted codes are never emitted and can be dropped from the design: `conf.agree`, `conf.snow_amount`, `conf.far`, `conf.rain_snow`, `conf.one_point`, `conf.stale`, `timing.snow_arrival`, `timing.wind_ease`, `explain.fresh_wind_drop`, `explain.firm_flat`, `explain.leftover`, `explain.packed`, `explain.thaw`, `outlook.broad`, `insuff.summit_missing`, `insuff.not_loaded`, `insuff.too_few_hours`, `f.flat`, `f.firm`, `f.refreezing`, `f.softening`, `f.gusts_summit`. The hourly main-factor and score-part caption sets (`f.*`, `p.*`) from the prototype are replaced by the `F_*` factor codes below plus the component each factor belongs to (`component` in the output), which phase 2 maps to a part caption.

`explain` (day, one code; parameters in brackets):

- `EX_FRESH_SNOW_FIRM_BASE`
- `EX_FRESH_SNOW_WIND_EASES` [hour the wind eases]
- `EX_GROOMED_FIRM_FAST`
- `EX_SOFTENING_SUN` [hour softening starts]
- `EX_THAW_REFREEZE`
- `EX_FLAT_LIGHT_GUSTS_PM`
- `EX_RAIN_AT_BASE` (rain at the base while no hour has rain at the upper site and the upper site has snow)
- `EX_RAIN_AT_BASE_DRY` (new in 1.6.0: rain at the base, no rain at the upper site and no snow there either; "drier higher up")
- `EX_SUMMIT_WIND`
- `EX_COLD`
- `EX_MIXED`
- `EX_LOW_VISIBILITY` (new, needs ten translations in phase 2)
- `EX_WARM_WET` (new, needs ten translations in phase 2)
- `EX_WARM_SOFT` (new in 1.1: comfort driven by warmth)
- `EX_RAIN_WHOLE_MOUNTAIN` (new in 1.1: rain at every site used, or the only site, or rain at the upper site in any hour)
- `EX_OLD_SNOW` [days without 5 cm of new snow] (new in 2.0.0: the day's top driver is the snow age)
- `EX_THIN_BASE` [base depth in cm; the screens show it in the viewer's units] (new in 2.0.0: the day's top driver is the thin cover; not emitted since 2.1.0, the thin cover is a note)

`confReason` and `windowReason` and `insufficientReason`:

- `CR_ONE_ESTIMATE`, `CR_PARTIAL_SITES` (new), `CR_STALE` [hours], `CR_FAR_AHEAD` [days], `CR_SNOW_HISTORY_LIMITED` (new)
- New in 1.3.0 (need ten translations in the screens' pull request): `CR_HISTORY_COVERED` (High: a measured, complete recent history), `CR_NO_OBSERVATIONS` (history is model hours only), `CR_COARSE_GRID` [km], `CR_ELEVATION_MISMATCH` [metres]
- New in 1.10.0: `CR_MODELS_AGREE` [models compared] (High: independent models agree on a coarse-grid day), `CR_MODELS_DISAGREE` [largest gap in points, models compared]
- `WR_HOURS_ASSUMED`, `WR_STABLE`, `WR_TOO_FAR_AHEAD`, `WR_NO_WINDOW` (new), `WR_STALE` [hours] (new in 1.3.0)
- `IR_TOO_FEW_HOURS` [hours with data], `IR_SUMMIT_MISSING`, `IR_SERVICE_UNAVAILABLE`

`factor` (hour main factor, day factors, and what moved the score):

- `F_FRESH_SNOW`, `F_FIRM_SURFACE`, `F_ICY_REFROZEN`, `F_SOFT_SNOW`, `F_WET_SNOW`
- `F_GOOD_VISIBILITY`, `F_FLAT_LIGHT`, `F_SUMMIT_FOG`, `F_HEAVY_SNOWFALL`
- `F_STRONG_GUSTS`
- `F_COLD` (feels like −10 °C or colder), `F_RAIN`, `F_TOO_WARM` (new in 1.1, feels like +3 °C or warmer), `F_COMFORTABLE`
- `F_FOG` (new in 1.1: fog at the base; `F_SUMMIT_FOG` is used only for the upper site)
- `F_OLD_SNOW` [days], `F_THIN_BASE` [base depth, cm] (new in 2.0.0, component `surface`: the snow-on-the-ground points, see Snow on the ground)

Which factor is chosen: each component's weighted distance from its reference (surface 78, the others 100) is `points`. Since 2.0.0 the surface's distance is taken without the snow-on-the-ground part, and that part competes as its own two factors (`F_OLD_SNOW`, `F_THIN_BASE`, points = −0.45 × the surface points each took off), so a crust or a thaw keeps its own code. The hour takes the component with the largest absolute `points` across its sites; under 1 point it is `F_GOOD_VISIBILITY` (visibility 95 or better) or `F_FIRM_SURFACE`. The day takes up to 3 components whose mean moves the day by 1.5 points or more.

`precip` (per site and hour; a whole label):

- `precip.none`, `precip.light_snow` (up to 0.5 cm an hour), `precip.snow` (0.5 to 1.5), `precip.heavy_snow` (1.5 and more)
- `precip.drizzle` and `precip.heavy_rain` are reserved: the server only sends weather codes 61, 63, 66, 68 and 95, so v1 never emits them (kept for sources that send drizzle or heavy-rain codes). Rain intensity 3 is likewise reserved.
- `precip.rain`, `precip.freezing_rain`, `precip.mixed` (sleet, or rain and snow together)

`surface` (per site and hour; a whole label; first match in this order):

- `surf.icy` (crust 0.4 or more, fresh under 3 cm)
- `surf.wet_snow` (wet 0.5 or more, or rain with wet 0.3 or more)
- `surf.deep_fresh` (fresh 15 cm or more)
- `surf.fresh_packed` (fresh 3 cm or more, wind 10 m/s or more) and `surf.fresh_firm` (fresh 3 cm or more)
- `surf.softening` (wet 0.2 or more)
- `surf.scoured` (wind 14 m/s or more and below −2 °C)
- `surf.firm_groomed` (otherwise)

`note` (day `notes`):

- `EX_LIFT_HOLD_CONFIRMED` [number of confirmed holds that date] (new, needs ten translations in phase 2)
- `NT_OUT_OF_SEASON` (new, needs ten translations in phase 2)
- `NT_WEATHER_ALERT` [event name, a string: the alert's own English name such as `Winter Storm Warning`] (new in 1.5.0, issue #8). A winter storm, snow, ice, wind chill, extreme cold, high wind or gale alert from the NWS, Environment Canada or MET Norway that covers the date. It is a fact shown beside the day, like a lift hold: it does not move the wind or any component, the score, the status or the confidence. English text `Weather alert: {0}.` is in `src/forecast/text.js` and `src/i18n/en.js` (id 1350) with the other nine languages; the alert name itself is the provider's and is not translated
- `NT_THIN_BASE` [base depth in cm; the screens show it in the viewer's units] (new in 2.1.0, issue #582): a base of 30 cm or less known from the resort, a station or an analysis. A fact beside the day, never a score change (see Comparable everywhere)
- `NT_SNOWMAKING` [hours of snowmaking weather from 18:00 the evening before to 09:00] (new in 2.2.0, issue #587): see Snowmaking weather (2.2.0). A fact beside the day, never a score change. English text in `src/forecast/text.js` and `src/i18n/en.js` (id 2605) with the other nine languages
- `NT_VERY_COLD` [the coldest temperature in °C, rounded] (new in 1.7.0, issue #51). Added when, in any ski hour with a score, a site that is used feels like −20 °C or colder; the temperature is the colder of the feels-like and the air temperature. On a two-site mountain that is in practice the summit; on a one-site mountain it is that site. −20 °C was chosen because the comfort curve is about half there (51 of 100) and falls to 25 at −25 °C, while `F_COLD` (−10 °C) is too common to call out. Like the alert note it never changes a component, the score, the status or the confidence: the issue found Zermatt at −25 °C scoring 93 Epic, and the weights are not changed without calibration evidence (see Calibration round 1). The screens show the temperature in the viewer's units. English text `Very cold on the lifts: it feels like {0} in the coldest ski hour.` is in `src/forecast/text.js` and `src/i18n/en.js` (id 1430) with the other nine languages

`closureSource`: supplied by the caller with the closure, passed through unchanged (for example `closed.ops_report` with the mountain name). The engine invents none, so none is listed.

Codes in ux-prd section 8 that the engine does not emit in v1: `F_LIGHT_WIND` (dropped: wind only ever subtracts), `IR_NO_SNOW_HISTORY` (not needed: missing history lowers confidence, it does not block a score), `CR_NEAR_TERM_AGREE`, `CR_MODELS_DISAGREE_PRECIP_TYPE`, `CR_MODELS_DISAGREE_TIMING` (later, phase 7, needs several forecasts), `CR_PIN_ONE_POINT`, `CR_ELEVATION_UNKNOWN` (later, phase 5, map pins), `WR_SNOW_ARRIVAL_UNCERTAIN`, `WR_WIND_SHIFT_UNCERTAIN`, `WR_CLEARING_UNCERTAIN` (later, phase 7).

`outlook` codes (days 6 to 9) are not produced. The ranges of 1.8.0 are numbers (`range`), not codes.

## Trip planner (#7)

`src/forecast/trip.js` compares the mountains on the list over the days someone picks. It reads the day results the engine already made (so it works offline from the saved forecasts) and does not change any score. The picked days live in prefs under `fcTrip` (`picked` days, plus `from` and `to` for a later range of up to 14 days).

Each picked day, for one mountain, is one of: scored, `closed`, `insufficient`, or not yet (later than the mountain's last forecast day). Per mountain:

- Covered days are the scored days. Closed days, insufficient days and not-yet days are not covered, and none of them is counted in the average, the strongest day or the weakest day. A closed day is never a zero.
- Average is the mean of the covered days' scores, rounded half up for display. Strongest and weakest are the covered days with the highest and lowest displayed score; a tie goes to the earlier date.
- Coverage reads "{covered} of {picked} days", with "· {n} closed" when any picked day is closed.

Ranking rule, in order. The ranking looks only at the picked days that fall inside every loaded (non-failed) mountain's forecast window, the shared days. A day before a mountain's first forecast day or after its last one is out of window for that mountain ("Past forecast" or "Not yet"), so mountains in different time zones are compared on the same days. Every picked day still shows on each card, but days outside the shared set count toward neither the ranking nor the close-call margin. No coverage fraction is used.

1. Coverage on the shared days first: a mountain with fewer covered shared days never ranks above one with more, whatever its average. Missing days therefore never help a mountain.
2. Then the higher average over the shared days.
3. Then the order on the person's list.
4. A mountain whose forecast failed to load is listed after every ranked mountain and has no rank number.
5. A mountain closed on every picked day is listed last and takes its rank numbers after the open ones.

Too close to call. A mountain's uncertainty depends on its least confident covered day: High 5 points, Medium 8, Low 12 (first guesses, to be tuned in phase 8). Two neighbours in the ranking are "too close to call" when they have the same shared-day coverage and their shared-day averages differ by less than the larger of their two uncertainties. The second card of the pair says so. A provisional mountain from a map pin always scores Low confidence, so a pin is flagged against any mountain within 12 points.

Dates outside the forecast. A picked day later than a mountain's own last forecast day is "Not yet" for that mountain, and one before its first forecast day is "Past forecast". It takes no part in the ranking and is left out of that mountain's coverage, so it reads "Coverage 3 of 3 days", not a missing day. This matters when mountains sit in different time zones and one window ends a day earlier. A mountain with no day inside the forecast says none of the days are in range yet. The note at the top uses the longest forecast on the list ("Forecasts for Mar 3 arrive on Feb 22."), but the arrival date is never earlier than today, and a "Not yet" button uses its own mountain's forecast. When every picked day is beyond range it says none are in range yet.

Picking days. Tapping a day inside the From/To range removes it (the range remembers the exclusion in `skip`); tapping it again puts it back. "Clear dates" removes the range and its exclusions but keeps days picked by hand. Saved days before today are dropped on load, and a saved range that started before today but has not ended starts today. A score that is not a finite number counts as missing.

Tests: `tests/forecast-trip.test.js`.

## Not in version 1

Ensemble ranges outside Switzerland, model agreement in confidence and day 9 (1.8.0 covers Swiss resorts, days 6 to 8, from MeteoSwiss quantiles; elsewhere `docs/FORECAST_SOURCES.md` says what would be needed), calibration of the numbers against a season of real days (round 1 below used past airport observations only), days 6 to 15 as ranges or trends (the weather source only gives 7 days of hours today).

## Tests

`tests/forecast-score.test.js` with fixtures in `tests/fixtures/forecast/`. `real-stowe-2026-11-22.json` is a real `/api/weather` response (hourly blocks only). The five `scenario-*.json` files are derived from it by editing values; each says so in `_label`.

`tests/forecast-ensemble.test.js` covers the ranges (1.8.0): the MeteoSwiss file reading, storage and serving on the server and the merge, the seven versions, `range`, `uncertainty` and Close call in the engine and calendar, on a trimmed real MeteoSwiss run (`tests/fixtures/forecast/meteoswiss-*.json`).

`tests/forecast-score2.test.js` covers Score 2.0 (2.0.0): the curves, the bounds (never higher, at most 15 points lower), exactly 1.10.0 without snow data, the age and depth sources, the resort's snow report, and the real Stratton and Steamboat days of 2026-12-17 (`real-stratton-2026-12-17.json`, `real-steamboat-2026-12-17.json`: test-site answers, trimmed).

`tests/forecast-history.test.js` covers the engine's history, confidence and detail levels (version 1.3.0); `tests/forecast-store.test.js` covers the server side (history store, observations, archive, stale fallback) with recorded NWS stations and observations (`nws-stations-stowe.json`, `nws-obs-kmvl.json`, real responses trimmed to the fields the app reads).

`tests/weather-sources.test.js` covers the weather adapters, routing, alerts and the `NT_WEATHER_ALERT` notes on recorded responses (`nws-gridpoints-stowe.json`, `met-locationforecast-*.json`, `*-alerts-*.json`).

`tests/forecast-status.test.js` covers the resort-status side with recorded feeds `status-mtnpowder-*.json` (trimmed real responses): the normaliser, an assumed window, a confirmed closure, a short operating day, a confirmed lift hold kept apart from wind, and out of season without a closure. See `docs/FORECAST_SOURCES.md` for where the status comes from.

## Calibration round 1 (version 1.4.0)

Done for #9. It is a first pass on past weather. Real calibration needs a season of archived forecasts and skier feedback, which does not exist yet.

**Data.** Hourly airport observations from NOAA NCEI "global-hourly" (public domain, no key, User-Agent `weski-build`), turned into the engine's weather shape by `tools/forecast_backtest.mjs`: temperature, wind, gust and visibility are measured; snowfall is estimated from the intensity in the METAR present-weather code (light 0.4, moderate 1, heavy 2 cm an hour); feels-like is wind chill. Open-Meteo is not used. Recordings are in `tests/fixtures/forecast/backtest/` (Mammoth Lakes, a Stowe-area airport, Mount Washington summit with a valley airport). These are airports, not ski slopes: they show how the engine orders days, not how many points a slope earned.

**Memorable days, before (1.3.1) and after (1.4.0).** The words are those of the scale at the time (Epic from 85, Great from 70, Good from 55, Fair from 40).

| Day | What happened | Before | After |
| --- | --- | --- | --- |
| Mammoth 2023-02-24 | powder storm, heavy snow, visibility 400 m | 75.5 Great | 75.5 Great |
| Mammoth 2023-02-26 | bluebird after the storm | 95.1 Epic | 95.1 Epic |
| Stowe 2023-12-18 | rain on snow, 16 C, gusts to 22 m/s | 44.6 Fair | 44.6 Fair |
| Stowe 2023-12-22 | cold and calm four days later | 82.8 Great | 82.8 Great |
| Mount Washington 2023-02-03 | summit gale 45 m/s, valley calm | 56.5 Good | 50.0 Fair |
| Mount Washington 2023-01-31 | summit gale 34 m/s, valley calm | 71.3 Great | 65.6 Good |
| Mammoth 2023-03-14 | warm wet snow and rain | 51.7 Fair | 51.7 Fair |
| Mammoth 2023-03-18 | clear day after the warm spell refroze | 79.7 Great | 79.7 Great |

The ordering is right everywhere: bluebird over storm, calm cold over rain, clear after refreeze over warm and wet. The one clear fault was the summit gale. With the upper lifts almost certainly on hold, the day still scored Good or Great because the calm valley half pulled the mean up. That is the change in 1.4.0 (upper-lift hold above). Nothing else was changed: the other days had no evidence against them. Points still open, not changed for lack of evidence: very windy days with near-zero visibility scored 56 to 69, and comfort has only 10% weight.

**An 80 means the same day everywhere.** The same recorded weather (Mount Washington summit and valley) was given to four resort profiles. Alpine (3,300 / 1,800 m), Japanese (1,400 / 700 m) and Southern Hemisphere (2,054 / 1,720 m) profiles score identically on every day, because the engine uses only the weather, the two heights' difference and no latitude or hemisphere. The small low hill (70 m vertical) scores from the valley data alone by design (`small_vertical`), so a summit gale does not reach it: 78.1 against 50.0 on the gale day. That is intended, a 70 m hill has no separate summit. Dates and season are local, so a Southern Hemisphere July day is scored as winter weather like any other.

**Rerun.** `node tools/forecast_backtest.mjs` scores the recorded days; add `--fetch` to download them again. After a season, export each resort with `GET /api/forecast-archive/<id>` (needs the owner's `ARCHIVE_ADMIN_SECRET`, see `docs/PRIVACY_DATA.md`) and run `node tools/forecast_calibrate.mjs --fetch <origin> --ids a,b --since <date>` with `ARCHIVE_ADMIN_KEY` set. It reports score against skier ratings (rank correlation), resort order on the same day, best-window timing and lead-time error. Feedback counts can be inflated: an answer has no identity, so a person can send more than once (the limit is 20 a day per network). Check `--min-answers` and look for outlier days before trusting a correlation. Change a weight or threshold only when those numbers clearly support it, bump `SCORING_VERSION` and add a "Calibration round N" section here.
