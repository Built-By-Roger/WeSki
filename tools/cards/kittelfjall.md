# Kittelfjäll (kittelfjall)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**49 runs (32 named, 27.1 km), 5 lifts. 2 things to look at.**

- **LOOK**: 5 runs on the resort's list are not on the map  
  B-E's Löpa, Borkaskogen, Doc Isac's, Pölsas, Vitterskogen (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 4 joins made automatically (look at the longest ones on the map)  
  Transport bottom ski 116 m; Släpp 1 top ski 65 m; Majbacken bottom ski 228 m; Transport ski 194 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1110121921, 220 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1110121922, 85 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  36 on the list, 45 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 51 of 51 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
