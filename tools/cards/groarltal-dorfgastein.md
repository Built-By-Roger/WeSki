# Großarltal-Dorfgastein (groarltal-dorfgastein)

Built 2026-12-22 by tools/pipeline.py. Terrain: not rebuilt (--checks-only).

**112 runs (39 named, 55.3 km), 20 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  Gletscherabfahrt 36 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1125871842, 37 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: lift missing: 1, no rating: 1, run climbs: 2, stub: 2
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  34 on the list, 47 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
