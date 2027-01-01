# Hochkar (hochkar)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**49 runs (27 named, 19.1 km), 9 lifts. 2 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  1.1, 5.1, 5a.1, 6.1, 7a.1, 9.1 (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 60 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1344800753, 597 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1344800752, 555 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1344800754, 181 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (561686116, 179 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 3, stub: 1
- info: change from the previous build: runs 47 -> 49, km 18.9 -> 19.1
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  27 on the list, 60 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 9 of 9 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
