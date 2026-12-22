# Airolo Pesciüm (airolo-pescium)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**31 runs (20 named, 20.8 km), 8 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 2 joins made automatically (look at the longest ones on the map)  
  (01) Ravina-Airolo bottom ski 78 m; (01) Ravina-Airolo top ski 78 m
- info: same counts as the previous build
- info: the resort's outline relation/9053669 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  20 on the list, 32 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 31 of 31 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
