# Trysil (trysil)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**172 runs (80 named, 97.0 km), 39 lifts. 5 things to look at.**

- **LOOK**: 7 runs on the resort's list are not on the map  
  17, 24, 25, 26, 60, 81, Eventyr (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 4 runs have a moved line against the live map; 3 must go back  
  #1481947927: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:72; #1493151411: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:S3 Valleheisen, run:2, run:5; #1481580494: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:10, run:14, run:394543086, run:78 (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Transport
- **LOOK**: reachable from the base: 181 of 183 run pieces  
  not reachable: ['67', 'unnamed#149']
- info: 7 joins made automatically (look at the longest ones on the map)  
  None bottom ski 58 m; None top ski 39 m; 53 ski 6 m; 50 ski 77 m; 80 ski 71 m; unnamed#153 ski 390 m; L2 ski 261 m
- info: 11 run pieces hidden (not on the resort's list and not a link)  
  (no name) (775786766, 545 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (31185272, 384 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (775786765, 257 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1482947458, 77 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1555042752, 66 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1494403528, 60 m): unnamed piece, not on the resort's list, 
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 2, no rating: 3, stub: 2
- info: change from the previous build: runs 181 -> 172, km 97.6 -> 97.0
- pass: ratings checked against the resort's own list  
  81 on the list, 77 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
