# Queyras - Arvieux (queyras-arvieux)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**28 runs (11 named, 9.6 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  La Chalp bottom ski 125 m; Les Grangettes ski 7 m; La Muande ski 297 m
- info: audit: run missing: 1, stub: 4
- info: the resort's outline relation/6346133 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 28 of 28 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs queyras-arvieux
