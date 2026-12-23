# Goldeck (goldeck)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**41 runs (24 named, 25.0 km), 8 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 5 shown runs rated by guess  
  11 Green Run, 3a Mostweg, Bärnbissabfahrt, Skiroute, Verbindung Übungslift 2 - Übungslift1
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1418401671, 841 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1
- info: change from the previous build: runs 44 -> 41, km 25.2 -> 25.0
- pass: ratings checked against the resort's own list  
  19 on the list, 25 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: reachable from the base: 42 of 42 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
