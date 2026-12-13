# Troll (troll)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**38 runs (37 named, 33.3 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 35 of 38 run pieces  
  not reachable: ['Norwegian Wood', 'Reiters Run', 'Scotch Rocks']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Goat's Trail bottom ski 122 m; Norwegian Wood top ski 90 m; Reiters Run top ski 126 m; Scotch Rocks top ski 90 m
- info: the resort's outline relation/5535543 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-121.9684, 53.0633, -121.929, 53.0901] to [-121.9759, 53.0588, -121.9111, 53.0951]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Black
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs troll
