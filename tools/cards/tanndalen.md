# Tänndalen (tanndalen)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**52 runs (33 named, 25.4 km), 17 lifts. 2 things to look at.**

- **LOOK**: 18 runs on the resort's list are not on the map  
  4 Motion Hill, Barnbacken, Blåbärsbacken, Busklöpan, Fäbodsvängen, Gröngölingen, Hip-Hop, Kläpptraversen, Komfort, Krokstigen, Lodgesvängen, Mysksvängen, Renen, Renlöpan, Skogsstigen, Svanlöpan, Tännlöpan, Valltraversen (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 14 of 17 on the map  
  MISSING: R3 Rullbandet Hamra, S1 Stormlift 1, S2 Stormlift 2. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Santa Crus bottom ski 67 m; Fjällhanget ski 2 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  45 on the list, 35 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 52 of 52 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
