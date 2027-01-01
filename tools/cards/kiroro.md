# キロロリゾート, Kiroro (kiroro)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**41 runs (24 named, 25.5 km), 9 lifts. 2 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Center C (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: change from the previous build: lifts 10 -> 9  
  fewer lifts or named runs than before: compare before pushing
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 43 m; None bottom ski 46 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (327030392, 57 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (327058120, 46 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: lift missing: 1
- info: --offline: lifts on the resort's list not found nearby (Kiroro Gondola, Gateway Express, Asari No2 Express, Yoichi No1 Express, Yoichi No2 Lift, Center Express, Nagamine No1 Express, Nagamine No2 Express, Family LIft); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  24 on the list, 46 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 9 of 9 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 43 of 43 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
