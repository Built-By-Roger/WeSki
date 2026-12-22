# Hochzillertal-Hochfügen (hochzillertal-hochfugen)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**174 runs (30 named, 80.7 km), 34 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #563462048: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Hochzillertal I, lift:Hochzillertal II, lift:Hochzillertal III, run:30326642, run:Stephan Eberharter Goldpiste (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 74 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1145433771, 1567 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1145433641, 1274 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1145433769, 1240 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1138005720, 681 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1138005718, 584 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 15 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 2, flat black: 1, stub: 5
- info: change from the previous build: runs 173 -> 174, km 80.6 -> 80.7
- info: the resort's outline relation/5675207 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  25 on the list, 49 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 179 of 179 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
