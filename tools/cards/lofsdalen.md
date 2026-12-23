# Lofsdalen (lofsdalen)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**31 runs (24 named, 26.5 km), 10 lifts. 1 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Parken (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Skicross top walk 176 m; None bottom ski 99 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (480811471, 147 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: same counts as the previous build
- info: --offline: lifts on the resort's list not found nearby (Magic carpet); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  25 on the list, 28 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 10 of 10 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 32 of 32 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
