# Whitefish Mountain (whitefish-mountain)

Built 2026-12-14 by tools/pipeline.py. Terrain: reused from the work folder.

**140 runs (113 named, 85.1 km), 15 lifts. 2 things to look at.**

- **LOOK**: 7 runs on the resort's list are not on the map  
  Bad Medicine, Big Twig, Chappy Hour, Little Bavaria, Powder Bowl, Teepee, The Back 9 (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: change from the previous build: lifts 16 -> 15  
  fewer lifts or named runs than before: compare before pushing
- info: 3 joins made automatically (look at the longest ones on the map)  
  Wing and a Prayer bottom ski 94 m; None bottom walk 98 m; Under Easy ski 49 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1308860497, 683 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1362660751, 98 m): unnamed piece, not on the resort's list, leads nowhere on it
- pass: ratings checked against the resort's own list  
  109 on the list, 172 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 16 of 16 on the map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 142 of 142 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
