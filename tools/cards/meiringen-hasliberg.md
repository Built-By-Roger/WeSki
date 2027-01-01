# Meiringen - Hasliberg (meiringen-hasliberg)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**62 runs (6 named, 51.1 km), 16 lifts. 2 things to look at.**

- **LOOK**: 17 runs on the resort's list are not on the map  
  1, 12, 13, 14, 15, 17, 18, 19, 2, 20, 21, 23, 3, 4, 5, 6, 7 (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 10 of 16 on the map  
  MISSING: Skilift Spycher, Skilift Balisalp-Käserstatt, Muggestutzlift Mägisalp, Kinderlifte Mägisalp, Skilift Seemad. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained) Small lifts not on the map: Gondelbahn Mägisalp-Alpen tower
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, run climbs: 1
- info: same counts as the previous build
- info: the resort's outline relation/3578623 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: lifts on the resort's list not found nearby (Gondelbahn Mägisalp-Alpen tower, Skilift Spycher, Skilift Balisalp-Käserstatt, Muggestutzlift Mägisalp, Kinderlifte Mägisalp, Skilift Seemad); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  23 on the list, 6 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 62 of 62 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
