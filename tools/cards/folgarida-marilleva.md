# Folgarida-Marilleva (folgarida-marilleva)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**97 runs (41 named, 41.6 km), 26 lifts. 4 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 5 runs have a moved line against the live map; 2 must go back  
  #50847863: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Malghet Aut - 1, lift:Malghet Aut - 2, run:Bamby, run:Malghet Aut 1, run:Malghet Aut 2; #662321155: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.41 -> 0.27: the new line follows the slope worse (the two signals disagree); joins changed: run:Bamby (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 3 ratings changed against the live map  
  Belvedere: rating 1 -> 0 with no source and date in the official json "changes"
- **LOOK**: 1 shown runs rated by guess  
  Snowpark Marilleva Val Panciana
- info: 3 joins made automatically (look at the longest ones on the map)  
  Azzurra bottom ski 51 m; Azzurra top ski 51 m; unnamed#15 ski 49 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (907693544, 72 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, no rating: 2, run climbs: 1, run missing: 1, stub: 1
- info: change from the previous build: runs 94 -> 97, named 40 -> 41, km 41.1 -> 41.6
- pass: ratings checked against the resort's own list  
  34 on the list, 53 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 98 of 98 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
