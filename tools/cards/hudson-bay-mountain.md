# Hudson Bay Mountain (hudson-bay-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**46 runs (40 named, 43.4 km), 4 lifts. 1 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  Bob's Your Uncle, Seven Sisters Glades, Smoke Chaser, Trail to Town, Twinkle Bowl, Whitefang (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: audit: dead end: 1
- info: same counts as the previous build
- info: --offline: lifts on the resort's list not found nearby (Rug Rat Carpet Lift); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  45 on the list, 59 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 3 of 4 on the map  
   Small lifts not on the map: Rug Rat Carpet Lift
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 46 of 46 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
