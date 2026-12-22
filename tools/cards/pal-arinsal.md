# Pal-Arinsal (pal-arinsal)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**61 runs (40 named, 38.0 km), 30 lifts. 1 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Cubil, Jardí, Jardí de neu, Setúria (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Pedres Blanques II (top) ski 129 m; Pedres Blanques I (top) ski 132 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  Snow Park (1355803590, 508 m): hidden by hand: OpenStreetMap draws a snow park on the Arinsal side; the resort lists no snow park; Route to Snow Park (1358883554, 87 m): hidden by hand: OpenStreetMap's link to that snow park; the resort lists neither; (no name) (1355803595, 50 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: lift missing: 1, no rating: 2
- info: same counts as the previous build
- info: the resort's outline relation/4638280 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  66 on the list, 65 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 26 of 26 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 64 of 64 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
