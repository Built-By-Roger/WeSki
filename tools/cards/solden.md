# Sölden (solden)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**181 runs (61 named, 107.3 km), 37 lifts. 2 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  5a, 60, 63, 80 (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 168 runs have a moved line against the live map; 168 must go back  
  38: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; 38: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:38; 39: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; 38: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.19 -> 0.09: the new line follows the slope worse (the two signals disagree); adds uphill: climbs 0 m -> 5 m; 40: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.85 -> 0.72: the new line follows the slope worse (the two signals disagree);  (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 4 joins made automatically (look at the longest ones on the map)  
  6 bottom ski 42 m; 6 top ski 42 m; Skitunnel walk 73 m; 30 ski 7 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  4 / 5 (440291567, 347 m): hidden by hand: an OpenStreetMap piste area outline named '4 / 5': runs 4 and 5 are already drawn as lines (it doubled run 5); 1a (317826051, 286 m): hidden by hand: an OpenStreetMap piste area outline named 1a but tagged ref 1b and easy: the outline of run 1b, whose line is already drawn (it doubled 1b, rated black from the name)
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: run climbs: 4, run missing: 2, run uphill: 1, stub: 9
- info: change from the previous build: runs 176 -> 181, named 60 -> 61
- info: the resort's outline relation/15961562 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  59 on the list, 63 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 30 of 30 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 183 of 183 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
