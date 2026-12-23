# Station du Col de Rousset (du-col-de-rousset)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**32 runs (21 named, 15.1 km), 9 lifts. 2 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  Abreuvoir, Bambi, Le Boulevard, Ourson, Panoramique, Échelette (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 2 joins made automatically (look at the longest ones on the map)  
  Parking bottom ski 181 m; Mouflon bottom ski 78 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (549043661, 339 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: stub: 2
- info: change from the previous build: runs 31 -> 32, named 20 -> 21, km 14.4 -> 15.1
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  26 on the list, 28 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 33 of 33 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
