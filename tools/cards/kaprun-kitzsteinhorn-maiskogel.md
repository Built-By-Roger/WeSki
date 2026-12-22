# Kaprun - Kitzsteinhorn/Maiskogel (kaprun-kitzsteinhorn-maiskogel)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**88 runs (22 named, 48.3 km), 22 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1354969553, 56 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 8 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- info: the resort's outline relation/14346576 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  15 on the list, 24 matched, 1 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 89 of 89 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
