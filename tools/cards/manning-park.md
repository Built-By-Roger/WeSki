# Manning Park (manning-park)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**63 runs (36 named, 20.4 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Shadow 22 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Outer Apple Bowl top walk 221 m; None bottom walk 91 m
- info: audit: run climbs: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 63 of 63 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs manning-park
