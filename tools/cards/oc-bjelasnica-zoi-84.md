# OC Bjelašnica ZOI '84 (oc-bjelasnica-zoi-84)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**31 runs (19 named, 15.8 km), 9 lifts. 3 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Heliodrom, Kolijevka/Spojna, Trening staza/Donja (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Olimpijski spust /Vrh top walk 83 m; unnamed#28 ski 68 m
- info: audit: no rating: 3
- info: same counts as the previous build
- info: the resort's outline relation/3908636 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  22 on the list, 34 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: reachable from the base: 31 of 31 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
