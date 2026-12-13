# Lienz - Zettersfeld (lienz-zettersfeld)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**56 runs (21 named, 28.6 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 48 of 56 run pieces  
  not reachable: ['6', 'unnamed#0', 'unnamed#1', 'unnamed#2', 'unnamed#4', 'unnamed#5', 'unnamed#6', 'unnamed#7']
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [12.772, 46.8391, 12.816, 46.8818] to [12.7162, 46.8099, 12.8218, 46.8859]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hochstein 2, Schlossbergbahn, Taxermoos
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs lienz-zettersfeld
