# Ski Area Alpe Lusia (alpe-lusia)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**41 runs (25 named, 26.7 km), 9 lifts. 1 things to look at.**

- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #1105185570: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.57 -> 0.41: the new line follows the slope worse (the two signals disagree); joins changed: run:1105185571, run:Fiamme Oro I, run:Fiamme Oro II (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 6 joins made automatically (look at the longest ones on the map)  
  Discesa sci principianti top ski 51 m; Fiamme Oro I bottom ski 46 m; None top ski 46 m; raccordo Cune bottom ski 49 m; None bottom ski 53 m; None top ski 40 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (199275476, 354 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1035806384, 139 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1035808959, 57 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1035749898, 38 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1035749260, 37 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: run missing: 1
- info: change from the previous build: runs 43 -> 41, km 26.8 -> 26.7
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  20 on the list, 34 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 8 of 8 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 46 of 46 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
