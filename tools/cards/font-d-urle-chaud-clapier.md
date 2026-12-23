# Font d'Urle Chaud Clapier (font-d-urle-chaud-clapier)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**54 runs (14 named, 15.7 km), 11 lifts. 2 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  chaud clapier, liaison forêt, lutins, parking, renardeau, retour caisse (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (469160896, 582 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: lift missing: 1, stub: 2
- info: change from the previous build: runs 55 -> 54
- pass: ratings checked against the resort's own list  
  19 on the list, 19 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 2 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 55 of 55 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
