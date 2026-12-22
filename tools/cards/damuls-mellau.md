# Skigebiet Damüls-Mellau (damuls-mellau)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**132 runs (58 named, 74.9 km), 25 lifts. 3 things to look at.**

- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  2b - Rennstrecke: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Zilla (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 4 shown runs rated by guess  
  Funsloipe, Parallelslalom, Speed-Strecke (Geschwindigkeitsmessung)
- **LOOK**: 1 runs climb more than 12 m  
  Giebler Eck 16 m
- info: 9 joins made automatically (look at the longest ones on the map)  
  Halde bottom walk 93 m; None top walk 211 m; None bottom ski 128 m; None top ski 133 m; None bottom walk 127 m; Uga bottom ski 127 m; Funsloipe bottom ski 122 m; Dorfabfahrt Mellau bottom ski 111 m; Funsloipe ski 17 m
- info: 11 run pieces hidden (not on the resort's list and not a link)  
  Ragazer Blanken (1378748418, 2586 m): hidden by hand: OpenStreetMap's own tags call it an approximate freeride line (informal, backcountry); the resort shows no run there; (no name) (1456276230, 163 m): unnamed piece, not on the resort's list, not joined to it; (no name) (1459817767, 113 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1458266871, 32 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1569861929, 27 m): unnamed piece, not on t
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, lift missing: 1, no rating: 4, run climbs: 1, stub: 4
- info: same counts as the previous build
- info: the resort's outline relation/19792988 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  50 on the list, 69 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 28 of 28 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: reachable from the base: 143 of 143 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
