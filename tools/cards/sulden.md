# Sulden (sulden)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**49 runs (21 named, 37.1 km), 11 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  11 Marlet 77 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, run climbs: 1, run missing: 1
- info: same counts as the previous build
- info: the resort's outline relation/11683931 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  20 on the list, 22 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 49 of 49 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
