# Patscherkofel Ski (patscherkofel)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**28 runs (10 named, 11.9 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 1 of 28 run pieces  
  not reachable: ['Bäreneck', 'Familienabfahrt', 'Heiligwasserpiste', 'Ochsenschlagzufahrt', 'Olympiaabfahrt', 'Olympiaabfahrt Zielschuss', 'Patscher Alm Kurve', 'Rennstrecke', 'Weltcuphang', 'unnamed#11', 'unnamed#12', 'unnamed#17', 'unnamed#18', 'unnamed#22', 'unnamed#25', 'unnamed#26']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Familienabfahrt bottom ski 65 m
- info: the resort's outline relation/6151431 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kasererwiese
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs patscherkofel
