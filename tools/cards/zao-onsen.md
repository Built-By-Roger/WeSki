# 蔵王温泉スキー場, Zao Onsen (zao-onsen)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**88 runs (15 named, 39.9 km), 35 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 129 m; unnamed#29 ski 13 m
- info: 29 lifts flagged for review were already on the previous build (checked then)
- info: audit: run climbs: 2
- info: change from the previous build: named 11 -> 15
- pass: ratings checked against the resort's own list  
  11 on the list, 13 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 88 of 88 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
