# Cherry Peak (cherry-peak)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**51 runs (41 named, 15.3 km), 4 lifts. 2 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Bentley Bypass (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: reachable from the base: 49 of 51 run pieces  
  not reachable: ['Half the Work', 'Worth the Work']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Worth the Work bottom ski 41 m; Fracture Zone Bowl top ski 57 m; Boulder Crest top ski 82 m; Half the Work top ski 190 m
- info: audit: stub: 1
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  27 on the list, 39 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 4 of 4 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
