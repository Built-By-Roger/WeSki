# Bergün/Bravuogn (bergun-bravuogn)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**22 runs (5 named, 12.6 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 8 of 22 run pieces  
  not reachable: ['Foppa', 'Kanonenrohr', 'Panorama', 'Spey', 'Talabfahrt', 'unnamed#10', 'unnamed#11', 'unnamed#12', 'unnamed#13', 'unnamed#14', 'unnamed#17', 'unnamed#20', 'unnamed#9']
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 73 m
- info: the resort's outline relation/8993453 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Piz Darlux, Sesselbahn Bergün, Sesselbahn Darlux
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bergun-bravuogn
