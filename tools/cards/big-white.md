# Big White (big-white)

Built 2026-12-14 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**128 runs (106 named, 99.2 km), 16 lifts. 4 things to look at.**

- **LOOK**: 5 runs on the resort's list are not on the map  
  Home Run, Loose Moose Lodge, Rocket Easy Out, The General, Woodpecker (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 12 of 17 on the map  
  MISSING: Frosty Flyer, Moose Mover, Polar Passage, Tiny Tracks. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained) Small lifts not on the map: Tube Carpet
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Ogo Slow 14 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Magic Carpet 2.0 (bottom) ski 146 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1320020204, 31 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, no rating: 1, run climbs: 1, stub: 2
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  94 on the list, 145 matched, 0 corrected from OpenStreetMap
- pass: reachable from the base: 129 of 129 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
