# Mount St. Louis Moonstone (mount-st-louis-moonstone)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**41 runs (41 named, 15.5 km), 10 lifts. 1 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Butternut Slope, Novice Slope (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 2 joins made automatically (look at the longest ones on the map)  
  T-Bar Alley top ski 40 m; Stretcher ski 45 m
- info: same counts as the previous build
- info: --offline: lifts on the resort's list not found nearby (Butternut Carpet Lift); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  38 on the list, 58 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 10 of 11 on the map  
   Small lifts not on the map: Butternut Carpet Lift
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 41 of 41 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
