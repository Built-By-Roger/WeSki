# Serre-Chevalier (serre-chevalier)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**280 runs (114 named, 152.0 km), 70 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 4 runs have a moved line against the live map; 4 must go back  
  #656001617: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #664365147: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Combes, run:Eftanis; #1475045710: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Grand Serre; #1474495745: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Vallons bottom ski 40 m; None top ski 122 m; None bottom ski 47 m; Haut 1 (bottom) ski 145 m; Haut 2 (bottom) ski 148 m
- info: 9 run pieces hidden (not on the resort's list and not a link)  
  (no name) (664357709, 149 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (660180511, 68 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1104039696, 47 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1097738817, 47 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1475234244, 40 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1475568453, 24 m): unnamed pie
- info: 5 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 6, run missing: 5, stub: 5
- info: change from the previous build: runs 287 -> 280, named 113 -> 114, km 153.7 -> 152.0
- info: the resort's outline relation/3160540 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  93 on the list, 144 matched, 1 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 289 of 289 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
