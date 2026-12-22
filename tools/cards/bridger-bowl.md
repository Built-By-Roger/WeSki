# Bridger Bowl (bridger-bowl)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**73 runs (61 named, 44.8 km), 11 lifts. 2 things to look at.**

- **LOOK**: 18 runs on the resort's list are not on the map  
  Baby Bear, Cathy's Cross, Eagle, Exit Chute, Fox Den, Glenn's Glade, High Traverse, Kurt's, Last Chance, Lower Nose, Mayo's, Moose Meadows, North Bowl Road, Reggie's Rodeo, Summer Road, The Nose, WASMA, Zits (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs climb more than 12 m  
  Pierre's Return 20 m
- info: 9 joins made automatically (look at the longest ones on the map)  
  Fingers top walk 232 m; Southbound top ski 119 m; None bottom walk 70 m; Missouri Breaks top ski 40 m; Avalanche Gulch top ski 155 m; Slushman's Ravine walk 189 m; Emil's Mile ski 85 m; Alpine Return ski 355 m; Bridger Gully ski 123 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (810030254, 145 m): OpenStreetMap: private; (no name) (809976817, 102 m): unnamed piece, not on the resort's list, not joined to it; (no name) (810027774, 46 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (810027779, 28 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: no rating: 1, run climbs: 1
- info: change from the previous build: runs 72 -> 73
- pass: ratings checked against the resort's own list  
  77 on the list, 100 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 11 of 11 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 77 of 77 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
