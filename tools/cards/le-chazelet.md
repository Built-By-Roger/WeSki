# Le Chazelet (le-chazelet)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**31 runs (11 named, 9.4 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 62 m; Plateau d'Emparis ski 10 m; Le Gâ ski 6 m
- info: audit: stub: 4
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 31 of 31 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs le-chazelet
