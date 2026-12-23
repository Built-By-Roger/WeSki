# Hemavan (hemavan)

Built 2026-12-22 by tools/pipeline.py. Terrain: copernicus.

**54 runs (37 named, 43.7 km), 10 lifts. 2 things to look at.**

- **LOOK**: 7 runs on the resort's list are not on the map  
  Bäckravinen, Direkten, Kungspassagen, Myrstigen, Ripslaget, Snedspåret, Videstigen (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 6 runs have a moved line against the live map; 5 must go back  
  Snobben: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Woodstock; Sytervyn: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 856 m at most, more than 70 m (it may be the next run); joins changed: lift:Syterliften, run:Snobben; Jungfrurännan: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Kungsliften, run:Mortsen; Mortsen: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 97 m at most, more than 70 m (it may be the next run); joins changed: lift:Kungsliften; Träningspasset: no photo-cut sc (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom walk 167 m; Transportsträcka bottom walk 223 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1360833546, 185 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: change from the previous build: runs 47 -> 54, named 32 -> 37, lifts 9 -> 10, km 38.1 -> 43.7
- pass: ratings checked against the resort's own list  
  40 on the list, 36 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 10 of 10 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 55 of 55 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
