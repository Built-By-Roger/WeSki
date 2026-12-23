# Paganella, Area sciistica Andalo Fai della Paganella (paganella-sciistica-andalo-fai-della-pag)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**63 runs (27 named, 34.3 km), 16 lifts. 2 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Cerbiatto, Pradel (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Rindole walk 7 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (227347792, 310 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1457408284, 40 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2
- info: change from the previous build: runs 65 -> 63, km 34.5 -> 34.3
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  29 on the list, 46 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 15 of 15 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 runs have a moved line against the live map; 0 must go back  
   (no photo-cut scores: run align_trails.py <id> <src> --review)
- pass: 1 ratings changed against the live map
- pass: reachable from the base: 65 of 65 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
