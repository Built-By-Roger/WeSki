# Hochoetz-Kühtai (hochoetz-kuhtai)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**170 runs (34 named, 61.0 km), 26 lifts. 2 things to look at.**

- **LOOK**: 15 runs on the resort's list are not on the map  
  Balbach, Balbach Sued, KaiserBahn, Kuehtaile, Mohrenkopf, Skiroute 1, Skiroute 1 Gaiskogel, Skiroute 2, Skiroute 2 Hohe Mut, Skiweg Balbach Kuehtaile, Wetterkreuz, Wetterkreuz Familie, WiesBerg-FreeStyle, Wunderteppich-Übungshang, Zirbenlift Sued (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: reachable from the base: 76 of 170 run pieces  
  not reachable: ['Alpenrosen', 'DreiSeen', 'Gaiskogel', 'Hoch Alter', 'Hohe Mut', 'Hohe Mut - Alpenrosen', 'KühTeppich-Übungshang', 'Schwarzmoos', "Skiweg Loisl's Schirm", 'Sonnenlift Skiweg', 'Sonnenlift Übungshang', 'StartBahn Skiweg', 'StartBahn-Übungshang Ost', 'StartBahn-Übungshang West', 'Tiroler Abfahrt', 'Wiesberg', 'unnamed#103', 'unnamed#114', 'unnamed#121', 'unnamed#122', 'unnamed#130', 'unnamed#131', 'unnamed#135', 'unnamed#136', 'unnamed#137', 'unnamed#138', 'unnamed#139', 'unnamed#140', 'unnamed#1
- info: 2 joins made automatically (look at the longest ones on the map)  
  Ochsengarten bottom ski 209 m; Sonnenlift (top) ski 114 m
- info: 4 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, no rating: 1, stub: 4
- info: change from the previous build: runs 172 -> 170, km 61.7 -> 61.0
- pass: ratings checked against the resort's own list  
  40 on the list, 51 matched, 2 corrected from OpenStreetMap
- pass: lifts on the resort's list: 27 of 27 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 runs have a moved line against the live map; 0 must go back
- pass: 4 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
