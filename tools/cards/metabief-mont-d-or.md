# Metabief - Mont d'or (metabief-mont-d-or)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**50 runs (32 named, 26.3 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Fraisier ski 125 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1000260190, 179 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, no rating: 1, stub: 1
- info: the resort's outline relation/3161203 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.3373, 46.7355, 6.3723, 46.7703] to [6.3306, 46.7293, 6.3792, 46.7802]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 51 of 51 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs metabief-mont-d-or
