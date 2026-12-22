# Mount Washington Alpine (mount-washington-alpine)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**190 runs (103 named, 58.9 km), 10 lifts. 4 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Boom Front, Easy Acres (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 3 runs have a moved line against the live map; 2 must go back  
  #1448121214: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Gibson's Finest, run:Linton's Loop, run:Sun Road, run:Sunrise Road; #1578018047: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.32 -> 0.22: the new line follows the slope worse (the two signals disagree); joins changed: run:East Spring Road, run:Park Lane (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 15 shown runs rated by guess  
  (no name), East Spring Road, Village Run
- **LOOK**: 1 runs climb more than 12 m  
  Silhouette 16 m
- info: 11 joins made automatically (look at the longest ones on the map)  
  None top ski 53 m; None top ski 122 m; None bottom ski 94 m; Bonanza top ski 40 m; None bottom ski 49 m; Lower Retirement top ski 96 m; None bottom walk 176 m; North Bowl ski 145 m; Billabong walk 182 m; unnamed#65 ski 59 m; unnamed#23 ski 179 m
- info: 21 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1562608181, 550 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1376351221, 506 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1466664366, 442 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (769199965, 400 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (66362542, 397 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1562608187, 320 m): OpenStreetMap: backcountry, no name (
- info: audit: no rating: 32, run climbs: 3
- info: change from the previous build: runs 195 -> 190, named 100 -> 103, km 59.3 -> 58.9
- pass: ratings checked against the resort's own list  
  86 on the list, 137 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 10 of 10 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 4 ratings changed against the live map
- pass: reachable from the base: 211 of 211 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
