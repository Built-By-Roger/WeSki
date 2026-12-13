# Ramsau am Dachstein (ramsau-am-dachstein)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**36 runs (3 named, 16.9 km), 11 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 29 of 37 run pieces  
  not reachable: ['Austriascharte/Edelgrießkar', 'Edelgrießkar-Ramsau', 'unnamed#26', 'unnamed#29', 'unnamed#30', 'unnamed#31', 'unnamed#32', 'unnamed#36']
- **LOOK**: 1 runs climb more than 12 m  
  Edelgrießkar-Ramsau 19 m
- info: 11 joins made automatically (look at the longest ones on the map)  
  None bottom walk 155 m; None top ski 242 m; None bottom ski 163 m; None bottom ski 235 m; None bottom ski 242 m; None bottom ski 152 m; Edelgrießkar-Ramsau bottom walk 221 m; None top ski 171 m; unnamed#11 walk 235 m; unnamed#6 ski 223 m; unnamed#4 ski 191 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (78448425, 1038 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, no rating: 3, run climbs: 1, stub: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.6009, 47.4048, 13.6835, 47.4528] to [13.5965, 47.4013, 13.6875, 47.4696]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Dachstein Südwandbahn, Drachenlift I, Drachenlift II, Schneemandl Lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ramsau-am-dachstein
