# Horseshoe Valley (horseshoe-valley)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**26 runs (25 named, 8.4 km), 7 lifts. 1 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Hungry Hollow, Ponyback (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Roundup bottom ski 66 m; Pinto ski 5 m
- info: audit: no rating: 1
- info: same counts as the previous build
- info: --offline: lifts on the resort's list not found nearby (Snow School Express); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  26 on the list, 36 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 6 of 6 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
