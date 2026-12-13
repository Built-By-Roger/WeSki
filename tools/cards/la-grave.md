# La Grave (la-grave)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**12 runs (3 named, 26.8 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  La Grave 60 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  La Grave bottom walk 300 m; Les Vallons de la Meije bottom walk 130 m; None top ski 118 m; La Grave ski 207 m
- info: audit: flat black: 1, lift missing: 1, run climbs: 3
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs la-grave
