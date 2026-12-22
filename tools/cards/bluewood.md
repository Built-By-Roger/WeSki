# Bluewood (bluewood)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**41 runs (36 named, 21.7 km), 4 lifts. 2 things to look at.**

- **LOOK**: 1 runs climb more than 12 m  
  Vinter's Ridge 15 m
- **LOOK**: change from the previous build: named 37 -> 36, km 22.2 -> 21.7  
  fewer lifts or named runs than before: compare before pushing
- info: 7 joins made automatically (look at the longest ones on the map)  
  None top walk 120 m; None top walk 225 m; None top ski 159 m; Vinter Bowl top ski 80 m; Vinters 1 top walk 118 m; Vinter's Ridge walk 178 m; unnamed#35 ski 230 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1282016586, 713 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1282020023, 704 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: flat black: 1, run climbs: 1
- info: the resort's outline relation/4780217 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  22 on the list, 33 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 3 of 3 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 43 of 43 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
