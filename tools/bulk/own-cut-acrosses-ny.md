# The cut-acrosses the app adds by itself, on steep ground (2026-12-23)

Between neighbouring runs up to 70 m apart the app adds short cut-acrosses that are in no map file (`_addCrossings` in `src/routing.js`).
All 1,346 live maps were opened with the routing code of the live release (1.3.0, commit 0e7b353) and every cut-across was measured.

| | |
| --- | --- |
| cut-acrosses | 388,960 |
| 20 m or more on ground of 35° or more | **0** |
| 20 m or more on ground of 30° or more | 91, on 62 maps |
| of those 91, told to a green, blue or black skier with uphill "Normal" (the usual setting) | **0** |
| of those 91, told with uphill "High" | 8 (green 1, blue 1, black 7; one is told to blue and black) |

- **Why so few:** the app refuses a cut-across that falls more than 25 %, has more than 30° of side slope (25° on "Normal"), or runs more than
  5 m off an even grade.
- **With `claude/safe-joins`:** also 0. ne1 counted it separately, with another measure, and only Mount Washington and Wolf Creek
  have fewer cut-acrosses there (79 and 8).
- **Coarse terrain:** 616 maps are on 30 m terrain, which can hide a steep bank. Tried on the 654 maps with 1 m terrain: choosing the
  cut-acrosses on terrain averaged to 30 m lets 5 of 187,861 onto 20 m of 35° or more. On the coarse maps that would be a handful in all.
  Every map's own terrain grid is 14 m or wider, so a cliff only a few metres high shows on none of them.
- **"Told"** means: on the cheapest way from a lift top or run end to a lift foot or run top within the level, confirmed with the app's own directions,
  with no warning. Slope: rise over 24 m, every 2 m (aerial's measure for the walks).
- **Not covered:** the straight walk the app offers to a pin, a friend or a meeting point off the runs (up to 1,000 m). It has no check of the
  slope at all. All 76,717 places in the maps are tied to a run or lift, so it concerns only pins, friends, meeting points and skiers off the runs.

The 8 told with uphill "High", largest ski areas first:

| Mountain | Runs | Terrain | Length | On 30° or more | Steepest | Told to | Middle (lat, lon) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `whistler-blackcomb` | 346 km | 30 m | 52 m | 52 m | 31° | black | 50.06364, -122.96644 |
| `whistler-blackcomb` | 346 km | 30 m | 68 m | 50 m | 32° | black | 50.05916, -122.97005 |
| `whistler-blackcomb` | 346 km | 30 m | 67 m | 24 m | 31° | black | 50.05704, -122.94571 |
| `alpe-d-huez-grand-domaine` | 167 km | 1 m | 66 m | 28 m | 31° | green | 45.06516, 6.06836 |
| `banff-sunshine-village` | 94 km | 30 m | 60 m | 22 m | 31° | black | 51.07588, -115.78503 |
| `la-molina` | 53 km | 30 m | 66 m | 22 m | 30° | blue, black | 42.32657, 1.94258 |
| `brighton` | 51 km | 1 m | 62 m | 39 m | 31° | black | 40.59203, -111.56227 |
| `mt-norquay` | 30 km | 30 m | 50 m | 27 m | 30° | black | 51.19923, -115.60852 |
