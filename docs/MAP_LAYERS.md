# Map layers (issue #1013, beta)

A button at the left of the map unfolds seven icons. An icon colours the whole 3D (or 2D) mountain and opens a panel with
the numbers, the colour scale and the day and hour. The owners approved the idea on 2026-12-29; how it looks may change.

| Layer | What it shows | Choose | Free |
| --- | --- | --- | --- |
| New snow | cm or inches still to fall that day, by height | day | today |
| Snow or rain | which of the two falls at each height | day | today |
| Freezing level | below or above freezing, with a line at the level | hour | today |
| Temperature | air temperature by height, no wind chill | hour | today |
| Wind | average wind by height | hour | today |
| Steepness | slope of the ground, 25 degrees and up | - | pass |
| Sun and shade | where the sun reaches on a clear day, with the shadows of ridges on the map | hour | pass |

## How it is worked out

`src/maplayers.js` (pure, tested in `tests/maplayers.test.js`), painted by `SkiMap.setLayer`, buttons in `src/layersui.js`.

- **By height only.** The forecast gives two heights, the summit and the base. Their own numbers are kept exactly and the
  ground between them is filled in: evenly for wind, temperature and the amount that falls. Where the summit has snow and
  the base rain, the change is put where the air is about 1 degree C, over 300 m of height. It is not a forecast per run:
  wind drift, valley cold air and lee slopes are not known, and the panel says so.
- **"Today" is what is still to come**, from the hour it is now at the mountain, however old the forecast. Another day is the
  whole local day; there are seven at most. A picked day and hour stay picked when a new forecast arrives. Picking a layer
  asks for a new forecast (at most every 20 minutes). Without signal the saved one is used and the panel says from when it is.
- **Freezing level** is where the temperature layer crosses 0 degrees C: colour, height and line come from that one
  calculation. The forecast's own freezing level is not used, because in the US it is the snow level, which is lower. When the
  valley is below freezing under a summit above it, there is more than one such height: the colours are right, no height is
  given and no line drawn, and the panel says so.
- **Unknown is never zero.** A day with any unknown hour is not coloured and the panel says why.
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

No new data source: the numbers are those of `/api/weather` (`docs/FORECAST_SOURCES.md`), which now also sends the hourly
rain. Colours: runs keep their own lines on top, so a layer never changes a rating's colour.
