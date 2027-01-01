# Map layers (issue #1013, beta)

A button at the left of the map unfolds six icons. An icon colours the whole 3D (or 2D) mountain and opens a panel with
the numbers and the day and hour. The panel opens small, so the coloured mountain stays in view: one line gives the base,
middle and summit, each with a dot in the mountain's colour at that height. The arrow in it opens the large panel (colour
scale, heights, how the layer is worked out), which the phone remembers. What must never be missed stays in the small one:
"Not avalanche information", a rough outlook, a saved forecast. The owners approved the idea on 2026-12-29; how it looks may change.

| Layer | What it shows | Choose | Free |
| --- | --- | --- | --- |
| Snow and rain | how much of each falls at each place and height: the day's total up to the chosen time, or hour by hour (Total / Hourly) | day, hour | today |
| Freezing level | below or above freezing, with a line at the level | hour | today |
| Temperature | air temperature by height, no wind chill | hour | today |
| Wind | average wind by height | hour | today |
| Steepness | slope of the ground, every angle from flat (green) to 45 degrees and up (purple) | - | pass |
| Sun and shade | where the sun reaches on a clear day, with the shadows of ridges on the map | hour | pass |

## Colours of snow, rain and steepness (owner, 2026-12-31 and 2027-01-01)

- **Snow and rain** is one layer; it replaced "New snow" and "Snow or rain". Snow runs from ice blue over teal, blue and violet to dark
  purple, rain from pale yellow to dark red, more being darker, a mix is pink (blue straight to orange would pass through grey) and
  dry is grey. Pink is strongest where the two are even and fades all the way to either side, so it is no stripe. Total and
  Hourly have their own scales (`SCALES` in `src/maplayers.js`) with many steps (snow in a day: 0.5, 1, 2, 4, 6, 8, 12, 18, 24 and
  36 in), so that places in one storm can be told apart. The same amount is always the same colour. It opens on Total.
- On this layer the ground is one even colour with its hills shaded: snow and forest showing through read as more and less snow.
- **Steepness** colours the whole mountain. Green is gentle ground, not an easy run: the panel always says that the colours are
  not the runs' ratings.

## Snow and rain from place to place (issue #1091)

The owner asked for one heat map of the whole mountain, not bands for base, middle and summit. The forecast really differs from place
to place: at Steamboat the week's snow of 2027-01-01 ran from 7 cm at the western edge of the grid to 25 cm in the east.

- **The server** (`worker/snowmap.js`, `GET /api/snowmap/<id>`, listed mountains only) gives hourly amounts on a grid of points. In the USA: 5 x 5
  cells of the weather service's own 2.5 km grid round the middle of summit and base, 0, 2.5 and 7.5 km out. Elsewhere, and for
  the hours past the end of that service's amounts: MET Norway at 3 x 3 points 7.5 km apart (its model is coarse, so the picture
  is plainer there). An hour comes from one service, never from both side by side, which would draw an edge no forecast has.
  The sources, requests and caching: `docs/FORECAST_SOURCES.md`, "The grid round one mountain".
- **The phone** (`src/fallmap.js`, pure, tested in `tests/fallmap.test.js`) draws it. How much falls comes from the grid, by a smooth curve
  through the points that never goes above or below them. Whether it is snow or rain comes from the height of the ground and the hour, by the
  rule below ("By height"). **Nothing is invented:** no wind, no lee slopes, no noise. Past the grid's edge (7.5 km out) its last value goes on.
- **It agrees with the Forecast tab at the summit:** one factor for the whole map and day makes the day's total there the forecast's
  own, at most twofold either way (on the real days tried it was 0.96 to 1.04).
- **Unknown is never zero.** A point with an unknown hour that day is left out and the place filled from its neighbours. With more than a third of
  the points unknown, or an hour nobody knows, the day is drawn by height.
- **By height instead** while the grid loads, without signal (the grid is not kept on the phone) and when it does not come. Days 8 to 15 always are. The
  panel says so each time.
- **The panel** gives the lowest and highest on the map (the detailed map, not the land round it) with their stretch of the colour scale. A tap on open
  ground puts a small label there with the amount, which follows the slider; a tap on the label drops the usual pin. Runs,
  lifts, people, pins and places answer a tap as always.
- **Painting:** the phone works out 33 x 33 places x 32 heights for the chosen time and gives that to the graphics chip as a small 3D picture; the
  chip takes the amount at each pixel's place and true height and colours it (`FALL_GLSL` in `src/map.js`, the same rule as
  `precipColour`: change both).

## How it is worked out

`src/maplayers.js` (pure, tested in `tests/maplayers.test.js`), painted by `SkiMap.setLayer`, buttons in `src/layersui.js`.

- **By height** (every weather layer but snow and rain, and that one where the grid is missing). The forecast gives two heights, the summit and the base. Their own numbers are kept exactly and the
  ground between them is filled in: evenly for wind, temperature and the amount that falls. Where the summit has snow and
  the base rain, the change is put where the air is about 1 degree C, over 300 m of height. It is not a forecast per run:
  wind drift, valley cold air and lee slopes are not known, and the panel says so.
- **Time and play.** The slider moves in ten-minute steps, and play runs through the chosen day (an hour in 0.55 s) and starts
  again until paused; sliding pauses it. The forecast is hourly: what lies between two hours is filled in evenly, and the
  panel says so. Only the sun is exact at every minute. Real data finer than an hour would be another source (radar every
  5 to 10 minutes, NOAA's 15-minute HRRR for the next 18 hours, US only). The clock beside the slider is the forecast's own
  hour, also on the day the clocks change (23 or 25 hours).
- **"Today" is what is still to come**, from the hour it is now at the mountain, however old the forecast. Another day is the
  whole local day; the hourly forecast has seven at most (the total of snow and rain goes on to day 15, below). A picked day and hour stay picked when a new forecast arrives. Picking a layer
  asks for a new forecast (at most every 20 minutes). Without signal the saved one is used and the panel says from when it is.
- **Freezing level** is where the temperature layer crosses 0 degrees C: colour, height and line come from that one
  calculation. The forecast's own freezing level is not used, because in the US it is the snow level, which is lower. When the
  valley is below freezing under a summit above it, there is more than one such height: the colours are right, no height is
  given and no line drawn, and the panel says so.
- **Unknown is never zero.** A day with any unknown hour is not coloured and the panel says why.
- **Days 8 to 15** exist for the total of snow and rain only, from the `outlook` of two models (`docs/FORECAST_SOURCES.md`). The panel shows
  the lowest and the highest, and the colour the middle of the two; when one model knows the day, it says so. Their buttons
  carry the date and a dashed edge, because the weekday names come round again.
- **Steepness** comes from the terrain the map is drawn with, so short cliffs can be steeper than shown, and the panel says so. It is not
  avalanche information, and must never be presented as such.
- **Sun and shade** uses the sun's place at that hour in the mountain's own time zone. Ridges outside the map are not
  counted in the shadows, nor are clouds or trees.

## The run card's facts (issue #1023)

Tapping a run or finding it by search shows its length, vertical, steepest part, average steepness, the direction it faces
and its hours in the sun today: `src/runfacts.js` (numbers, tested in `tests/runfacts.test.js`) and `src/runcard.js`. It is
free for everyone, worked out on the phone from the saved map, and sends nothing.

- **The rating above it is the resort's** and keeps its guess mark. These numbers never change it (`docs/TRAIL_RATINGS.md`).
  They are for the whole run: where its pieces are rated differently, the card names every rating, hardest first, with
  their notes, before the numbers.
- **The run is one line:** pieces of the same name that follow on from each other (up to 100 m apart) are joined. Where the
  map holds more of the run than that line, the card says so.
- **Steepest part:** the steepest 50 m along the line, never across a gap of over 15 m between two pieces. The height points are 14 to 33 m apart, so less would measure one
  point's error. It reads a little under published figures, which are often for a few metres only.
- **Direction:** the way the ground under the line faces, steeper ground counting for more.
- **Sun:** when at least half of 16 places along the run are lit, every ten minutes, with the same sun and shadow maths as the
  sun and shade layer.

No new data source: the numbers are those of `/api/weather` and, for the grid, the same two services (`docs/FORECAST_SOURCES.md`). Colours: runs keep their own lines on top, so a layer never changes a rating's colour.

**Free and paid:** as for the other weather layers the app opens today to everyone and later days with the pass. The seven days of
`/api/snowmap` are in the shared answer, as they are in `/api/weather`; only days 8 to 15 are held back by the server.
