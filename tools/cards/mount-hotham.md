# Mount Hotham (mount-hotham)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**120 runs (105 named, 44.7 km), 14 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #778208585: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Blue Ribbon Trail, run:Hacker's Horror, run:Playground Trail (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 2 runs climb more than 12 m  
  Golden Point 31 m; To Spargo's And One Tree Hill 13 m
- info: 7 joins made automatically (look at the longest ones on the map)  
  Sun Run bottom ski 45 m; CSIR Trail top walk 63 m; McColls top ski 56 m; Frosty Drop top walk 93 m; Frosty Drop ski 380 m; Davenport Access ski 277 m; Roadrunner to Loch ski 155 m
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 3, run climbs: 2
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  51 on the list, 78 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 120 of 120 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
