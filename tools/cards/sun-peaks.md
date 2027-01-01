# Sun Peaks (sun-peaks)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**233 runs (170 named, 158.3 km), 13 lifts. 4 things to look at.**

- **LOOK**: 9 runs have a moved line against the live map; 8 must go back  
  The Goat: tree run (no visible cut): not moved on photo evidence; no order list says it is wrong: keep the old line; #1121909132: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #1177315569: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Roller Coaster; #1177592890: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Trans Canada; Sun Catcher: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 632 m at most, more than 70 m (it may be the next run); joins changed: run:Homesteader, run:Sundance; #117595 (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Sunburst Connector to 5 Mile Road
- **LOOK**: 2 runs climb more than 12 m  
  Burfield Return 24 m; Home Run 17 m
- **LOOK**: change from the previous build: runs 245 -> 233, named 174 -> 170, km 160.7 -> 158.3  
  fewer lifts or named runs than before: compare before pushing
- info: 9 joins made automatically (look at the longest ones on the map)  
  Skunk top walk 159 m; Back in Time bottom ski 38 m; Fairways Ski Back bottom walk 89 m; Back in Time top ski 38 m; Mid-Mountain top walk 136 m; Sunburst Connector to 5 Mile Road bottom ski 54 m; Ski to Pinetree Chalet bottom walk 125 m; None bottom walk 169 m; Centre-East Village Path top ski 211 m
- info: 9 run pieces hidden (not on the resort's list and not a link)  
  Blazer Glades (1178098867, 708 m): hidden by hand: named glade in OpenStreetMap (beside Blazer); not on the resort's 2026-27 map, whose 16 numbered glades do not include it, nor on its trail status page; Challenger Glades (1178206873, 529 m): hidden by hand: named glade in OpenStreetMap (beside Challenger); not on the resort's 2026-27 map, whose 16 numbered glades do not include it, nor on its trail status page; Runaway Lane Glades (1178098875, 508 m): hidden by hand: named glade in OpenStreetMa
- info: audit: flat black: 2, no rating: 6, run climbs: 4, run missing: 3, stub: 1
- pass: ratings checked against the resort's own list  
  127 on the list, 209 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 13 of 13 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 242 of 242 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
