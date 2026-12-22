# Le Grand-Bornand (le-grand-bornand)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**106 runs (50 named, 57.2 km), 25 lifts. 2 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Espace débutants Le Castor, La Pitchoune, Les Languières, Stade de Prarian (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 22 of 24 on the map  
  MISSING: CHATILLON, COTE. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 145 m; Stade Tessa Worley bottom ski 103 m; Les Myrtilles top ski 72 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (66383884, 255 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, no rating: 2, run missing: 1, steep green: 1
- info: change from the previous build: runs 109 -> 106, km 57.3 -> 57.2
- info: the resort's outline relation/5994252 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  51 on the list, 85 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 107 of 107 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
