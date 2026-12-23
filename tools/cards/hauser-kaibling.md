# Hauser Kaibling (hauser-kaibling)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**51 runs (20 named, 30.0 km), 11 lifts. 2 things to look at.**

- **LOOK**: 5 runs on the resort's list are not on the map  
  2B, 2C, 2D, 3D, 6B (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: change from the previous build: runs 52 -> 51, named 21 -> 20, km 30.7 -> 30.0  
  fewer lifts or named runs than before: compare before pushing
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 60 m; None bottom ski 149 m; Skiweg Markt Haus top ski 108 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  Skiroute 9 (1483885716, 694 m): hidden by hand: on neither of the resort's two current maps; (no name) (449605632, 159 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1483889207, 61 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: lift missing: 2, run climbs: 1, stub: 2
- info: --offline: the resort reaches past the local OpenStreetMap extract; rebuild online to widen it
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  20 on the list, 46 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 12 of 12 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 54 of 54 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
