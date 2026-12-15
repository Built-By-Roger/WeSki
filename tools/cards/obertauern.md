# Obertauern (obertauern)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**249 runs (29 named, 70.6 km), 28 lifts. 3 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  12a Angerbahn, 25a Kirchbühellift, Angerbahn, Kirchbühellift (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 shown runs rated by guess  
  (no name), Grünwaldkopf Osthang
- info: 5 joins made automatically (look at the longest ones on the map)  
  Monte Flu bottom walk 88 m; None top ski 62 m; None bottom ski 51 m; None bottom ski 126 m; Sonnenlift 1 ski 5 m
- info: 6 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1356042187, 764 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (473001229, 534 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1356042188, 402 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (31170347, 353 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (31015618, 195 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (200023906, 65 m): OpenStreetMap: backcountry, no name (not 
- info: audit: no rating: 8, stub: 12
- info: change from the previous build: runs 258 -> 249, km 71.4 -> 70.6
- info: the resort's outline relation/3165847 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  110 on the list, 32 matched, 0 corrected from OpenStreetMap
- pass: reachable from the base: 255 of 255 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
