# Le Massif (le-massif)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**85 runs (59 named, 50.7 km), 9 lifts. 4 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  La Pellerin (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 3 runs have a moved line against the live map; 3 must go back  
  #198651520: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:La Bouchard, run:La Desjardins; #397900876: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #397900879: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:L'Ancienne (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 12 shown runs rated by guess  
  (no name), Accès A, Accès B, Accès D, ClubMed Ski In
- **LOOK**: 1 new lifts to review (no listed run at the top, or no listed terrain at the bottom)  
  Téléski secteur débutant base (1373769132, surface, 350 m): no run on the resort's list starts at its top
- info: 6 joins made automatically (look at the longest ones on the map)  
  La Dominique Maltais top ski 150 m; La Charlevoix (Haut) top walk 90 m; ClubMed Ski In bottom ski 87 m; La Tremblay ski 132 m; unnamed#16 ski 16 m; Accès B ski 17 m
- info: audit: lift missing: 4, no rating: 18
- info: change from the previous build: km 50.8 -> 50.7
- pass: ratings checked against the resort's own list  
  50 on the list, 90 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 8 of 8 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 85 of 85 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
