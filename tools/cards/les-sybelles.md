# Les Sybelles (les-sybelles)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**235 runs (128 named, 152.9 km), 73 lifts. 4 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 3 runs have a moved line against the live map; 3 must go back  
  #1227736743: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Petite Verdette; #723789607: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.49 -> 0.32: the new line follows the slope worse (the two signals disagree); #248115837: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Marmottes, run:La Chavonnerie (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 ratings changed against the live map  
  Apollon: rating 0 -> 1 with no source and date in the official json "changes"
- **LOOK**: change from the previous build: runs 244 -> 235, named 132 -> 128, km 160.8 -> 152.9  
  fewer lifts or named runs than before: compare before pushing
- info: 5 joins made automatically (look at the longest ones on the map)  
  Hors Piste de La Turraz top walk 239 m; Hors Piste de La Turraz bottom ski 234 m; Hors Piste les Roches bottom ski 169 m; unnamed#74 ski 19 m; Hors piste des Sanières ski 259 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  Hors Piste de La Turraz (554527636, 2292 m): hidden by hand: off-piste route that OpenStreetMap draws between Le Corbier and Saint-Jean-d'Arves; the resort marks no off-piste routes there; Hors piste des Sanières (554527632, 2268 m): hidden by hand: off-piste route that OpenStreetMap draws between Le Corbier and Saint-Jean-d'Arves; the resort marks no off-piste routes there; Hors Piste les Roches (554527633, 1660 m): hidden by hand: off-piste route that OpenStreetMap draws between Le Corbier and
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 6, run missing: 2, stub: 1
- info: the resort's outline relation/6960124 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  116 on the list, 190 matched, 1 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 240 of 240 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
