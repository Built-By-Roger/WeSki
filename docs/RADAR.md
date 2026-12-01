# Radar on the Mountain weather screen

Added 2026-12-01 (issue #262). The Today view of Mountain weather shows a radar card: where snow and rain are falling
within 130 km (80 miles) of the mountain, the last hour as a loop, and one sentence saying what the picture shows.

## Source, licence, limits

- **US National Weather Service, MRMS radar mosaic** (`opengeo.ncep.noaa.gov/geoserver/conus`, a WMS service). Two
  layers: `conus_bref_qcd` (quality-controlled base reflectivity: how hard it is falling) and `conus_pcpn_typ` (the
  service's estimate of snow or rain at the ground). 1 km cells, a new picture about every 2 minutes, the last two hours kept.
- US government work: public domain. The service's own description says fees "none", access constraints "none".
  No key. Credit shown in the card: "Radar: US National Weather Service".
- Covers the lower 48 states only. No card is shown for mountains in Canada, Alaska, Europe or Japan. RainViewer was
  looked at for the rest of the world and rejected: its free use is for personal and small community projects only.
- The phone never asks the weather service itself. `worker/radar.js` serves `/api/radar` (the picture times) and
  `/api/radar/img` (one 260 px picture) and keeps them in Cloudflare's cache: pictures are asked for at fixed
  10-minute marks, so everyone looking at one mountain shares the same eight pictures (seven strength pictures and one
  snow-or-rain picture). Requests to the weather service are counted as `out:radar` in the usage alerts.

## Where it is accurate, and where it is not

A radar beam leaves at half a degree above level, and the earth curves away under it. Far from a radar the beam passes
high over the ground and misses shallow winter snow clouds, which is common in the western mountains. `coverage()` in
`src/radar.js` works out the height of the lowest beam above each mountain's base from the 143 radar sites in
`src/nexrad.json` (from `api.weather.gov/radar/stations`):

| Beam above the base | Tier | What the app does |
| --- | --- | --- |
| under 1,500 m | good | shows the card |
| 1,500 to 3,000 m | limited | shows the card with a note that light snow from low clouds may not show |
| over 3,000 m | poor | no picture, one line saying why |

The estimate does not know about ridges that block a beam, so it errs towards "sees well". The snow-or-rain colour is
the weather service's estimate at ground level: in the mountains it can call rain in the valley what is snow up high.
Where it gives no type, the app uses the temperature at the mountain's base (snow at 1 °C or below).
Radar shows what is falling now. It is not a forecast.

## Files

- `src/radar.js`: the picture's box, colours to strength, the coverage estimate, the sentence's facts. Pure, tested in `tests/radar.test.js`.
- `src/radarview.js`: the card (`radarCard`), drawing and the loop (`paintRadar`, `toggleRadar`). Border lines come from the globe's data.
- `worker/radar.js`: the two server routes. The preview site serves them itself (`tools/preview/worker.js`).
- Wording: numbers 1751 to 1774 in the language files.
