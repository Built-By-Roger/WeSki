# Lutsen Mountains (lutsen-mountains)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**115 runs (90 named, 35.5 km), 7 lifts. 1 things to look at.**

- **LOOK**: lifts on the resort's list: 7 of 8 on the map  
  MISSING: Bridge Chair. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Mogen ski 20 m; Brule ski 7 m
- info: audit: flat black: 1, lift missing: 1, stub: 4
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  84 on the list, 138 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 115 of 115 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
