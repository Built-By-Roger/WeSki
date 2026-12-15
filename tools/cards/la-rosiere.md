# La Rosière (la-rosiere)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**126 runs (48 named, 67.4 km), 29 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom walk 171 m; Fourdaz top walk 212 m; Fourdaz walk 215 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1242489526, 87 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, lift missing: 1, no rating: 18, run missing: 3, stub: 1
- info: the resort's outline relation/5752780 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.8194, 45.617, 6.9076, 45.682] to [6.7874, 45.6125, 6.9143, 45.6934]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 127 of 127 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (la-rosiere: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs la-rosiere
