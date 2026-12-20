# Sugar Bowl (sugar-bowl)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**116 runs (105 named, 47.9 km), 13 lifts. 3 things to look at.**

- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  South Bowl Road: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Turn Roger: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: reachable from the base: 120 of 123 run pieces  
  not reachable: ['South Bowl Road', 'St. Pauli', 'Turn Roger']
- **LOOK**: change from the previous build: runs 119 -> 116, named 111 -> 105, km 48.4 -> 47.9  
  fewer lifts or named runs than before: compare before pushing
- info: 3 named runs are hidden on one plain-text source  
  South Bowl Road, Turn Roger, Duck's Quack
- info: 21 joins made automatically (look at the longest ones on the map)  
  The Other One top ski 62 m; None top ski 77 m; Beyond Gully bottom ski 87 m; Boundary Bowl top walk 84 m; The Palisades top walk 89 m; The Palisades top walk 85 m; The Palisades bottom ski 38 m; The Palisades top ski 112 m; The Palisades bottom ski 115 m; Turn Roger top walk 65 m; St. Pauli top ski 65 m; Lonesome Pine bottom ski 39 m; Lower Mactavish bottom ski 39 m; Hari-Kari Gully top ski 98 m; Judah Bowl top ski 55 m; None top ski 115 m; Railroad Run top walk 161 m; Railroad Run bottom ski 43 m; Crow's Face bottom ski 95 m; Hidden Gully ski 43 m; Village Gondola (bottom) ski 118 m
- info: 7 run pieces hidden (not on the resort's list and not a link)  
  South Bowl Road (879912959, 1287 m): hidden by hand: north of the Village, off the 2025 trail map; no lift reaches it and it leads to no lift (OpenStreetMap only); (no name) (1474498005, 503 m): unnamed piece, not on the resort's list, leads nowhere on it; Turn Roger (879912961, 391 m): hidden by hand: beside South Bowl Road north of the Village, off the 2025 trail map; no lift reaches it (OpenStreetMap only); Beyond Gully (1474527478, 323 m): hidden by hand: named only in OpenStreetMap (tagged 
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, lift missing: 3, no rating: 1, run missing: 5
- pass: ratings checked against the resort's own list  
  96 on the list, 168 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 12 of 12 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
