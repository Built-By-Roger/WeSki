# Roundtop Mountain (roundtop-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**26 runs (20 named, 7.5 km), 9 lifts. 2 things to look at.**

- **LOOK**: 4 runs have a moved line against the live map; 4 must go back  
  Upper Lafayette's Leap: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Minuteman: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Upper Exhibition: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; Bunker Hill: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: change from the previous build: runs 27 -> 26, named 21 -> 20, km 7.6 -> 7.5  
  fewer lifts or named runs than before: compare before pushing
- info: 1 joins made automatically (look at the longest ones on the map)  
  Fanny Hill ski 3 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (153784273, 60 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: no rating: 1
- pass: ratings checked against the resort's own list  
  19 on the list, 30 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 9 of 9 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 27 of 27 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
