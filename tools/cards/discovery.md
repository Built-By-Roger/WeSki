# Discovery (discovery)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MT_RavalliGraniteCusterPowder_2019_B19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**69 runs (64 named, 47.5 km), 8 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 67 of 69 run pieces  
  not reachable: ['The Way West', 'Traverse']
- **LOOK**: 1 runs climb more than 12 m  
  Little Darling 29 m
- info: 6 joins made automatically (look at the longest ones on the map)  
  Pintler Scenic Route bottom ski 60 m; Good Finger top ski 40 m; Teacups top ski 83 m; Reecer ski 362 m; Colter's Escape ski 228 m; Almost Famous ski 48 m
- info: audit: dead end: 1, flat black: 1, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Granite, Silver Chief
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs discovery
