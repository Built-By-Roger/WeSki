# Jackson Hole (jackson-hole)

Built 2026-12-21 by tools/pipeline.py. Terrain: reused from the work folder.

**195 runs (144 named, 114.2 km), 17 lifts. 3 things to look at.**

- **LOOK**: 5 runs on the resort's list are not on the map  
  Easiest Way, Fig's Cut, Headwall, Moran Face, Saratoga Bowl (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 4 runs have a moved line against the live map; 2 must go back  
  Amphitheater: photo-cut score 0.83 -> 0.85 does not rise by 0.05; Upper Werner: photo-cut score 0.42 -> 0.46 does not rise by 0.05; joins changed: run:St John's
- **LOOK**: reachable from the base: 187 of 196 run pieces  
  not reachable: ['Cody Bowl', 'Four Shadows', 'No Shadows', 'Powder 8', 'Pucker Face', 'Rock Springs Bowl', 'unnamed#79']
- info: 7 joins made automatically (look at the longest ones on the map)  
  Pucker Face top walk 217 m; Four Shadows top walk 151 m; Powder 8 top walk 186 m; No Shadows top walk 119 m; Rock Springs Bowl top ski 112 m; None top ski 190 m; Headwall Traverse walk 222 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1293308186, 212 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 4, run climbs: 2
- info: change from the previous build: runs 194 -> 195, named 143 -> 144, km 113.7 -> 114.2
- pass: ratings checked against the resort's own list  
  116 on the list, 187 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 13 of 13 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
