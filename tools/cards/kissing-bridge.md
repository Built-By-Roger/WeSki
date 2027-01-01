# Kissing Bridge (kissing-bridge)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**35 runs (35 named, 15.8 km), 8 lifts. 2 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Cruisers Corner, Freedom 35, Twist (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 10 joins made automatically (look at the longest ones on the map)  
  Rooster Run top ski 67 m; Twister Terrain Park bottom ski 47 m; North Shuttle bottom ski 43 m; Moment Of Truth bottom ski 93 m; Coal Chute bottom ski 110 m; Black Jack bottom ski 55 m; Crazy 8's top ski 43 m; Dealers Choice top ski 73 m; Glen "Woods" ski 174 m; Shindig ski 17 m
- info: audit: no rating: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  38 on the list, 57 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
