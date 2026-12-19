# Lachtal (lachtal)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**58 runs (23 named, 25.2 km), 10 lifts. 3 things to look at.**

- **LOOK**: 11 runs on the resort's list are not on the map  
  1 Skiroute Großlachtal, 13 Hirzmann, 1a Skiweg Schönberg-Lachtal, 1b Grossa Abfahrt, 2b Skiweg Kleinhebert, Grossa Abfahrt, Hirzmann, Kinder Lachtal, Skiroute Großlachtal, Skiweg Kleinhebert, Skiweg Schönberg-Lachtal (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1234737378, 18 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: flat black: 1, no rating: 7, stub: 5
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  48 on the list, 26 matched, 0 corrected from OpenStreetMap
- pass: reachable from the base: 59 of 59 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
