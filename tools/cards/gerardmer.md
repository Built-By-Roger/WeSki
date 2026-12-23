# Gérardmer (gerardmer)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**59 runs (21 named, 22.6 km), 18 lifts. 3 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Front de neige petite Mauselaine, Le Cabri (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: change from the previous build: runs 68 -> 59, km 22.8 -> 22.6  
  fewer lifts or named runs than before: compare before pushing
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1040073097, 38 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1040073096, 24 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 14, run missing: 1, stub: 5
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  22 on the list, 37 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 17 of 17 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 61 of 61 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
