# Mount Pakenham Ski Hill (mount-pakenham-hill)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**24 runs (24 named, 6.5 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 8 shown runs rated by guess  
  Bark N Bite Glades, Bear Pad Glades, Crossover Glades, Deer Run Glades, Devil's Challenge Glades, Forbidden Forest Glades, Fox Trot Glades, Glades
- info: audit: no rating: 9
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-pakenham-hill
