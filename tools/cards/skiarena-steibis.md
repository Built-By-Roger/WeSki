# Skiarena Steibis (skiarena-steibis)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**36 runs (6 named, 16.3 km), 14 lifts. 3 things to look at.**

- **LOOK**: 12 runs on the resort's list are not on the map  
  Birkenhang, Bärenloch, Fuchskar, Gleitweg zum Hohenegg - Muldenabfahrt, Hohenegg, Imberg - Langholz, Imbiliftabfahrt, Nordlift, Skiroute 13, Skiroute 14, Tellerliftabfahrt, zum Nordlift (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  Zum Kirchhang 16 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 39 m
- info: 7 lifts flagged for review were already on the previous build (checked then)
- info: audit: run climbs: 3
- info: same counts as the previous build
- info: the resort's outline relation/14359225 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  18 on the list, 9 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 36 of 36 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
