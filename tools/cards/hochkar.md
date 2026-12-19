# Hochkar (hochkar)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**49 runs (27 named, 18.9 km), 9 lifts. 3 things to look at.**

- **LOOK**: 16 runs on the resort's list are not on the map  
  0c Kinderland, 1.1 Familienabfahrt (unterer Teil), 3 Skiweg, 5 Häsingabfahrt, 5.1 Häsing (unterer Teil), 5a.1 Häsing Autobahn, 5b Skiweg, 6.1 Standardabfahrt Stützenhang (unterer Teil), 7a.1 Draxlerlochabfahrt (unterer Teil), 7b Skiweg, 9.1 Leckerplanabfahrt (unterer Teil), 9a Freeride Piste (unpräpariert), Freeride Piste (unpräpariert), Häsingabfahrt, Kinderland, Skiweg (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 60 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1344800753, 597 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1344800752, 555 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1344800754, 181 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (561686116, 179 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1347541210, 96 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: flat black: 1, no rating: 3, stub: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  50 on the list, 33 matched, 0 corrected from OpenStreetMap
- pass: reachable from the base: 54 of 54 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
