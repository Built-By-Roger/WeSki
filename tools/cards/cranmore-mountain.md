# Cranmore Mountain (cranmore-mountain)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**63 runs (55 named, 24.4 km), 7 lifts. 2 things to look at.**

- **LOOK**: 7 runs on the resort's list are not on the map  
  Blue Branch, C-More's Return, Gentoo Lane, Quick Way, Redline Glade, Southway, Stemboggen Glades (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: change from the previous build: lifts 8 -> 7  
  fewer lifts or named runs than before: compare before pushing
- info: 1 joins made automatically (look at the longest ones on the map)  
  The Alley ski 97 m
- pass: ratings checked against the resort's own list  
  63 on the list, 84 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 7 of 7 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 63 of 63 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
