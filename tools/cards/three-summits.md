# Three Summits (three-summits)

Built 2026-12-14 by tools/pipeline.py. Terrain: reused from the work folder.

**105 runs (72 named, 43.9 km), 20 lifts. 2 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Sarah's Run (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- info: 12 joins made automatically (look at the longest ones on the map)  
  Kendall bottom ski 72 m; Cutoff bottom ski 87 m; Milwaukee Ridge bottom ski 64 m; Beaver Lake bottom ski 49 m; Rip Cord bottom ski 50 m; None bottom walk 43 m; 360 Bowl bottom ski 77 m; Mountaineers bottom walk 111 m; West to Central Lower Crossover bottom ski 68 m; Chicken Nugget top ski 86 m; Eclipse Bowl ski 186 m; Revenge ski 68 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (464464856, 130 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 3, run missing: 1
- info: change from the previous build: runs 104 -> 105
- pass: ratings checked against the resort's own list  
  56 on the list, 85 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 14 of 14 on the map
- pass: reachable from the base: 106 of 106 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
