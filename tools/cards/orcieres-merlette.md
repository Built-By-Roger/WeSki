# Orcières Merlette (orcieres-merlette)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**99 runs (41 named, 48.9 km), 26 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 6 joins made automatically (look at the longest ones on the map)  
  Les Provençaux top ski 72 m; Montagnou top ski 46 m; Camille Ricou bottom ski 67 m; Botte Croze ski 80 m; Snowpark (bottom) ski 132 m; Fontainon (top) ski 128 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (243708304, 255 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1158606784, 28 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1157443167, 24 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: stub: 3
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  38 on the list, 67 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 102 of 102 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
