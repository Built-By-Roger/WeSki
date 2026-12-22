# Sörenberg (sorenberg)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**61 runs (11 named, 34.6 km), 16 lifts. 3 things to look at.**

- **LOOK**: 17 runs on the resort's list are not on the map  
  1, 18, 19, 2, 20, 22, 4, 4b, 5, 8, 9, 9b, Hundsknubel, Hundsknubel - Schwarzenegg, Rossweidli, Verbindung Rothorn, Verbindung Sörenberg Platz (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs climb more than 12 m  
  6c 14 m
- **LOOK**: change from the previous build: runs 64 -> 61, lifts 17 -> 16, km 35.5 -> 34.6  
  fewer lifts or named runs than before: compare before pushing
- info: 1 joins made automatically (look at the longest ones on the map)  
  Magic carpet (bottom) ski 113 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (46736927, 479 m): hidden by hand: closed: the Rischli-Brunnenboden T-bar no longer runs, and the resort's 2026-27 plan and live report show neither the lift nor its slope; (no name) (46736947, 417 m): hidden by hand: closed: the Rischli-Brunnenboden T-bar no longer runs, and the resort's 2026-27 plan and live report show neither the lift nor its slope; (no name) (905199378, 155 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (137684075, 32 m): unnamed piece, not 
- info: 6 lifts flagged for review were already on the previous build (checked then)
- info: audit: run climbs: 2, run missing: 2
- info: the resort's outline relation/5637888 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  28 on the list, 11 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 14 of 14 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 65 of 65 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
