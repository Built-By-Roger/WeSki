# Les Angles, Els Angles (les-angles-els-angles)

Built 2026-12-22 by tools/pipeline.py. Terrain: not rebuilt (--checks-only).

**66 runs (39 named, 38.1 km), 21 lifts. 2 things to look at.**

- **LOOK**: 19 runs on the resort's list are not on the map  
  AIGLE ROYALE, BALCERE, BIGORRE BLEUE, BRUYERE BASSE, BRUYERE HAUTE, CASTOR, DAIM, ECUREUIL, FAON, GRAND TETRAS, GYPAETE, LAGOPEDE, LIEVRE, MARMOTTE, MERMET DOME, OURS, PERDRIX, PETITS PRINCES, SOUCARADE (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 15 of 23 on the map  
  MISSING: TAPIS FAON, TC LES PELERINS, TK BRUYERES, TK CASTOR, TK PEBORNY 1, TK PEBORNY 2, TK SAN PERE, TSD JASSETTE EXPRESS. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (208886441, 91 m): unnamed piece, not on the resort's list, not joined to it; (no name) (1343188427, 17 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- info: the resort's outline relation/2946722 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  82 on the list, 55 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
