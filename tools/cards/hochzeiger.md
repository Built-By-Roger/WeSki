# Hochzeiger (hochzeiger)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**63 runs (21 named, 36.5 km), 9 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #47994477: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:47994479, run:Kalbenalm-Abfahrt (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 6 shown runs rated by guess  
  (no name), Panorama-Abfahrt, Rennpiste, zur Panoramabahn, zur Stalderhütte, zur Talabfahrt
- info: 1 joins made automatically (look at the longest ones on the map)  
  Zirbenfall-Abfahrt ski 12 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1013375736, 721 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: change from the previous build: runs 64 -> 63, km 36.6 -> 36.5
- pass: ratings checked against the resort's own list  
  16 on the list, 29 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 64 of 64 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
