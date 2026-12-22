# Kaprun - Kitzsteinhorn/Maiskogel (kaprun-kitzsteinhorn-maiskogel)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**85 runs (22 named, 48.1 km), 21 lifts. 2 things to look at.**

- **LOOK**: 1 ratings changed against the live map  
  Black Mamba: rating 3 -> 2 with no source and date in the official json "changes"
- **LOOK**: change from the previous build: runs 88 -> 85, lifts 22 -> 21, km 48.3 -> 48.1  
  fewer lifts or named runs than before: compare before pushing
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 60 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1558318230, 76 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1558318231, 73 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1354969553, 56 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 5 lifts flagged for review were already on the previous build (checked then)
- info: the resort's outline relation/14346576 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  17 on the list, 28 matched, 1 corrected from OpenStreetMap
- pass: lifts on the resort's list: 21 of 21 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 88 of 88 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
