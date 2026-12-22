# Roccaraso - Rivisondoli (roccaraso-rivisondoli)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**107 runs (53 named, 63.3 km), 29 lifts. 4 things to look at.**

- **LOOK**: lifts on the resort's list: 14 of 23 on the map  
  MISSING: A4 Aremogna, A5 Pallottieri, A6 Campo Scuola Aremogna, B4 Monte Pratello, B6 Prato - Feudo, B7 Vallone - Fontanile, C2 Pizzalto, T1 Gravare - Toppe del Tesoro, T2 Pizzalto - Gravare. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #776875572: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Le Aquile, run:Lupo (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: change from the previous build: runs 116 -> 107, named 55 -> 53, lifts 30 -> 29, km 66.7 -> 63.3  
  fewer lifts or named runs than before: compare before pushing
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 44 m; Magic carpet (bottom) ski 118 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  Peter (297367860, 1245 m): hidden by hand: a run along the Heidi lift in OpenStreetMap; not on the resort's map (the map's 78 Peter Pan is a different, blue run along the Pizzalto - Gravare lift); Furetto (297367847, 1211 m): hidden by hand: a run along the Heidi lift in OpenStreetMap; not on the resort's map or its list; (no name) (297367817, 583 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (776875563, 57 m): unnamed piece, not on the resort's list, leads nowhere 
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2, run climbs: 2
- pass: ratings checked against the resort's own list  
  45 on the list, 68 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 2 ratings changed against the live map
- pass: reachable from the base: 112 of 112 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
