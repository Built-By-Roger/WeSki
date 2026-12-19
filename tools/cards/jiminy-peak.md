# Jiminy Peak (jiminy-peak)

Built 2026-12-19 by tools/pipeline.py. Terrain: reused from the work folder.

**45 runs (45 named, 18.9 km), 8 lifts. 1 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Chipmunk, Kimber's Way, Race Arena (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Grand Slam bottom ski 39 m; Left Bank bottom ski 39 m
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  47 on the list, 68 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 9 of 9 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
