# Sappada (sappada)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**32 runs (16 named, 14.8 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 20 of 32 run pieces  
  not reachable: ['Campetto 1', 'Campetto 2', 'Eiben Col dei Mughi Nazionale', 'Eiben Col dei Mughi Turistica', 'Hochbolt (Bosco alto)', 'Skiweg Col dei Mughi', 'Taisa', 'unnamed#0', 'unnamed#1', 'unnamed#4']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Hochbolt (Bosco alto) top walk 97 m
- info: audit: run climbs: 1
- info: the resort's outline relation/9458840 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Sciovia Campetto 1, Sciovia Campetto 2, Seggiovia Eiben Col dei Mughi, Tappeto Taisa
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sappada
