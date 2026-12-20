# Serre-Chevalier (serre-chevalier)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**280 runs (110 named, 151.6 km), 70 lifts. 4 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Arthur Bouchet, Chambran, Michel Canac, Traverse Mioumiou (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 4 runs have a moved line against the live map; 4 must go back  
  #656001617: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #664365147: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Combes, run:Eftanis; #1475045710: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Grand Serre; #1474495745: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: change from the previous build: runs 287 -> 280, named 113 -> 110, km 153.7 -> 151.6  
  fewer lifts or named runs than before: compare before pushing
- info: 5 joins made automatically (look at the longest ones on the map)  
  Vallons bottom ski 40 m; None top ski 122 m; None bottom ski 47 m; Haut 1 (bottom) ski 145 m; Haut 2 (bottom) ski 148 m
- info: 11 run pieces hidden (not on the resort's list and not a link)  
  Cabane du Berger (1097688815, 427 m): hidden by hand: an OpenStreetMap off-piste area (backcountry) below the Col du Prorel; not a run on the resort's 2026-27 map; (no name) (664357709, 149 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (660180511, 68 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1097688810, 58 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1104039696, 47 m): unnamed piece, not on the resor
- info: 6 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 6, run missing: 6, stub: 5
- info: the resort's outline relation/3160540 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  93 on the list, 137 matched, 1 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 291 of 291 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
