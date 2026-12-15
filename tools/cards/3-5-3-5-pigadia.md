# Χιονοδρομικό Κέντρο 3-5 Πηγάδια, 3-5 Pigadia (3-5-3-5-pigadia)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (0 named, 8.7 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run climbs: 2, steep green: 1
- info: the resort's outline relation/3908541 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs 3-5-3-5-pigadia
