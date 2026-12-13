# Rifflsee (rifflsee)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**35 runs (16 named, 19.1 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 31 of 35 run pieces  
  not reachable: ['Schiweg Gletscherbahn-Rifflseebahn', 'unnamed#30', 'unnamed#32', 'unnamed#33']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Rifflsee Talabfahrt bottom ski 141 m; None top ski 48 m; None top ski 94 m; unnamed#34 ski 211 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Übungslift Mandarfen
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs rifflsee
