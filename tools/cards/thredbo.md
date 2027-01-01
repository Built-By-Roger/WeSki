# Thredbo (thredbo)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**103 runs (75 named, 57.8 km), 15 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 ratings changed against the live map  
  The Traverse (To Cruiser): rating 1 -> 0 with no source and date in the official json "changes"; Upper Traverse: rating 1 -> 2 with no source and date in the official json "changes"
- info: 4 joins made automatically (look at the longest ones on the map)  
  Golf Course Bowl Entry (Upper) bottom ski 186 m; Golf Course Exit Run top ski 214 m; Golf Course Bowl Entry (Lower) bottom walk 101 m; Golf Course Bowl ski 279 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (822605030, 250 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (822573855, 57 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, lift missing: 1, no rating: 1, run missing: 10
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  54 on the list, 92 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 105 of 105 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
