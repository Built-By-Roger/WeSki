# Montecampione (montecampione)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**46 runs (11 named, 21.2 km), 4 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 2 of 46 run pieces  
  not reachable: ['Canalone', 'Diretta', 'Intermedia', 'La Splaza', 'Larice', 'Panoramica', 'Secondino', 'Secondino la nera', 'Valmaione', 'unnamed#12', 'unnamed#14', 'unnamed#15', 'unnamed#16', 'unnamed#17', 'unnamed#18', 'unnamed#19', 'unnamed#20', 'unnamed#25', 'unnamed#27', 'unnamed#28', 'unnamed#30', 'unnamed#31', 'unnamed#33', 'unnamed#34', 'unnamed#35', 'unnamed#36', 'unnamed#37', 'unnamed#38', 'unnamed#39', 'unnamed#40', 'unnamed#41', 'unnamed#42', 'unnamed#43', 'unnamed#44', 'unnamed#45', 'unnamed#6', '
- **LOOK**: 1 runs climb more than 12 m  
  La Splaza 15 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Secondino bottom walk 67 m; None top ski 73 m; Fodestal ski 398 m
- info: audit: lift missing: 7, no rating: 5, overlap: 1, run climbs: 3, run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Gardena
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs montecampione
