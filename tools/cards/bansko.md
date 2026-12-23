# Bansko (bansko)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**44 runs (18 named, 30.3 km), 19 lifts. 2 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Коларски, Тодорка, Църна могила (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 6 shown runs rated by guess  
  Ski Road 1, Ski Road 1A, Ski Road 1a, Ski Road 2
- info: 5 joins made automatically (look at the longest ones on the map)  
  Ski Road 1 bottom ski 70 m; Ski Road 1a top walk 164 m; Ski Road 1a ski 286 m; Ski Road 1A walk 93 m; Banderischka Polyana (top) ski 132 m
- info: 6 lifts flagged for review were already on the previous build (checked then)
- info: audit: run climbs: 2, stub: 2
- info: same counts as the previous build
- info: --offline: lifts on the resort's list not found nearby (Chalin Valog-Bunderishka Polyana, Kolarski, Mosta, Banderitza 1, Banderitza 2, Shiligarnik, Todorka); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  13 on the list, 16 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 15 of 15 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 44 of 44 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
