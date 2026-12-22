# Obersaxen (obersaxen)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**199 runs (46 named, 89.2 km), 19 lifts. 5 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Stein-Verbindung Stein-Kartitscha (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 3 runs have a moved line against the live map; 2 must go back  
  #484353991: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 75 m at most, more than 70 m (it may be the next run); joins changed: run:Stein - Untermatt, run:Untermatt - Miraniga; #835363518: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Valata (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 2 ratings changed against the live map  
  Piz Sezner-Vella: rating 0 -> 1 with no source and date in the official json "changes"
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: change from the previous build: runs 207 -> 199, named 49 -> 46, km 91.5 -> 89.2  
  fewer lifts or named runs than before: compare before pushing
- info: 8 joins made automatically (look at the longest ones on the map)  
  Piz Sezner-Vella bottom ski 50 m; None bottom ski 247 m; Wali - Miraniga (Waldweg) bottom ski 50 m; Wali - Miraniga (Waldweg) top ski 50 m; Piz Sezner - Vella top ski 50 m; Tegia Dado - Valata bottom ski 42 m; Plitschès - Cuolm Sura ski 46 m; Surcuolm - Valata ski 329 m
- info: 8 run pieces hidden (not on the resort's list and not a link)  
  Piz Mundaun / Hitzeggen - Triel (30975433, 1476 m): hidden by hand: OpenStreetMap's run 44: not on the resort's piste list (site or infosnow) and not on the 2024/25 trail map, which shows only 40a, 42 and 45 to Triel; (no name) (1308492546, 512 m): OpenStreetMap: backcountry, no name (not a resort run); Piz Mundaun - Triel (1037825852, 223 m): hidden by hand: the other OpenStreetMap piece of run 44 (see 'Piz Mundaun / Hitzeggen - Triel'); Plitschès - Sasolas (1036348826, 111 m): hidden by hand: 
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, no rating: 2, run missing: 5, stub: 1
- info: the resort's outline relation/9050227 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  45 on the list, 82 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 17 of 17 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 207 of 207 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
