# Chamrousse (chamrousse-isere-13e89a)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**143 runs (51 named, 49.9 km), 20 lifts. 2 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Lac, Mur du Téléski (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  #296191616: joins changed: run:Olympique Dames; #525017481: photo-cut score 0.77 -> 0.79 does not rise by 0.05
- info: 4 joins made automatically (look at the longest ones on the map)  
  Crêtes top ski 61 m; Bérangère bottom ski 82 m; Soldanelles ski 117 m; Infernet (bottom) ski 127 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (675669939, 219 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: stub: 5
- info: change from the previous build: runs 144 -> 143, km 50.0 -> 49.9
- pass: ratings checked against the resort's own list  
  46 on the list, 75 matched, 1 corrected from OpenStreetMap
- pass: lifts on the resort's list: 15 of 15 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 144 of 144 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
