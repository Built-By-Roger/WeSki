# Eaglecrest (eaglecrest)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**39 runs (39 named, 18.3 km), 3 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 4 shown runs rated by guess  
  Benches Glades, Hilda Glades, Super G, Troll Glades
- **LOOK**: reachable from the base: 35 of 39 run pieces  
  not reachable: ['Dolly Varden', 'Muskeg', 'Platter Chutes', 'Stickleback']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Hilda Glades bottom walk 326 m; East Bowl Chutes walk 170 m; Drifter ski 127 m; East Bowl Chutes ski 146 m
- info: audit: lift missing: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  35 on the list, 49 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
