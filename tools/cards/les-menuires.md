# Les Ménuires (les-menuires)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**208 runs (70 named, 96.3 km), 32 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 198 of 208 run pieces  
  not reachable: ['Blaireau', 'Caron-Lac du Lou', 'Fémaz', 'Gypaète', 'Jérusalem', 'Les Marières', 'Variante', 'Verdet', 'unnamed#179']
- **LOOK**: 2 runs climb more than 12 m  
  Le Lac de Lou par la Masse 12 m; Caron-Lac du Lou 18 m
- info: 22 joins made automatically (look at the longest ones on the map)  
  Caron-Lac du Lou bottom ski 64 m; None top ski 62 m; None top ski 148 m; Faon bottom ski 54 m; Liberty Ride La Riondaz top ski 187 m; Crêtes top walk 170 m; Crêtes bottom ski 117 m; Verdet top ski 113 m; Gypaète bottom walk 201 m; None top ski 181 m; None bottom ski 187 m; Variante top walk 227 m; Variante bottom ski 102 m; Paturages top ski 94 m; Côte Brulée bottom walk 132 m; None bottom walk 125 m; Aiglon top ski 63 m; Aiglon bottom ski 87 m; Boulevard de la Lance ski 313 m; Aiglon ski 401 m; Evons ski 344 m; unnamed#47 ski 51 m
- info: audit: dead end: 3, run climbs: 2, run missing: 5, stub: 9
- info: the resort's outline relation/3962219 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.5007, 45.2941, 6.5824, 45.3822] to [6.4935, 45.2518, 6.589, 45.3956]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Biolley 1, Biolley 2, Granges, Jardin d'Enfants, Mont de la Chambre, Roc 2, Saint Martin 1, Saint Martin Express, Teppes, Village
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs les-menuires
