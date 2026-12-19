# Eaglecrest (eaglecrest)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS 10 m national elevation model (1/3 arc-second).

**39 runs (39 named, 18.3 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 35 of 39 run pieces  
  not reachable: ['Dolly Varden', 'Muskeg', 'Platter Chutes', 'Stickleback']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Hilda Glades bottom walk 326 m; East Bowl Chutes walk 170 m; Drifter ski 127 m; East Bowl Chutes ski 146 m
- info: audit: lift missing: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-134.5266, 58.2552, -134.4962, 58.2803] to [-134.5446, 58.2491, -134.4826, 58.2838]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Porcupine Chair
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs eaglecrest
