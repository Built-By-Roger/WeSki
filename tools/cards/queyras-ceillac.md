# Queyras - Ceillac (queyras-ceillac)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**25 runs (15 named, 15.5 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 1 of 25 run pieces  
  not reachable: ['Bambouisson', 'Chaurionde', 'Coste Belle', 'La Bergerie', 'Le Crousas', 'Le Rial', 'Les Fontinets', 'Les Garniers', 'Les Gorges', 'Pra Loupet', 'Pré Girardin', 'Retour Ceillac', 'Saint-Claude', 'Sainte-Anne', 'unnamed#13', 'unnamed#17', 'unnamed#18', 'unnamed#19', 'unnamed#20', 'unnamed#23']
- info: audit: dead end: 1, no rating: 1, stub: 1
- info: the resort's outline relation/6352206 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.7743, 44.6202, 6.8132, 44.6733] to [6.768, 44.6128, 6.8321, 44.6778]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tourres
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs queyras-ceillac
