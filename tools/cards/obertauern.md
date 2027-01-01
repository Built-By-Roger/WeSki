# Obertauern (obertauern)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**249 runs (29 named, 70.6 km), 28 lifts. 3 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  25a Kirchbühellift, Kirchbühellift (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 runs have a moved line against the live map; 1 must go back  
  #1355734158: photo-cut score 0.41 -> 0.31 does not rise by 0.05
- **LOOK**: 2 shown runs rated by guess  
  (no name), Grünwaldkopf Osthang
- info: 5 joins made automatically (look at the longest ones on the map)  
  Monte Flu bottom walk 88 m; None top ski 62 m; None bottom ski 51 m; None bottom ski 126 m; Sonnenlift 1 ski 5 m
- info: 6 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1356042187, 764 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (473001229, 534 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1356042188, 402 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (31170347, 353 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (31015618, 195 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (200023906, 65 m): OpenStreetMap: backcountry, no name (not 
- info: audit: no rating: 8, stub: 12
- info: change from the previous build: runs 254 -> 249, km 71.3 -> 70.6
- info: the resort's outline relation/3165847 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  110 on the list, 33 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 26 of 26 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 255 of 255 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
