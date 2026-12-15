# Puy-Saint-Vincent (puy-saint-vincent)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**92 runs (31 named, 40.9 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Vallouise ski 22 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1342622269, 93 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, no rating: 1, run missing: 1, stub: 1
- info: the resort's outline relation/3207144 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.452, 44.8002, 6.5017, 44.8293] to [6.4455, 44.7949, 6.5084, 44.8457]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 93 of 93 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs puy-saint-vincent
