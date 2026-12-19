# Tamarack (tamarack)

Built 2026-12-14 by tools/pipeline.py. Terrain: reused from the work folder.

**102 runs (75 named, 72.0 km), 7 lifts. 2 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Calle Ocho, En Fuego, Grand Finale, Next Up (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: reachable from the base: 101 of 103 run pieces  
  not reachable: ["Summer's Ridge", 'unnamed#1']
- info: 2 joins made automatically (look at the longest ones on the map)  
  South Of The Border ski 164 m; The Grove ski 65 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1356309570, 532 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 4, flat black: 4, run climbs: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  57 on the list, 76 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 7 of 7 on the map
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
