# Les Portes du Mont-Blanc (les-portes-du-mont-blanc)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**182 runs (91 named, 95.0 km), 26 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 156 of 182 run pieces  
  not reachable: ['Domaine débutant', 'Espace des Lutins', 'Frébouge', "L'Herney", 'La Croix', 'La Pirolaine', 'Le Darbelin', 'Les Chars', 'Les Fieux', 'Les converses', 'Liaison', 'liaison', 'unnamed#179']
- **LOOK**: 1 runs climb more than 12 m  
  Mouille Bourdeau 19 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Bel Ava top ski 40 m; None top walk 138 m
- info: audit: dead end: 1, lift missing: 3, no rating: 9, run climbs: 1, run missing: 6, stub: 3
- info: the resort's outline relation/5993417 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.5222, 45.859, 6.6277, 45.9186] to [6.5087, 45.851, 6.6442, 45.9239]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Darbelin, Frébouge, Herney 1, Herney 2, Les Lutins, Pattes
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (les-portes-du-mont-blanc: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs les-portes-du-mont-blanc
