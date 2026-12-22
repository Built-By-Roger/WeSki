# Font-Romeu Pyrénées 2000, Font-Romeu (font-romeu-pyrenees-2000-font-romeu)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**74 runs (35 named, 35.8 km), 25 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 4 runs have a moved line against the live map; 4 must go back  
  #1343078209: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.95 -> 0.00: the new line follows the slope worse (the two signals disagree); joins changed: run:Belvédère bas, run:Liaison; #88196050: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Record; #117348067: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Colchiques, run:Primevères; #187376694: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:1342694765, run:1342694767, run:Perce Neige, run:Primevères (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Airelles Express (top) ski 120 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1343078224, 55 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: run missing: 1
- info: change from the previous build: runs 76 -> 74, km 36.1 -> 35.8
- info: the resort's outline relation/2946754 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  32 on the list, 56 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 75 of 75 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
