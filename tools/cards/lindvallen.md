# Lindvallen (lindvallen)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**83 runs (50 named, 48.2 km), 54 lifts. 3 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Gustav, Lelle (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 42 of 43 on the map  
  MISSING: Kaninen. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: 3 runs have a moved line against the live map; 3 must go back  
  Jenny: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Per: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 96 m at most, more than 70 m (it may be the next run); joins changed: lift:Pingvinen; Skidväg: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Per (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Skidväg top ski 39 m; Funride top ski 96 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1498304076, 442 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 5 lifts flagged for review were already on the previous build (checked then)
- info: change from the previous build: runs 78 -> 83, named 45 -> 50, km 46.9 -> 48.2
- pass: ratings checked against the resort's own list  
  50 on the list, 51 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 84 of 84 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
