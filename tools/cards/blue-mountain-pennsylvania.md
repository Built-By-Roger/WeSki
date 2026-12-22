# Blue Mountain (blue-mountain-pennsylvania)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**41 runs (39 named, 17.8 km), 14 lifts. 2 things to look at.**

- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #44526208: photo-cut score 0.35 -> 0.19 does not rise by 0.05; joins changed: run:Lazy Mile, run:Tut's Lane, run:Upper Main Street
- **LOOK**: change from the previous build: runs 34 -> 41, named 33 -> 39, lifts 15 -> 14, km 16.3 -> 17.8  
  fewer lifts or named runs than before: compare before pushing
- info: 1 joins made automatically (look at the longest ones on the map)  
  School Hill ski 74 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  Scoliogeddon (1512156014, 414 m): hidden by hand: a mountain-bike trail that local skiers use (OpenStreetMap's own note says so); not on the resort's trail map; Shot 720 (1510578653, 70 m): hidden by hand: a short line OpenStreetMap notes as found by local skiers; not on the resort's trail map
- info: audit: lift missing: 1
- pass: ratings checked against the resort's own list  
  39 on the list, 63 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 12 of 12 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 43 of 43 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
