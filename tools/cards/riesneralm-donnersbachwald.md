# Riesneralm - Donnersbachwald (riesneralm-donnersbachwald)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**47 runs (16 named, 25.8 km), 8 lifts. 2 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Buckelpiste, CROSS RIDE TRACK, Die Rennpiste, Panorama-Talabfahrt (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (336971364, 129 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 2
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  18 on the list, 23 matched, 0 corrected from OpenStreetMap
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 48 of 48 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
